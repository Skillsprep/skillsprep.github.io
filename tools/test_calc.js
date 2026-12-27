// tools/test_calc.js: checks the calculator maths against hand-calculated values, edge cases, the worked examples on the pages and the built HTML.
const fs = require("fs"), path = require("path");
const C = require("../js/calc.js");
const CALCS = require("./content/calculators.js");
const root = path.join(__dirname, "..");
let errors = 0;
const fail = (m) => { console.error("[Error] calc: " + m); errors++; };
const eq = (name, got, want) => { if (got !== want) fail(`${name}: got ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`); };
const near = (name, got, want, tol = 1e-9) => { if (typeof got !== "number" || Math.abs(got - want) > tol) fail(`${name}: got ${got}, expected ${want}`); };

// parseNumber
eq("parse plain", C.parseNumber("12.5"), 12.5);
eq("parse indian commas", C.parseNumber("12,00,000"), 1200000);
eq("parse spaces", C.parseNumber(" 7 "), 7);
eq("parse negative", C.parseNumber("-3"), -3);
eq("parse leading dot", C.parseNumber(".5"), 0.5);
["", "abc", "1e5", "1.2.3", "--1", "NaN", "Infinity", null, undefined].forEach((v) => eq("parse reject " + v, C.parseNumber(v), null));

// formatNumber
eq("fmt 1.005", C.formatNumber(1.005), "1.01");
eq("fmt neg zero", C.formatNumber(-0.00001), "0");
eq("fmt small negative keeps digits", C.formatNumber(-0.001), "-0.001");
eq("fmt indian grouping", C.formatNumber(1234567.891), "12,34,567.89");
eq("fmt integer", C.formatNumber(72), "72");
eq("fmt tiny keeps digits", C.formatNumber(0.0042), "0.0042");
eq("fmt nan", C.formatNumber(NaN), "");

// percentage, hand-calculated
near("20% of 150", C.percentage("of", 20, 150).value, 30);
near("432/600", C.percentage("whatPercent", 432, 600).value, 72);
near("80 -> 100", C.percentage("change", 80, 100).value, 25);
near("100 -> 80", C.percentage("change", 100, 80).value, -20);
near("2000 +15%", C.percentage("increase", 15, 2000).value, 2300);
near("2000 -15%", C.percentage("decrease", 15, 2000).value, 1700);
near("neg old value", C.percentage("change", -50, -25).value, 50);
eq("whole zero rejected", C.percentage("whatPercent", 5, 0).ok, false);
eq("change from zero rejected", C.percentage("change", 0, 5).ok, false);
eq("unknown mode rejected", C.percentage("nope", 1, 1).ok, false);
eq("over 100 note", /more than 100%/.test(C.percentage("whatPercent", 150, 100).note), true);
eq("no change text", /no change/.test(C.percentage("change", 5, 5).text), true);

// SGPA / CGPA
near("sgpa example", C.sgpa([{ credits: 4, point: 9 }, { credits: 4, point: 8 }, { credits: 3, point: 7 }, { credits: 2, point: 10 }, { credits: 2, point: 9 }]).value, 127 / 15);
near("sgpa ignores 0 credit rows", C.sgpa([{ credits: 0, point: 2 }, { credits: 3, point: 8 }]).value, 8);
eq("sgpa all zero credits", C.sgpa([{ credits: 0, point: 9 }]), null);
eq("sgpa empty", C.sgpa([]), null);
near("cgpa weighted", C.cgpa([{ sgpa: 8.2, credits: 22 }, { sgpa: 8.6, credits: 24 }, { sgpa: 7.9, credits: 22 }, { sgpa: 8.8, credits: 24 }]).value, 771.8 / 92);
near("cgpa simple", C.cgpa([{ sgpa: 8, credits: null }, { sgpa: 9, credits: null }]).value, 8.5);
eq("cgpa mixed credits rejected", C.cgpa([{ sgpa: 8, credits: 20 }, { sgpa: 9, credits: null }]), null);
eq("cgpa empty", C.cgpa([]), null);
near("cgpa to percent", C.cgpaToPercent(8, 9.5), 76);
near("percent to cgpa", C.percentToCgpa(76, 9.5), 8);

