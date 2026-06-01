/**
 * Middleware to restrict routes to Admin role only.
 */
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === "Admin") {
    return next();
  }
  res.status(403);
  throw new Error("Access denied. Admins only.");
};

/**
 * Middleware to restrict routes to User role only.
 */
const isUser = (req, res, next) => {
  if (req.user && req.user.role === "User") {
    return next();
  }
  res.status(403);
  throw new Error("Access denied. Users only.");
};

module.exports = { isAdmin, isUser };
