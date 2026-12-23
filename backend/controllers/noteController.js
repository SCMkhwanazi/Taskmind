const {
    checkProjectOwnership,
    createNote,
    getNotesByUser,
    getNoteById,
    updateNote,
    deleteNote
} = require("../models/Note");

const { processNote } = require("../services/aiService");
const { saveNoteSummary } = require("../models/Note");

// Create note
const addNote = async (req, res) => {
    try {
        const userId = req.user.id;

        const {
            title,
            originalContent,
            projectId
        } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Note title is required."
            });
        }

        if (!originalContent || !originalContent.trim()) {
            return res.status(400).json({
                success: false,
                message: "Note content is required."
            });
        }

        if (
            projectId !== undefined &&
            projectId !== null &&
            projectId !== "" &&
            !Number.isInteger(Number(projectId))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid project selection."
            });
        }

        const selectedProjectId = projectId || null;

        if (
            selectedProjectId &&
            !(await checkProjectOwnership(selectedProjectId, userId))
        ) {
            return res.status(404).json({
                success: false,
                message: "Selected project was not found."
            });
        }

        const noteId = await createNote(
            userId,
            selectedProjectId,
            title.trim(),
            originalContent.trim()
        );

        res.status(201).json({
            success: true,
            message: "Note created successfully.",
            noteId
        });

    } catch (error) {
        console.error("Create note error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to create note."
        });
    }
};

// Get all notes
const getNotes = async (req, res) => {
    try {
        const notes = await getNotesByUser(req.user.id);

        res.status(200).json({
            success: true,
            notes
        });

    } catch (error) {
        console.error("Get notes error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve notes."
        });
    }
};

// Get one note
const getNote = async (req, res) => {
    try {
        const note = await getNoteById(
            req.params.id,
            req.user.id
        );

        if (!note) {
            return res.status(404).json({
                success: false,
                message: "Note not found."
            });
        }

        res.status(200).json({
            success: true,
            note
        });

    } catch (error) {
        console.error("Get note error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve note."
        });
    }
};

// Update note
const editNote = async (req, res) => {
    try {
        const userId = req.user.id;

        const {
            title,
            originalContent,
            projectId
        } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Note title is required."
            });
        }

        if (!originalContent || !originalContent.trim()) {
            return res.status(400).json({
                success: false,
                message: "Note content is required."
            });
        }

        if (
            projectId !== undefined &&
            projectId !== null &&
            projectId !== "" &&
            !Number.isInteger(Number(projectId))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid project selection."
            });
        }

        const selectedProjectId = projectId || null;

        if (
            selectedProjectId &&
            !(await checkProjectOwnership(selectedProjectId, userId))
        ) {
            return res.status(404).json({
                success: false,
                message: "Selected project was not found."
            });
        }

        const affectedRows = await updateNote(
            req.params.id,
            userId,
            selectedProjectId,
            title.trim(),
            originalContent.trim()
        );

        if (!affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Note not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Note updated successfully."
        });

    } catch (error) {
        console.error("Update note error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update note."
        });
    }
};

// Delete note
const removeNote = async (req, res) => {
    try {
        const affectedRows = await deleteNote(
            req.params.id,
            req.user.id
        );

        if (!affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Note not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Note deleted successfully."
        });

    } catch (error) {
        console.error("Delete note error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete note."
        });
    }
};

// Generate AI summary and extract action items
const generateNoteAI = async (req, res) => {
    try {
        const noteId = Number(req.params.id);
        const userId = req.user.id;

        if (!Number.isInteger(noteId) || noteId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid note ID."
            });
        }

        // Find note belonging to logged-in user
        const note = await getNoteById(noteId, userId);

        if (!note) {
            return res.status(404).json({
                success: false,
                message: "Note not found."
            });
        }

        if (!note.original_content?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Note content cannot be empty."
            });
        }

        // Use the note creation date as the reference date
        const referenceDate = new Date(note.created_at)
            .toISOString()
            .slice(0, 10);

        // Process note using Gemini
        const aiResult = await processNote(
            note.original_content,
            referenceDate
        );

        // Save only the summary.
        // Tasks will be reviewed before being saved separately.
        await saveNoteSummary(
            noteId,
            userId,
            aiResult.summary
        );

        return res.status(200).json({
            success: true,
            message: "Note processed successfully.",
            summary: aiResult.summary,
            actionItems: aiResult.actionItems
        });

    } catch (error) {
        console.error("AI note processing error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to process note with AI. Please try again."
        });
    }
};

module.exports = {
    addNote,
    getNotes,
    getNote,
    editNote,
    removeNote,
    generateNoteAI
};
