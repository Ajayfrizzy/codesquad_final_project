const router = require("express").Router();
const controller = require("../controllers/receiptsController");
const { auth, role } = require("../middleware/auth");

router.post("/api/v1/receipts/intake", auth,role("WAREHOUSE"),controller.intake);
router.get("/api/v1/receipts/available", controller.available);
router.get("/api/v1/receipts/:id", controller.getReceipt);
router.patch("/api/v1/receipts/:id/list", auth,role("WAREHOUSE"),controller.listForSale);

module.exports = router;
