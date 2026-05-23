const mongoose = require("mongoose");

const linkSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true },
    url: { type: String, trim: true }
  },
  { _id: false }
);

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, trim: true },
    answer: { type: String, trim: true }
  },
  { _id: false }
);

const tocSchema = new mongoose.Schema(
  {
    id: { type: String, trim: true },
    text: { type: String, trim: true },
    level: { type: Number }
  },
  { _id: false }
);

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    excerpt: { type: String, trim: true },
    content: { type: String, required: true },
    metaTitle: { type: String, required: true, trim: true },
    metaDescription: { type: String, required: true, trim: true },
    canonicalUrl: { type: String, trim: true },
    featureImage: {
      url: { type: String, trim: true },
      alt: { type: String, trim: true }
    },
    openGraph: {
      title: { type: String, trim: true },
      description: { type: String, trim: true },
      image: { type: String, trim: true }
    },
    twitterCard: {
      cardType: { type: String, default: "summary_large_image" },
      title: { type: String, trim: true },
      description: { type: String, trim: true },
      image: { type: String, trim: true }
    },
    tags: [{ type: mongoose.Schema.Types.ObjectId, ref: "Tag" }],
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: "Category" }],
    faq: [faqSchema],
    internalLinks: [linkSchema],
    externalLinks: [linkSchema],
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true
    },
    toc: [tocSchema],
    publishedAt: { type: Date }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Blog", blogSchema);
