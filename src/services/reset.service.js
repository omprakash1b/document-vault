const crypto = require("crypto");
const bcrypt = require("bcrypt");

const {
    query
} = require("../db/postgres");


async function createResetToken(userId) {

    await query(
        `
        UPDATE password_reset_tokens
        SET used = TRUE
        WHERE user_id = $1
        AND used = FALSE
        `,
        [userId]
    );

    const token =
        crypto.randomBytes(32).toString("hex");

    const tokenHash =
        crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

    const expiresAt =
        new Date(Date.now() + 60 * 60 * 1000);

    await query(
        `
        INSERT INTO password_reset_tokens
        (
            user_id,
            token_hash,
            expires_at
        )
        VALUES ($1, $2, $3)
        `,
        [userId, tokenHash, expiresAt]
    );

    return token;
}


async function findValidResetToken(token) {

    const tokenHash =
        crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

    const result =
        await query(
            `
            SELECT
                prt.id,
                prt.user_id,
                prt.expires_at,
                u.email
            FROM password_reset_tokens prt
            JOIN users u
                ON u.id = prt.user_id
            WHERE prt.token_hash = $1
            AND prt.used = FALSE
            AND prt.expires_at > NOW()
            `,
            [tokenHash]
        );

    return result.rows[0] || null;
}


async function markTokenUsed(tokenId) {

    await query(
        `
        UPDATE password_reset_tokens
        SET used = TRUE
        WHERE id = $1
        `,
        [tokenId]
    );
}


async function updateUserPassword(
    userId,
    newPassword
) {

    const passwordHash =
        await bcrypt.hash(newPassword, 12);

    await query(
        `
        UPDATE users
        SET password_hash = $1
        WHERE id = $2
        `,
        [passwordHash, userId]
    );
}


module.exports = {
    createResetToken,
    findValidResetToken,
    markTokenUsed,
    updateUserPassword
};
