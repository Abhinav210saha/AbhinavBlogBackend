const makeSlug = require("./makeSlug");

const extractToc = (content) => {
  if (!content) {
    return [];
  }

  const lines = content.split("\n");
  const headings = [];

  lines.forEach((line) => {
    const match = line.match(/^(##|###)\s+(.+)/);
    if (!match) {
      return;
    }

    const level = match[1] === "##" ? 2 : 3;
    const text = match[2].trim();
    headings.push({ id: makeSlug(text), text, level });
  });

  return headings;
};

module.exports = extractToc;
