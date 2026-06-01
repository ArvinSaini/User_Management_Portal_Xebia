const asyncHandler = require("express-async-handler");
const authService = require("../services/authService");
const { sendSuccess, sendError } = require("../utils/apiResponse");

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;

  if (!name || !email || !phone || !password) {
    res.status(400);
    throw new Error("Please provide all required fields.");
  }

  const profilePicture = req.file ? `/uploads/${req.file.filename}` : "";

  const user = await authService.registerUser({ name, email, phone, password, profilePicture });

  sendSuccess(res, 201, "Registration successful. Your account is pending admin approval.", {
    id: user._id,
    name: user.name,
    email: user.email,
    approvalStatus: user.approvalStatus,
  });
});

/**
 * @desc    Login user/admin
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Please provide email and password.");
  }

  try {
    const { user, token } = await authService.loginUser({ email, password });

    // Set JWT in httpOnly cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    sendSuccess(res, 200, "Login successful.", { user, token });
  } catch (err) {
    const statusCode = err.statusCode || 401;
    return sendError(res, statusCode, err.message);
  }
});

/**
 * @desc    Get current logged-in user
 * @route   GET /api/auth/me
 * @access  Protected
 */
const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, 200, "User profile fetched.", req.user);
});

/**
 * @desc    Logout user
 * @route   POST /api/auth/logout
 * @access  Protected
 */
const logout = asyncHandler(async (req, res) => {
  res.clearCookie("token");
  sendSuccess(res, 200, "Logged out successfully.");
});

module.exports = { register, login, getMe, logout };
