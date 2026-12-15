// Tests for the ATS-readiness checker (js/ats.js) and its built page. Expected values are worked out by hand from the inputs.
"use strict";
const assert = require("assert");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const ats = require("../js/ats.js");
let errors = 0;
const test = (name, fn) => { try { fn(); } catch (e) { console.error(`[Error] ats: ${name}: ${e.message}`); errors++; } };
const labels = (kws) => kws.map((k) => k.label).sort();

test("extracts skills and repeated words from a job description", () => {
  const jd = "We need a Python developer. Python, SQL, REST APIs, Git. Knowledge of data structures and algorithms, Flask or Django. Agile team, unit tests, Python testing, problem solving.";
  const got = ats.extractKeywords(jd);
  assert.deepStrictEqual(labels(got), ["Agile", "Algorithms", "Data Structures", "Django", "Flask", "Git", "Problem Solving", "Python", "REST API", "SQL", "test"]);
  assert.strictEqual(got.find((k) => k.label === "Python").count, 3);
  assert.strictEqual(got.find((k) => k.label === "test").count, 2); // "tests" and "testing"
  assert.strictEqual(got[0].label, "Python"); // most frequent first
});

test("keyword match percentage", () => {
  const jd = "We need a Python developer. Python, SQL, REST APIs, Git. Knowledge of data structures and algorithms, Flask or Django. Agile team, unit tests, Python testing, problem solving.";
  const m = ats.matchKeywords("Built apps in Python and SQL, versioned with Git.", jd);
  assert.strictEqual(m.total, 11);
  assert.deepStrictEqual(labels(m.matched), ["Git", "Python", "SQL"]);
  assert.strictEqual(m.missing.length, 8);
  assert.strictEqual(m.percent, 27); // 3 of 11
});

test("spelling variants count as the same keyword", () => {
  const m = ats.matchKeywords("Skilled in JS, Node.js, C++ and k8s.", "Looking for JavaScript, Node.js, C++ and Kubernetes experience.");
  assert.strictEqual(m.total, 4);
  assert.strictEqual(m.percent, 100);
});

test("word endings do not block a match", () => {
  const m = ats.matchKeywords("I tested the app and wrote tests.", "Unit tests and testing tools. Strong testing habits, regular tests.");
  assert.ok(m.matched.some((k) => k.label === "test"));
});

test("a keyword is not matched inside another word", () => {
  const m = ats.matchKeywords("Studied javascripting basics and gitlab.", "Need Java, JavaScript and Git skills.");
  assert.ok(m.missing.some((k) => k.label === "Java"));
  assert.ok(m.missing.some((k) => k.label === "Git"));
});

test("percentage is withheld when the job description gives too few keywords", () => {
  assert.strictEqual(ats.matchKeywords("Python", "Python and SQL wanted").percent, null);
});

test("recognises standard, inline and combined headings", () => {
  const h = ats.scanHeadings("JOHN DOE\nSUMMARY\nx\nWork Experience:\nx\nEducation\nx\nProjects & Internships\nx\nSkills: Python, SQL\nCertifications");
  ["summary", "experience", "education", "projects", "skills", "certifications"].forEach((t) => assert.ok(h.found[t], t));
  assert.deepStrictEqual(h.odd, []);
});

test("flags unusual headings but not the name on the first line", () => {
  const h = ats.scanHeadings("JOHN DOE\nMY JOURNEY\nEducation\nWhat I Offer:\nsome text");
  assert.deepStrictEqual(h.odd, ["MY JOURNEY", "What I Offer"]);
});

test("contact details", () => {
  const c = ats.scanContact("a.b@mail.co.in | +91 98765 43210 | linkedin.com/in/x");
  assert.deepStrictEqual(c, { email: true, phone: true, linkedin: true, github: false });
  assert.strictEqual(ats.scanContact("9876543210").phone, true);
  const none = ats.scanContact("B.Tech 2022 - 2026, CGPA 8.1");
  assert.strictEqual(none.phone, false); // a year range is not a phone number
  assert.strictEqual(none.email, false);
});

test("weak wording is found with its position and line", () => {
  const text = "Skills\n- Responsible for testing the app\n- I am a hard-working team player, etc.";
  const w = ats.scanWeak(text);
  assert.deepStrictEqual(w.map((x) => x.phrase), ["Responsible for", "hard-working", "team player", "etc"]);
  assert.strictEqual(text.slice(w[0].index, w[0].index + w[0].length), "Responsible for");
  assert.strictEqual(w[0].snippet, "- Responsible for testing the app");
});

