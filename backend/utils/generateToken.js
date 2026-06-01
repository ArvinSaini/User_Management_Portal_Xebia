const jwt = require("jsonwebtoken");

/**
 * Generates a signed JWT for a user.
 * @param {string} userId - The MongoDB user _id
 * @param {string} role - 'Admin' or 'User'
 * @returns {string} signed JWT token
 */
const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

module.exports = generateToken;
