
const mysql = require("mysql2");
const fs = require("fs");
require("dotenv").config();

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT),

    ssl: {
        ca: fs.readFileSync(process.env.DB_CA_PATH),
        rejectUnauthorized: true
    },

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

db.getConnection((err, connection) => {
    if (err) {
        console.error("TiDB connection failed:", err.message);
        return;
    }

    console.log("TiDB Cloud connected successfully!");
    connection.release();
});

module.exports = db.promise();
