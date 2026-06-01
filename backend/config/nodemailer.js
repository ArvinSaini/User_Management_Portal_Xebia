const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: false, // true for port 465
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Verify connection config on startup (non-blocking)
transporter.verify((error) => {
  if (error) {
    console.warn("⚠️  Email transporter not configured:", error.message);
  } else {
    console.log("✅ Email transporter ready");
  }
});

module.exports = transporter;
