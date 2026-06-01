const express = require("express");
const router = express.Router();
const {
  getAllRequests,
  getRequestById,
  approveRequest,
  rejectRequest,
} = require("../controllers/requestController");
const { protect } = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/roleMiddleware");

router.use(protect, isAdmin);

router.get("/", getAllRequests);
router.get("/:id", getRequestById);
router.patch("/:id/approve", approveRequest);
router.patch("/:id/reject", rejectRequest);

module.exports = router;
