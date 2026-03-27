function cleanChapterName(raw) {
  return raw
    .replace(/Chapter[_\s]*\d+/gi, "")
    .replace(/_/g, " ")
    .replace(/\d+/g, "")
    .trim();
}

module.exports = { cleanChapterName };
