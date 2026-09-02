require("./config/env");

const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const {
    port
} = require("./config/env");

const {
    testConnection
} = require("./db/postgres");

const {
    testB2Connection
} = require("./config/b2");

const authRoutes =
    require("./routes/auth.routes");

const documentRoutes =
    require("./routes/document.routes");

const folderRoutes =
    require("./routes/folder.routes");

const userRoutes =
    require("./routes/user.routes");

const adminRoutes =
    require("./routes/admin.routes");

const {
    protectPage,
    protectAdminPage
} = require("./middleware/page.middleware");

const errorHandler =
    require("./middleware/error.middleware");

const app =
    express();

app.set("trust proxy", 1);

app.use(
    helmet({
        contentSecurityPolicy: false
    })
);

app.use(
    cors({
        origin: true,
        credentials: true
    })
);

app.use(
    express.json()
);

app.use(
    express.urlencoded({
        extended: true
    })
);

app.use(
    cookieParser()
);

const apiLimiter =
    rateLimit({
        windowMs:
            15 * 60 * 1000,

        max: 200,

        standardHeaders: true,

        legacyHeaders: false
    });

app.use(
    "/api",
    apiLimiter
);

app.get(
    "/",
    (req, res) => {
        res.sendFile(
            path.join(
                __dirname,
                "../public/index.html"
            )
        );
    }
);

app.get(
    "/login.html",
    (req, res) => {
        res.sendFile(
            path.join(
                __dirname,
                "../public/login.html"
            )
        );
    }
);

app.get(
    "/register.html",
    (req, res) => {
        res.sendFile(
            path.join(
                __dirname,
                "../public/register.html"
            )
        );
    }
);

app.get(
    "/forgot-password.html",
    (req, res) => {
        res.sendFile(
            path.join(
                __dirname,
                "../public/forgot-password.html"
            )
        );
    }
);

app.get(
    "/reset-password.html",
    (req, res) => {
        res.sendFile(
            path.join(
                __dirname,
                "../public/reset-password.html"
            )
        );
    }
);

app.get(
    "/dashboard.html",
    protectPage,
    (req, res) => {
        res.sendFile(
            path.join(
                __dirname,
                "../public/dashboard.html"
            )
        );
    }
);

app.get(
    "/admin.html",
    protectAdminPage,
    (req, res) => {
        res.sendFile(
            path.join(
                __dirname,
                "../public/admin.html"
            )
        );
    }
);

app.use(
    "/css",
    express.static(
        path.join(
            __dirname,
            "../public/css"
        )
    )
);

app.use(
    "/js",
    express.static(
        path.join(
            __dirname,
            "../public/js"
        )
    )
);

app.use(
    "/api/auth",
    authRoutes
);

app.use(
    "/api/documents",
    documentRoutes
);

app.use(
    "/api/folders",
    folderRoutes
);

app.use(
    "/api/user",
    userRoutes
);

app.use(
    "/api/admin",
    adminRoutes
);

app.get(
    "/api/health",
    (req, res) => {
        res.json({
            status: "ok"
        });
    }
);

app.use(
    errorHandler
);

async function start() {
    try {
        await testConnection();
        await testB2Connection();

        app.listen(
            port,
            () => {
                console.log(
                    `Document Vault running at http://localhost:${port}`
                );
            }
        );
    } catch (error) {
        console.error(
            "Database connection failed"
        );
        console.error(error);
        process.exit(1);
    }
}

start();