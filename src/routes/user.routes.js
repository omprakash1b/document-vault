const express = require("express");

const authenticate =
    require(
        "../middleware/auth.middleware"
    );

const router =
    express.Router();

router.use(authenticate);


router.get(
    "/profile",
    (req, res) => {

        res.json({
            id: req.user.userId,
            email: req.user.email
        });
    }
);


module.exports = router;