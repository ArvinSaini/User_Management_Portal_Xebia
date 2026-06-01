const User = require("../models/User");
const path = require("path");
const fs = require("fs");

/**
 * Get a user's profile by ID.
 */
const getUserProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found.");
  return user;
};

/**
 * Update a user's profile fields (name, phone).
 */
const updateUserProfile = async (userId, updates) => {
  const allowedFields = ["name", "phone"];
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
 * Change a user's password.
 */
const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId).select("+password");
  if (!user) throw new Error("User not found.");

  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) throw new Error("Current password is incorrect.");

  user.password = newPassword;
  await user.save();
  return { message: "Password changed successfully." };
};

/**
 * Update a user's profile picture.
 * Deletes old picture file if it exists.
 */
const updateProfilePicture = async (userId, newFilename) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found.");

  // Delete old profile picture if it exists
  if (user.profilePicture) {
    const oldFilePath = path.join(__dirname, "../uploads", path.basename(user.profilePicture));
    if (fs.existsSync(oldFilePath)) {
      fs.unlinkSync(oldFilePath);
    }
  }

  user.profilePicture = `/uploads/${newFilename}`;
  await user.save();
  return user;
};

module.exports = {
  getUserProfile,
  updateUserProfile,
  changePassword,
  updateProfilePicture,
};
