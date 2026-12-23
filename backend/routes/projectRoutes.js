const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    addProject,
    getProjects,
    getProject,
    editProject,
    removeProject
} = require("../controllers/projectController");

router.post("/", protect, addProject);
router.get("/", protect, getProjects);
router.get("/:id", protect, getProject);
router.put("/:id", protect, editProject);
router.delete("/:id", protect, removeProject);

module.exports = router;
