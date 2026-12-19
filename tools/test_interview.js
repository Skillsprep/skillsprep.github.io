// Checks the interview question bank, runs every runnable code example against its stated output,
// and checks the built pages and the mock interview script.
"use strict";
const assert = require("assert");
const fs = require("fs"), os = require("os"), path = require("path"), cp = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const CATS = require("./content/interview.js");
const SLUGS = CATS.SLUGS;
let errors = 0;
const fail = (msg) => { console.error(`[Error] interview: ${msg}`); errors++; };
const LEVELS = ["Easy", "Medium", "Hard"];
const RUNNABLE = ["python", "javascript", "java", "sql"];
const DISPLAY_ONLY = ["html", "css", "text"];

// 1. Structure
const missing = SLUGS.filter((s) => !CATS.some((c) => c.slug === s));
if (missing.length) fail("category file missing: " + missing.join(", "));
const allIds = new Set(), allQs = new Set();
CATS.forEach((c) => {
  const where = c.slug;
  ["slug", "name", "title", "description", "intro"].forEach((k) => { if (typeof c[k] !== "string" || !c[k].trim()) fail(`${where}: missing ${k}`); });
  if (c.title && c.title.length > 70) fail(`${where}: title too long (${c.title.length})`);
  if (c.description && (c.description.length < 50 || c.description.length > 160)) fail(`${where}: description length ${c.description.length} (50 to 160)`);
  if (!Array.isArray(c.questions) || c.questions.length < 6) fail(`${where}: needs at least 6 questions`);
  const ids = new Set();
  (c.questions || []).forEach((q, i) => {
    const w = `${where}[${i}] ${q.id}`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(q.id || "")) fail(`${w}: bad id`);
    if (ids.has(q.id)) fail(`${w}: duplicate id`); ids.add(q.id); allIds.add(c.slug + "/" + q.id);
    if (allQs.has(q.q)) fail(`${w}: duplicate question text`); allQs.add(q.q);
    if (!LEVELS.includes(q.level)) fail(`${w}: level must be one of ${LEVELS.join(", ")}`);
    [["q", 10], ["explanation", 60], ["answer", 60], ["example", 25]].forEach(([k, min]) => { if (typeof q[k] !== "string" || q[k].trim().length < min) fail(`${w}: ${k} missing or too short`); });
    ["q", "explanation", "answer", "example"].forEach((k) => { if (typeof q[k] === "string" && (/\s{2,}/.test(q[k].replace(/\n/g, " ")) || q[k] !== q[k].trim())) fail(`${w}: ${k} has stray whitespace`); });
    if (!/[?.]$|^[A-Z]/.test(q.q || "")) fail(`${w}: question text looks odd`);
    if (!Array.isArray(q.related) || q.related.length < 1 || q.related.length > 4) fail(`${w}: needs 1 to 4 related questions`);
    if (q.code) {
      if (![...RUNNABLE, ...DISPLAY_ONLY].includes(q.code.lang)) fail(`${w}: unknown code lang ${q.code.lang}`);
      if (typeof q.code.source !== "string" || !q.code.source.trim()) fail(`${w}: code.source missing`);
      if (RUNNABLE.includes(q.code.lang) && typeof q.code.output !== "string") fail(`${w}: runnable code needs the exact output`);
      if (DISPLAY_ONLY.includes(q.code.lang) && q.code.output !== undefined) fail(`${w}: ${q.code.lang} code cannot be run, so it must not state an output`);
    }
  });
});
CATS.forEach((c) => c.questions.forEach((q) => (q.related || []).forEach((r) => {
  const ref = r.includes("/") ? r : c.slug + "/" + r;
  if (!allIds.has(ref)) fail(`${c.slug}/${q.id}: related question "${r}" does not exist`);
  if (ref === c.slug + "/" + q.id) fail(`${c.slug}/${q.id}: relates to itself`);
})));

