const { query } = require("../db/postgres");
const { deleteMultipleFiles, getBucketUsage } = require("./b2.service");

async function getAllUsers() {
    const result = await query(`
        SELECT 
            u.id,
            u.email,
            u.is_admin,
            u.is_blocked,
            u.created_at,
            COUNT(d.id)::int AS document_count,
            COALESCE(SUM(d.size), 0)::bigint AS storage_bytes
        FROM users u
        LEFT JOIN documents d ON d.user_id = u.id
        GROUP BY u.id
        ORDER BY u.created_at DESC
    `);

    return result.rows;
}

async function setUserBlockedStatus(userId, isBlocked) {
    const result = await query(
        `
        UPDATE users
        SET is_blocked = $2
        WHERE id = $1
        RETURNING id, email, is_admin, is_blocked, created_at
        `,
        [userId, isBlocked]
    );

    return result.rows[0] || null;
}

async function setUserAdminStatus(userId, isAdmin) {
    const result = await query(
        `
        UPDATE users
        SET is_admin = $2
        WHERE id = $1
        RETURNING id, email, is_admin, is_blocked, created_at
        `,
        [userId, isAdmin]
    );

    return result.rows[0] || null;
}

async function deleteUserAndData(userId) {
    const docResult = await query(
        `
        SELECT storage_key
        FROM documents
        WHERE user_id = $1
        `,
        [userId]
    );

    const keys = docResult.rows
        .map(row => row.storage_key)
        .filter(Boolean);

    if (keys.length > 0) {
        try {
            await deleteMultipleFiles(keys);
        } catch (b2Error) {
            console.error("Failed to delete user files from Backblaze B2:", b2Error.message);
        }
    }

    const deleteResult = await query(
        `
        DELETE FROM users
        WHERE id = $1
        RETURNING id, email
        `,
        [userId]
    );

    return {
        user: deleteResult.rows[0] || null,
        deletedFilesCount: keys.length
    };
}

async function getAdminStats() {
    const dbResult = await query(`
        SELECT
            COUNT(*)::int AS total_users,
            COUNT(*) FILTER (WHERE is_blocked = false)::int AS active_users,
            COUNT(*) FILTER (WHERE is_blocked = true)::int AS blocked_users,
            COUNT(*) FILTER (WHERE is_admin = true)::int AS admin_users,
            COALESCE((SELECT COUNT(*)::int FROM documents), 0) AS total_documents,
            COALESCE((SELECT SUM(size)::bigint FROM documents), 0) AS tracked_document_bytes,
            pg_database_size(current_database())::bigint AS aiven_db_bytes,
            pg_size_pretty(pg_database_size(current_database())) AS aiven_db_size
        FROM users
    `);

    const stats = dbResult.rows[0] || {
        total_users: 0,
        active_users: 0,
        blocked_users: 0,
        admin_users: 0,
        total_documents: 0,
        tracked_document_bytes: 0,
        aiven_db_bytes: 0,
        aiven_db_size: "0 MB"
    };

    let b2Usage = { totalBytes: 0, totalObjects: 0 };
    try {
        b2Usage = await getBucketUsage();
    } catch (err) {
        console.error("B2 bucket usage error:", err.message);
    }

    return {
        ...stats,
        b2_bytes: b2Usage.totalBytes,
        b2_objects: b2Usage.totalObjects
    };
}

module.exports = {
    getAllUsers,
    setUserBlockedStatus,
    setUserAdminStatus,
    deleteUserAndData,
    getAdminStats
};
