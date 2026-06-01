const asyncHandler = require("express-async-handler");
const userService = require("../services/userService");
const { sendSuccess } = require("../utils/apiResponse");

/**
 * @desc    Get own profile
 * @route   GET /api/users/profile
 * @access  Protected
 */
const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getUserProfile(req.user._id);
  sendSuccess(res, 200, "Profile fetched.", user);
});

/**
 * @desc    Update own profile (name, phone)
 * @route   PUT /api/users/profile
 * @access  Protected
 */
const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateUserProfile(req.user._id, req.body);
  sendSuccess(res, 200, "Profile updated successfully.", user);
});

/**
 * @desc    Change own password
 * @route   PUT /api/users/change-password
 * @access  Protected
 */
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    res.status(400);
    throw new Error("Please provide current and new password.");
  }
  if (newPassword.length < 6) {
    res.status(400);
    throw new Error("New password must be at least 6 characters.");
  }
  const result = await userService.changePassword(req.user._id, currentPassword, newPassword);
  sendSuccess(res, 200, result.message);
});

/**
 * @desc    Update own profile picture
 * @route   PUT /api/users/profile-picture
 * @access  Protected
 */
const updateProfilePicture = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("Please upload an image file.");
  }
  const user = await userService.updateProfilePicture(req.user._id, req.file.filename);
  sendSuccess(res, 200, "Profile picture updated.", user);
});

module.exports = { getProfile, updateProfile, changePassword, updateProfilePicture };