test("weak wording does not fire inside longer words", () => {
  assert.deepStrictEqual(ats.scanWeak("Used etcetera tools and a variously named file").map((x) => x.phrase), []);
});

test("bullet and number counts", () => {
  const b = ats.scanBullets("• Built a tool for 3 users\n- Wrote docs\n* Fixed bugs\nPlain line 7");
  assert.deepStrictEqual(b, { bullets: 3, withNumbers: 1 });
});

test("empty and whitespace-only input", () => {
  [ "", "   \n\t ", null, undefined ].forEach((x) => { const r = ats.analyze(x, ""); assert.strictEqual(r.empty, true); assert.deepStrictEqual(r.checks, []); });
});

test("a bare resume fails the basic structure checks and lists them first", () => {
  const r = ats.analyze("I like computers and I like working on things with my friends. ".repeat(3), "");
  const st = (id) => r.checks.find((c) => c.id === id).status;
  ["email", "education", "skills", "experience"].forEach((id) => assert.strictEqual(st(id), "fail", id));
  assert.strictEqual(st("pronouns"), "warn");
  assert.strictEqual(r.keywords, null);
  assert.ok(/email/i.test(r.suggestions[0]));
});

test("a well-formed resume passes the structure checks", () => {
  const text = ["Priya Rao", "priya@example.com | 9876543210 | github.com/priya", "Summary", "Final-year student building Python tools.", "Education", "B.Tech, 2022 - 2026",
    "Projects", "- Built a quiz app used by 40 students", "- Cut load time by 30%", "- Wrote 25 unit tests", "Skills", "Python, SQL, Git"].join("\n");
  const r = ats.analyze(text, "");
  const bad = r.checks.filter((c) => c.status === "fail").map((c) => c.id);
  assert.deepStrictEqual(bad, []);
  assert.strictEqual(r.checks.find((c) => c.id === "numbers").status, "pass");
  assert.strictEqual(r.checks.find((c) => c.id === "weak").status, "pass");
});

test("missing keywords appear in the suggestions", () => {
  const r = ats.analyze("Priya\npriya@example.com\nSkills\nPython", "We want Python, SQL, Git and Docker experience. SQL and Docker are used daily.");
  assert.ok(r.keywords && r.keywords.percent !== null);
  assert.ok(r.suggestions.some((s) => /SQL/.test(s) && /Docker/.test(s)));
});

test("oversized input is cut, not rejected, and stays fast", () => {
  const t0 = Date.now();
  const r = ats.analyze("word ".repeat(30000), "python ".repeat(20000));
  assert.strictEqual(r.truncated.resume, true);
  assert.strictEqual(r.truncated.jd, true);
  ats.analyze("1 ".repeat(10000) + "1".repeat(10000), "");
  assert.ok(Date.now() - t0 < 3000, "took " + (Date.now() - t0) + " ms");
});

test("odd characters do not break the analysis", () => {
  const r = ats.analyze("<script>alert(1)</script> 😀 مرحبا \u0000 ??? [(", "((( [[[ *** +++");
  assert.strictEqual(r.empty, false);
});

test("page script makes no network calls, uses no storage and inserts no HTML", () => {
  const src = fs.readFileSync(path.join(ROOT, "js/ats.js"), "utf8").replace(/\/\/.*$/gm, "");
  ["fetch(", "XMLHttpRequest", "sendBeacon", "WebSocket", "localStorage", "sessionStorage", "indexedDB", "document.cookie", "innerHTML", "outerHTML", "insertAdjacentHTML", "eval(", "new Function", "document.write"].forEach((bad) => {
    assert.ok(!src.includes(bad), "js/ats.js contains " + bad);
  });
});

test("built page loads no ad or tag manager scripts and links the checker script", () => {
  const f = path.join(ROOT, "ats-checker/index.html");
  if (!fs.existsSync(f)) throw new Error("ats-checker/index.html not built; run node tools/build.js first");
  const h = fs.readFileSync(f, "utf8");
  ["googlesyndication", "googletagmanager", "adsbygoogle", "gtag("].forEach((bad) => assert.ok(!h.includes(bad), "page contains " + bad));
  assert.ok(h.includes('src="../js/ats.js"'));
  assert.ok(/id="atsApp"/.test(h));
  assert.ok(/do not predict whether you will be shortlisted/.test(h), "disclaimer missing");
});

if (errors) { console.error(`${errors} ATS test(s) failed`); process.exit(1); }
console.log("ATS checker tests passed.");
