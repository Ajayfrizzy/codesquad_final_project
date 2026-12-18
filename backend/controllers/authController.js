const crypto = require("node:crypto");
const { pool } = require("../db");
const { fail, isText } = require("../utils/validation");
const { passwordHash } = require("../utils/password");

const register =  async (req, res, next) => {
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
};

const login =  async (req, res, next) => {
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
};

const me = (req,res)=>res.json({success:true,user:req.user});

const logout = async(req,res,next)=>{
  try { await pool.query("DELETE FROM sessions WHERE token_hash=$1",[req.tokenHash]);res.json({success:true}); }
  catch(err){ next(err); }
};

module.exports = { register, login, me, logout };
