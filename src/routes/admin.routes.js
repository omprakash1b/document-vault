const express = require("express");

const authenticate =
    require("../middleware/auth.middleware");

const { requireAdmin } =
    require("../middleware/admin.middleware");

const {
    listUsers,
    setBlockStatus,
    setAdminRole,
    deleteUser,
    getStats
} = require("../controllers/admin.controller");

const router =
    express.Router();

router.use(authenticate);
router.use(requireAdmin);

router.get("/stats", getStats);
router.get("/users", listUsers);
router.patch("/users/:id/block", setBlockStatus);
router.patch("/users/:id/role", setAdminRole);
router.delete("/users/:id", deleteUser);

module.exports = router;
