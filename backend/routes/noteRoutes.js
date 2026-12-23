const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    addNote,
    getNotes,
    getNote,
    editNote,
    removeNote,
    generateNoteAI
} = require("../controllers/noteController");

router.post("/", protect, addNote);
router.get("/", protect, getNotes);

// AI processing
router.post("/:id/process-ai", protect, generateNoteAI);

router.get("/:id", protect, getNote);
router.put("/:id", protect, editNote);
router.delete("/:id", protect, removeNote);

module.exports = router;