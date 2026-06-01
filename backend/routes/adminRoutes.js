const express = require("express");
const router = express.Router();
const {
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
} = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/roleMiddleware");

// All admin routes require authentication + admin role
router.use(protect, isAdmin);

router.get("/stats", getDashboardStats);
router.get("/audit-logs", getAuditLogs);

// User management
router.get("/users", getAllUsers);
router.put("/users/:id", editUser);
router.patch("/users/:id/activate", activateUser);
router.patch("/users/:id/deactivate", deactivateUser);
router.delete("/users/:id", deleteUser);

// Admin management
router.get("/admins", getAllAdmins);
router.post("/admins", createAdmin);
router.patch("/admins/:id/toggle-status", toggleAdminStatus);

module.exports = router;
