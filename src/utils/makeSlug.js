const slugify = require("slugify");

const makeSlug = (value) => {
  return slugify(value || "", {
    lower: true,
    strict: true,
    trim: true
  });
};

module.exports = makeSlug;
