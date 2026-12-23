const db = require("../config/database");

const createProject = async (userId, name, description, color) => {
    const [result] = await db.query(
        `INSERT INTO projects (user_id, name, description, color)
         VALUES (?, ?, ?, ?)`,
        [userId, name, description || null, color || "#6366f1"]
    );

    return result.insertId;
};

const getProjectsByUser = async (userId) => {
    const [rows] = await db.query(
        `SELECT
            p.id,
            p.name,
            p.description,
            p.color,
            p.created_at,
            (SELECT COUNT(*)
             FROM notes n
             WHERE n.project_id = p.id
             AND n.user_id = p.user_id) AS total_notes,
            (SELECT COUNT(*)
             FROM tasks t
             WHERE t.project_id = p.id
             AND t.user_id = p.user_id) AS total_tasks
         FROM projects p
         WHERE p.user_id = ?
         ORDER BY p.created_at DESC`,
        [userId]
    );

    return rows;
};

const getProjectById = async (projectId, userId) => {
    const [rows] = await db.query(
        `SELECT id, name, description, color, created_at
         FROM projects
         WHERE id = ? AND user_id = ?`,
        [projectId, userId]
    );

    return rows[0];
};

const updateProject = async (
    projectId,
    userId,
    name,
    description,
    color
) => {
    const [result] = await db.query(
        `UPDATE projects
         SET name = ?, description = ?, color = ?
         WHERE id = ? AND user_id = ?`,
        [name, description || null, color, projectId, userId]
    );

    return result.affectedRows;
};

const deleteProject = async (projectId, userId) => {
    const [result] = await db.query(
        `DELETE FROM projects
         WHERE id = ? AND user_id = ?`,
        [projectId, userId]
    );

    return result.affectedRows;
};

module.exports = {
    createProject,
    getProjectsByUser,
    getProjectById,
    updateProject,
    deleteProject
};
