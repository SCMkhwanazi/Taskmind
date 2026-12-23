const {
    checkNoteOwnership,
    createTask,
    getTasksByUser,
    updateTaskStatus
} = require("../models/Task");

// Get all tasks
const getTasks = async (req, res) => {
    try {
        const userId = req.user.id;

        const tasks = await getTasksByUser(userId);

        return res.status(200).json({
            success: true,
            tasks
        });

    } catch (error) {
        console.error("Get tasks error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve tasks."
        });
    }
};

// Create a task
const addTask = async (req, res) => {
    try {
        const userId = req.user.id;

        const {
            noteId,
            projectId,
            title,
            description,
            owner,
            dueDate,
            dueDateSource,
            priority
        } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Task title is required."
            });
        }

        // Validate note ownership
        let note = null;

        if (noteId) {
            note = await checkNoteOwnership(noteId, userId);

            if (!note) {
                return res.status(404).json({
                    success: false,
                    message: "Note not found."
                });
            }
        }

        // Validate project ownership
        let finalProjectId = projectId || null;

        if (finalProjectId) {
            const [projectRows] = await require("../config/database").query(
                `SELECT id FROM projects
                 WHERE id = ? AND user_id = ?`,
                [finalProjectId, userId]
            );

            if (projectRows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Project not found."
                });
            }
        } else if (note) {
            // Use the note's project when no project is selected
            finalProjectId = note.project_id;
        }

        const validPriorities = [
            "low",
            "medium",
            "high",
            "urgent"
        ];

        const validDateSources = [
            "explicit",
            "inferred",
            "none"
        ];

        const safePriority = validPriorities.includes(priority)
            ? priority
            : "medium";

        const safeDateSource = validDateSources.includes(dueDateSource)
            ? dueDateSource
            : "none";

        const safeDueDate = dueDate || null;

        if (
            safeDueDate &&
            !/^\d{4}-\d{2}-\d{2}$/.test(safeDueDate)
        ) {
            return res.status(400).json({
                success: false,
                message: "Due date must use YYYY-MM-DD format."
            });
        }

        const taskId = await createTask(
            userId,
            noteId || null,
            finalProjectId,
            title.trim(),
            description,
            owner,
            safeDueDate,
            safeDateSource,
            safePriority
        );

        return res.status(201).json({
            success: true,
            message: "Task created successfully.",
            taskId
        });

    } catch (error) {
        console.error("Create task error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create task."
        });
    }
};

const changeTaskStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const taskId = req.params.id;

        const allowedStatuses = [
            "pending",
            "in_progress",
            "completed"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task status."
            });
        }

        const updated = await updateTaskStatus(
            taskId,
            req.user.id,
            status
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Task not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task status updated successfully."
        });

    } catch (error) {
        console.error("Change task status error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update task status."
        });
    }
};

module.exports = {
    getTasks,
    addTask,
    changeTaskStatus
};
