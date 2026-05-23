const Blog = require("../models/Blog");
const makeSlug = require("../utils/makeSlug");
const extractToc = require("../utils/extractToc");
const asyncHandler = require("../utils/asyncHandler");

const canEditBlog = (user, blog) => {
  if (["super_admin", "editor"].includes(user.role)) {
    return true;
  }
  return user.role === "author" && blog.author.toString() === user._id.toString();
};

const normalizeLinks = (links) => {
  if (!Array.isArray(links)) {
    return [];
  }
  return links
    .map((link) => ({
      title: link?.title?.trim(),
      url: link?.url?.trim()
    }))
    .filter((link) => link.title || link.url);
};

const normalizeFaq = (faq) => {
  if (!Array.isArray(faq)) {
    return [];
  }
  return faq
    .map((item) => ({
      question: item?.question?.trim(),
      answer: item?.answer?.trim()
    }))
    .filter((item) => item.question && item.answer);
};

const ensureUniqueSlug = async (baseSlug, ignoreId) => {
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await Blog.findOne({ slug, _id: { $ne: ignoreId } });
    if (!existing) {
      return slug;
    }
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }
};

const createBlog = asyncHandler(async (req, res) => {
  const payload = req.body;
  const rawSlug = payload.slug || payload.title;
  const baseSlug = makeSlug(rawSlug);
  const slug = await ensureUniqueSlug(baseSlug);

  const toc = extractToc(payload.content);

  const blog = await Blog.create({
    title: payload.title,
    slug,
    excerpt: payload.excerpt,
    content: payload.content,
    metaTitle: payload.metaTitle,
    metaDescription: payload.metaDescription,
    canonicalUrl: payload.canonicalUrl,
    featureImage: payload.featureImage,
    openGraph: payload.openGraph,
    twitterCard: payload.twitterCard,
    tags: payload.tags || [],
    categories: payload.categories || [],
    faq: normalizeFaq(payload.faq),
    internalLinks: normalizeLinks(payload.internalLinks),
    externalLinks: normalizeLinks(payload.externalLinks),
    author: payload.author || req.user._id,
    status: payload.status || "draft",
    publishedAt: payload.status === "published" ? new Date() : null,
    toc
  });

  const populated = await Blog.findById(blog._id)
    .populate("author", "name role")
    .populate("tags", "name slug")
    .populate("categories", "name slug");

  res.status(201).json({ message: "Blog created", blog: populated });
});

const listBlogs = asyncHandler(async (req, res) => {
  const { status, q } = req.query;
  const filter = {};

  if (status) {
    filter.status = status;
  }

  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: "i" } },
      { metaTitle: { $regex: q, $options: "i" } }
    ];
  }

  if (req.user.role === "author") {
    filter.author = req.user._id;
  }

  const blogs = await Blog.find(filter)
    .populate("author", "name role")
    .populate("tags", "name slug")
    .populate("categories", "name slug")
    .sort({ createdAt: -1 });

  res.json({ blogs });
});

const getBlogById = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id)
    .populate("author", "name role")
    .populate("tags", "name slug")
    .populate("categories", "name slug");

  if (!blog) {
    const error = new Error("Blog not found");
    error.statusCode = 404;
    throw error;
  }

  if (req.user.role === "author" && blog.author._id.toString() !== req.user._id.toString()) {
    const error = new Error("Forbidden");
    error.statusCode = 403;
    throw error;
  }

  res.json({ blog });
});

const updateBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id);

  if (!blog) {
    const error = new Error("Blog not found");
    error.statusCode = 404;
    throw error;
  }

  if (!canEditBlog(req.user, blog)) {
    const error = new Error("Forbidden");
    error.statusCode = 403;
    throw error;
  }

  const payload = req.body;

  if (payload.title) {
    blog.title = payload.title;
  }
  if (payload.slug || payload.title) {
    const baseSlug = makeSlug(payload.slug || payload.title || blog.title);
    blog.slug = await ensureUniqueSlug(baseSlug, blog._id);
  }

  blog.excerpt = payload.excerpt ?? blog.excerpt;
  blog.content = payload.content ?? blog.content;
  blog.metaTitle = payload.metaTitle ?? blog.metaTitle;
  blog.metaDescription = payload.metaDescription ?? blog.metaDescription;
  blog.canonicalUrl = payload.canonicalUrl ?? blog.canonicalUrl;
  blog.featureImage = payload.featureImage ?? blog.featureImage;
  blog.openGraph = payload.openGraph ?? blog.openGraph;
  blog.twitterCard = payload.twitterCard ?? blog.twitterCard;
  blog.tags = payload.tags ?? blog.tags;
  blog.categories = payload.categories ?? blog.categories;
  blog.faq = payload.faq ? normalizeFaq(payload.faq) : blog.faq;
  blog.internalLinks = payload.internalLinks ? normalizeLinks(payload.internalLinks) : blog.internalLinks;
  blog.externalLinks = payload.externalLinks ? normalizeLinks(payload.externalLinks) : blog.externalLinks;

  if (payload.status) {
    blog.status = payload.status;
    blog.publishedAt = payload.status === "published" ? blog.publishedAt || new Date() : null;
  }

  blog.toc = extractToc(blog.content);

  await blog.save();

  const populated = await Blog.findById(blog._id)
    .populate("author", "name role")
    .populate("tags", "name slug")
    .populate("categories", "name slug");

  res.json({ message: "Blog updated", blog: populated });
});

const deleteBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id);

  if (!blog) {
    const error = new Error("Blog not found");
    error.statusCode = 404;
    throw error;
  }

  if (!canEditBlog(req.user, blog)) {
    const error = new Error("Forbidden");
    error.statusCode = 403;
    throw error;
  }

  await blog.deleteOne();
  res.json({ message: "Blog deleted" });
});

module.exports = {
  createBlog,
  listBlogs,
  getBlogById,
  updateBlog,
  deleteBlog
};
