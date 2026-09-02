const express = require("express");

const {
    register,
    login,
    logout,
    me,
    forgotPassword,
    resetPassword
} = require(
    "../controllers/auth.controller"
);

const authenticate =
    require(
        "../middleware/auth.middleware"
    );

const router =
    express.Router();


router.post(
    "/register",
    register
);


router.post(
    "/login",
    login
);


router.post(
    "/logout",
    logout
);


router.get(
    "/me",
    authenticate,
    me
);


router.post(
    "/forgot-password",
    forgotPassword
);


router.post(
    "/reset-password",
    resetPassword
);


module.exports = router;