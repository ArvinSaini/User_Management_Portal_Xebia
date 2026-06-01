const transporter = require("../config/nodemailer");

const from = process.env.EMAIL_FROM || '"User Management Portal" <noreply@portal.com>';

/**
 * Sends an approval email to the user.
 */
const sendApprovalEmail = async (userEmail, userName) => {
  try {
    await transporter.sendMail({
      from,
      to: userEmail,
      subject: "🎉 Your Account Has Been Approved!",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; background: #f9fafb; border-radius: 10px;">
          <h2 style="color: #6366f1;">Welcome, ${userName}!</h2>
          <p style="color: #374151; font-size: 16px;">
            Great news! Your registration request has been <strong style="color: #10b981;">approved</strong> by the administrator.
          </p>
          <p style="color: #374151;">You can now log in to your account and start using the portal.</p>
          <a href="${process.env.CLIENT_URL}/login" 
             style="display: inline-block; margin-top: 20px; padding: 12px 24px; background: #6366f1; color: white; text-decoration: none; border-radius: 8px; font-weight: bold;">
            Login Now
          </a>
          <p style="color: #9ca3af; margin-top: 30px; font-size: 13px;">
            If you did not register for an account, please ignore this email.
          </p>
        </div>
      `,
    });
  } catch (error) {
    console.error("Failed to send approval email:", error.message);
  }
};

/**
 * Sends a rejection email to the user.
 */
const sendRejectionEmail = async (userEmail, userName, remarks = "") => {
  try {
    await transporter.sendMail({
      from,
      to: userEmail,
      subject: "Your Registration Request Status",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; background: #f9fafb; border-radius: 10px;">
          <h2 style="color: #ef4444;">Registration Rejected</h2>
          <p style="color: #374151; font-size: 16px;">
            Dear <strong>${userName}</strong>, your registration request has been <strong style="color: #ef4444;">rejected</strong>.
          </p>
          ${remarks ? `<p style="color: #374151;"><strong>Reason:</strong> ${remarks}</p>` : ""}
          <p style="color: #374151;">If you believe this is a mistake, please contact the administrator.</p>
          <p style="color: #9ca3af; margin-top: 30px; font-size: 13px;">User Management Portal</p>
        </div>
      `,
    });
  } catch (error) {
    console.error("Failed to send rejection email:", error.message);
  }
};

/**
 * Sends a deactivation email to the user.
 */
const sendDeactivationEmail = async (userEmail, userName) => {
  try {
    await transporter.sendMail({
      from,
      to: userEmail,
      subject: "Your Account Has Been Deactivated",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; background: #f9fafb; border-radius: 10px;">
          <h2 style="color: #f59e0b;">Account Deactivated</h2>
          <p style="color: #374151; font-size: 16px;">
            Dear <strong>${userName}</strong>, your account has been <strong>deactivated</strong> by an administrator.
          </p>
          <p style="color: #374151;">Please contact the administrator to reactivate your account.</p>
          <p style="color: #9ca3af; margin-top: 30px; font-size: 13px;">User Management Portal</p>
        </div>
      `,
    });
  } catch (error) {
    console.error("Failed to send deactivation email:", error.message);
  }
};

/**
 * Sends an activation email to the user.
 */
const sendActivationEmail = async (userEmail, userName) => {
  try {
    await transporter.sendMail({
      from,
      to: userEmail,
      subject: "Your Account Has Been Reactivated",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; background: #f9fafb; border-radius: 10px;">
          <h2 style="color: #10b981;">Account Reactivated</h2>
          <p style="color: #374151; font-size: 16px;">
            Dear <strong>${userName}</strong>, your account has been <strong style="color: #10b981;">reactivated</strong>.
          </p>
          <p style="color: #374151;">You can now log in to your account.</p>
          <a href="${process.env.CLIENT_URL}/login" 
             style="display: inline-block; margin-top: 20px; padding: 12px 24px; background: #10b981; color: white; text-decoration: none; border-radius: 8px; font-weight: bold;">
            Login Now
          </a>
          <p style="color: #9ca3af; margin-top: 30px; font-size: 13px;">User Management Portal</p>
        </div>
      `,
    });
  } catch (error) {
    console.error("Failed to send activation email:", error.message);
  }
};

module.exports = {
  sendApprovalEmail,
  sendRejectionEmail,
  sendDeactivationEmail,
  sendActivationEmail,
};
