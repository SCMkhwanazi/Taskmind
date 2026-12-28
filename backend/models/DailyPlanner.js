const db = require("../config/database");

// Get tasks planned for a specific date
const getPlannerTasksByDate = async (userId, plannedDate) => {
    const [rows] = await db.query(
        `SELECT
            t.*,
            p.name AS project_name,
            CASE
                WHEN t.due_date = ? THEN 'due_date'
                ELSE 'scheduled'
            END AS planner_source,
            COALESCE(d.sort_order, 0) AS sort_order
         FROM tasks t
         LEFT JOIN projects p
            ON t.project_id = p.id
         LEFT JOIN daily_planner_items d
            ON d.task_id = t.id
            AND d.user_id = t.user_id
            AND d.planned_date = ?
         WHERE t.user_id = ?
            AND (
                t.due_date = ?
                OR d.id IS NOT NULL
            )
         ORDER BY sort_order ASC, t.created_at ASC`,
        [plannedDate, plannedDate, userId, plannedDate]
    );

    return rows;
};

// Schedule an existing task that has no due date
const scheduleTask = async (userId, taskId, plannedDate) => {
    const [tasks] = await db.query(
        `SELECT id, due_date
         FROM tasks
         WHERE id = ? AND user_id = ?`,
        [taskId, userId]
    );

    if (tasks.length === 0) {
        return { error: "Task not found." };
    }

    if (tasks[0].due_date) {
        return {
            error: "This task already has a due date and is automatically placed in the planner."
        };
    }

    const [existing] = await db.query(
        `SELECT id
         FROM daily_planner_items
         WHERE user_id = ?
            AND task_id = ?
            AND planned_date = ?`,
        [userId, taskId, plannedDate]
    );

    if (existing.length > 0) {
        return { error: "This task is already scheduled for that day." };
    }

    const [result] = await db.query(
        `INSERT INTO daily_planner_items
            (user_id, task_id, planned_date)
         VALUES (?, ?, ?)`,
        [userId, taskId, plannedDate]
    );

    return {
        id: result.insertId
    };
};

module.exports = {
    getPlannerTasksByDate,
    scheduleTask
};
