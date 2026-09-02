function normalizeEmail(email) {
    return String(email)
        .trim()
        .toLowerCase();
}


function validateEmail(email) {
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const isUsername = /^[a-zA-Z0-9._-]{3,50}$/.test(email);
    return isEmail || isUsername;
}


function validatePassword(password) {
    return (
        typeof password === "string" &&
        password.length >= 8
    );
}


module.exports = {
    normalizeEmail,
    validateEmail,
    validatePassword
};