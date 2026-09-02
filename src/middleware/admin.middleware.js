const authenticate = require("./auth.middleware");

function requireAdmin(req, res, next) {

    if (!req.user || !req.user.isAdmin) {
        return res.status(403).json({
            message: "Access denied: Administrator privileges required"
        });
    }

    next();
}

module.exports = {
    requireAdmin
};
