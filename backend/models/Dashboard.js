const db = require("../config/database");

const getDashboardStats = async (userId) => {
    const [rows] = await db.query(
        `SELECT
            (SELECT COUNT(*)
             FROM notes
             WHERE user_id = ?) AS totalNotes,

            (SELECT COUNT(*)
             FROM tasks
             WHERE user_id = ?
             AND status IN ('pending', 'in_progress')) AS pendingTasks,

            (SELECT COUNT(*)
             FROM tasks
             WHERE user_id = ?
             AND status = 'completed') AS completedTasks,

            (SELECT COUNT(*)
             FROM tasks
             WHERE user_id = ?
             AND status != 'completed'
             AND due_date IS NOT NULL
             AND due_date < NOW()) AS overdueTasks`,
        [userId, userId, userId, userId]
    );

    return rows[0];
};

const getRecentNotes = async (userId) => {
    const [rows] = await db.query(
        `SELECT id, title, summary, created_at
         FROM notes
         WHERE user_id = ?
         ORDER BY created_at DESC
         LIMIT 5`,
        [userId]
    );

    return rows;
};

const getUpcomingTasks = async (userId) => {
    const [rows] = await db.query(
        `SELECT id, title, owner, due_date, priority, status
         FROM tasks
         WHERE user_id = ?
         AND status != 'completed'
         AND (due_date IS NULL OR due_date >= NOW())
         ORDER BY
            CASE WHEN due_date IS NULL THEN 1 ELSE 0 END,
            due_date ASC
         LIMIT 5`,
        [userId]
    );

    return rows;
};

module.exports = {
    getDashboardStats,
    getRecentNotes,
    getUpcomingTasks
};
