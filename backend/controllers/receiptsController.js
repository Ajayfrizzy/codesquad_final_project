const crypto = require("node:crypto");
const { pool } = require("../db");
const { fail, isText, validNum, commodities } = require("../utils/validation");
const { toPublic } = require("../utils/receipt");

const intake = async(req,res,next)=>{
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
};

const available = async(_req,res,next)=>{
  try {
    const r=await pool.query("SELECT * FROM warehouse_receipts WHERE status='AVAILABLE' AND available_tons>0 ORDER BY created_at DESC");
    res.json({success:true,batches:r.rows.map(toPublic)});
  } catch(err){next(err);}
};

const getReceipt = async(req,res,next)=>{
  try {
    if(!/^\d+$/.test(req.params.id)) return fail(res,400,"Invalid receipt ID.");
    const r=await pool.query("SELECT * FROM warehouse_receipts WHERE id=$1",[req.params.id]);
    if(!r.rowCount) return fail(res,404,"Receipt not found.");
    res.json({success:true,receipt:toPublic(r.rows[0])});
  } catch(err){next(err);}
};

const listForSale = async(req,res,next)=>{
  try {
    const price=req.body?.pricePerTon;
    if(!validNum(price,0.01,100000000)) return fail(res,400,"Enter a valid price per ton.");
    if(!/^\d+$/.test(req.params.id)) return fail(res,400,"Invalid receipt ID.");
    const r=await pool.query("UPDATE warehouse_receipts SET status='AVAILABLE',price_per_ton=$1 WHERE id=$2 AND status='UNLISTED' AND available_tons>0 RETURNING *",[price,req.params.id]);
    if(!r.rowCount) return fail(res,409,"Receipt cannot be listed.");
    res.json({success:true,receipt:toPublic(r.rows[0])});
  } catch(err){next(err);}
};

module.exports = { intake, available, getReceipt, listForSale };
