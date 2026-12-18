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
module.exports = { commodities, fail, isText, validNum };
