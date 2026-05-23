const dotenv = require("dotenv");
const mongoose = require("mongoose");
const User = require("../models/User");
const Blog = require("../models/Blog");
const Category = require("../models/Category");
const Tag = require("../models/Tag");
const makeSlug = require("./makeSlug");
const extractToc = require("./extractToc");

dotenv.config({ path: "./.env" });

const upsertUser = async ({ name, email, password, role }) => {
  const normalizedEmail = email.toLowerCase().trim();
  let user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    user = new User({
      name,
      email: normalizedEmail,
      password,
      role,
      status: "active"
    });
  } else {
    user.name = name;
    user.role = role;
    user.status = "active";
    user.password = password;
  }

  await user.save();
  return user;
};

const upsertByName = async (Model, name) => {
  const slug = makeSlug(name);
  let doc = await Model.findOne({ slug });
  if (!doc) {
    doc = await Model.create({ name, slug });
  }
  return doc;
};

const seedDemoData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const superAdminEmail = process.env.SUPER_ADMIN_EMAIL || "admin@blogplatform.com";
    const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD || "Admin@123";

    const users = await Promise.all([
      upsertUser({
        name: process.env.SUPER_ADMIN_NAME || "Super Admin",
        email: superAdminEmail,
        password: superAdminPassword,
        role: "super_admin"
      }),
      upsertUser({
        name: "Demo Editor",
        email: "editor@blogplatform.com",
        password: "Editor@123",
        role: "editor"
      }),
      upsertUser({
        name: "Demo Author",
        email: "author@blogplatform.com",
        password: "Author@123",
        role: "author"
      }),
      upsertUser({
        name: "Demo Viewer",
        email: "viewer@blogplatform.com",
        password: "Viewer@123",
        role: "viewer"
      })
    ]);

    const [superAdmin, , author] = users;

    const category = await upsertByName(Category, "Web Development");
    const tagNames = ["MERN Stack", "Full Stack Developer", "SEO", "JavaScript"];
    const tags = await Promise.all(tagNames.map((name) => upsertByName(Tag, name)));

    const title = "Complete Guide to Full Stack Development in 2026";
    const slug = "complete-guide-to-full-stack-development-2026";
    const content = `## What is Full Stack Development?
Full stack development means building both the frontend and backend of a web application.

## Frontend Technologies
Modern frontend stacks commonly use React.js and Next.js.

## Backend Technologies
Node.js, Express.js, and JWT authentication power scalable APIs.

## Database Layer
MongoDB with Mongoose is widely used in MERN applications.

## Tools Every Full Stack Developer Must Know
Git, Postman, and cloud deployment basics are key skills.

## Career Opportunities
Full stack engineers can work as software engineers, consultants, or startup builders.

## FAQs
### Q1. Is full stack development a good career?
Yes, it remains highly in demand with strong growth opportunities.

### Q2. Which stack is best to start?
MERN is one of the most practical stacks for modern web apps.
`;

    const blogPayload = {
      title,
      slug,
      excerpt: "Learn the complete full stack roadmap with technologies, tools, and SEO-focused implementation guidance.",
      content,
      metaTitle: "Full Stack Development Guide 2026 | Skills, Tools & Career",
      metaDescription:
        "A practical guide to full stack development in 2026 covering frontend, backend, databases, tools, and FAQs.",
      canonicalUrl: `${process.env.SITE_URL || "http://localhost:3000"}/blog/${slug}`,
      featureImage: {
        url: "https://images.unsplash.com/photo-1518770660439-4636190af475",
        alt: "Full stack development concept illustration"
      },
      openGraph: {
        title: "Complete Guide to Full Stack Development in 2026",
        description: "A practical and SEO-friendly full stack roadmap for developers.",
        image: "https://images.unsplash.com/photo-1518770660439-4636190af475"
      },
      twitterCard: {
        cardType: "summary_large_image",
        title: "Full Stack Development in 2026",
        description: "Skills, tools, roadmap, and career opportunities.",
        image: "https://images.unsplash.com/photo-1518770660439-4636190af475"
      },
      categories: [category._id],
      tags: tags.map((tag) => tag._id),
      faq: [
        {
          question: "Is full stack development a good career in 2026?",
          answer: "Yes. Companies continue to prefer engineers who can deliver end-to-end features."
        },
        {
          question: "Which stack is best for full stack development?",
          answer: "MERN is one of the most popular and industry-ready choices."
        }
      ],
      internalLinks: [
        { title: "React vs Next.js Guide", url: "/blog/react-vs-nextjs" }
      ],
      externalLinks: [
        { title: "MongoDB Docs", url: "https://www.mongodb.com/docs/" }
      ],
      author: author._id,
      status: "published",
      publishedAt: new Date(),
      toc: extractToc(content)
    };

    const upsertBlogBySlug = async (blogSlug, payload) => {
      const existing = await Blog.findOne({ slug: blogSlug });
      if (!existing) {
        await Blog.create(payload);
      } else {
        Object.assign(existing, payload);
        await existing.save();
      }
    };

    await upsertBlogBySlug(slug, blogPayload);

    const adminBlogSlug = "super-admin-platform-update";
    const adminContent = `## Platform Update
This post is created by the Super Admin role to demonstrate full-access publishing.

## Security and Roles
Super Admin can manage users, blogs, and SEO settings across the platform.
`;

    await upsertBlogBySlug(adminBlogSlug, {
      title: "Super Admin Platform Update",
      slug: adminBlogSlug,
      excerpt: "A system update post published directly by Super Admin.",
      content: adminContent,
      metaTitle: "Super Admin Platform Update | Northstar Blog",
      metaDescription: "System update published by Super Admin demonstrating full role permissions.",
      canonicalUrl: `${process.env.SITE_URL || "http://localhost:3000"}/blog/${adminBlogSlug}`,
      featureImage: {
        url: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6",
        alt: "Developer dashboard and system controls"
      },
      openGraph: {
        title: "Super Admin Platform Update",
        description: "Published by Super Admin with full role access.",
        image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6"
      },
      twitterCard: {
        cardType: "summary_large_image",
        title: "Super Admin Platform Update",
        description: "Role-based platform update and security notes.",
        image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6"
      },
      categories: [category._id],
      tags: tags.map((tag) => tag._id),
      faq: [],
      internalLinks: [],
      externalLinks: [],
      author: superAdmin._id,
      status: "published",
      publishedAt: new Date(),
      toc: extractToc(adminContent)
    });

    console.log("\nDemo data ready.\n");
    console.log("Login credentials:");
    console.log(`- Super Admin: ${superAdminEmail} / ${superAdminPassword}`);
    console.log("- Editor:      editor@blogplatform.com / Editor@123");
    console.log("- Author:      author@blogplatform.com / Author@123");
    console.log("- Viewer:      viewer@blogplatform.com / Viewer@123");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
};

seedDemoData();
