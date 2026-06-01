const AuditLog = require("../models/AuditLog");

/**
 * Creates an audit log entry for admin actions.
 * Usage: await logAction(req, 'ACTION_NAME', targetUserId, 'details string');
 */
const logAction = async (req, action, targetUserId = null, details = "") => {
  try {
    await AuditLog.create({
      action,
      performedBy: req.user._id,
      targetUser: targetUserId,
      details,
      ipAddress: req.ip || req.connection.remoteAddress || "",
    });
  } catch (err) {
    console.error("Audit log error:", err.message);
  }
};

module.exports = { logAction };
