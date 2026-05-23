const express = require("express");
const { body } = require("express-validator");
const {
  createBlog,
  listBlogs,
  getBlogById,
  updateBlog,
  deleteBlog
} = require("../controllers/blogController");
const { protect, allowRoles } = require("../middleware/authMiddleware");
const { validateRequest } = require("../middleware/validateRequest");

const router = express.Router();

router.use(protect);

router.get("/", allowRoles("super_admin", "editor", "author"), listBlogs);

router.post(
  "/",
  allowRoles("super_admin", "editor", "author"),
  [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("content").trim().notEmpty().withMessage("Content is required"),
    body("metaTitle").trim().notEmpty().withMessage("Meta title is required"),
    body("metaDescription").trim().notEmpty().withMessage("Meta description is required")
  ],
  validateRequest,
  createBlog
);

router.get("/:id", allowRoles("super_admin", "editor", "author"), getBlogById);
router.put("/:id", allowRoles("super_admin", "editor", "author"), updateBlog);
router.delete("/:id", allowRoles("super_admin", "editor", "author"), deleteBlog);

module.exports = router;
