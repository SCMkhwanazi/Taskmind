const db = require("../config/database");

// Check whether a note belongs to the user
const checkNoteOwnership = async (noteId, userId) => {
    if (!noteId) return true;

    const [rows] = await db.query(
        `SELECT id, project_id
         FROM notes
         WHERE id = ? AND user_id = ?`,
        [noteId, userId]
    );

    return rows.length > 0 ? rows[0] : false;
};

// Create a task
const createTask = async (
    userId,
    noteId,
    projectId,
    title,
    description,
    owner,
    dueDate,
    dueDateSource,
    priority
) => {
    const [result] = await db.query(
        `INSERT INTO tasks (
            user_id,
            note_id,
            project_id,
            title,
            description,
            owner,
            due_date,
            due_date_source,
            priority
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            userId,
            noteId || null,
            projectId || null,
            title,
            description || null,
            owner || null,
            dueDate || null,
            dueDateSource || "none",
            priority || "medium"
        ]
    );

    return result.insertId;
};

// Get all tasks belonging to a user
const getTasksByUser = async (userId) => {
    const [rows] = await db.query(
        `SELECT
            t.*,
            n.title AS note_title,
            p.name AS project_name
         FROM tasks t
         LEFT JOIN notes n ON t.note_id = n.id
         LEFT JOIN projects p ON t.project_id = p.id
         WHERE t.user_id = ?
         ORDER BY t.created_at DESC`,
        [userId]
    );

    return rows;
};

const updateTaskStatus = async (taskId, userId, status) => {
    const [result] = await db.query(
        `UPDATE tasks
         SET status = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND user_id = ?`,
        [status, taskId, userId]
    );

    return result.affectedRows > 0;
};

module.exports = {
    checkNoteOwnership,
    createTask,
    getTasksByUser,
    updateTaskStatus
};
