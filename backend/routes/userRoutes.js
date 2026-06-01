const express = require("express");
const router = express.Router();
const {
  getProfile,
  updateProfile,
  changePassword,
  updateProfilePicture,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.use(protect);

router.get("/profile", getProfile);
router.put("/profile", updateProfile);
router.put("/change-password", changePassword);
router.put("/profile-picture", upload.single("profilePicture"), updateProfilePicture);

module.exports = router;
