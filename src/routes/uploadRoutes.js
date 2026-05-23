const express = require("express");
const { upload, uploadImage } = require("../controllers/uploadController");
const { protect, allowRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/image",
  protect,
  allowRoles("super_admin", "editor", "author"),
  upload.single("image"),
  uploadImage
);

module.exports = router;
