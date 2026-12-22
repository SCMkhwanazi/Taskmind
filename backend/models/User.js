const db = require("../config/database");

const createUser = async (fullName, email, password) => {
    const [result] = await db.query(
        `INSERT INTO users (full_name, email, password)
         VALUES (?, ?, ?)`,
        [fullName, email, password]
    );

    return result.insertId;
};

const findUserByEmail = async (email) => {
    const [rows] = await db.query(
        "SELECT * FROM users WHERE email = ?",
        [email]
    );

    return rows[0];
};

const findUserById = async (id) => {
    const [rows] = await db.query(
        `SELECT id, full_name, email, created_at
         FROM users WHERE id = ?`,
        [id]
    );

    return rows[0];
};

module.exports = {
    createUser,
    findUserByEmail,
    findUserById
};
