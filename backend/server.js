require("dotenv").config();
const express = require("express");
const { Pool } = require("pg");
const crypto = require("node:crypto");
const { promisify } = require("node:util");

const scrypt = promisify(crypto.scrypt);
const app = express();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const PORT = Number(process.env.PORT || 5000);
const origin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
const commodities = ["Yellow Maize", "Soybeans", "Paddy Rice"];
app.use(express.json({ limit: "32kb" }));
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});
const fail = (res, code, message) => res.status(code).json({ success: false, message });
const isText = (v, max = 120) => typeof v === "string" && v.trim().length > 0 && v.trim().length <= max;
const validNum = (v, min, max, precision = 2) =>
  typeof v === "number" && Number.isFinite(v) && v >= min && v <= max &&
  Number(v.toFixed(precision)) === v;
const toPublic = (row) => ({
  id: Number(row.id), receiptCode: row.receipt_code, farmerName: row.farmer_name,
  commodity: row.commodity_name, grossWeight: Number(row.gross_weight_kg),
  tareWeight: Number(row.tare_weight_kg), netWeightTons: Number(row.weight_tons),
  availableTons: Number(row.available_tons), moisturePercent: Number(row.moisture_percent),
  foreignMatterPercent: Number(row.foreign_matter_percent), grade: row.grade.replace("_", " "),
  storageBin: row.storage_bin, pricePerTon: row.price_per_ton === null ? null : Number(row.price_per_ton),
  status: row.status, createdAt: row.created_at
});
async function passwordHash(password, salt) {
  return (await scrypt(password, salt, 64)).toString("hex");
}
async function auth(req, res, next) {
  try {
    const token = /^Bearer (\S+)$/.exec(req.headers.authorization || "")?.[1];
    if (!token) return fail(res, 401, "Sign in to continue.");
    const hash = crypto.createHash("sha256").update(token).digest("hex");
    const result = await pool.query(
      "SELECT u.id,u.name,u.email,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at > now()",
      [hash]
    );
    if (!result.rowCount) return fail(res, 401, "Session expired. Sign in again.");
    req.user = result.rows[0]; req.tokenHash = hash; next();
  } catch (err) { next(err); }
}
const role = (name) => (req, res, next) =>
  req.user.role === name ? next() : fail(res, 403, "Your account cannot perform this operation.");
