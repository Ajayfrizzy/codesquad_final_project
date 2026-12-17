const express = require("express");
const app = express();
app.use(express.json());

const PORT = 5000;

app.get("/", (req, res) => {
  res.send("Welcome to AgroVault API");
});

app.get("/api/v1/health", (req, res) => {
  res.json({
    status: "ok",
    application: "AgroVault",
    message: "API is running successfully",
  });
});

app.get("/api/v1/warehouse", (req, res) => {
  res.json({
    facilityName: "AgroVault Main Warehouse",
    totalCapacityTons: 5000,
    utilizedCapacityTons: 3420,
  });
});

app.get("/api/v1/commodities", (req, res) => {
  res.status(200).json({
    success: true,
    commodities: ["Yellow Maize", "Soybeans", "Paddy Rice"],
  });
});

/*app.post("/api/v1/receipts/intake", (req, res) => {
  const receiptData = req.body;
  console.log("Received intake:", receiptData);
  res.status(201).json({
    success: true,
    message: "Intake information received successfully",
    data: receiptData,
  });
});*/

app.post("/api/v1/receipts/intake", (req, res) => {
  const { farmerName, commodity, grossWeight, tareWeight } = req.body;
  if (typeof farmerName !== "string" || farmerName.trim() === "") {
    return res.status(400).json({
      success: false,
      message: "Farmer cooperative name is required.",
    });
  }
  if (!allowedCommodities.includes(commodity)) {
    return res.status(400).json({
      success: false,
      message: "Invalid commodity type.",
    });
  }
  //const receiptData = req.body;
  console.log("Received intake:", receiptData);
  res.status(201).json({
    success: true,
    message: "Intake information received successfully",
    data: receiptData,
    receivedAt: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`AgroVault server running on port ${PORT}`);
});
