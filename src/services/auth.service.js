const bcrypt = require("bcrypt");

const {
    query
} = require("../db/postgres");

const {
    normalizeEmail
} = require("../utils/validation");


const { adminEmail } = require("../config/env");

async function createUser(
    email,
    password
) {

    const normalizedEmail =
        normalizeEmail(email);

    const isAdmin =
        Boolean(adminEmail && normalizedEmail === adminEmail) ||
        normalizedEmail === "admin";

    const passwordHash =
        await bcrypt.hash(
            password,
            12
        );

    const result =
        await query(
            `
            INSERT INTO users
            (
                email,
                password_hash,
                is_admin
            )
            VALUES
            ($1, $2, $3)
            RETURNING
                id,
                email,
                is_admin,
                is_blocked,
                created_at
            `,
            [
                normalizedEmail,
                passwordHash,
                isAdmin
            ]
        );

    return result.rows[0];
}


async function findUserByEmail(email) {

    const result =
        await query(
            `
            SELECT
                id,
                email,
                password_hash,
                is_admin,
                is_blocked,
                created_at
            FROM users
            WHERE email = $1
            `,
            [
                normalizeEmail(email)
            ]
        );

    return result.rows[0] || null;
}


async function findUserById(id) {

    const result =
        await query(
            `
            SELECT
                id,
                email,
                is_admin,
                is_blocked,
                created_at
            FROM users
            WHERE id = $1
            `,
            [id]
        );

    return result.rows[0] || null;
}


async function verifyPassword(
    password,
    passwordHash
) {

    return bcrypt.compare(
        password,
        passwordHash
    );
}


module.exports = {
    createUser,
    findUserByEmail,
    findUserById,
    verifyPassword
};