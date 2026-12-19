// Interview preparation categories, in display order. Each is tools/content/interview/<slug>.js (template literals keep code readable).
// Schema and checks: tools/test_interview.js (it also runs every Python, JavaScript, Java and SQL example).
const fs = require("fs"), path = require("path");
const SLUGS = ["hr", "technical", "python", "java", "javascript", "html-css", "sql", "dsa", "group-discussion", "freshers"];
const list = SLUGS.filter((s) => fs.existsSync(path.join(__dirname, "interview", s + ".js"))).map((s) => require(`./interview/${s}.js`));
module.exports = list;
module.exports.SLUGS = SLUGS;
