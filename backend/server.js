require("dotenv").config();
const app = require("./app");
const { pool } = require("./db");

const PORT = Number(process.env.PORT || 5000);

if (require.main === module) {
  app.listen(PORT, () => console.log("AgroVault API listening on " + PORT));
}

module.exports = { app, pool };
