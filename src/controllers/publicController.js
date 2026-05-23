const Blog = require("../models/Blog");
const Category = require("../models/Category");
const Tag = require("../models/Tag");
const asyncHandler = require("../utils/asyncHandler");

const baseBlogQuery = () =>
  Blog.find({ status: "published" })
    .populate("author", "name")
    .populate("tags", "name slug")
    .populate("categories", "name slug");

const homeBlogs = asyncHandler(async (_req, res) => {
  const blogs = await baseBlogQuery().sort({ publishedAt: -1, createdAt: -1 }).limit(12);
  res.json({ blogs });
});

const blogBySlug = asyncHandler(async (req, res) => {
  const blog = await Blog.findOne({ slug: req.params.slug, status: "published" })
    .populate("author", "name")
    .populate("tags", "name slug")
    .populate("categories", "name slug");

  if (!blog) {
    const error = new Error("Blog not found");
    error.statusCode = 404;
    throw error;
  }

  const related = await Blog.find({
    _id: { $ne: blog._id },
    status: "published",
    categories: { $in: blog.categories.map((c) => c._id) }
  })
    .select("title slug metaDescription author categories publishedAt createdAt")
    .populate("author", "name")
    .populate("categories", "name slug")
    .limit(4);

  res.json({ blog, related });
});

const blogsByCategory = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug });
  if (!category) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }

  const blogs = await baseBlogQuery().where("categories").equals(category._id).sort({ publishedAt: -1 });
  res.json({ category, blogs });
});

const blogsByTag = asyncHandler(async (req, res) => {
  const tag = await Tag.findOne({ slug: req.params.slug });
  if (!tag) {
    const error = new Error("Tag not found");
    error.statusCode = 404;
    throw error;
  }

  const blogs = await baseBlogQuery().where("tags").equals(tag._id).sort({ publishedAt: -1 });
  res.json({ tag, blogs });
});

const blogsByAuthor = asyncHandler(async (req, res) => {
  const blogs = await baseBlogQuery().where("author").equals(req.params.authorId).sort({ publishedAt: -1 });
  const author = blogs[0]?.author || null;

  if (!author) {
    return res.json({ author: null, blogs: [] });
  }

  res.json({ author, blogs });
});

const sitemapData = asyncHandler(async (_req, res) => {
  const blogs = await Blog.find({ status: "published" }).select("slug updatedAt");
  const urls = blogs.map((blog) => ({
    path: `/blog/${blog.slug}`,
    lastModified: blog.updatedAt
  }));
  res.json({ urls });
});

module.exports = {
  homeBlogs,
  blogBySlug,
  blogsByCategory,
  blogsByTag,
  blogsByAuthor,
  sitemapData
};
