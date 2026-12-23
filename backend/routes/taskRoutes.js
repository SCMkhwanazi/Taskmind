const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    getTasks,
    addTask,
    changeTaskStatus
} = require("../controllers/taskController");

router.get("/", protect, getTasks);

router.post("/", protect, addTask);

router.put("/:id/status", protect, changeTaskStatus);

module.exports = router;