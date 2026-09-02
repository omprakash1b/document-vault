const {
    createUser,
    findUserByEmail,
    verifyPassword
} = require("../services/auth.service");

const {
    createResetToken,
    findValidResetToken,
    markTokenUsed,
    updateUserPassword
} = require("../services/reset.service");

const {
    sendPasswordResetEmail
} = require("../services/email.service");

const {
    createToken
} = require("../utils/jwt");

const {
    normalizeEmail,
    validateEmail,
    validatePassword
} = require("../utils/validation");


async function register(
    req,
    res,
    next
) {

    try {

        const {
            email,
            password
        } = req.body;

        if (
            !email ||
            !password
        ) {

            return res.status(400).json({
                message:
                    "Email and password are required"
            });
        }

        const normalizedEmail =
            normalizeEmail(email);

        if (
            !validateEmail(
                normalizedEmail
            )
        ) {

            return res.status(400).json({
                message:
                    "Invalid email address"
            });
        }

        if (
            !validatePassword(password)
        ) {

            return res.status(400).json({
                message:
                    "Password must contain at least 8 characters"
            });
        }

        const existingUser =
            await findUserByEmail(
                normalizedEmail
            );

        if (existingUser) {

            return res.status(409).json({
                message:
                    "Account already exists"
            });
        }

        const user =
            await createUser(
                normalizedEmail,
                password
            );

        res.status(201).json({
            message:
                "Account created successfully",

            user: {
                id: user.id,
                email: user.email
            }
        });

    } catch (error) {

        next(error);
    }
}


async function login(
    req,
    res,
    next
) {

    try {

        const {
            email,
            password
        } = req.body;

        if (
            !email ||
            !password
        ) {

            return res.status(400).json({
                message:
                    "Email and password are required"
            });
        }

        const user =
            await findUserByEmail(
                email
            );

        if (!user) {

            return res.status(401).json({
                message:
                    "Invalid credentials"
            });
        }

        if (user.is_blocked) {

            return res.status(403).json({
                message:
                    "Your account has been blocked by an administrator."
            });
        }

        const valid =
            await verifyPassword(
                password,
                user.password_hash
            );

        if (!valid) {

            return res.status(401).json({
                message:
                    "Invalid credentials"
            });
        }

        const token =
            createToken(user);

        res.cookie(
            "token",
            token,
            {
                httpOnly: true,

                secure:
                    process.env.NODE_ENV ===
                    "production",

                sameSite: "lax",

                maxAge:
                    7 *
                    24 *
                    60 *
                    60 *
                    1000
            }
        );

        res.json({
            message:
                "Login successful",
            user: {
                id: user.id,
                email: user.email,
                isAdmin: Boolean(user.is_admin)
            }
        });

    } catch (error) {

        next(error);
    }
}


function logout(
    req,
    res
) {

    res.clearCookie(
        "token"
    );

    res.json({
        message:
            "Logged out successfully"
    });
}


function me(
    req,
    res
) {

    res.json({
        user: {
            id: req.user.userId,
            email: req.user.email,
            isAdmin: Boolean(req.user.isAdmin)
        }
    });
}


async function forgotPassword(
    req,
    res,
    next
) {

    try {

        const { email } = req.body;

        if (!email) {

            return res.status(400).json({
                message:
                    "Email is required"
            });
        }

        const normalizedEmail =
            normalizeEmail(email);



        const user =
            await findUserByEmail(
                normalizedEmail
            );

        if (user) {

            const token =
                await createResetToken(
                    user.id
                );

            await sendPasswordResetEmail(
                user.email,
                token
            );
        }

        res.json({
            message:
                "If an account with that email exists, a reset link has been sent."
        });

    } catch (error) {

        next(error);
    }
}


async function resetPassword(
    req,
    res,
    next
) {

    try {

        const {
            token,
            password
        } = req.body;

        if (!token || !password) {

            return res.status(400).json({
                message:
                    "Token and new password are required"
            });
        }

        if (
            !validatePassword(password)
        ) {

            return res.status(400).json({
                message:
                    "Password must contain at least 8 characters"
            });
        }

        const resetToken =
            await findValidResetToken(token);

        if (!resetToken) {

            return res.status(400).json({
                message:
                    "Invalid or expired reset link"
            });
        }

        await updateUserPassword(
            resetToken.user_id,
            password
        );

        await markTokenUsed(
            resetToken.id
        );

        res.json({
            message:
                "Password has been reset successfully"
        });

    } catch (error) {

        next(error);
    }
}


module.exports = {
    register,
    login,
    logout,
    me,
    forgotPassword,
    resetPassword
};