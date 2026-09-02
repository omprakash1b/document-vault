const jwt = require("jsonwebtoken");
const { jwtSecret } = require("../config/env");

function createToken(user) {
    return jwt.sign(
        {
            userId: user.id,
            email: user.email,
            isAdmin: Boolean(user.is_admin)
        },
        jwtSecret,
        {
            expiresIn: "7d"
        }
    );
}

function verifyToken(token) {
    return jwt.verify(
        token,
        jwtSecret
    );
}

module.exports = {
    createToken,
    verifyToken
};