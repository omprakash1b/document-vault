const {
    query
} = require("../db/postgres");


async function createDocument(data) {

    const result =
        await query(
            `
            INSERT INTO documents
            (
                user_id,
                folder_id,
                name,
                storage_key,
                mime_type,
                size
            )
            VALUES
            (
                $1,
                $2,
                $3,
                $4,
                $5,
                $6
            )
            RETURNING *
            `,
            [
                data.userId,
                data.folderId || null,
                data.name,
                data.storageKey,
                data.mimeType,
                data.size
            ]
        );

    return result.rows[0];
}


async function getUserDocuments(
    userId
) {

    const result =
        await query(
            `
            SELECT
                id,
                name,
                mime_type,
                size,
                folder_id,
                created_at,
                updated_at
            FROM documents
            WHERE user_id = $1
            ORDER BY created_at DESC
            `,
            [userId]
        );

    return result.rows;
}


async function getDocument(
    documentId,
    userId
) {

    const result =
        await query(
            `
            SELECT *
            FROM documents
            WHERE id = $1
            AND user_id = $2
            `,
            [
                documentId,
                userId
            ]
        );

    return result.rows[0] || null;
}


async function removeDocument(
    documentId,
    userId
) {

    const result =
        await query(
            `
            DELETE FROM documents
            WHERE id = $1
            AND user_id = $2
            RETURNING *
            `,
            [
                documentId,
                userId
            ]
        );

    return result.rows[0] || null;
}


module.exports = {
    createDocument,
    getUserDocuments,
    getDocument,
    removeDocument
};