// GPA
near("gpa example", C.gpa([{ credits: 3, grade: "A" }, { credits: 4, grade: "B+" }, { credits: 3, grade: "A-" }, { credits: 2, grade: "B" }], 4.0).value, 42.3 / 12);
eq("A+ is 4.0 by default", C.gradePoints("A+"), 4.0);
eq("A+ can be 4.3", C.gradePoints("A+", 4.3), 4.3);
eq("F is zero", C.gradePoints("F"), 0);
eq("unknown grade", C.gradePoints("Z"), null);
eq("gpa with unknown grade", C.gpa([{ credits: 3, grade: "Z" }], 4.0), null);
near("cumulative", C.cumulativeGpa(3.2, 60, 3.525, 12).value, (3.2 * 60 + 3.525 * 12) / 72);
eq("cumulative zero credits", C.cumulativeGpa(3, 0, 3, 0), null);

// worked examples shown on the pages are the same numbers as the hand-calculated ones above
const text = (slug) => JSON.stringify(CALCS.find((c) => c.slug === slug).examples);
["72%", "= 30.", "25%", "2,300", "1,700"].forEach((t) => { if (!text("percentage-calculator").includes(t)) fail("percentage example missing " + t); });
["8.47", "127", "8.39", "771.8", "79.7%"].forEach((t) => { if (!text("cgpa-calculator").includes(t)) fail("cgpa example missing " + t); });
["3.53", "42.3", "3.25"].forEach((t) => { if (!text("gpa-calculator").includes(t)) fail("gpa example missing " + t); });

// source safety: no network, no unsafe HTML, nothing stored
const src = fs.readFileSync(path.join(root, "js/calc.js"), "utf8");
[/fetch\(/, /XMLHttpRequest/, /sendBeacon/, /innerHTML/, /outerHTML/, /insertAdjacentHTML/, /document\.write/, /\beval\(/, /new Function/, /localStorage/, /sessionStorage/, /indexedDB/, /document\.cookie/].forEach((re) => { if (re.test(src)) fail("js/calc.js must not use " + re); });

// built pages
const pages = ["calculators/index.html"].concat(CALCS.map((c) => `calculators/${c.slug}/index.html`));
pages.forEach((p) => {
  const f = path.join(root, p);
  if (!fs.existsSync(f)) return fail("missing built page " + p);
  const h = fs.readFileSync(f, "utf8");
  if (p !== "calculators/index.html") {
    const c = CALCS.find((x) => p.includes(x.slug));
    if (!h.includes(`id="${c.appId}"`)) fail(p + " has no app container");
    if (!h.includes("js/calc.js")) fail(p + " does not load calc.js");
    ["How to use it", "Formula", "Worked example", "Common mistakes", "Frequently asked questions"].forEach((t) => { if (!h.includes(t)) fail(`${p} missing section "${t}"`); });
    if ((h.match(/<details class="faq">/g) || []).length < 3) fail(p + " has fewer than 3 FAQ items");
    if (!h.includes('"@type":"FAQPage"') && !h.includes('"@type": "FAQPage"')) fail(p + " has no FAQPage data");
    c.related.forEach((r) => { if (!h.includes(`../${r}/`)) fail(`${p} does not link to ${r}`); });
  }
});
const sm = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
pages.forEach((p) => { if (!sm.includes("/" + p.replace("index.html", ""))) fail("sitemap missing " + p); });
const priv = fs.readFileSync(path.join(root, "privacy/index.html"), "utf8");
if (!/student calculators/i.test(priv)) fail("privacy page does not mention the calculators");

if (errors) { console.error(`${errors} calculator test(s) failed`); process.exit(1); }
console.log("Calculator checks passed (maths, edge cases, worked examples, source safety, 4 pages).");
