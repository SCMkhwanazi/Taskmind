const db = require("../config/database");

const testConnection = async (req, res) => {
    try {
        const [result] = await db.query("SELECT 1 AS connection");

        res.status(200).json({
            success: true,
            message: "TaskMind backend and database connected successfully!",
            database: result
        });

    } catch (error) {
        console.error("Database error:", error);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
};

module.exports = {
    testConnection
};