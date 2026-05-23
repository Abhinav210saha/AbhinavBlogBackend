const express = require("express");
const {
  homeBlogs,
  blogBySlug,
  blogsByCategory,
  blogsByTag,
  blogsByAuthor,
  sitemapData
} = require("../controllers/publicController");
const { protect, allowRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/sitemap", sitemapData);

router.use(protect, allowRoles("viewer"));

router.get("/home", homeBlogs);
router.get("/blog/:slug", blogBySlug);
router.get("/category/:slug", blogsByCategory);
router.get("/tag/:slug", blogsByTag);
router.get("/author/:authorId", blogsByAuthor);

module.exports = router;
