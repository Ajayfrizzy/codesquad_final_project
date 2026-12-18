const router = require("express").Router();
const controller = require("../controllers/authController");
const { auth, role } = require("../middleware/auth");

router.post("/api/v1/auth/register", controller.register);
router.post("/api/v1/auth/login", controller.login);
router.get("/api/v1/auth/me", auth,controller.me);
router.post("/api/v1/auth/logout", auth,controller.logout);

module.exports = router;
