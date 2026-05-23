const Category = require("../models/Category");
const Tag = require("../models/Tag");
const makeSlug = require("../utils/makeSlug");
const asyncHandler = require("../utils/asyncHandler");

const upsertEntity = async (Model, name) => {
  const baseSlug = makeSlug(name);
  let slug = baseSlug;
  let i = 1;

  while (await Model.findOne({ slug })) {
    slug = `${baseSlug}-${i}`;
    i += 1;
  }

  return Model.create({ name, slug });
};

const createCategory = asyncHandler(async (req, res) => {
  const category = await upsertEntity(Category, req.body.name);
  res.status(201).json({ message: "Category created", category });
});

const createTag = asyncHandler(async (req, res) => {
  const tag = await upsertEntity(Tag, req.body.name);
  res.status(201).json({ message: "Tag created", tag });
});

const listTaxonomy = asyncHandler(async (_req, res) => {
  const [categories, tags] = await Promise.all([
    Category.find().sort({ name: 1 }),
    Tag.find().sort({ name: 1 })
  ]);

  res.json({ categories, tags });
});

module.exports = {
  createCategory,
  createTag,
  listTaxonomy
};
