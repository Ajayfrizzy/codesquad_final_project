const crypto = require("node:crypto");
const { pool } = require("../db");
const { fail } = require("../utils/validation");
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
module.exports = { auth, role };
