const { Pool } = require("pg");
const fs = require("fs");
const path = require("path");
const { databaseUrl } = require("../config/env");

const caPath = path.join(
    __dirname,
    "../../certs/ca.pem"
);

let caCert = null;

if (process.env.DB_CA_CERT) {
    caCert = process.env.DB_CA_CERT;
} else if (fs.existsSync(caPath)) {
    try {
        caCert = fs.readFileSync(caPath, "utf-8");
    } catch (e) {
        console.warn("Could not read ca.pem certificate file:", e.message);
    }
}

const sslConfig = caCert
    ? { rejectUnauthorized: true, ca: caCert }
    : { rejectUnauthorized: false };

const pool = new Pool({
    connectionString: databaseUrl,
    ssl: sslConfig
});

async function query(text, params) {
    return pool.query(text, params);
}

async function testConnection() {
    const client = await pool.connect();

    try {
        await client.query("SELECT NOW()");
        console.log("PostgreSQL connected");
    } finally {
        client.release();
    }
}

module.exports = {
    pool,
    query,
    testConnection
};