app.get("/", (_req, res) => res.send("AgroVault API"));
app.get("/api/v1/health", async (_req, res, next) => {
  try { await pool.query("SELECT 1"); res.json({ status: "ok", database: "connected" }); }
  catch (err) { next(err); }
});
app.get("/api/v1/commodities", (_req, res) => res.json({ success: true, commodities }));
app.get("/api/v1/warehouse", async (_req, res, next) => {
  try {
    const r = await pool.query("SELECT COALESCE(SUM(available_tons),0)::text AS utilized FROM warehouse_receipts WHERE status <> 'SOLD'");
    res.json({ facilityName: "AgroVault Main Warehouse", totalCapacityTons: 5000, utilizedCapacityTons: Number(r.rows[0].utilized) });
  } catch (err) { next(err); }
});
app.post("/api/v1/auth/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    if (!isText(name) || !isText(email,254) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== "string" || password.length < 8 || password.length > 128)
      return fail(res, 400, "Enter a valid name, email and password (at least 8 characters).");
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = await passwordHash(password, salt);
    const result = await pool.query(
      "INSERT INTO users(name,email,password_salt,password_hash,role) VALUES($1,$2,$3,$4,'BUYER') RETURNING id,name,email,role",
      [name.trim(),email.trim().toLowerCase(),salt,hash]
    );
    res.status(201).json({ success: true, user: result.rows[0] });
  } catch (err) { if (err.code === "23505") return fail(res, 409, "Email already registered."); next(err); }
});
app.post("/api/v1/auth/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string") return fail(res, 400, "Email and password required.");
    const r = await pool.query("SELECT * FROM users WHERE email=$1", [email.trim().toLowerCase()]);
    if (!r.rowCount) return fail(res, 401, "Invalid credentials.");
    const user = r.rows[0];
    const candidate = Buffer.from(await passwordHash(password,user.password_salt),"hex");
    const stored = Buffer.from(user.password_hash,"hex");
    if (candidate.length !== stored.length || !crypto.timingSafeEqual(candidate,stored))
      return fail(res, 401, "Invalid credentials.");
    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    await pool.query("INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '8 hours')", [tokenHash,user.id]);
    res.json({ success:true, token, user: { id:Number(user.id),name:user.name,email:user.email,role:user.role } });
  } catch (err) { next(err); }
});
app.get("/api/v1/auth/me",auth,(req,res)=>res.json({success:true,user:req.user}));
app.post("/api/v1/auth/logout",auth,async(req,res,next)=>{
  try { await pool.query("DELETE FROM sessions WHERE token_hash=$1",[req.tokenHash]);res.json({success:true}); }
  catch(err){ next(err); }
});
app.post("/api/v1/receipts/intake",auth,role("WAREHOUSE"),async(req,res,next)=>{
  const {farmerName,commodity,grossWeight,tareWeight,moisturePercent,foreignMatterPercent,storageBin} = req.body || {};
  if(!isText(farmerName) || !commodities.includes(commodity) || !isText(storageBin,40))
    return fail(res,400,"Valid cooperative, commodity, and storage bin are required.");
  if(!validNum(grossWeight,0.01,5000000) || !validNum(tareWeight,0,5000000) || tareWeight >= grossWeight)
    return fail(res,400,"Gross weight must exceed tare weight; both must be valid numbers.");
  if(!validNum(moisturePercent,0,100) || !validNum(foreignMatterPercent,0,100))
    return fail(res,400,"Moisture and foreign matter must be percentages between 0 and 100.");
  if(moisturePercent > 15) return fail(res,422,"Rejected: moisture exceeds 15%.");
  const net = (grossWeight-tareWeight)/1000;
  const grade = moisturePercent<=13 ? "GRADE_A" : "GRADE_B";
  const client=await pool.connect();
  try {
    await client.query("BEGIN");
    const r=await client.query(
      "INSERT INTO warehouse_receipts(receipt_code,farmer_name,commodity_name,gross_weight_kg,tare_weight_kg,weight_tons,available_tons,moisture_percent,foreign_matter_percent,grade,storage_bin) VALUES($1,$2,$3,$4,$5,$6,$6,$7,$8,$9,$10) RETURNING *",
      ["PENDING-"+crypto.randomBytes(8).toString("hex"),farmerName.trim(),commodity,grossWeight,tareWeight,net,moisturePercent,foreignMatterPercent,grade,storageBin.trim()]
    );
    const code="WHR-"+new Date().getUTCFullYear()+"-"+String(r.rows[0].id).padStart(6,"0");
    const updated=await client.query("UPDATE warehouse_receipts SET receipt_code=$1 WHERE id=$2 RETURNING *",[code,r.rows[0].id]);
    await client.query("COMMIT");
    res.status(201).json({success:true,receipt:toPublic(updated.rows[0])});
  } catch(err){ await client.query("ROLLBACK");next(err); }
  finally { client.release(); }
});
app.get("/api/v1/receipts/available",async(_req,res,next)=>{
  try {
    const r=await pool.query("SELECT * FROM warehouse_receipts WHERE status='AVAILABLE' AND available_tons>0 ORDER BY created_at DESC");
    res.json({success:true,batches:r.rows.map(toPublic)});
  } catch(err){next(err);}
});
app.get("/api/v1/receipts/:id",async(req,res,next)=>{
  try {
    if(!/^\d+$/.test(req.params.id)) return fail(res,400,"Invalid receipt ID.");
    const r=await pool.query("SELECT * FROM warehouse_receipts WHERE id=$1",[req.params.id]);
    if(!r.rowCount) return fail(res,404,"Receipt not found.");
    res.json({success:true,receipt:toPublic(r.rows[0])});
  } catch(err){next(err);}
});
app.patch("/api/v1/receipts/:id/list",auth,role("WAREHOUSE"),async(req,res,next)=>{
  try {
    const price=req.body?.pricePerTon;
    if(!validNum(price,0.01,100000000)) return fail(res,400,"Enter a valid price per ton.");
    if(!/^\d+$/.test(req.params.id)) return fail(res,400,"Invalid receipt ID.");
    const r=await pool.query("UPDATE warehouse_receipts SET status='AVAILABLE',price_per_ton=$1 WHERE id=$2 AND status='UNLISTED' AND available_tons>0 RETURNING *",[price,req.params.id]);
    if(!r.rowCount) return fail(res,409,"Receipt cannot be listed.");
    res.json({success:true,receipt:toPublic(r.rows[0])});
  } catch(err){next(err);}
});
app.post("/api/v1/sales/purchase",auth,role("BUYER"),async(req,res,next)=>{
  const {receiptId,quantityTons}=req.body || {};
  if(!Number.isSafeInteger(receiptId) || receiptId<=0 || !validNum(quantityTons,0.01,5000000))
    return fail(res,400,"A valid receipt ID and quantity (maximum 2 decimal places) are required.");
  const client=await pool.connect();
  try {
    await client.query("BEGIN");
    const stock=await client.query("SELECT * FROM warehouse_receipts WHERE id=$1 FOR UPDATE",[receiptId]);
    if(!stock.rowCount) { await client.query("ROLLBACK"); return fail(res,404,"Receipt not found."); }
    const batch=stock.rows[0];
    if(batch.status!=="AVAILABLE" || Number(batch.available_tons)<quantityTons) {
      await client.query("ROLLBACK"); return fail(res,409,"Insufficient or unavailable stock.");
    }
    const sale=await client.query(
      "INSERT INTO grain_sales(receipt_id,buyer_id,quantity_bought_tons,total_price) VALUES($1,$2,$3,ROUND($3::numeric * $4::numeric,2)) RETURNING *",
      [receiptId,req.user.id,quantityTons,batch.price_per_ton]
    );
    const remaining=await client.query(
      "UPDATE warehouse_receipts SET available_tons=available_tons-$1::numeric,status=CASE WHEN available_tons-$1::numeric=0 THEN 'SOLD' ELSE 'AVAILABLE' END WHERE id=$2 RETURNING *",
      [quantityTons,receiptId]
    );
    await client.query("COMMIT");
    res.status(201).json({success:true,sale:{id:Number(sale.rows[0].id),totalPrice:Number(sale.rows[0].total_price),quantityTons},receipt:toPublic(remaining.rows[0])});
  } catch(err){await client.query("ROLLBACK");next(err);}
  finally{client.release();}
});
app.get("/api/v1/sales/history",auth,role("BUYER"),async(req,res,next)=>{
  try {
    const r=await pool.query("SELECT s.*,r.receipt_code,r.commodity_name FROM grain_sales s JOIN warehouse_receipts r ON r.id=s.receipt_id WHERE s.buyer_id=$1 ORDER BY s.purchased_at DESC",[req.user.id]);
    res.json({success:true,sales:r.rows.map(row=>({id:Number(row.id),receiptId:Number(row.receipt_id),receiptCode:row.receipt_code,commodity:row.commodity_name,quantityTons:Number(row.quantity_bought_tons),totalPrice:Number(row.total_price),purchasedAt:row.purchased_at}))});
  } catch(err){next(err);}
});
app.use((_req,res)=>fail(res,404,"Endpoint not found."));
app.use((err,req,res,next)=>{
  console.error(err);
  if(err.type==="entity.parse.failed") return fail(res,400,"Malformed JSON body.");
  fail(res,500,"Unexpected server error.");
});
if(require.main===module) app.listen(PORT,()=>console.log("AgroVault API listening on "+PORT));
module.exports={app,pool};
