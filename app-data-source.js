const { DataSource } = require("typeorm");
const path = require("path");

const postgreSQL = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST,
    port: 5432,
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    ssl: { rejectUnauthorized: false },
    synchronize: true,
    // Every EntitySchema in /entities gets loaded
    entities: [path.join(__dirname, "entities", "*.entities.js")],
})

module.exports = postgreSQL;
