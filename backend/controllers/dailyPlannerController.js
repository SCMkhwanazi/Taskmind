const {
    getPlannerTasksByDate,
    scheduleTask
} = require("../models/DailyPlanner");


const isValidDate = (date) => {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const [year, month, day] = date.split("-").map(Number);

    const parsed = new Date(Date.UTC(year, month - 1, day));

    return (
        parsed.getUTCFullYear() === year &&
        parsed.getUTCMonth() === month - 1 &&
        parsed.getUTCDate() === day
    );
};


// GET planner tasks for a selected date
const getDailyPlanner = async (req, res) => {
    try {
        const { date } = req.query;

        if (!date || !isValidDate(date)) {
            return res.status(400).json({
                success: false,
                message: "A valid date in YYYY-MM-DD format is required."
            });
        }

        const tasks = await getPlannerTasksByDate(
            req.user.id,
            date
        );

        return res.status(200).json({
            success: true,
            date,
            tasks
        });
    } catch (error) {
        console.error("Get Daily Planner Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve planner tasks."
        });
    }
};

// POST schedule an existing task
const addPlannerTask = async (req, res) => {
    try {
        const { taskId, plannedDate } = req.body;

        if (!taskId || !Number.isInteger(Number(taskId)) ||
            Number(taskId) <= 0) {
            return res.status(400).json({
                success: false,
                message: "A valid task ID is required."
            });
        }

        if (!plannedDate || !isValidDate(plannedDate)) {
            return res.status(400).json({
                success: false,
                message: "A valid planned date in YYYY-MM-DD format is required."
            });
        }

        const result = await scheduleTask(
            req.user.id,
            Number(taskId),
            plannedDate
        );

        if (result.error) {
            return res.status(400).json({
                success: false,
                message: result.error
            });
        }

        return res.status(201).json({
            success: true,
            message: "Task added to your Daily Planner.",
            plannerItemId: result.id
        });
    } catch (error) {
        console.error("Add Planner Task Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to schedule task."
        });
    }
};

module.exports = {
    getDailyPlanner,
    addPlannerTask
};
