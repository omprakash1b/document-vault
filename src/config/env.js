require("dotenv").config();

const required = [
    "DATABASE_URL",
    "JWT_SECRET",
    "B2_ENDPOINT",
    "B2_REGION",
    "B2_BUCKET_NAME",
    "B2_KEY_ID",
    "B2_APPLICATION_KEY"
];

for (const variable of required) {
    if (!process.env[variable]) {
        throw new Error(
            `Missing environment variable: ${variable}`
        );
    }
}

module.exports = {
    port: process.env.PORT || 3000,
    databaseUrl: process.env.DATABASE_URL,
    jwtSecret: process.env.JWT_SECRET,
    nodeEnv: process.env.NODE_ENV || "development",
    appUrl: process.env.APP_URL || `http://localhost:${process.env.PORT || 3000}`,
    adminEmail: process.env.ADMIN_EMAIL ? process.env.ADMIN_EMAIL.toLowerCase().trim() : null,

    b2: {
        endpoint: process.env.B2_ENDPOINT,
        region: process.env.B2_REGION,
        bucketName: process.env.B2_BUCKET_NAME,
        keyId: process.env.B2_KEY_ID,
        applicationKey: process.env.B2_APPLICATION_KEY
    },

    smtp: {
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || "587", 10),
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
        from: process.env.SMTP_FROM || process.env.SMTP_USER
    }
};