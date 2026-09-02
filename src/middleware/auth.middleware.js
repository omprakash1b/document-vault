const { verifyToken } = require("../utils/jwt");
const { findUserById } = require("../services/auth.service");

async function authenticate(req, res, next) {

    const token =
        req.cookies?.token;

    if (!token) {
        return res.status(401).json({
            message: "Authentication required"
        });
    }

    try {

        const decoded =
            verifyToken(token);

        const user =
            await findUserById(decoded.userId);

        if (!user) {
            res.clearCookie("token");
            return res.status(401).json({
                message: "User account not found"
            });
        }

        if (user.is_blocked) {
            res.clearCookie("token");
            return res.status(403).json({
                message: "Your account has been blocked by an administrator."
            });
        }

        req.user = {
            userId: user.id,
            email: user.email,
            isAdmin: Boolean(user.is_admin)
        };

        next();

    } catch (error) {

        res.clearCookie("token");

        return res.status(401).json({
            message: "Session expired"
        });
    }
}

module.exports = authenticate;