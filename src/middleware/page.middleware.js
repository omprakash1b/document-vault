const { verifyToken } = require("../utils/jwt");
const { findUserById } = require("../services/auth.service");

async function protectPage(req, res, next) {

    const token =
        req.cookies?.token;

    if (!token) {
        return res.redirect("/login.html");
    }

    try {

        const decoded =
            verifyToken(token);

        const user =
            await findUserById(decoded.userId);

        if (!user || user.is_blocked) {
            res.clearCookie("token");
            return res.redirect("/login.html?blocked=true");
        }

        req.user = {
            userId: user.id,
            email: user.email,
            isAdmin: Boolean(user.is_admin)
        };

        next();

    } catch (error) {

        res.clearCookie("token");

        return res.redirect("/login.html");
    }
}

async function protectAdminPage(req, res, next) {

    const token =
        req.cookies?.token;

    if (!token) {
        return res.redirect("/login.html");
    }

    try {

        const decoded =
            verifyToken(token);

        const user =
            await findUserById(decoded.userId);

        if (!user || user.is_blocked) {
            res.clearCookie("token");
            return res.redirect("/login.html?blocked=true");
        }

        if (!user.is_admin) {
            return res.redirect("/dashboard.html");
        }

        req.user = {
            userId: user.id,
            email: user.email,
            isAdmin: true
        };

        next();

    } catch (error) {

        res.clearCookie("token");

        return res.redirect("/login.html");
    }
}

module.exports = {
    protectPage,
    protectAdminPage
};