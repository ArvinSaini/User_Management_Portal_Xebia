const User = require("../models/User");
const RegistrationRequest = require("../models/RegistrationRequest");
const AuditLog = require("../models/AuditLog");

/**
 * Get dashboard statistics for admin.
 */
const getDashboardStats = async () => {
  const totalUsers = await User.countDocuments({ role: "User" });
  const totalAdmins = await User.countDocuments({ role: "Admin" });
  const pendingRequests = await RegistrationRequest.countDocuments({ requestStatus: "Pending" });
  const approvedUsers = await User.countDocuments({ role: "User", approvalStatus: "Approved" });
  const rejectedRequests = await RegistrationRequest.countDocuments({ requestStatus: "Rejected" });
  const activeUsers = await User.countDocuments({ role: "User", accountStatus: "Active", approvalStatus: "Approved" });
  const recentLogs = await AuditLog.find()
    .sort({ createdAt: -1 })
    .limit(10)
    .populate("performedBy", "name email")
    .populate("targetUser", "name email");

  return {
    totalUsers,
    totalAdmins,
    pendingRequests,
    approvedUsers,
    rejectedRequests,
    activeUsers,
    recentLogs,
  };
};

/**
 * Get all regular users (not admins).
 */
const getAllUsers = async (search = "") => {
  const query = { role: "User" };
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
    ];
  }
  return await User.find(query).sort({ createdAt: -1 });
};

/**
 * Get all admins.
 */
const getAllAdmins = async () => {
  return await User.find({ role: "Admin" }).sort({ createdAt: -1 });
};

/**
 * Create a new admin account.
 */
const createAdmin = async ({ name, email, phone, password }) => {
  const existing = await User.findOne({ $or: [{ email }, { phone }] });
  if (existing) {
    if (existing.email === email.toLowerCase()) throw new Error("Email already in use.");
    throw new Error("Phone number already in use.");
  }

  const admin = await User.create({
    name,
    email,
    phone,
    password,
    role: "Admin",
    approvalStatus: "Approved",
    accountStatus: "Active",
  });

  return admin;
};

/**
 * Edit any user's details.
 */
const editUser = async (userId, updates) => {
  const allowedFields = ["name", "email", "phone"];
  const filteredUpdates = {};
  allowedFields.forEach((field) => {
    if (updates[field] !== undefined) filteredUpdates[field] = updates[field];
  });

  const user = await User.findByIdAndUpdate(userId, filteredUpdates, {
    new: true,
    runValidators: true,
  });
  if (!user) throw new Error("User not found.");
  return user;
};

/**
 * Activate a user account.
 */
const activateUser = async (userId) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { accountStatus: "Active" },
    { new: true }
  );
  if (!user) throw new Error("User not found.");
  return user;
};

/**
 * Deactivate a user account.
 */
const deactivateUser = async (userId) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { accountStatus: "Inactive" },
    { new: true }
  );
  if (!user) throw new Error("User not found.");
  return user;
};

/**
 * Delete a user and their registration request.
 */
const deleteUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found.");
  await RegistrationRequest.deleteMany({ userId });
  await User.findByIdAndDelete(userId);
  return user;
};

/**
 * Get audit logs with pagination.
 */
const getAuditLogs = async (page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const logs = await AuditLog.find()
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate("performedBy", "name email role")
    .populate("targetUser", "name email");
  const total = await AuditLog.countDocuments();
  return { logs, total, pages: Math.ceil(total / limit) };
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  getAllAdmins,
  createAdmin,
  editUser,
  activateUser,
  deactivateUser,
  deleteUser,
  getAuditLogs,
};
