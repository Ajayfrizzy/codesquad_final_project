require("dotenv").config();
const { Pool } = require("pg");
const { scrypt: scryptCallback, randomBytes } = require("node:crypto");
const { promisify } = require("node:util");
const scrypt=promisify(scryptCallback);
(async()=>{
  const {WAREHOUSE_EMAIL,WAREHOUSE_PASSWORD,WAREHOUSE_NAME,DATABASE_URL}=process.env;
  if(!WAREHOUSE_EMAIL || !WAREHOUSE_PASSWORD || WAREHOUSE_PASSWORD.length<8 || !DATABASE_URL) throw Error("Set DATABASE_URL, WAREHOUSE_EMAIL, WAREHOUSE_PASSWORD (8+ characters).");
  const pool=new Pool({connectionString:DATABASE_URL});
  try{
    const salt=randomBytes(16).toString("hex");
    const hash=(await scrypt(WAREHOUSE_PASSWORD,salt,64)).toString("hex");
    await pool.query("INSERT INTO users(name,email,password_salt,password_hash,role) VALUES($1,$2,$3,$4,'WAREHOUSE') ON CONFLICT(email) DO UPDATE SET name=EXCLUDED.name,password_salt=EXCLUDED.password_salt,password_hash=EXCLUDED.password_hash,role='WAREHOUSE'",[WAREHOUSE_NAME||"Warehouse Manager",WAREHOUSE_EMAIL.toLowerCase(),salt,hash]);
    console.log("Warehouse manager account provisioned.");
  } finally{await pool.end();}
})().catch(err=>{console.error(err.message);process.exitCode=1});
