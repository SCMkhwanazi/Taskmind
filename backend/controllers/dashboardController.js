const {
    getDashboardStats,
    getRecentNotes,
    getUpcomingTasks
} = require("../models/Dashboard");

const getDashboard = async (req, res) => {
    try {
        const userId = req.user.id;

        const [stats, recentNotes, upcomingTasks] = await Promise.all([
            getDashboardStats(userId),
            getRecentNotes(userId),
            getUpcomingTasks(userId)
        ]);

        res.status(200).json({
            success: true,
            stats,
            recentNotes,
            upcomingTasks
        });

    } catch (error) {
        console.error("Dashboard error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load dashboard data."
        });
    }
};

module.exports = { getDashboard };
