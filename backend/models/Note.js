const db = require("../config/database");

// Check whether a project belongs to the logged-in user
const checkProjectOwnership = async (projectId, userId) => {
    if (!projectId) return true;

    const [rows] = await db.query(
        `SELECT id FROM projects
         WHERE id = ? AND user_id = ?`,
        [projectId, userId]
    );

    return rows.length > 0;
};

// Create a note
const createNote = async (
    userId,
    projectId,
    title,
    originalContent
) => {
    const [result] = await db.query(
        `INSERT INTO notes
         (user_id, project_id, title, original_content)
         VALUES (?, ?, ?, ?)`,
        [userId, projectId || null, title, originalContent]
    );

    return result.insertId;
};

// Get all notes belonging to a user
const getNotesByUser = async (userId) => {
    const [rows] = await db.query(
        `SELECT
            n.id,
            n.title,
            n.original_content,
            n.summary,
            n.project_id,
            n.created_at,
            n.updated_at,
            p.name AS project_name,
            p.color AS project_color
         FROM notes n
         LEFT JOIN projects p ON n.project_id = p.id
         WHERE n.user_id = ?
         ORDER BY n.created_at DESC`,
        [userId]
    );

    return rows;
};

// Get one note
const getNoteById = async (noteId, userId) => {
    const [rows] = await db.query(
        `SELECT
            n.id,
            n.title,
            n.original_content,
            n.summary,
            n.project_id,
            n.created_at,
            n.updated_at,
            p.name AS project_name,
            p.color AS project_color
         FROM notes n
         LEFT JOIN projects p ON n.project_id = p.id
         WHERE n.id = ? AND n.user_id = ?`,
        [noteId, userId]
    );

    return rows[0];
};

// Update a note
const updateNote = async (
    noteId,
    userId,
    projectId,
    title,
    originalContent
) => {
    const [result] = await db.query(
        `UPDATE notes
         SET project_id = ?,
             title = ?,
             original_content = ?,
             summary = NULL
         WHERE id = ? AND user_id = ?`,
        [
            projectId || null,
            title,
            originalContent,
            noteId,
            userId
        ]
    );

    return result.affectedRows;
};

// Delete a note
const deleteNote = async (noteId, userId) => {
    const [result] = await db.query(
        `DELETE FROM notes
         WHERE id = ? AND user_id = ?`,
        [noteId, userId]
    );

    return result.affectedRows;
};

const saveNoteSummary = async (noteId, userId, summary) => {
    const [result] = await db.query(
        `UPDATE notes
         SET summary = ?
         WHERE id = ? AND user_id = ?`,
        [summary, noteId, userId]
    );

    return result.affectedRows;
};

module.exports = {
    checkProjectOwnership,
    createNote,
    getNotesByUser,
    getNoteById,
    updateNote,
    deleteNote,
    saveNoteSummary
};
