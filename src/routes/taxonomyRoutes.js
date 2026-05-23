const express = require("express");
const { body } = require("express-validator");
const { createCategory, createTag, listTaxonomy } = require("../controllers/taxonomyController");
const { protect, allowRoles } = require("../middleware/authMiddleware");
const { validateRequest } = require("../middleware/validateRequest");

const router = express.Router();

router.get("/", listTaxonomy);

router.post(
  "/categories",
  protect,
  allowRoles("super_admin", "editor"),
  [body("name").trim().notEmpty().withMessage("Category name is required")],
  validateRequest,
  createCategory
);

router.post(
  "/tags",
  protect,
  allowRoles("super_admin", "editor"),
  [body("name").trim().notEmpty().withMessage("Tag name is required")],
  validateRequest,
  createTag
);

module.exports = router;
