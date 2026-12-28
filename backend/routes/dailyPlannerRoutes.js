const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    getDailyPlanner,
    addPlannerTask
} = require("../controllers/dailyPlannerController");

router.get("/", protect, getDailyPlanner);
router.post("/", protect, addPlannerTask);

module.exports = router;
