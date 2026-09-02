const {
    getAllUsers,
    setUserBlockedStatus,
    setUserAdminStatus,
    deleteUserAndData,
    getAdminStats
} = require("../services/admin.service");

async function listUsers(req, res, next) {
    try {
        const users =
            await getAllUsers();

        res.json(users);
    } catch (error) {
        next(error);
    }
}

async function setBlockStatus(req, res, next) {
    try {
        const { id } = req.params;
        const { blocked } = req.body;

        if (typeof blocked !== "boolean") {
            return res.status(400).json({
                message: "Field 'blocked' (boolean) is required"
            });
        }

        if (req.user.userId === id && blocked) {
            return res.status(400).json({
                message: "You cannot block your own admin account"
            });
        }

        const updatedUser =
            await setUserBlockedStatus(id, blocked);

        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            message: blocked
                ? `User ${updatedUser.email} has been blocked`
                : `User ${updatedUser.email} has been unblocked/allowed`,
            user: updatedUser
        });
    } catch (error) {
        next(error);
    }
}

async function setAdminRole(req, res, next) {
    try {
        const { id } = req.params;
        const { isAdmin } = req.body;

        if (typeof isAdmin !== "boolean") {
            return res.status(400).json({
                message: "Field 'isAdmin' (boolean) is required"
            });
        }

        if (req.user.userId === id && !isAdmin) {
            return res.status(400).json({
                message: "You cannot remove your own admin privileges"
            });
        }

        const updatedUser =
            await setUserAdminStatus(id, isAdmin);

        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            message: isAdmin
                ? `User ${updatedUser.email} is now an administrator`
                : `User ${updatedUser.email} admin privileges revoked`,
            user: updatedUser
        });
    } catch (error) {
        next(error);
    }
}

async function deleteUser(req, res, next) {
    try {
        const { id } = req.params;

        if (req.user.userId === id) {
            return res.status(400).json({
                message: "You cannot delete your own admin account"
            });
        }

        const result = await deleteUserAndData(id);

        if (!result.user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            message: `User ${result.user.email} and all their data (${result.deletedFilesCount} file${result.deletedFilesCount === 1 ? '' : 's'}) deleted successfully`,
            user: result.user,
            deletedFilesCount: result.deletedFilesCount
        });
    } catch (error) {
        next(error);
    }
}

async function getStats(req, res, next) {
    try {
        const stats =
            await getAdminStats();

        res.json(stats);
    } catch (error) {
        next(error);
    }
}

module.exports = {
    listUsers,
    setBlockStatus,
    setAdminRole,
    deleteUser,
    getStats
};
