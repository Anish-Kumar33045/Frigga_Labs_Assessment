const express = require("express");
const { authenticate, authorize } = require("../middleware/auth");
const { getStats } = require("../controllers/adminController");

const router = express.Router();

router.use(authenticate, authorize("ADMIN"));
router.get("/stats", getStats);

module.exports = router;
