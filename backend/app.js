const express = require("express");
const app = express();
const origin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";

app.use(express.json({ limit: "32kb" }));
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.use(require("./routes/generalRoutes"));
app.use(require("./routes/authRoutes"));
app.use(require("./routes/receiptsRoutes"));
app.use(require("./routes/salesRoutes"));

const { notFound, handleError } = require("./middleware/error");
app.use(notFound);
app.use(handleError);
module.exports = app;
