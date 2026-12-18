const { pool } = require("../db");
const { commodities } = require("../utils/validation");

const home =  (_req, res) => res.send("AgroVault API");

const health =  async (_req, res, next) => {
  try { await pool.query("SELECT 1"); res.json({ status: "ok", database: "connected" }); }
  catch (err) { next(err); }
};

const listCommodities =  (_req, res) => res.json({ success: true, commodities });

const warehouseMetrics =  async (_req, res, next) => {
  try {
    const r = await pool.query("SELECT COALESCE(SUM(available_tons),0)::text AS utilized FROM warehouse_receipts WHERE status <> 'SOLD'");
    res.json({ facilityName: "AgroVault Main Warehouse", totalCapacityTons: 5000, utilizedCapacityTons: Number(r.rows[0].utilized) });
  } catch (err) { next(err); }
};

module.exports = { home, health, listCommodities, warehouseMetrics };
