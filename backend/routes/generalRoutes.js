const router = require("express").Router();
const controller = require("../controllers/generalController");

router.get("/", controller.home);
router.get("/api/v1/health", controller.health);
router.get("/api/v1/commodities", controller.listCommodities);
router.get("/api/v1/warehouse", controller.warehouseMetrics);

module.exports = router;
