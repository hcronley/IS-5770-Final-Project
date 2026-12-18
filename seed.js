require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { Client } = require("pg");

(async () => {
    const client = new Client({
        host: process.env.DB_HOST,
        port: 5432,
        user: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE,
        ssl: { rejectUnauthorized: false },
    });
    await client.connect();
    await client.query(fs.readFileSync(path.join(__dirname, "seed.sql"), "utf8"));
    await client.end();
    console.log("Seeded!");
})().catch(err => {
    console.error(err.message);
    process.exit(1);
});