// 2. Run the code examples
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sp-iv-"));
const norm = (s) => String(s).replace(/\r/g, "").split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").trim();
function run(cmd, args, opts) { return cp.spawnSync(cmd, args, { encoding: "utf8", timeout: 30000, cwd: tmp, ...opts }); }
const SQL_RUNNER = `
import sqlite3, sys, json
src = sys.stdin.read()
stmts = [s.strip() for s in src.split(";") if s.strip()]
db = sqlite3.connect(":memory:")
for s in stmts[:-1]: db.execute(s)
cur = db.execute(stmts[-1])
assert stmts[-1].lstrip().upper().startswith(("SELECT", "WITH")), "last statement must be a SELECT"
for row in cur.fetchall(): print(" | ".join("NULL" if v is None else str(v) for v in row))
`;
let ran = 0;
CATS.forEach((c) => c.questions.forEach((q) => {
  if (!q.code || !RUNNABLE.includes(q.code.lang)) return;
  const w = `${c.slug}/${q.id}`, n = ++ran;
  let r;
  if (q.code.lang === "python") { const f = path.join(tmp, `p${n}.py`); fs.writeFileSync(f, q.code.source); r = run("python3", ["-I", f]); }
  else if (q.code.lang === "javascript") { const f = path.join(tmp, `j${n}.js`); fs.writeFileSync(f, q.code.source); r = run(process.execPath, [f]); }
  else if (q.code.lang === "sql") r = run("python3", ["-I", "-c", SQL_RUNNER], { input: q.code.source });
  else {
    const d = path.join(tmp, "java" + n); fs.mkdirSync(d);
    if (!/public\s+class\s+Main\b/.test(q.code.source)) return fail(`${w}: Java examples must declare "public class Main"`);
    fs.writeFileSync(path.join(d, "Main.java"), q.code.source);
    const b = run("javac", ["-Xlint:none", "Main.java"], { cwd: d });
    if (b.status !== 0) return fail(`${w}: javac failed: ${(b.stderr || "").split("\n")[0]}`);
    r = run("java", ["-cp", d, "Main"], { cwd: d });
  }
  if (r.status !== 0) return fail(`${w}: example failed to run: ${(r.stderr || r.error || "").toString().trim().split("\n").slice(-1)[0]}`);
  if (norm(r.stdout) !== norm(q.code.output)) fail(`${w}: output differs.\n  stated:   ${JSON.stringify(norm(q.code.output))}\n  actual:   ${JSON.stringify(norm(r.stdout))}`);
}));
fs.rmSync(tmp, { recursive: true, force: true });

// 3a. Mock interview logic (js/interview.js)
{
  const iv = require("../js/interview.js");
  const seeded = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const cats = CATS.map((c) => ({ slug: c.slug, name: c.name, questions: c.questions.map((q) => ({ id: q.id })) }));
  const slugsOf = (r) => r.map((x) => x.slug);
  const check = (name, fn) => { try { fn(); } catch (e) { fail(`mock logic: ${name}: ${e.message}`); } };
  check("picks the requested number with no repeats", () => {
    for (let seed = 1; seed <= 25; seed++) {
      const r = iv.pickQuestions(cats, cats.map((c) => c.slug), 10, seeded(seed));
      assert.strictEqual(r.length, 10);
      assert.strictEqual(new Set(r.map((x) => x.slug + "/" + x.q.id)).size, 10);
    }
  });
  check("shares questions evenly between categories", () => {
    for (let seed = 1; seed <= 25; seed++) {
      const r = iv.pickQuestions(cats, ["python", "sql", "hr"], 9, seeded(seed));
      const n = (s) => slugsOf(r).filter((x) => x === s).length;
      assert.deepStrictEqual([n("python"), n("sql"), n("hr")], [3, 3, 3]);
    }
  });
  check("only uses chosen categories and never asks for more than exist", () => {
    const r = iv.pickQuestions(cats, ["dsa"], 15, seeded(3));
    assert.strictEqual(r.length, CATS.find((c) => c.slug === "dsa").questions.length);
    assert.ok(slugsOf(r).every((s) => s === "dsa"));
    assert.deepStrictEqual(iv.pickQuestions(cats, [], 5, seeded(1)), []);
    assert.deepStrictEqual(iv.pickQuestions(cats, ["nope"], 5, seeded(1)), []);
  });
  check("same seed gives the same set, different seeds differ", () => {
    const key = (r) => r.map((x) => x.slug + "/" + x.q.id).join();
    assert.strictEqual(key(iv.pickQuestions(cats, cats.map((c) => c.slug), 10, seeded(5))), key(iv.pickQuestions(cats, cats.map((c) => c.slug), 10, seeded(5))));
    assert.notStrictEqual(key(iv.pickQuestions(cats, cats.map((c) => c.slug), 10, seeded(5))), key(iv.pickQuestions(cats, cats.map((c) => c.slug), 10, seeded(6))));
  });
  check("summary counts and unrated answers", () => {
    const s = iv.summarise([
      { slug: "hr", name: "HR", rating: "well" }, { slug: "hr", name: "HR", rating: "partly" }, { slug: "sql", name: "SQL", rating: "revise" },
      { slug: "sql", name: "SQL", rating: null }, { slug: "sql", name: "SQL", rating: "bogus" }
    ]);
    assert.deepStrictEqual([s.total, s.well, s.partly, s.revise, s.skipped], [5, 1, 1, 1, 2]);
    assert.deepStrictEqual(s.order, ["hr", "sql"]);
    assert.deepStrictEqual(s.byCat.sql, { name: "SQL", total: 3, well: 0, partly: 0, revise: 1, skipped: 2 });
    assert.strictEqual(iv.summarise([]).total, 0);
  });
  check("saved history is validated when read back", () => {
    const good = { t: 1760000000000, total: 10, well: 5, partly: 3, revise: 1, skipped: 1 };
    const raw = { history: [good, null, "x", { ...good, total: 11 }, { ...good, well: -1, total: 9 }, { ...good, t: "later" }, { ...good, well: 5.5, partly: 2.5 }, { ...good, total: 0, well: 0, partly: 0, revise: 0, skipped: 0 }] };
    assert.deepStrictEqual(iv.cleanHistory(raw), [good]);
    assert.deepStrictEqual(iv.cleanHistory(null), []);
    const many = { history: Array.from({ length: 30 }, (_, i) => ({ ...good, t: good.t + i })) };
    const kept = iv.cleanHistory(many);
    assert.strictEqual(kept.length, iv.MAX_HISTORY);
    assert.strictEqual(kept[kept.length - 1].t, good.t + 29);
  });
}

