require("dotenv").config();

const fs = require("node:fs");
const { Client } = require("pg");

const databaseUrl = new URL(process.env.DATABASE_URL);

databaseUrl.searchParams.delete("sslmode");

const client = new Client({
  connectionString: databaseUrl.toString(),
  ssl: {
    ca: fs.readFileSync("rumpty-ca.crt", "utf8"),
    rejectUnauthorized: true,
  },
});

async function initializeDatabase() {
  try {
    await client.connect();

    console.log("Connected to PostgreSQL");

    const schema = fs.readFileSync("schema.sql", "utf8");

    await client.query(schema);

    console.log("Database schema initialized successfully");
  } catch (error) {
    console.error("Database error:", error.message);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

initializeDatabase();