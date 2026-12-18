const router = require("express").Router();
const controller = require("../controllers/salesController");
const { auth, role } = require("../middleware/auth");

router.post("/api/v1/sales/purchase", auth,role("BUYER"),controller.purchase);
router.get("/api/v1/sales/history", auth,role("BUYER"),controller.history);

module.exports = router;