// 3. Built pages and scripts
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const exists = (p) => fs.existsSync(path.join(ROOT, p));
if (!exists("interview/index.html")) fail("interview/index.html not built; run node tools/build.js first");
else {
  CATS.forEach((c) => {
    const f = `interview/${c.slug}/index.html`;
    if (!exists(f)) return fail(`${f} not built`);
    const h = read(f);
    c.questions.forEach((q) => { if (!h.includes(`id="${q.id}"`)) fail(`${f}: question ${q.id} missing from the page`); });
    if ((h.match(/<details class="card iv-q"/g) || []).length !== c.questions.length) fail(`${f}: question count on page differs from data`);
    if (!h.includes(c.name)) fail(`${f}: page should name the category`);
    if (/<pre(?![^>]*tabindex)/.test(h)) fail(`${f}: <pre> without tabindex`);
  });
  const hub = read("interview/index.html");
  CATS.forEach((c) => { if (!hub.includes(`href="${c.slug}/"`)) fail(`hub does not link to ${c.slug}`); });
  if (!/not a list of questions|do not claim|not taken from any/i.test(hub)) fail("hub must say the questions are not claimed to be asked by any company");
  if (!exists("interview/mock/index.html")) fail("interview/mock/index.html not built");
  else {
    const m = read("interview/mock/index.html");
    ["googlesyndication", "googletagmanager", "adsbygoogle", "gtag("].forEach((bad) => { if (m.includes(bad)) fail(`mock page contains ${bad}`); });
    if (!m.includes('id="ivData"') || !m.includes('src="../../js/interview.js"')) fail("mock page missing data or script");
    const data = JSON.parse(/<script type="application\/json" id="ivData">([\s\S]*?)<\/script>/.exec(m)[1].replace(/\\u003c/g, "<"));
    const total = CATS.reduce((n, c) => n + c.questions.length, 0);
    if (data.categories.reduce((n, c) => n + c.questions.length, 0) !== total) fail("mock data does not hold every question");
  }
}
{
  const src = read("js/interview.js").replace(/\/\/.*$/gm, "");
  ["fetch(", "XMLHttpRequest", "sendBeacon", "WebSocket", "innerHTML", "outerHTML", "insertAdjacentHTML", "eval(", "new Function", "document.write", "document.cookie", "sessionStorage", "indexedDB"].forEach((bad) => { if (src.includes(bad)) fail(`js/interview.js contains ${bad}`); });
  const keys = [...src.matchAll(/localStorage\.(?:get|set|remove)Item\(\s*([^,)]+)/g)].map((m) => m[1].trim());
  if (keys.some((k) => k !== "KEY")) fail("js/interview.js uses a storage key other than KEY");
  if (!/var KEY = "sp-interview:v1"/.test(src)) fail("storage key should be sp-interview:v1");
}

if (errors) { console.error(`${errors} interview check(s) failed`); process.exit(1); }
console.log(`Interview checks passed: ${CATS.length} categories, ${allQs.size} questions, ${ran} code examples executed.`);
