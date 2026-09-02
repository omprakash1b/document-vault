const nodemailer = require("nodemailer");

const {
    smtp,
    appUrl
} = require("../config/env");


let transporter = null;

if (smtp.host && smtp.user) {

    transporter = nodemailer.createTransport({
        host: smtp.host,
        port: smtp.port,

        secure: smtp.port === 465,

        auth: {
            user: smtp.user,
            pass: smtp.pass
        }
    });
}


async function sendPasswordResetEmail(
    email,
    token
) {

    const resetUrl =
        `${appUrl}/reset-password.html?token=${token}`;

    const mailOptions = {
        from:
            `"Document Vault" <${smtp.from}>`,

        to: email,

        subject:
            "Reset Your Password — Document Vault",

        text:
            `You requested a password reset.\n\n` +
            `Click the link below to reset your password:\n` +
            `${resetUrl}\n\n` +
            `This link will expire in 1 hour.\n\n` +
            `If you did not request this, please ignore this email.`,

        html:
            `<div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px; background: #0a0a0f; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08);">` +

            `<h2 style="color: #f1f1f4; margin-bottom: 8px; font-size: 22px;">` +
            `Reset Your Password</h2>` +

            `<p style="color: #8b8fa3; font-size: 15px; line-height: 1.6; margin-bottom: 24px;">` +
            `You requested a password reset for your Document Vault account. ` +
            `Click the button below to choose a new password.</p>` +

            `<a href="${resetUrl}" ` +
            `style="display: inline-block; padding: 13px 28px; ` +
            `background: #6366f1; color: white; text-decoration: none; ` +
            `border-radius: 8px; font-weight: 600; font-size: 14px;">` +
            `Reset Password</a>` +

            `<p style="color: #5c5f73; font-size: 13px; margin-top: 24px; line-height: 1.5;">` +
            `This link expires in 1 hour. ` +
            `If you didn't request this, you can safely ignore this email.</p>` +

            `<hr style="border: none; border-top: 1px solid rgba(255,255,255,0.06); margin: 24px 0;">` +

            `<p style="color: #5c5f73; font-size: 12px;">` +
            `Document Vault</p>` +

            `</div>`
    };


    if (!transporter) {

        console.log(
            "SMTP not configured. Reset link:",
            resetUrl
        );

        return;
    }

    await transporter.sendMail(mailOptions);
}


module.exports = {
    sendPasswordResetEmail
};
