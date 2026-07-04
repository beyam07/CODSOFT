const nodemailer = require("nodemailer");

// If SMTP env vars aren't set, we just log emails to the console instead of failing.
const hasSmtpConfig = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;

let transporter = null;
if (hasSmtpConfig) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

const sendEmail = async ({ to, subject, html }) => {
  if (!transporter) {
    console.log("--- EMAIL (SMTP not configured, logging only) ---");
    console.log("To:", to);
    console.log("Subject:", subject);
    console.log(html);
    console.log("---------------------------------------------------");
    return;
  }

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.SMTP_USER,
      to,
      subject,
      html,
    });
  } catch (err) {
    console.error("Failed to send email:", err.message);
  }
};

module.exports = { sendEmail };
