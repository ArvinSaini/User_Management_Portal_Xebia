const User = require("../models/User");
const RegistrationRequest = require("../models/RegistrationRequest");
const generateToken = require("../utils/generateToken");

/**
 * Registers a new user and creates a pending registration request.
 */
const registerUser = async ({ name, email, phone, password, profilePicture }) => {
  // Check for duplicates
  const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
  if (existingUser) {
    if (existingUser.email === email.toLowerCase()) {
      throw new Error("An account with this email already exists.");
    }
    throw new Error("An account with this phone number already exists.");
  }

  const user = await User.create({
    name,
    email,
    phone,
    password,
    profilePicture: profilePicture || "",
    role: "User",
    approvalStatus: "Pending",
    accountStatus: "Active",
  });

  // Create a registration request record
  await RegistrationRequest.create({ userId: user._id });

  return user;
};

/**
 * Authenticates a user and returns a JWT token.
 */
const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    throw new Error("Invalid email or password.");
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    throw new Error("Invalid email or password.");
  }

  // Enforce approval and account status checks
  if (user.approvalStatus === "Pending") {
    throw { statusCode: 403, message: "Your account is pending admin approval." };
  }
  if (user.approvalStatus === "Rejected") {
    throw { statusCode: 403, message: "Your registration request has been rejected." };
  }
  if (user.accountStatus === "Inactive") {
    throw {
      statusCode: 403,
      message: "Your account has been deactivated. Please contact the administrator.",
    };
  }

  // Update last login timestamp
  user.lastLogin = new Date();
  await user.save();

  const token = generateToken(user._id, user.role);

  const userObj = user.toObject();
  delete userObj.password;

  return { user: userObj, token };
};

module.exports = { registerUser, loginUser };
