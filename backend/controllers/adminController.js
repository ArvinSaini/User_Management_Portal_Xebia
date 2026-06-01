const asyncHandler = require("express-async-handler");
const adminService = require("../services/adminService");
const { sendSuccess } = require("../utils/apiResponse");
const { logAction } = require("../middleware/auditMiddleware");
const { sendDeactivationEmail, sendActivationEmail } = require("../services/emailService");
const User = require("../models/User");

/**
 * @desc    Get admin dashboard statistics
 * @route   GET /api/admin/stats
 * @access  Admin
 */
const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await adminService.getDashboardStats();
  sendSuccess(res, 200, "Dashboard stats fetched.", stats);
});

/**
 * @desc    Get all regular users
 * @route   GET /api/admin/users
 * @access  Admin
 */
const getAllUsers = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const users = await adminService.getAllUsers(search);
  sendSuccess(res, 200, "Users fetched.", users);
});

/**
 * @desc    Get all admins
 * @route   GET /api/admin/admins
 * @access  Admin
 */
const getAllAdmins = asyncHandler(async (req, res) => {
  const admins = await adminService.getAllAdmins();
  sendSuccess(res, 200, "Admins fetched.", admins);
});

/**
 * @desc    Create a new admin
 * @route   POST /api/admin/admins
 * @access  Admin
 */
const createAdmin = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !phone || !password) {
    res.status(400);
    throw new Error("Please provide all required fields.");
  }
  const admin = await adminService.createAdmin({ name, email, phone, password });
  await logAction(req, "CREATE_ADMIN", admin._id, `Created admin: ${admin.email}`);
  sendSuccess(res, 201, "Admin created successfully.", admin);
});

/**
 * @desc    Edit a user's details
 * @route   PUT /api/admin/users/:id
 * @access  Admin
 */
const editUser = asyncHandler(async (req, res) => {
  const user = await adminService.editUser(req.params.id, req.body);
  await logAction(req, "EDIT_USER", user._id, `Edited user: ${user.email}`);
  sendSuccess(res, 200, "User updated successfully.", user);
});

/**
 * @desc    Activate a user account
 * @route   PATCH /api/admin/users/:id/activate
 * @access  Admin
 */
const activateUser = asyncHandler(async (req, res) => {
  const user = await adminService.activateUser(req.params.id);
  await logAction(req, "ACTIVATE_USER", user._id, `Activated account: ${user.email}`);
  await sendActivationEmail(user.email, user.name);
  sendSuccess(res, 200, "User account activated.", user);
});

/**
 * @desc    Deactivate a user account
 * @route   PATCH /api/admin/users/:id/deactivate
 * @access  Admin
 */
const deactivateUser = asyncHandler(async (req, res) => {
  const user = await adminService.deactivateUser(req.params.id);
  await logAction(req, "DEACTIVATE_USER", user._id, `Deactivated account: ${user.email}`);
  await sendDeactivationEmail(user.email, user.name);
  sendSuccess(res, 200, "User account deactivated.", user);
});

/**
 * @desc    Delete a user
 * @route   DELETE /api/admin/users/:id
 * @access  Admin
 */
const deleteUser = asyncHandler(async (req, res) => {
  const user = await adminService.deleteUser(req.params.id);
  await logAction(req, "DELETE_USER", null, `Deleted user: ${user.email}`);
  sendSuccess(res, 200, "User deleted successfully.");
});

/**
 * @desc    Disable/Enable an admin account (except own)
 * @route   PATCH /api/admin/admins/:id/toggle-status
 * @access  Admin
 */
const toggleAdminStatus = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    res.status(400);
    throw new Error("You cannot disable your own account.");
  }

  const admin = await User.findById(req.params.id);
  if (!admin || admin.role !== "Admin") {
    res.status(404);
    throw new Error("Admin not found.");
  }

  admin.accountStatus = admin.accountStatus === "Active" ? "Inactive" : "Active";
  await admin.save();

  await logAction(
    req,
    admin.accountStatus === "Active" ? "ENABLE_ADMIN" : "DISABLE_ADMIN",
    admin._id,
    `Toggled admin status: ${admin.email} → ${admin.accountStatus}`
  );

  sendSuccess(res, 200, `Admin account ${admin.accountStatus === "Active" ? "enabled" : "disabled"}.`, admin);
});

/**
 * @desc    Get audit logs
 * @route   GET /api/admin/audit-logs
 * @access  Admin
 */
const getAuditLogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const result = await adminService.getAuditLogs(parseInt(page), parseInt(limit));
  sendSuccess(res, 200, "Audit logs fetched.", result);
});

module.exports = {
  getDashboardStats,
  getAllUsers,
  getAllAdmins,
  createAdmin,
  editUser,
  activateUser,
  deactivateUser,
  deleteUser,
  toggleAdminStatus,
  getAuditLogs,
};
