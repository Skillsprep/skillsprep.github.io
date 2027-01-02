#!/usr/bin/env node
/* SkillPrep static site generator.
 *   node tools/build.js
 * site root (index.html, guides/<slug>/index.html, about/, contact/, privacy/, terms/,
 * 404.html, sitemap.xml, robots.txt). No dependencies. */
"use strict";
const fs = require("fs");
const path = require("path");
const cfg = require("./config");
const TAKEAWAYS = require("./content/takeaways");
const APTITUDE = require("./content/aptitude.json").map((t) => ({ ...t, section: "Quantitative aptitude" })).concat(require("./content/reasoning.js"));
const APT_SECTIONS = [...new Set(APTITUDE.map((t) => t.section))];
const INTERVIEW = require("./content/interview.js");
const CALCS = require("./content/calculators.js");
// Power BI and Google Sheets guides live in their own files; place it right after the SQL guide in the site order.
const POSTS = (() => {
  const base = require("./content/guides"), extra = require("./content/powerbi"), sheets = require("./content/sheets");
  const at = base.findIndex((x) => x.slug === "sql-study-guide") + 1;
  const out = [...base.slice(0, at), ...extra, ...sheets, ...base.slice(at)];
  // Advanced Python guide goes right after the Python guide.
  const py = out.findIndex((x) => x.slug === "python-study-guide") + 1;
  out.splice(py, 0, ...require("./content/advpython"));
  // Developer fundamentals guide goes right after the Git guide.
  const dv = out.findIndex((x) => x.slug === "git-study-guide") + 1;
  out.splice(dv, 0, ...require("./content/devskills"));
  // Practical AI guide goes right before the Generative AI practice test.
  const ai = out.findIndex((x) => x.slug === "generative-ai-career-essentials-practice-test");
  out.splice(ai < 0 ? out.length : ai, 0, ...require("./content/practicalai"));
  // Lean Six Sigma study guide goes right before the Lean Six Sigma practice test.
  const ls = out.findIndex((x) => x.slug === "lean-six-sigma-practice-test");
  out.splice(ls < 0 ? out.length : ls, 0, ...require("./content/leansix"));
  return out;
})();
// Group questions by topic (topics in first-appearance order, original order kept within each topic)
// so each topic heading appears once in a test.
function groupByTopic(list) {
  const order = [];
  list.forEach((q) => { if (!order.includes(q.p)) order.push(q.p); });
  return order.flatMap((t) => list.filter((q) => q.p === t));
}
const qid = (text) => require("crypto").createHash("sha1").update(text).digest("hex").slice(0, 8);
// Answer order is shuffled at build time. Positions are dealt evenly across each set of questions, and the
// order depends only on the text, so rebuilding produces identical pages.
const hash = (s) => require("crypto").createHash("sha1").update(s).digest("hex");
function answerSlots(keys, size) {
  const slot = [];
  keys.map((k, i) => [hash("slot:" + k), i]).sort().forEach(([, i], rank) => { slot[i] = rank % size(i); });
  return slot;
}
function reorder(items, correct, to, key) {
  const rest = items.map((x, i) => [hash(key + ":" + i + ":" + x), x, i]).filter((r) => r[2] !== correct).sort().map((r) => r[1]);
  rest.splice(to, 0, items[correct]);
  return rest;
}
function shuffleBank(bank) {
  const slot = answerSlots(bank.map((q) => q.q), (i) => bank[i].o.length);
  return bank.map((q, i) => ({ ...q, o: reorder(q.o, q.a, slot[i], q.q), a: slot[i] }));
}
function shuffleInline(html) {
  const LABEL = /<label class="opt"[^>]*>[\s\S]*?<\/label>/g;
  const blocks = html.split('<div class="quiz" data-quiz>');
  const text = (b) => (/<p class="q-text"[^>]*>([\s\S]*?)<\/p>/.exec(b) || ["", b])[1];
  const slot = answerSlots(blocks.slice(1).map(text), (i) => blocks[i + 1].match(LABEL).length);
  return blocks.map((b, i) => {
    if (!i) return b;
    const labels = b.match(LABEL), correct = labels.findIndex((l) => /^<label class="opt"[^>]*data-correct/.test(l));
    if (correct < 0) throw new Error("Quiz without a correct option: " + text(b));
    const next = reorder(labels, correct, slot[i - 1], text(b));
    let n = 0;
    return b.replace(LABEL, () => next[n++]);
  }).join('<div class="quiz" data-quiz>');
}
const BANKS = {
  GENAI_QUESTIONS: require("./content/genai"),
  LEAN_QUESTIONS: groupByTopic(require("./content/lean").concat(require("./content/lean_more"))),
  POWERBI_QUESTIONS: groupByTopic(require("./content/powerbi_test")),
};
Object.keys(BANKS).forEach((k) => { BANKS[k] = shuffleBank(BANKS[k]); });

const ROOT = path.resolve(__dirname, "..");
const SITE = cfg.siteUrl.replace(/\/+$/, "") + "/";
const BASE = cfg.basePath.endsWith("/") ? cfg.basePath : cfg.basePath + "/";
const OG_IMAGE = SITE + "assets/og-image.png";

/* ---------------- helpers ---------------- */
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const stripTags = (h) => h.replace(/<[^>]*>/g, " ").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " ").trim();
const slugify = (s) => stripTags(s).toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const MONTHS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
function isoDate(str) {
  const m = /^(\w{3}) (\d{1,2}), (\d{4})$/.exec(str);
  if (!m) throw new Error("Bad date: " + str);
  return `${m[3]}-${String(MONTHS[m[1]] + 1).padStart(2, "0")}-${String(+m[2]).padStart(2, "0")}`;
}
const longDate = (iso) => {
  const [y, mo, d] = iso.split("-").map(Number);
  return `${Object.keys(MONTHS)[mo - 1]} ${d}, ${y}`;
};
function trimDesc(s, max = 158) {
  s = stripTags(s);
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\s—-]+$/, "") + "…";
}
// Meta description / title guards. Google sets no hard limit but truncates to the device width, so descriptions
// must be complete sentences that fit, and titles concise. Long ones need an explicit entry in tools/config.js.
const DESC_MAX = 158, TITLE_MAX = 60;
function guideDesc(p) {
  const d = (cfg.descriptions || {})[p.slug] || stripTags(p.excerpt);
  if (d.length > DESC_MAX) throw new Error(`${p.slug}: meta description is ${d.length} characters (max ${DESC_MAX}). Add a complete one to cfg.descriptions.`);
  if (/…|\.\.\.$/.test(d)) throw new Error(`${p.slug}: meta description must not be truncated with an ellipsis`);
  return d;
}
function guideTitle(p) {
  const t = (cfg.seoTitles || {})[p.slug] || p.title;
  const full = `${t} | ${cfg.siteName}`;
  if (full.length > TITLE_MAX) throw new Error(`${p.slug}: page title is ${full.length} characters (max ${TITLE_MAX}). Add a shorter one to cfg.seoTitles.`);
  return t;
}
const jsonLd = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;
function write(rel, content) {
  const f = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  if (f.endsWith('.html')) content = content.replace(/<pre>/g, '<pre tabindex="0">'); // scrollable code must be keyboard-reachable
  fs.writeFileSync(f, content);
}

/* ---------------- content preparation ---------------- */
// Rendered question banks -> static HTML (no runtime data files needed).
function renderBank(bankKey, prefix) {
  const bank = BANKS[bankKey];
  if (!bank) throw new Error("Unknown bank " + bankKey);
  const total = bank.length;
  let lastPart = null;
  let html = `<div class="mock" data-mock data-total="${total}" data-key="${prefix}">
  <noscript><div class="callout"><b>JavaScript needed</b> The interactive practice test and instant scoring need JavaScript. You can still read every question below.</div></noscript>
  
  <div class="assessment-header" style="background: var(--card); border: 1px solid var(--line); border-radius: var(--radius); padding: 16px 24px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; box-shadow: var(--shadow); position: sticky; top: 70px; z-index: 40;">
    <div>
      <div style="font-size: 0.85rem; font-weight: 600; color: var(--teal-text); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">Practice Assessment</div>
      <div class="mock-count" role="status" aria-live="polite" style="font-weight: 700; color: var(--navy); font-size: 1.1rem;">Answered 0 / ${total}</div>
      <div class="mock-hint" style="font-size: 0.85rem; color: var(--muted); margin-top: 4px;">Untimed · scored at the end</div>
    </div>
    <div style="flex: 1; margin: 0 32px; max-width: 400px; display: none;" class="desktop-only-progress">
      <div style="display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--muted); margin-bottom: 6px;"><span>Progress</span><span class="progress-pct">0%</span></div>
      <div style="height: 6px; background: var(--line); border-radius: 4px; overflow: hidden;"><div class="progress-fill" style="height: 100%; width: 0%; background: var(--teal); transition: width 0.3s ease;"></div></div>
    </div>
    <div class="mock-actions"><button class="btn mock-finish" type="button">Finish Assessment</button></div>
  </div>
  
  <div class="mock-result" role="status" tabindex="-1" aria-live="polite"></div>`;
  bank.forEach((it, i) => {
    if (it.p !== lastPart) {
      lastPart = it.p;
      const n = bank.filter((q) => q.p === it.p).length;
      html += `\n  <h3 class="mock-part">${esc(it.p)} <span>${n} question${n === 1 ? "" : "s"}</span></h3>`;
    }
    const id = `${prefix}-q${i + 1}`;
    html += `
  <div class="quiz" data-q data-qid="${qid(it.q)}" data-part="${esc(it.p)}" data-answer="${it.a}" id="${id}">
    <div class="q-head"><span>Question ${i + 1} of ${total}</span><span>${esc(it.p)}</span><button type="button" class="bm-btn" aria-pressed="false" hidden>☆ Bookmark</button></div>
    <div class="q-body" role="radiogroup" aria-labelledby="${id}-t">
      <p class="q-text" id="${id}-t">${esc(it.q)}</p>
      ${it.o.map((o, j) => `<label class="opt"><input type="radio" name="${id}" value="${j}"> ${esc(o)}</label>`).join("\n      ")}
    </div>
    <div class="q-explain"><b>Correct answer:</b> ${esc(it.o[it.a])}<br><span class="why">${esc(it.w || "")}</span></div>
  </div>`;
  });
  return html + "\n</div>";
}

// Remove inline quiz blocks (balanced <div> scan) so reading time counts prose only.
function stripQuizzes(html) {
  const marker = '<div class="quiz" data-quiz>';
  let out = "", i = 0;
  for (;;) {
    const at = html.indexOf(marker, i);
    if (at === -1) { out += html.slice(i); break; }
    out += html.slice(i, at);
    let depth = 0, j = at; const re = /<div\b|<\/div>/g; re.lastIndex = at;
    let m;
    while ((m = re.exec(html))) { depth += m[0] === "</div>" ? -1 : 1; j = re.lastIndex; if (depth === 0) break; }
    i = j;
  }
  return out;
}
function prepareBody(post, body) {
  // Bank placeholders -> static test markup
  body = body.replace(/<div id="([\w-]+)" data-bank="(\w+)"><\/div>/g, (_, id, key) => renderBank(key, id));
  // Inline quizzes: unique radio names, accessible groups, result region
  let qn = 0;
  body = body.split('<div class="quiz" data-quiz>').map((chunk, i) => {
    if (i === 0) return chunk;
    qn++;
    const id = `${post.slug}-iq${qn}`;
    chunk = chunk
      .replace(/name="q(\d+)"/g, `name="${post.slug}-q$1"`)
      .replace('<div class="q-body">', `<div class="q-body" role="radiogroup" aria-labelledby="${id}-t">`)
      .replace('<p class="q-text">', `<p class="q-text" id="${id}-t">`)
      .replace('<button class="check-btn">Check answer</button>', '<button type="button" class="check-btn">Check answer</button><span class="q-result" role="status" aria-live="polite"></span>');
    return chunk;
  }).join('<div class="quiz" data-quiz>');
  return shuffleInline(body);
}

// Extra in-depth teaching sections live in tools/content/extra/<slug>.js and are merged in
// just before the practice/exercise section of each page.
function withExtras(p) {
  const f = path.join(__dirname, "content", "extra", p.slug + ".js");
  if (!fs.existsSync(f)) return p;
  const extra = require(f);
  const at = p.sections.findIndex((s) => /^(Practical learning exercises|Practice test|How to use SkillPrep now)/.test(s.h));
  const sections = p.sections.slice();
  sections.splice(at < 0 ? sections.length : at, 0, ...extra);
  return { ...p, sections };
}
// Assessment timing. Untimed = a rough typical pace (not measured); timed = the optional timer's allowance, which must match secsFor() in js/site.js.
const TIMING = { untimedSecPerQ: 30, timedSecPerQ: 45 };
const untimedMin = (n) => Math.ceil((n * TIMING.untimedSecPerQ) / 60 / 5) * 5;
const timedMin = (n) => Math.ceil((n * TIMING.timedSecPerQ) / 60);
const posts = POSTS.map(withExtras).map((p, idx) => {
  // id of the full practice-test bank on this page (also the localStorage bookmark key), read before placeholders are rendered
  const bankMatch = p.sections.map((s) => /<div id="([\w-]+)" data-bank="(\w+)"><\/div>/.exec(s.body)).find(Boolean);
  const bankId = bankMatch ? bankMatch[1] : "";
  const bankKey = bankMatch ? bankMatch[2] : "";
  const sections = p.sections.map((s) => ({ h: s.h, id: slugify(s.h), body: prepareBody(p, s.body) }));
  const ids = new Set();
  sections.forEach((s) => { let b = s.id, n = 2; while (ids.has(s.id)) s.id = b + "-" + n++; ids.add(s.id); });
  const words = stripTags(p.intro + " " + p.sections.map((s) => stripQuizzes(s.body.replace(/<div id="[\w-]+" data-bank="\w+"><\/div>/, ""))).join(" ")).split(" ").length;
  const bankN = bankKey ? BANKS[bankKey].length : 0;
  if (bankN) sections.forEach((s) => { s.body = s.body.replace(/%%UNTIMED%%/g, untimedMin(bankN)).replace(/%%TIMED%%/g, timedMin(bankN)); });
  const readTime = bankN ? "About " + untimedMin(bankN) + " min (untimed)" : Math.max(2, Math.round(words / 200)) + " min read";
  return { ...p, idx, bankId, bankKey, sections, published: isoDate(p.date), reviewed: p.reviewed || cfg.lastReviewed, readTime, url: `guides/${p.slug}/`, sources: cfg.sources[p.slug] || [] };
});
const CATS = [...new Set(posts.map((p) => p.category))].filter(c => c !== "Getting started" && c !== "Getting Started");
// Homepage chips: the featured six first, the rest behind "More categories" (every category stays reachable).
const FEATURED = (cfg.featuredCategories || []).filter((c) => CATS.includes(c));
if (FEATURED.length !== (cfg.featuredCategories || []).length) throw new Error("featuredCategories names a category with no guides");
const MORE_CATS = CATS.filter((c) => !FEATURED.includes(c));
const inlineQs = posts.reduce((n, p) => n + (p.sections.map((s) => s.body).join("").match(/data-quiz/g) || []).length, 0);
const APT_QS = APTITUDE.reduce((n, t) => n + t.questions.length, 0);
const TOTAL_QS = inlineQs + Object.values(BANKS).reduce((n, b) => n + b.length, 0) + APT_QS;
// Single source of truth for every site-wide number shown on the homepage, About page and Practice Tests hub.
// "Getting Started" pages are informational explainers, so they are not counted as study guides or assessments.
const STATS = (() => {
  const assessments = posts.filter((p) => p.bankKey);
  const guides = posts.filter((p) => !p.bankKey && p.category.toLowerCase() !== "getting started");
  const articles = posts.length - guides.length - assessments.length;
  return { guides: guides.length, assessments: assessments.length, articles, entries: posts.length, resources: guides.length + assessments.length,
    questions: TOTAL_QS, assessmentQuestions: assessments.reduce((n, p) => n + BANKS[p.bankKey].length, 0), categories: CATS.length };
})();
// sanity: slugs unique, every legacy mapping lands on a real page
const slugSet = new Set(posts.map((p) => p.slug));
if (slugSet.size !== posts.length) throw new Error("Duplicate slugs");
Object.entries(cfg.related || {}).forEach(([k, arr]) => [k, ...arr].forEach((v) => { if (!slugSet.has(v)) throw new Error("related -> missing " + v); }));
Object.values(cfg.legacySlugs).forEach((v) => { if (!slugSet.has(v)) throw new Error("legacy -> missing " + v); });

/* ---------------- layout ---------------- */
// Ads and tag manager. Left off pages where visitors type personal details.
const THIRD_PARTY = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9455217122501464" crossorigin="anonymous"></script>
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-K5XP2442"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>
`;
function layout({ title, desc, path: pagePath, prefix, nav, body, ld = [], type = "website", robots = "index,follow", scripts = true, extraHead = "", thirdParty = true }) {
  const canonical = SITE + pagePath;
  const home = prefix || "./";
  const link = (p) => (prefix + p) || "./";
  // "section" marks the parent of the current page (for example Guides while reading a guide).
  const navItem = (key, label, href, cls = "") => `<a href="${href}"${nav === key ? ' aria-current="page"' : nav === key + ":section" ? ' aria-current="true"' : ""}${cls ? ` class="${cls}"` : ""}>${label}</a>`;
  const inPractice = nav === "tests" || nav === "aptitude" || nav === "typing";
  const inResume = nav === "resume" || nav === "ats";
  const popular = posts.slice(0, 3);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta name="google-site-verification" content="rOGMro0A_ltGwtwagVfnPJFPmn59apiGYOa0LKMT4n8">
<meta name="robots" content="${robots}">
<meta name="theme-color" content="#0D1B2A">
<meta property="og:site_name" content="${esc(cfg.siteName)}">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${OG_IMAGE}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${OG_IMAGE}">
<link rel="icon" href="${link("assets/favicon.svg")}" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet"></noscript>
<link rel="stylesheet" href="${link("css/style.css")}">
<script>(function(){try{if(localStorage.getItem("skillprep:theme")==="dark"){document.documentElement.setAttribute("data-theme","dark");}}catch(e){}})();</script>
${extraHead}${ld.map(jsonLd).join("\n")}
${thirdParty ? THIRD_PARTY : ""}</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <div class="container header-inner">
    <a href="${home}" class="logo"><span class="mark" aria-hidden="true">S</span> ${esc(cfg.siteName)}</a>
    <nav class="main-nav" id="mainNav" aria-label="Main">
      ${navItem("home", "Home", home, "nav-home")}
      ${navItem("guides", "Study Guides", link("guides/"))}
      <details class="nav-group${inPractice ? " is-current" : ""}">
        <summary>Practice</summary>
        <div class="nav-menu">
          ${navItem("tests", "<b>Practice tests</b><span>Full-length assessments</span>", link("practice-tests/"))}
          ${navItem("aptitude", "<b>Aptitude</b><span>Placement topics, timed mode</span>", link("aptitude/"))}
          ${navItem("typing", "<b>Typing test</b><span>30 seconds to 5 minutes, WPM</span>", link("typing-test/"))}
          <a href="${link("practice-tests/#guide-quizzes")}"><b>Guide quizzes</b><span>Short checks with explanations</span></a>
        </div>
      </details>
      ${navItem("projects", "Projects", link("projects/"))}
      ${navItem("interview", "Interview prep", link("interview/"))}
      <details class="nav-group${inResume ? " is-current" : ""}">
        <summary>Resume</summary>
        <div class="nav-menu">
          ${navItem("resume", "<b>Resume builder</b><span>Templates, A4 PDF, saved on your device</span>", link("resume-builder/"))}
          ${navItem("ats", "<b>ATS checker</b><span>Keywords, sections and wording</span>", link("ats-checker/"))}
        </div>
      </details>
      ${navItem("calculators", "Calculators", link("calculators/"))}
      ${navItem("about", "About", link("about/"))}
      ${navItem("contact", "Contact", link("contact/"))}
    </nav>
    <div class="header-tools">
    <a class="icon-btn" href="${link("./#searchInput")}" aria-label="Search guides and topics"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></a>
    <button class="theme-toggle" id="themeToggle" type="button" aria-label="Toggle dark mode"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg></button>
    <button class="burger icon-btn" id="burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="mainNav">☰</button>
    </div>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="foot-intro">
        <h2 class="foot-h">${esc(cfg.siteName)}</h2>
        <p class="foot-about">Free, concept-first study guides and unofficial practice tests for everyday work skills. Learn the "why" behind every answer.</p>
      </div>
      <nav aria-labelledby="footLearn">
        <h2 class="foot-h" id="footLearn">Learning resources</h2>
        <a href="${link("./#guides")}">All learning resources</a>
        <a href="${link("guides/")}">Study guides by subject</a>
        ${popular.map((p) => `<a href="${link(p.url)}">${esc(p.title.split(":")[0])}</a>`).join("\n        ")}
      </nav>
      <nav aria-labelledby="footPractice">
        <h2 class="foot-h" id="footPractice">Practice &amp; projects</h2>
        <a href="${link("practice-tests/")}">Practice tests</a>
        <a href="${link("aptitude/")}">Aptitude practice</a>
        <a href="${link("typing-test/")}">Typing speed test</a>
        <a href="${link("interview/")}">Interview preparation</a>
        <a href="${link("calculators/")}">Calculators &amp; study tools</a>
        <a href="${link("practice-tests/#guide-quizzes")}">Short guide quizzes</a>
        <a href="${link("projects/")}">Hands-on projects</a>
        <a href="${link("resume-builder/")}">Resume builder</a>
        <a href="${link("ats-checker/")}">ATS resume checker</a>
        ${typeof PROJECTS !== "undefined" ? PROJECTS.map((pr) => `<a href="${link("projects/" + pr.slug + "/")}">${esc(pr.title.replace(/^Project \d: /, ""))}</a>`).join("\n        ") : ""}
      </nav>
      <nav aria-labelledby="footAbout">
        <h2 class="foot-h" id="footAbout">About &amp; policies</h2>
        <a href="${link("about/")}">About</a>
        <a href="${link("contact/")}">Contact</a>
        <a href="${link("privacy/")}">Privacy policy</a>
        <a href="${link("terms/")}">Terms of use</a>
      </nav>
    </div>
    <div class="footer-bottom">
      <span>© 2026 ${esc(cfg.siteName)}. All rights reserved.</span>
      <span>Independent educational site. Not affiliated with LinkedIn, Microsoft or any other vendor; product names are trademarks of their owners.</span>
    </div>
  </div>
</footer>
<button class="back-top" id="backTop" type="button" aria-label="Back to top">↑</button>
<div id="cookieConsent" class="cookie-consent" role="region" aria-label="Cookie and advertising notice" hidden>
  <div class="cookie-inner">
    <p>SkillPrep stores your quiz progress, theme choice and this notice in your browser's local storage, and sets no cookies of its own. Ads are served by Google AdSense, which may use cookies<span class="ck-more">; where the law requires it, Google shows its own consent choices</span>. See our <a href="${link("privacy/")}">Privacy Policy</a>.</p>
    <div class="cookie-actions">
      <button id="cookieAccept" class="btn">OK</button>
    </div>
  </div>
</div>
${scripts ? `<script src="${link("js/site.js")}" defer></script>` : ""}
</body>
</html>
`;
}

/* ---------------- pages ---------------- */
function getQuestionCount(p) {
  const inline = (p.sections.map(s => s.body).join("").match(/data-quiz/g) || []).length;
  if (p.bankKey) return BANKS[p.bankKey].length;
  return inline;
}

/* Subject icons: small inline SVGs (24x24, stroke = currentColor) so cards need no image downloads. */
const ICON_PATHS = {
  "Excel": '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  "Google Sheets": '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 12h8v6H8zM8 15h8M12 12v6"/>',
  "Python": '<path d="m4 17 6-5-6-5"/><path d="M12 19h8"/>',
  "JavaScript": '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1"/>',
  "SQL": '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  "Power BI": '<path d="M3 3v18h18"/><path d="M8 17v-5M13 17V8M18 17v-9"/>',
  "Git": '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="8" r="2.5"/><path d="M6 8.5v7M18 10.5c0 4-6 3-11 5.5"/>',
  "Developer Skills": '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m7 10 3 2-3 2M13 15h4"/>',
  "Project Management": '<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 2h6v4H9zM9 12l2 2 4-4"/>',
  "Marketing": '<path d="M3 11v3a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  "PowerPoint": '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4M8 21h8M7 13l3-3 2 2 4-4"/>',
  "Generative AI": '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  "AI": '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4M10 10h4v4h-4z"/>',
  "Lean Six Sigma": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  "Getting Started": '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'
};
ICON_PATHS["Aptitude"] = '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15v3M8 18h4"/>';
const subjectIcon = (cat, size = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON_PATHS[cat] || ICON_PATHS["Getting Started"]}</svg>`;
// Related keywords per subject: searchable, and offered as "Skill" suggestions in the homepage search box.
const SUBJECT_KEYWORDS = {
  "Excel": ["XLOOKUP", "VLOOKUP", "Pivot tables", "Spreadsheet formulas", "Conditional formatting"],
  "Google Sheets": ["QUERY function", "IMPORTRANGE", "Apps Script", "Spreadsheet formulas"],
  "Python": ["List comprehensions", "Exceptions", "Generators", "Decorators", "Dataclasses", "Async"],
  "JavaScript": ["Closures", "Promises", "Hoisting", "Arrow functions", "Async/await"],
  "SQL": ["Joins", "GROUP BY", "Window functions", "Subqueries", "Databases"],
  "Power BI": ["DAX measures", "Power Query", "Star schema", "PL-300", "Data visualisation"],
  "Git": ["GitHub", "Branching", "Merge conflicts", "Rebase", "Version control"],
  "Developer Skills": ["Command line", "JSON", "Regular expressions", "HTTP", "Debugging"],
  "Project Management": ["Agile", "Scrum", "Risk management", "Stakeholders", "Critical path"],
  "Marketing": ["SEO", "Digital marketing", "Analytics", "Email marketing", "Social media"],
  "PowerPoint": ["Slide design", "Presentations", "Slide master", "Animations"],
  "Generative AI": ["Copilot", "Microsoft 365 Copilot", "Prompt engineering", "LLMs"],
  "AI": ["Prompting", "AI ethics", "EU AI Act", "NIST AI RMF", "Data privacy"],
  "Lean Six Sigma": ["DMAIC", "5 Whys", "PDCA", "Fishbone diagram", "Control charts", "Process improvement"],
  "Getting Started": ["LinkedIn skill assessments"]
};
const shortTitle = (p) => p.title.replace(/:.*/, "");
const ICON_SM = {
  level: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 20v-6M12 20V9M18 20V4"/></svg>',
  time: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  qs: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01"/></svg>',
  arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
};

function card(p, prefix) {
  const qCount = getQuestionCount(p);
  const isTest = /practice-test/.test(p.slug);
  const difficulty = isTest ? "Intermediate – Advanced" : p.category === "Getting Started" ? "All levels" : "Beginner – Intermediate";
  const actionText = isTest ? "Start Practice Test" : p.category === "Getting Started" ? "Read Guide" : "Start Learning";
  const kws = SUBJECT_KEYWORDS[p.category] || [];
  // Searchable text: title (incl. subtitle), excerpt, subject, related keywords and section headings (the skills each guide covers).
  const searchText = [p.title, p.excerpt, p.category, kws.join(" "), p.sections.map((s) => stripTags(s.h)).join(" ")].join(" ").toLowerCase();
  // Full practice tests carry a bookmark storage key (the bank id) so the dashboard can list their bookmarks.
  const bmAttr = p.bankId ? ` data-bmkey="${p.bankId}"` : "";
  // Dashboard data: total questions and, for full assessments, topic names in the order the test saves per-topic scores.
  const topicAttr = p.bankKey ? ` data-topics="${esc([...new Set(BANKS[p.bankKey].map((q) => q.p))].join("|"))}"` : "";
  return `<a class="post-card rc${isTest ? " rc-test" : ""}" href="${prefix}${p.url}"${bmAttr}${topicAttr} data-total="${qCount}" data-cat="${esc(p.category)}" data-title="${esc(shortTitle(p))}" data-kw="${esc(kws.join("|"))}" data-search="${esc(searchText)}">
        <div class="rc-top">
          <span class="rc-icon">${subjectIcon(p.category)}</span>
          <span class="cat">${esc(p.category)}</span>
          ${isTest ? '<span class="rc-badge">Full assessment</span>' : ""}
        </div>
        <h3 data-hl>${esc(shortTitle(p))}</h3>
        <p class="excerpt" data-hl>${esc(p.excerpt)}</p>
        <ul class="rc-meta">
          <li>${ICON_SM.level}<span class="visually-hidden">Difficulty: </span>${difficulty}</li>
          <li>${ICON_SM.time}${esc(p.readTime)}</li>
          ${qCount > 0 ? `<li>${ICON_SM.qs}${qCount} questions</li>` : ""}
        </ul>
        <span class="btn rc-action">${actionText} ${ICON_SM.arrow}</span>
      </a>`;
}

// Aptitude topics as library cards, so homepage search, filters and the dashboard cover them too.
function aptCard(t) {
  const desc = t.description.split(": ").slice(1).join(": ").replace(/^./, (c) => c.toUpperCase());
  const search = ["aptitude placement", t.section, t.name, t.description, t.formulas.join(" ")].join(" ").toLowerCase();
  return `<a class="post-card rc" href="aptitude/${t.slug}/" data-total="${t.questions.length}" data-cat="Aptitude" data-title="${esc(t.name)}" data-kw="" data-search="${esc(search)}">
        <div class="rc-top">
          <span class="rc-icon">${subjectIcon("Aptitude")}</span>
          <span class="cat">Aptitude</span>
        </div>
        <h3 data-hl>${esc(t.name)}</h3>
        <p class="excerpt" data-hl>${esc(desc)}</p>
        <ul class="rc-meta">
          <li>${ICON_SM.qs}${t.questions.length} questions</li>
          <li>${ICON_SM.time}Practice or timed</li>
        </ul>
        <span class="btn rc-action">Practise ${ICON_SM.arrow}</span>
      </a>`;
}

function pathCard({ id = "", href, icon, title, text, meta, action }) {
  return `<li${id ? ` id="${id}"` : ""}><a class="path-card" href="${href}">
          <span class="rc-icon">${subjectIcon(icon)}</span>
          <h3>${title}</h3>
          <p>${text}</p>
          <span class="path-meta">${meta}</span>
          <span class="path-action">${action} ${ICON_SM.arrow}</span>
        </a></li>`;
}

function homePage() {
  const legacy = JSON.stringify(cfg.legacySlugs);
  const redirect = `<script>(function(){var h=location.hash;if(h.indexOf("#/")!==0)return;var m=${legacy},p=h.slice(2).split("/");var t=null;if(p[0]==="post"&&m[p[1]])t="guides/"+m[p[1]]+"/";else if(p[0]==="about")t="about/";else if(p[0]==="contact")t="contact/";if(t)location.replace(t);})();</script>\n`;
  const tests = posts.filter((p) => /practice-test/.test(p.slug));
  const body = `
<section class="hero hero-v2">
  <div class="container">
    <p class="hero-eyebrow">Free career preparation · No sign-up</p>
    <h1>Build Skills. Test Knowledge. <span>Grow Your Career.</span></h1>
    <p class="hero-lead">Study guides, practice tests and placement aptitude questions for Excel, SQL, Python, Power BI, AI and more — learn the “why” behind every answer.</p>
    <div class="hero-actions">
      <a href="#guides" class="btn btn-lg">Explore Learning Resources</a>
      <a href="aptitude/" class="btn btn-lg btn-ghost">Practise Aptitude</a>
    </div>
    <form class="search-bar sp-search" id="searchForm" role="search" action="./" method="get">
      <label for="searchInput" class="visually-hidden">Search by subject, skill, guide title or keyword</label>
      <svg class="sp-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input type="search" id="searchInput" name="q" placeholder="Search skills, guides or topics…" autocomplete="off" spellcheck="false" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="searchSuggest" aria-describedby="searchHint">
      <button type="button" class="sp-search-clear" id="searchClear" aria-label="Clear search" hidden><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      <button type="submit" class="sp-search-go">Search</button>
      <ul class="sp-suggest" id="searchSuggest" role="listbox" aria-label="Search suggestions" hidden></ul>
    </form>
    <p class="sp-search-hint" id="searchHint">Try “pivot tables”, “percentages” or “closures”. Use ↑ ↓ to pick a suggestion.</p>
    <dl class="hero-stats">
      <div class="hero-stat"><dt>Study Guides</dt><dd>${STATS.guides}</dd></div>
      <div class="hero-stat"><dt>Practice Questions</dt><dd>${STATS.questions}</dd></div>
      <div class="hero-stat"><dt>Aptitude Topics</dt><dd>${APTITUDE.length}</dd></div>
      <div class="hero-stat"><dt>Full-Length Assessments</dt><dd>${STATS.assessments}</dd></div>
    </dl>
  </div>
</section>

<section class="section dash" id="dashboard" aria-labelledby="dashTitle" hidden>
  <div class="container">
    <div class="dash-head">
      <div>
        <h2 class="section-title" id="dashTitle">Your Learning Dashboard</h2>
        <p class="section-sub">Built only from answers saved in this browser. Nothing is sent to a server.</p>
      </div>
      <div class="dash-tools" id="dashTools">
        <button type="button" class="btn btn-outline btn-sm" id="clearDashBtn">Reset progress</button>
      </div>
    </div>

    <div class="dash-kpis">
      <div class="dash-kpi"><span class="dash-kpi-label">Questions attempted</span><b id="dashTotalQs">0</b><span class="dash-kpi-sub" id="dashTotalSub"></span></div>
      <div class="dash-kpi"><span class="dash-kpi-label">Accuracy rate</span><b id="dashAccuracy">0%</b><span class="dash-meter" aria-hidden="true"><i id="dashAccBar"></i></span></div>
      <div class="dash-kpi"><span class="dash-kpi-label">Modules started</span><b id="dashCompleted">0</b><span class="dash-kpi-sub" id="dashModSub"></span></div>
      <div class="dash-kpi"><span class="dash-kpi-label">Overall progress</span><b id="dashOverall">0%</b><span class="dash-meter" aria-hidden="true"><i id="dashOverallBar"></i></span></div>
    </div>

    <div class="dash-panels">
      <div class="dash-panel">
        <h3 class="dash-h">Recent activity</h3>
        <ol class="dash-list" id="dashRecent"></ol>
        <p class="dash-empty" id="dashRecentEmpty" hidden>Activity dates are saved from now on. Answer a question or finish a test to start your log.</p>
      </div>
      <div class="dash-panel">
        <h3 class="dash-h">Weakest topics</h3>
        <ol class="dash-list" id="dashWeak"></ol>
        <p class="dash-empty" id="dashWeakEmpty" hidden>Answer at least 3 questions in a guide, or finish a full assessment, to see where to focus.</p>
      </div>
      <div class="dash-panel">
        <h3 class="dash-h">Best assessment scores</h3>
        <ol class="dash-list" id="dashBest"></ol>
        <p class="dash-empty" id="dashBestEmpty" hidden>Finish a full-length assessment to record a best score. <a href="practice-tests/">See practice tests</a></p>
      </div>
      <div class="dash-panel" id="dashBookmarks" hidden>
        <h3 class="dash-h">Bookmarked questions</h3>
        <ul class="dash-bm-list" id="dashBmList"></ul>
      </div>
    </div>

    <h3 class="dash-h dash-h-lg">Continue learning</h3>
    <div class="post-grid" id="dashGrid"></div>
  </div>
</section>

<section class="section paths" aria-labelledby="pathsTitle">
  <div class="container">
    <h2 class="section-title" id="pathsTitle">Choose how to prepare</h2>
    <p class="section-sub">Learn a skill, test it, practise for placement rounds or build something with real files.</p>
    <ul class="path-grid">
        ${pathCard({ href: "guides/", icon: "Getting Started", title: "Study guides", text: "Concepts explained with worked examples and short quizzes.", meta: `${STATS.guides} guides`, action: "Browse guides" })}
        ${pathCard({ href: "practice-tests/", icon: "Project Management", title: "Practice tests", text: "Unofficial full-length assessments with a topic breakdown.", meta: `${STATS.assessments} tests · ${STATS.assessmentQuestions} questions`, action: "Take a test" })}
        ${pathCard({ id: "aptitude", href: "aptitude/", icon: "Aptitude", title: "Placement aptitude", text: "Quantitative and logical reasoning topics in practice or timed mode.", meta: `${APTITUDE.length} topics · ${APT_QS} questions`, action: "Start practising" })}
        ${pathCard({ href: "projects/", icon: "Power BI", title: "Hands-on projects", text: "Download data, finish the tasks and check the answer key.", meta: `${PROJECTS.length} projects`, action: "View projects" })}
    </ul>
    <div class="card apt-mock-cta"><div><h3>Resume builder</h3><p class="muted">Write your resume, pick a template and save it as an A4 PDF. Your details stay in your browser.</p></div><a class="btn" href="resume-builder/">Build a resume</a></div>
    <div class="card apt-mock-cta"><div><h3>ATS resume checker</h3><p class="muted">Paste your resume and a job description to see missing keywords, section problems and vague wording. It runs in your browser.</p></div><a class="btn" href="ats-checker/">Check your resume</a></div>
    <div class="card apt-mock-cta"><div><h3>Typing speed test</h3><p class="muted">Test your speed and accuracy for 30 seconds up to 5 minutes. Results stay in your browser.</p></div><a class="btn" href="typing-test/">Test your typing</a></div>
    <div class="card apt-mock-cta"><div><h3>Interview preparation</h3><p class="muted">${INTERVIEW.reduce((n, c) => n + c.questions.length, 0)} questions across HR, technical and programming topics, each with a sample answer, plus a self-assessed mock interview.</p></div><a class="btn" href="interview/">Prepare for interviews</a></div>
    <div class="card apt-mock-cta"><div><h3>Calculators and study tools</h3><p class="muted">Percentage, average, CGPA and GPA calculators, a timetable generator, Pomodoro timer, word counter, flashcards, quiz maker and daily planner. Nothing you type is saved.</p></div><a class="btn" href="calculators/">Open the tools</a></div>
  </div>
</section>

<section class="section alt" id="guides">
  <div class="container">
    <h2 class="section-title" id="gridTitle">All learning resources</h2>
    <p class="section-sub" id="gridSub">Study guides, practice tests and aptitude topics in one searchable list.</p>
    <p class="visually-hidden" id="searchStatus" role="status" aria-live="polite" aria-atomic="true"></p>
    <div class="chip-wrap" role="group" aria-label="Filter by category">
      <div class="chip-row" id="chips">
        <button type="button" class="chip active" data-cat="All" aria-pressed="true">All</button>
        <button type="button" class="chip" data-cat="Aptitude" aria-pressed="false">Aptitude</button>
        ${FEATURED.map((c) => `<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join("\n        ")}
        <button type="button" class="chip chip-more" id="chipMore" aria-expanded="false" aria-controls="chipsMore"><span>More categories</span> <span class="chip-count">${MORE_CATS.length}</span></button>
      </div>
      <div class="chip-row chip-extra" id="chipsMore" hidden>
        ${MORE_CATS.map((c) => `<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join("\n        ")}
      </div>
    </div>
    <div class="post-grid" id="grid">
      ${posts.map((p) => card(p, "")).join("\n      ")}
      ${APTITUDE.map(aptCard).join("\n      ")}
    </div>
    <div class="empty-state" id="emptyState" hidden>
      <div class="empty-icon" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8.5 11h5"/></svg></div>
      <h3>No guides found</h3>
      <p id="emptyMsg">Try a different keyword or category.</p>
      <div class="empty-try">
        <span>Popular subjects:</span>
        ${FEATURED.slice(0, 4).map((c) => `<button type="button" class="chip" data-try="${esc(c)}">${esc(c)}</button>`).join("\n        ")}
      </div>
      <button type="button" class="btn btn-outline" id="emptyReset">Clear search and filters</button>
    </div>
  </div>
</section>

<section class="section" id="projects" aria-labelledby="projTitle">
  <div class="container">
    <div class="dash-head">
      <div>
        <h2 class="section-title" id="projTitle">Hands-on practice projects</h2>
        <p class="section-sub">Download a synthetic dataset, work through the tasks, then check your results against the answer key.</p>
      </div>
      <a class="btn btn-outline btn-sm" href="projects/">All projects</a>
    </div>
    <div class="proj-grid">
      ${PROJECTS.map((pr, i) => projectCard(pr, i, "projects/")).join("\n      ")}
    </div>
  </div>
</section>

<section class="section alt" aria-labelledby="faqTitle">
  <div class="container narrow">
    <h2 class="section-title" id="faqTitle">Frequently Asked Questions</h2>
    <div class="faq-list">
      ${[["How does SkillPrep work?", "SkillPrep provides comprehensive study guides and interactive practice tests for essential professional skills like Excel, SQL, and Python. Read the guides to learn concepts, then test your knowledge."],
        ["Is my progress saved?", "Yes! Your progress on practice tests is saved anonymously and securely in your browser's local storage. We don't require an account or track you across devices."],
        ["Do you provide official certifications?", "No, we are an independent educational platform. Our materials are designed to help you prepare for real-world assessments and interviews, but we are not affiliated with official vendors."]]
        .map(([q, a]) => `<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join("\n      ")}
    </div>
  </div>
</section>`;
  return layout({
    title: "SkillPrep — Free Study Guides & Practice Tests for Work Skills",
    desc: "Free, concept-first study guides and practice quizzes for Excel, Python, SQL, JavaScript, Git, project management, generative AI and more — every answer explained.",
    path: "", prefix: "", nav: "home", body, extraHead: redirect,
    ld: [
      { "@context": "https://schema.org", "@type": "WebSite", name: cfg.siteName, url: SITE, description: "Free study guides and practice tests for everyday work skills." },
      { "@context": "https://schema.org", "@type": "Organization", name: cfg.siteName, url: SITE, logo: SITE + "assets/favicon.svg" }
    ]
  });
}

function guidePage(p) {
  const prefix = "../../";
  const curated = ((cfg.related || {})[p.slug] || []).map((slug) => posts.find((x) => x.slug === slug)).filter(Boolean);
  const related = posts.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 3);
  const rel = (curated.length ? curated : (related.length ? related : posts.filter((x) => x.slug !== p.slug))).slice(0, 3);
  const prev = posts[p.idx - 1], next = posts[p.idx + 1];
  const isTest = /practice-test/.test(p.slug);
  const body = `
<div id="progress" aria-hidden="true"></div>
<section class="article-hero">
  <div class="container">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="${prefix}">Home</a> <span aria-hidden="true" class="sep">›</span> <a href="${prefix}guides/">Guides</a> <span aria-hidden="true" class="sep">›</span> <span aria-current="page">${esc(p.category)}</span></nav>
    <div class="cat">${esc(p.category)}</div>
    <h1>${esc(p.title)}</h1>
    <div class="meta">
      <span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> ${esc(p.readTime)}</span>
      ${getQuestionCount(p) > 0 ? `<span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> ${getQuestionCount(p)} Questions</span>` : ""}
      <span>Published <time datetime="${p.published}">${longDate(p.published)}</time></span>
      <span>Reviewed <time datetime="${p.reviewed}">${longDate(p.reviewed)}</time></span>
    </div>
  </div>
</section>
<div class="container article-wrap">
  <article class="article-body">
    <p class="note"><b>Unofficial study resource.</b> ${isTest ? "These practice questions are independent study aids, not official exam content." : "Written independently of any exam provider, employer or software vendor."}</p>
    <details class="toc-mobile">
      <summary>On this page</summary>
      <div class="toc">
        ${p.sections.map((s) => `<a href="#${s.id}">${esc(s.h)}</a>`).join("\n        ")}
        ${p.sources.length ? `<a href="#sources">Sources &amp; further reading</a>` : ""}
      </div>
    </details>
    <p class="lead">${p.intro}</p>
    ${TAKEAWAYS[p.slug] ? `<aside class="takeaways" aria-labelledby="takeTitle"><h2 id="takeTitle">Key takeaways</h2><ul>${TAKEAWAYS[p.slug].map((t) => `<li>${esc(t)}</li>`).join("")}</ul></aside>` : ""}
    ${p.sections.map((s) => `<h2 id="${s.id}">${esc(s.h)}</h2>${s.body}`).join("\n    ")}
    ${p.sources.length ? `<h2 id="sources">Sources &amp; further reading</h2>
    <ul class="sources">${p.sources.map(([t, u]) => `<li><a href="${esc(u)}" rel="noopener noreferrer" target="_blank">${esc(t)}</a></li>`).join("")}</ul>` : ""}
    <hr class="sep">
    <section class="rel-guides" aria-labelledby="relTitle">
      <h2 id="relTitle">Keep learning</h2>
      <div class="rel-grid">
        ${rel.map((r) => `<a class="rel-card" href="${prefix}${r.url}"><span class="rc-icon">${subjectIcon(r.category, 20)}</span><span class="rel-text"><small>${esc(r.category)}</small><b>${esc(shortTitle(r))}</b><span>${esc(r.readTime)}</span></span></a>`).join("\n        ")}
      </div>
    </section>
    <nav class="prevnext" aria-label="More guides">
      ${prev ? `<a class="prev" href="${prefix}${prev.url}"><small>← Previous</small>${esc(prev.title)}</a>` : "<span></span>"}
      ${next ? `<a class="next" href="${prefix}${next.url}"><small>Next →</small>${esc(next.title)}</a>` : "<span></span>"}
    </nav>
    <a href="${prefix}guides/" class="btn btn-link">← Back to all guides</a>
  </article>
  <aside class="sidebar">
    <div class="box toc-box">
      <h2 class="box-h">On this page</h2>
      <div class="toc">
        ${p.sections.map((s) => `<a href="#${s.id}" data-toc="${s.id}">${esc(s.h)}</a>`).join("\n        ")}
        ${p.sources.length ? `<a href="#sources" data-toc="sources">Sources &amp; further reading</a>` : ""}
      </div>
    </div>
    <div class="box rel">
      <h2 class="box-h">Related guides</h2>
      ${rel.map((r) => `<a href="${prefix}${r.url}">${esc(r.title)}</a>`).join("\n      ")}
    </div>
    ${(() => { const pj = typeof PROJECTS !== "undefined" && PROJECTS.find((x) => x.guide[0] === p.slug); return pj ? `<div class="box">
      <h2 class="box-h">Practice project</h2>
      <a href="${prefix}projects/${pj.slug}/">${esc(pj.title.replace(/^Project \d: /, ""))}</a>
      <p class="box-p">Download a synthetic dataset and check your work against an answer key.</p>
    </div>` : ""; })()}
    <div class="box">
      <h2 class="box-h">Share this guide</h2>
      <button type="button" class="btn btn-share" id="shareBtn" data-url="${SITE + p.url}" data-title="${esc(p.title)}">Copy Link</button>
    </div>
    <div class="box">
      <h2 class="box-h">Spotted a mistake?</h2>
      <p class="box-p">We correct errors quickly. Tell us what's wrong and we'll fix it.</p>
      <a class="btn btn-link" href="../../contact/">Report a correction</a>
    </div>
  </aside>
</div>`;
  const url = SITE + p.url;
  return layout({
    title: `${guideTitle(p)} | ${cfg.siteName}`,
    desc: guideDesc(p),
    path: p.url, prefix, nav: "guides:section", body, type: "article",
    ld: [
      { "@context": "https://schema.org", "@type": "Article", headline: p.title, description: trimDesc(p.excerpt, 300), datePublished: p.published, dateModified: p.reviewed,
        author: { "@type": "Organization", name: cfg.siteName + " editorial team" }, publisher: { "@type": "Organization", name: cfg.siteName, logo: { "@type": "ImageObject", url: SITE + "assets/favicon.svg" } },
        mainEntityOfPage: url, image: OG_IMAGE, articleSection: p.category, inLanguage: "en" },
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: "Guides", item: SITE + "guides/" },
        { "@type": "ListItem", position: 3, name: p.title, item: url } ] }
    ]
  });
}

function pageHero(h1, sub) {
  return `<section class="page-hero"><div class="container"><h1>${h1}</h1><p>${sub}</p></div></section>`;
}

function guidesHub() {
  const cats = [...new Set(posts.map((p) => p.category))];
  const body = `${pageHero("All Study Guides", "Every SkillPrep guide and practice test, grouped by skill. Each one is unofficial, concept-first and reviewed on the date shown on the guide.")}
<div class="container">
  <p class="section-sub" style="margin:24px 0 0">${STATS.entries} entries listed: ${STATS.guides} study guides, ${STATS.assessments} full-length assessments and ${STATS.articles} informational article.</p>
  <div class="card prose">
    ${cats.map((c) => `<h2>${esc(c)}</h2>
    <ul>
      ${posts.filter((p) => p.category === c).map((p) => `<li><a href="${p.slug}/">${esc(p.title)}</a> — ${esc(stripTags(p.excerpt))}</li>`).join("\n      ")}
    </ul>`).join("\n    ")}
  </div>
</div>`;
  return layout({
    title: `All Study Guides and Practice Tests | ${cfg.siteName}`,
    desc: `Browse ${STATS.entries} SkillPrep entries: ${STATS.guides} study guides, ${STATS.assessments} full-length practice tests and ${STATS.articles} informational article, each unofficial and concept-first.`,
    path: "guides/", prefix: "../", nav: "guides", body,
    ld: [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: "Guides", item: SITE + "guides/" } ] }]
  });
}

function testsHub() {
  // Full-length assessments = guides that carry a question bank. Everything is derived from the existing data.
  const tests = posts.filter((p) => p.bankKey);
  const total = STATS.assessmentQuestions;
  const st = (label, value) => `<div class="exam-stat"><dt>${label}</dt><dd>${value}</dd></div>`;
  const cardHtml = (p) => {
    const n = BANKS[p.bankKey].length;
    const topicList = [...new Set(BANKS[p.bankKey].map((q) => q.p))];
    const shown = topicList.slice(0, 5);
    const guide = posts.find((g) => g.slug === ((cfg.related || {})[p.slug] || [])[0]);
    const name = esc(shortTitle(p));
    return `<article class="exam-card" data-best-key="${p.bankId}">
        <div class="rc-top">
          <span class="rc-icon">${subjectIcon(p.category)}</span>
          <span class="cat">${esc(p.category)}</span>
          <span class="rc-badge">Full assessment</span>
        </div>
        <h3>${name}</h3>
        <p class="excerpt">${esc(p.excerpt)}</p>
        <dl class="exam-stats">
          ${st("Questions", n)}
          ${st("Duration", `~${untimedMin(n)} min`)}
          ${st("Timed mode", `${timedMin(n)} min`)}
          ${st("Difficulty", "Intermediate – Advanced")}
        </dl>
        <div class="exam-topics">
          <span class="exam-topics-label">${topicList.length} topics covered</span>
          <ul>${shown.map((t) => `<li>${esc(t)}</li>`).join("")}${topicList.length > shown.length ? `<li class="more">+${topicList.length - shown.length} more</li>` : ""}</ul>
        </div>
        <p class="exam-best" hidden>Your best score: <b></b></p>
        <div class="exam-actions">
          <a class="btn" href="../${p.url}" aria-label="Start assessment: ${name}">Start Assessment</a>
          ${guide ? `<a class="exam-guide-link" href="../${guide.url}">Related study guide: <b>${esc(shortTitle(guide))}</b> →</a>` : ""}
        </div>
      </article>`;
  };
  // Short guide quizzes: guides with inline questions, linked to the section that holds them.
  const quizzes = posts.filter((p) => !p.bankKey && getQuestionCount(p) > 0).map((p) => {
    const s = p.sections.find((x) => x.body.includes("data-quiz"));
    return { p, n: getQuestionCount(p), href: `../${p.url}${s ? "#" + s.id : ""}` };
  });
  const body = `${pageHero("Practice Tests", "Full-length unofficial practice assessments. Choose one, answer at your own pace and get an explanation for every question.")}
<div class="container" style="padding-top:32px;padding-bottom:40px">
  <p class="note"><b>Unofficial practice material.</b> These tests are independent study aids written by SkillPrep. They are not official exam content and are not affiliated with or endorsed by any exam provider, employer or software vendor. Scores here do not predict results on any real assessment.</p>
  <div class="exam-compare">
    <div><b>Full-length assessment</b><span>${STATS.assessments} available · scored at the end · topic breakdown · best score saved · optional timer</span></div>
    <div><b>Guide quiz</b><span>${quizzes.length} guides · short · instant feedback on each question · inside the study guide</span></div>
  </div>
  <h2 class="section-title" style="margin:32px 0 6px">${STATS.assessments} full-length assessments · ${total} questions</h2>
  <p class="section-sub">Your answers and bookmarks are saved only in this browser. Durations are rough estimates (about ${TIMING.untimedSecPerQ} s per question untimed; the optional timer allows ${TIMING.timedSecPerQ} s).</p>
  <div class="exam-grid">
      ${tests.map(cardHtml).join("\n      ")}
  </div>
  <h2 class="section-title" style="margin:44px 0 6px" id="guide-quizzes">Short guide quizzes</h2>
  <p class="section-sub">Quick checks at the end of each study guide. Answer one question at a time and see the explanation straight away.</p>
  <ul class="quiz-list">
    ${quizzes.map(({ p, n, href }) => `<li><a href="${href}"><span class="rc-icon rc-icon-sm">${subjectIcon(p.category, 18)}</span><span class="quiz-list-title">${esc(shortTitle(p))}<small>${esc(p.category)}</small></span><span class="quiz-list-n">${n} questions</span></a></li>`).join("\n    ")}
  </ul>
</div>`;
  return layout({
    title: `Practice Tests: Unofficial Full-Length Assessments | ${cfg.siteName}`,
    desc: `Choose from ${STATS.assessments} unofficial full-length practice tests (${total} questions) with explained answers, bookmarks and links to the matching study guides.`,
    path: "practice-tests/", prefix: "../", nav: "tests", body,
    ld: [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: "Practice Tests", item: SITE + "practice-tests/" } ] }]
  });
}

function aboutPage() {
  const body = `${pageHero("About SkillPrep", "Honest, concept-first study guides for everyday work skills — because understanding beats memorizing.")}
<div class="container two-col">
  <div class="card prose">
    <h2>Why we exist</h2>
    <p>SkillPrep began as a set of study notes for LinkedIn Skill Assessments. LinkedIn has since retired that feature, so we rebuilt the site around what actually matters: the skills themselves. Excel, Python, SQL, JavaScript, Git and project management are tested in interviews and used at work every day.</p>
    <p>Online prep material tends to be either thin marketing copy or answer dumps. We take a different approach: <b>teach the concepts</b> behind the questions, and use practice questions that check your reasoning, not your memory.</p>
    <h3>What you will find here</h3>
    <ul>
      <li>Study guides that explain core concepts with worked examples</li>
      <li>Interactive practice questions with an explanation for every answer</li>
      <li>Full-length practice tests with instant scoring and a per-topic breakdown</li>
      <li>Links to official documentation so you can check and go deeper</li>
    </ul>
    <h3>Who publishes SkillPrep</h3>
    <p>SkillPrep is an independent educational resource. Content is published under the SkillPrep name, and we do not currently name individual authors or reviewers. We do not claim that guides or questions have been written or certified by named industry experts, exam providers or accredited institutions. Treat SkillPrep as a study aid and confirm anything important against the official sources linked from each guide.</p>
    <h3>Our editorial approach</h3>
    <ul>
      <li><b>Research.</b> Guides are based on publicly available official documentation, standards and reference material. Where a guide lists them, the sources appear under "Sources &amp; further reading" at the bottom of the guide.</li>
      <li><b>Practice questions.</b> Questions are written as independent practice material to check understanding of concepts, and every question has an explanation of the correct answer. We don't copy or publish official or "leaked" exam questions, and we don't claim to know what appears on any specific exam.</li>
      <li><b>References.</b> Links to official documentation are there so you can verify a point and go deeper. A link is a reference, not an endorsement of SkillPrep by the publisher of that page.</li>
      <li><b>Review.</b> Every guide shows when it was published and when it was last reviewed. We review content from time to time rather than on a fixed schedule, so the date shown is the last time we checked it, and software and exam details can change after that.</li>
      <li><b>Corrections.</b> Found an error or outdated detail? <a href="../contact/">Report it via the contact form</a> and we will check it and correct the page where needed.</li>
    </ul>
    <p class="muted"><i>Disclaimer: SkillPrep is an independent educational site and is not affiliated with, or endorsed by, LinkedIn Corporation, Microsoft or any other vendor. All product names are trademarks of their respective owners.</i></p>
  </div>
  <div>
    <div class="card" style="margin-bottom:22px">
      <h3 class="card-h">Site stats</h3>
      <p><b>${STATS.guides}</b> study guides</p>
      <p><b>${STATS.assessments}</b> full-length assessments (<a href="../practice-tests/">see all</a>)</p>
      <p><b>${STATS.articles}</b> additional informational article</p>
      <p><b>${STATS.entries}</b> total listed entries</p>
      <p><b>${STATS.questions}</b> practice questions, each with an explanation</p>
      <p><b>${STATS.categories}</b> skill categories</p>
    </div>
    <div class="card">
      <h3 class="card-h">Categories</h3>
      ${CATS.map((c) => `<a class="cat-link" href="./../?cat=${encodeURIComponent(c)}#guides">${esc(c)}</a>`).join("\n      ")}
    </div>
  </div>
</div>`;
  return layout({ title: "About SkillPrep | Free Study Guides", desc: "SkillPrep publishes free, concept-first study guides and practice tests for Excel, Python, SQL, JavaScript, Git and more. Learn how we write and review them.", path: "about/", prefix: "../", nav: "about", body });
}

function contactPage() {
  const body = `${pageHero("Contact us", "Request a guide, report a mistake, or just say hello.")}
<div class="container two-col">
  <div class="card">
    <h2 class="card-h">Send a message</h2>
    <form id="contactForm" action="https://formspree.io/f/xqaerlzq" method="POST">
      <div class="form-group"><label for="cName">Your name</label><input id="cName" name="name" required autocomplete="name" placeholder="Jane Doe"></div>
      <div class="form-group"><label for="cEmail">Email</label><input id="cEmail" name="email" type="email" required autocomplete="email" placeholder="you@email.com"></div>
      <div class="form-group"><label for="cTopic">Topic</label>
        <select id="cTopic" name="topic">
          <option>Request a new guide</option>
          <option>Correction / feedback</option>
          <option>Partnership</option>
          <option>Other</option>
        </select></div>
      <div class="form-group"><label for="cMsg">Message</label><textarea id="cMsg" name="message" rows="5" required placeholder="Which topic should we cover next?"></textarea></div>
      <!-- Honeypot -->
      <div style="display:none;"><label for="honeypot">Leave this field empty</label><input type="text" id="honeypot" name="honeypot"></div>
      <button class="btn" type="submit">Send message</button>
      <p class="form-note">Your name, email address and message are sent to us through Formspree, a third-party form service. See the <a href="../privacy/">Privacy Policy</a>.</p>
      <div id="formStatus" class="form-status" role="status" aria-live="polite"></div>
    </form>
  </div>
  <div>
    <div class="callout tip"><b>Guide requests welcome!</b> The most-requested topic each month gets priority.</div>
  </div>
</div>`;
  return layout({ title: "Contact SkillPrep", desc: "Request a study guide, report a correction or get in touch with the SkillPrep team.", path: "contact/", prefix: "../", nav: "contact", body });
}

function privacyPage() {
  const body = `${pageHero("Privacy policy", "Short and plain: what SkillPrep stores, and what third parties may collect.")}
<div class="container narrow">
  <div class="card prose">
    <p class="muted">Last updated ${longDate(cfg.privacyUpdated || cfg.lastReviewed)}</p>
    <h2>What we collect</h2>
    <p>SkillPrep has no accounts and no newsletter sign-up, and we do not run our own analytics. We do show advertising through Google AdSense and use a few third-party services, all described below.</p>
    <h2>What stays on your device</h2>
    <p>SkillPrep itself sets no cookies. It uses your browser's local storage to remember your practice-test scores, progress and bookmarks, your light or dark theme choice, and whether you dismissed the notice at the bottom of the page. If you use the resume builder, what you type is also stored there until you delete it; that page loads no advertising or tag manager scripts. The ATS resume checker analyses the text you paste inside your browser, does not save it and loads no advertising or tag manager scripts either. The typing speed test saves your last length and difficulty and up to 50 recent results (date, speed and accuracy, never the text you typed) in your browser, has a delete button, and loads no advertising or tag manager scripts. The mock interview saves up to 20 recent session summaries (date and your own ratings, never the answers you type) in your browser, has a delete button, and also loads no advertising or tag manager scripts. The student calculators (percentage, average, CGPA and GPA) and the study tools (timetable generator, Pomodoro timer, word counter, reading time calculator, flashcards, quiz maker and daily planner) work inside your browser and do not save or send what you type. This data stays on your device, is not sent to us, and you can clear it in your browser settings. The progress export and import buttons work entirely in your browser.</p>
    <h2>Advertising (Google AdSense)</h2>
    <p>SkillPrep shows ads served by Google AdSense. Google and its advertising partners may use cookies and similar technologies, and may collect information such as your IP address, browser details and the pages you visit, to serve and measure ads. Ads may be personalised or non-personalised. We do not receive this data and do not control which ads are shown.</p>
    <p>Visitors in the EEA, the UK and Switzerland: Google requires consent for personalised advertising there, collected through a consent management platform certified by Google. Where consent has not been given, only non-personalised or limited ads can be shown. Where Google's consent message is shown on this site, it lets you accept, reject or manage your choices, and the companies that may receive data are listed by Google in its <a href="https://support.google.com/adsense/answer/9012903" rel="noopener">ad technology partners</a> list. The notice at the bottom of our pages is informational only and is not a consent tool.</p>
    <p>You can manage or opt out of personalised advertising at <a href="https://adssettings.google.com" rel="noopener">Google Ads Settings</a> or <a href="https://www.aboutads.info" rel="noopener">aboutads.info</a>. To learn how Google uses information from sites that use its services, see <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">How Google uses information</a>.</p>
    <h2>Contact form</h2>
    <p>When you use the contact form, your name, email address, chosen topic and message are sent to us through Formspree, a third-party form service, which processes them on our behalf (see the <a href="https://formspree.io/legal/privacy-policy/" rel="noopener">Formspree privacy policy</a>). We use this only to reply or to fix the issue you raised.</p>
    <h2>Fonts</h2>
    <p>Pages load the Inter typeface from Google Fonts, so your browser connects to Google's servers and your IP address is shared with Google when a page loads.</p>
    <h2>Hosting</h2>
    <p>The site is hosted on GitHub Pages. As with any web host, GitHub may process technical data such as your IP address when you load a page; see GitHub's own privacy statement for details.</p>
    <h2>External links</h2>
    <p>Guides link to third-party sites such as official documentation. We are not responsible for their content or privacy practices.</p>
    <h2>Changes</h2>
    <p>If we add analytics, new advertising services or sign-ups, we will update this page <i>before</i> collecting any personal data.</p>
    <h2>Questions</h2>
    <p>Use the <a href="../contact/">contact form</a>.</p>
  </div>
</div>`;
  return layout({ title: "Privacy Policy | SkillPrep", desc: "How SkillPrep handles data: no accounts, local-storage progress, Google AdSense advertising, Google Fonts and the Formspree contact form.", path: "privacy/", prefix: "../", nav: "", body });
}

function termsPage() {
  const body = `${pageHero("Terms of use", "The simple ground rules for using SkillPrep.")}
<div class="container narrow">
  <div class="card prose">
    <p class="muted">Last updated ${longDate(cfg.lastReviewed)}</p>
    <h2>Educational use only</h2>
    <p>Guides and practice questions are provided for general learning. We work hard to keep them accurate, but we give no warranty, and software, exams and regulations change. Check official sources before relying on anything here for an important decision.</p>
    <h2>Independent and unofficial</h2>
    <p>SkillPrep is not affiliated with, endorsed by or sponsored by LinkedIn, Microsoft or any other company. Product and company names are trademarks of their owners. Practice tests are unofficial and do not predict any official exam, assessment or certification result.</p>
    <h2>Content</h2>
    <p>You may read, share links to and quote short extracts of our content with attribution. Please don't republish whole guides or practice tests elsewhere without asking.</p>
    <h2>Corrections and takedowns</h2>
    <p>If you believe something on this site is wrong, or infringes your rights, contact us through the <a href="../contact/">contact form</a> and we will review it promptly.</p>
    <h2>Liability</h2>
    <p>To the extent the law allows, SkillPrep is not liable for any loss arising from use of the site.</p>
  </div>
</div>`;
  return layout({ title: "Terms of Use | SkillPrep", desc: "Terms of use for SkillPrep's free educational study guides and practice tests.", path: "terms/", prefix: "../", nav: "", body });
}

function notFoundPage() {
  // 404.html is served by GitHub Pages at any URL depth, so it must use root-based asset paths.
  const body = `<section class="page-hero"><div class="container"><h1>Page not found</h1><p>That page doesn't exist or has moved. Try a search, or pick a guide below.</p></div></section>
<div class="container narrow" style="padding:40px 20px">
  <form class="search-bar light" action="${BASE}" method="get" role="search">
    <label for="nfq" class="visually-hidden">Search guides</label>
    <input id="nfq" type="search" name="q" placeholder="Search guides…">
    <button type="submit">Search</button>
  </form>
  <h2 class="section-title" style="margin-top:34px">Popular guides</h2>
  <ul class="nf-list">
    ${posts.map((p) => `<li><a href="${BASE}${p.url}">${esc(p.title)}</a></li>`).join("\n    ")}
  </ul>
  <p><a class="btn btn-link" href="${BASE}">← Back to the home page</a></p>
</div>`;
  const html = layout({ title: "Page not found | SkillPrep", desc: "The page you were looking for could not be found.", path: "404.html", prefix: "", nav: "", body, robots: "noindex,follow", scripts: false });
  // swap relative asset/links for base-rooted ones
  return html
    .replace('href="assets/favicon.svg"', `href="${BASE}assets/favicon.svg"`)
    .replace('href="css/style.css"', `href="${BASE}css/style.css"`)
    .replace(/(<header[\s\S]*?<\/header>)/, (m) => m.replace(/href="(?!https?:)([^"]*)"/g, (_, h) => `href="${BASE}${h.replace(/^\.\//, "")}"`))
    .replace(/(<footer[\s\S]*?<\/footer>)/, (m) => m.replace(/href="(?!https?:)([^"]*)"/g, (_, h) => `href="${BASE}${h === "./" ? "" : h}"`))
    + "";
}

/* ---------------- practice projects ---------------- */
const ANSWERS = JSON.parse(fs.readFileSync(path.join(ROOT, "projects", "data", "answers.json"), "utf8"));
const PROJECTS = require("./content/projects")(ANSWERS);
for (const pr of PROJECTS) {
  if (!posts.some((x) => x.slug === pr.guide[0])) throw new Error(`Project ${pr.slug}: guide ${pr.guide[0]} not found`);
}

// Project cards: icon from the related guide's subject; links go to real anchors on the project page.
const projSecId = (pr, re) => { const s = pr.sections.find((x) => re.test(x.h)); return s ? slugify(s.h) : ""; };
function projectCard(pr, i, base = "", lvl = 3) {
  const guide = posts.find((x) => x.slug === pr.guide[0]);
  const tasks = projSecId(pr, /^Tasks$/);
  const key = projSecId(pr, /^(Answer key|Expected values)$/);
  const name = esc(pr.title.replace(/^Project \d: /, ""));
  return `<article class="proj-card">
        <div class="rc-top">
          <span class="rc-icon">${subjectIcon(guide ? guide.category : "")}</span>
          <span class="cat">Project ${i + 1}</span>
        </div>
        <h${lvl}><a href="${base}${pr.slug}/">${name}</a></h${lvl}>
        <p class="excerpt">${esc(pr.excerpt)}</p>
        <dl class="exam-stats">
          <div class="exam-stat"><dt>Difficulty</dt><dd>${esc(pr.level)}</dd></div>
          <div class="exam-stat"><dt>Tools</dt><dd>${esc(pr.tool)}</dd></div>
          <div class="exam-stat"><dt>Time</dt><dd>${esc(pr.time)}</dd></div>
          <div class="exam-stat"><dt>Dataset</dt><dd>${pr.files.length} file${pr.files.length === 1 ? "" : "s"}</dd></div>
        </dl>
        <div class="proj-files"><span>Download:</span> ${pr.files.map((f) => `<a href="${base}data/${f}" download>${esc(f)}</a>`).join(" ")}</div>
        <div class="exam-actions">
          <a class="btn" href="${base}${pr.slug}/${tasks ? "#" + tasks : ""}">Instructions</a>
          <a class="btn btn-outline" href="${base}${pr.slug}/${key ? "#" + key : tasks ? "#" + tasks : ""}">${key ? "Answer key" : "Answer key (solutions in each task)"}</a>
        </div>
      </article>`;
}

function projectsHub() {
  const body = `<section class="article-hero"><div class="container">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../">Home</a> <span aria-hidden="true" class="sep">›</span> <span aria-current="page">Projects</span></nav>
  <div class="cat">Practice projects</div>
  <h1>Practice Projects with Downloadable Data</h1>
  <div class="meta"><span>${PROJECTS.length} projects</span><span>Free to download</span></div>
</div></section>
<section class="proj-section" aria-label="Projects">
  <div class="container">
    <div class="proj-grid">
      ${PROJECTS.map((pr, i) => projectCard(pr, i, "", 2)).join("\n      ")}
    </div>
  </div>
</section>
<div class="container article-wrap">
  <article class="article-body">
    <p class="note"><b>Unofficial study resource.</b> These projects are independent practice material, not official content from any software vendor.</p>
    <p class="lead">Reading about a skill is not the same as using it. Each project gives you a dataset to download, a set of tasks, and an answer key so you can check your work.</p>
    <div class="callout"><b>Synthetic data</b> Every file is generated by a seeded script (<code>tools/make_data.py</code> in the site's repository). It describes no real company, person or sale.</div>
    <h2>How to use these projects</h2>
    <ol>
      <li>Download the data and read the task list.</li>
      <li>Work through the tasks without looking at the answer key.</li>
      <li>Open the answer key and compare. If your numbers differ, recheck your steps before you doubt the data.</li>
    </ol>
    <h2>How the answers were checked</h2>
    <p>Expected values are computed by script from the same files you download, and the test suite recomputes them independently. SQL solutions were run in SQLite. I could not run Excel, Google Sheets or Power BI, so steps in those tools are verified through the numbers they should produce, not by running the tools.</p>
    <ul>${PROJECTS.map((pr) => `<li><a href="${pr.slug}/">${esc(pr.title)}</a>: ${esc(pr.excerpt)}</li>`).join("")}</ul>
  </article>
  <aside class="sidebar">
    <div class="box rel"><h2 class="box-h">Study guides</h2>
      ${PROJECTS.map((pr) => `<a href="../guides/${pr.guide[0]}/">${esc(pr.guide[1])}</a>`).join("\n      ")}
    </div>
  </aside>
</div>`;
  return layout({ title: "Practice Projects with Downloadable Data | SkillPrep", desc: "Free practice projects for Excel or Google Sheets, SQL and Power BI, with synthetic downloadable datasets, tasks and answer keys.", path: "projects/", prefix: "../", nav: "projects", body,
    ld: [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: "Projects", item: SITE + "projects/" } ] }] });
}

function projectPage(pr) {
  const prefix = "../../";
  const url = `projects/${pr.slug}/`;
  const body = `<section class="article-hero"><div class="container">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="${prefix}">Home</a> <span aria-hidden="true" class="sep">›</span> <a href="../">Projects</a> <span aria-hidden="true" class="sep">›</span> <span aria-current="page">${esc(pr.title.replace(/^Project \d: /, ""))}</span></nav>
  <div class="cat">${esc(pr.tool)}</div>
  <h1>${esc(pr.title)}</h1>
  <div class="meta"><span>${esc(pr.level)}</span><span>${esc(pr.time)}</span></div>
</div></section>
<div class="container article-wrap">
  <article class="article-body">
    <p class="note"><b>Unofficial study resource.</b> Independent practice material, not affiliated with any software vendor.</p>
    <p class="lead">${pr.intro}</p>
    ${pr.sections.map((s) => `<h2 id="${slugify(s.h)}">${esc(s.h)}</h2>${s.body}`).join("\n    ")}
    <hr class="sep">
    <a href="../" class="btn btn-link">← All projects</a>
  </article>
  <aside class="sidebar">
    <div class="box rel"><h2 class="box-h">Download</h2>
      ${pr.files.map((f) => `<a href="../data/${f}" download>${esc(f)}</a>`).join("\n      ")}
    </div>
    <div class="box rel"><h2 class="box-h">Related guide</h2>
      <a href="${prefix}guides/${pr.guide[0]}/">${esc(pr.guide[1])}</a>
    </div>
    <div class="box"><h2 class="box-h">Spotted a mistake?</h2>
      <p class="box-p">We correct errors quickly.</p>
      <a class="btn btn-link" href="${prefix}contact/">Report a correction</a>
    </div>
  </aside>
</div>`;
  const ptitle = pr.seoTitle || pr.title;
  if (`${ptitle} | ${cfg.siteName}`.length > TITLE_MAX) throw new Error(`Project ${pr.slug}: page title too long (max ${TITLE_MAX}); set seoTitle`);
  if (!pr.description || pr.description.length > DESC_MAX || /…/.test(pr.description)) throw new Error(`Project ${pr.slug}: needs a complete description of at most ${DESC_MAX} characters`);
  return layout({ title: `${ptitle} | ${cfg.siteName}`, desc: pr.description, path: url, prefix, nav: "projects", body,
    ld: [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: "Projects", item: SITE + "projects/" },
      { "@type": "ListItem", position: 3, name: pr.title, item: SITE + url } ] }] });
}

/* ---------------- write everything ---------------- */
// remove stale generated output so renamed pages don't linger
for (const d of ["guides", "practice-tests", "about", "contact", "privacy", "terms"]) fs.rmSync(path.join(ROOT, d), { recursive: true, force: true });
// projects/data holds committed downloads, so only the generated pages are removed
fs.rmSync(path.join(ROOT, "projects", "index.html"), { force: true });
for (const e of fs.existsSync(path.join(ROOT, "projects")) ? fs.readdirSync(path.join(ROOT, "projects")) : []) {
  if (e !== "data") fs.rmSync(path.join(ROOT, "projects", e), { recursive: true, force: true });
}

/* ---------------- aptitude practice ---------------- */
const crumbList = (...items) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([name, u], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + u })) });
const aptCount = APT_QS;

function resumePage() {
  const body = `${pageHero("Resume Builder", "Fill in your details, watch the page update, then print it or save it as a PDF. No sign-up, and nothing you type is uploaded.")}
<div class="container resume-layout">
  <p class="resume-jump"><a href="#resumeTools">See preview and download</a></p>
  <div id="resumeForm" class="resume-form"><noscript><p class="card">The resume builder needs JavaScript.</p></noscript></div>
  <div class="resume-side">
    <div id="resumeTools" class="resume-tools"></div>
    <p class="resume-status" id="resumeStatus" role="status">Your resume saves in this browser as you type.</p>
    <div id="resumeSheet" class="resume-sheet" role="region" aria-label="Resume preview"></div>
  </div>
</div>
<div class="container resume-notes">
  <div class="card prose">
    <h2>Saving as PDF</h2>
    <p>Choose “Print or save as PDF”, then select “Save as PDF” as the printer. Set the paper size to A4 and turn off “Headers and footers” if your browser shows that option. The preview does not show page breaks, so check the print preview for length.</p>
    <h2>Writing tips</h2>
    <ul><li>Start each point with what you did, and add a result you can support, such as a number or an outcome.</li><li>Match your skills and wording to the job advert, using only what is true for you.</li><li>One page is usually enough for students and early careers.</li></ul>
    <h2>Your privacy</h2>
    <p>Your resume is stored only in this browser and is not sent to us. This page loads no advertising or tag manager scripts. On a shared computer, use “Delete my resume” when you finish. Clearing your browser data also removes it.</p>
  </div>
</div>
<script src="../js/resume.js" defer></script>`;
  return layout({ title: "Free Resume Builder, No Sign-up | SkillPrep", desc: "Build a resume in your browser: three templates, reorderable sections, live preview and A4 PDF through print. No sign-up and nothing is uploaded.", path: "resume-builder/", prefix: "../", nav: "resume", body, thirdParty: false,
    extraHead: `<style>@page{size:A4;margin:14mm}@media print{html,body{background:#fff!important}.site-header,.site-footer,.page-hero,.resume-form,.resume-jump,.resume-tools,.resume-status,.resume-notes,.cookie-consent,.back-top,.skip-link{display:none!important}.container.resume-layout{display:block;max-width:none;margin:0;padding:0}.resume-side{position:static;max-height:none;overflow:visible}.resume-sheet{border:0;box-shadow:none;padding:0;min-height:0}}</style>\n`,
    ld: [crumbList(["Home", ""], ["Resume builder", "resume-builder/"])] });
}

function atsPage() {
  const faq = [
    ["Is this the same as the system an employer uses?", "No. Employers use different applicant tracking systems, and their settings are private. This tool checks the text you paste against common good practice and against the words in a job description. It cannot tell you how any employer's software will read or rank your resume."],
    ["What does the keyword match percentage mean?", "It is the share of keywords found in the job description that also appear in your resume text. It helps you spot wording you may have left out. It does not predict whether you will get an interview, and a higher number is not always better."],
    ["Should I add every missing keyword?", "No. Add a keyword only where it honestly describes something you have done or know. Listing skills you do not have can fail you in a technical round and can count against you if it is found later."],
    ["Why does it check headings?", "Many tools and recruiters look for familiar section names such as Education, Skills and Projects. Creative names such as “My Journey” can be missed, so plain names are the safer choice."],
    ["Can it read my PDF or Word file?", "Not at the moment. Copy the text from your file and paste it in. If text pasted from a PDF comes out jumbled, the file may be hard for other software to read too, so it is worth checking."],
    ["Is my resume uploaded or saved?", "No. The analysis runs in your browser. The text is not sent anywhere and is not saved, so closing or reloading the page clears it."]
  ];
  const body = `${pageHero("ATS Resume Checker", "Check your resume text against a job description. See missing keywords, section and heading problems and vague wording, all in your browser.")}
<div class="container ats-wrap">
  <p class="ats-note">An ATS-readiness and resume quality check, not a copy of any employer’s system. The results are guidance and do not predict whether you will be shortlisted.</p>
  <div class="card ats-app" id="atsApp"><noscript><p>The checker needs JavaScript. The tips below work without it.</p></noscript></div>
  <div class="card prose">
    <h2>How to use it</h2>
    <ol>
      <li>Copy the text of your resume and paste it into the first box.</li>
      <li>Optional: paste the job advert into the second box to compare keywords.</li>
      <li>Press “Check my resume”, start with “What to improve first” and edit your resume file. Run it again to see the change.</li>
    </ol>
    <p>Not sure what to expect? Press “Load sample” to try an invented example.</p>
    <h2>What it checks</h2>
    <ul>
      <li><b>Keywords:</b> skills and repeated terms from the job description, and whether your resume contains them. Common spelling variants such as JS and JavaScript are treated as the same.</li>
      <li><b>Sections and headings:</b> whether Education, Skills, Experience or Projects, and a summary are present under recognisable names.</li>
      <li><b>Contact details:</b> email, phone and a LinkedIn or GitHub link.</li>
      <li><b>Wording:</b> duty-style phrases such as “responsible for”, claims without proof such as “team player”, and vague words such as “various”.</li>
      <li><b>Basics:</b> length, years and dates, bullet points that contain numbers, and first-person wording.</li>
    </ul>
    <h2>What it cannot check</h2>
    <p>It sees only the text you paste. It cannot see your layout, fonts, columns, tables, images or the order in which software reads them. Its keyword list is built from the job description and a built-in list of common skills that leans towards IT roles, so for other fields it relies on words the advert repeats.</p>
    <h2>Formatting that can cause trouble</h2>
    <p>Some systems read multi-column layouts, tables, text boxes, icons and text inside headers or footers in a jumbled order or miss them. A single column, standard fonts, plain section headings and text you can select are the safest choices. Save as a PDF made from a text document, not a picture of one, unless the employer asks for a Word file.</p>
    <h2>Your privacy</h2>
    <p>The text you paste is analysed in your browser and is not uploaded or saved. This page loads no advertising or tag manager scripts. Clear the boxes with “Clear” or reload the page when you finish, especially on a shared computer.</p>
    <h2>Next steps</h2>
    <ul><li><a href="../resume-builder/">Resume builder</a>: write your resume and save it as an A4 PDF.</li><li><a href="../aptitude/">Aptitude practice</a>: prepare for the test round that often comes after shortlisting.</li></ul>
  </div>
  <div class="faq-list">
    <h2 class="section-title">Questions about the checker</h2>
    ${faq.map(([q, a]) => `<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join("\n    ")}
  </div>
</div>
<script src="../js/ats.js" defer></script>`;
  return layout({ title: "Free ATS Resume Checker, Private | SkillPrep", desc: "Compare your resume with a job description in your browser: keyword match, missing sections and headings, and vague wording. Nothing is uploaded or saved.", path: "ats-checker/", prefix: "../", nav: "ats", body, thirdParty: false,
    ld: [crumbList(["Home", ""], ["ATS checker", "ats-checker/"])] });
}

function typingPage() {
  const faq = [
    ["How is words per minute worked out?", "Only correct characters count. The number of correct characters is divided by 5, the usual length of one word in typing tests, and then by the minutes used. A mistake you fix with Backspace before moving on does not count against you."],
    ["Why does the timer wait for my first key?", "So you can read the text and settle your hands first. The clock starts when you type your first character and stops when time runs out or you reach the end of the text."],
    ["Which length should I choose?", "Thirty and 60 seconds show your quick speed. Three and 5 minutes show the pace you can keep, which is closer to real work. Accuracy matters as much as speed, so aim for 95% or more before you push the speed."],
    ["Is a typing test part of placements?", "Some employers test typing for data entry and support roles. Test formats and pass marks vary by employer, so check the instructions you receive rather than relying on any single number."],
    ["Does it work on a phone?", "Yes, but speed on a touch keyboard is not comparable with a full keyboard. For a meaningful result, use a physical keyboard."],
    ["What is saved in my browser?", "Your last chosen length and difficulty and your latest 50 results: date, length, difficulty, speed and accuracy. The text you type is not saved. Use “Delete my history” on the results screen to remove it."]
  ];
  const body = `${pageHero("Typing Speed Test", "Measure your typing speed and accuracy in 30 seconds, 60 seconds, 3 minutes or 5 minutes. Free, with no sign-up.")}
<div class="container tt-wrap">
  <div class="card tt-app" id="typingApp"><noscript><p>The typing test needs JavaScript. The tips below work without it.</p></noscript></div>
  <div class="card prose">
    <h2>How the test works</h2>
    <ol>
      <li>Choose a length: 30 seconds, 60 seconds, 3 minutes or 5 minutes.</li>
      <li>Choose a difficulty: easy (simple lowercase words), medium (sentences with capitals and punctuation) or hard (numbers, symbols and code-like text).</li>
      <li>Press Start, then type the text shown. The timer begins with your first key.</li>
      <li>At the end you see words per minute, accuracy, and the correct and incorrect characters.</li>
    </ol>
    <p>The text is original and is shuffled each time, so you will not get the same passage twice in a row.</p>
    <h2>Tips for better results</h2>
    <ul>
      <li>Sit upright, keep your wrists level and rest your fingers on the home row (A S D F and J K L ;).</li>
      <li>Look at the text, not the keys. Slow down until you make few mistakes, then build speed.</li>
      <li>Short daily practice beats one long session. Ten minutes a day is a good start.</li>
      <li>Do not stop to fix every mistake in the middle of a word, and do not rush to catch up after one.</li>
    </ul>
    <h2>Your privacy</h2>
    <p>The test runs in your browser and uploads nothing. It saves your settings and recent results on this device only. This page loads no advertising or tag manager scripts, so nothing pops up or moves while you type.</p>
    <h2>More practice</h2>
    <ul><li><a href="../aptitude/">Aptitude practice</a> for placement tests.</li><li><a href="../resume-builder/">Resume builder</a> and the <a href="../ats-checker/">ATS resume checker</a>.</li></ul>
  </div>
  <div class="faq-list">
    <h2 class="section-title">Questions about the typing test</h2>
    ${faq.map(([q, a]) => `<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join("\n    ")}
  </div>
</div>
<script src="../js/typing.js" defer></script>`;
  return layout({ title: "Free Typing Speed Test: WPM and Accuracy | SkillPrep", desc: "Free typing speed test with 30-second, 60-second, 3-minute and 5-minute options, three difficulty levels, WPM and accuracy. No sign-up.", path: "typing-test/", prefix: "../", nav: "typing", body, thirdParty: false,
    ld: [crumbList(["Home", ""], ["Typing test", "typing-test/"])] });
}

/* ---------------- interview preparation ---------------- */
const IV_BLURB = {
  hr: "Self-introduction, strengths, teamwork and pressure, with sample answers.",
  technical: "Object-oriented ideas, operating systems, databases and networks.",
  python: "Mutability, comprehensions, decorators and exceptions.",
  java: "The JVM, strings, OOP, collections and exceptions.",
  javascript: "Scope, closures, this, promises and the event loop.",
  "html-css": "Semantic HTML, the box model, flexbox, grid and accessibility.",
  sql: "Joins, GROUP BY, NULL, duplicates and indexes.",
  dsa: "Arrays, stacks, searching, sorting and Big-O.",
  "group-discussion": "Practice topics with balanced points for and against.",
  freshers: "Projects, having no experience, salary questions and online interviews."
};
const IV_LANG = { python: "Python", java: "Java", javascript: "JavaScript", sql: "SQL", html: "HTML", css: "CSS", text: "Text" };
const IV_RUN = { python: "Python", java: "Java", javascript: "Node.js", sql: "SQLite" };
const ivCount = INTERVIEW.reduce((n, c) => n + c.questions.length, 0);
const ivH1 = (c) => (c.slug === "group-discussion" ? "Group Discussion Topics" : `${c.name} Interview Questions`);
const ivFind = (ref, from) => { const [slug, id] = ref.includes("/") ? ref.split("/") : [from.slug, ref]; const cat = INTERVIEW.find((c) => c.slug === slug); return { cat, q: cat.questions.find((x) => x.id === id) }; };

function interviewHub() {
  const body = `${pageHero("Interview Preparation for Freshers", `${ivCount} interview questions in ${INTERVIEW.length} categories, each with an explanation, a sample answer, an example and related questions. Free, no sign-up.`)}
<div class="container iv-wrap">
  <div class="card apt-mock-cta"><div><h2>Mock interview</h2><p class="muted">Mixed questions, one at a time. Practise your answer, compare it with the model answer and rate yourself.</p></div><a class="btn" href="mock/">Start a mock interview</a></div>
  <div class="apt-topics">
    ${INTERVIEW.map((c) => { const n = (l) => c.questions.filter((q) => q.level === l).length; return `<a class="card" href="${c.slug}/"><h2>${esc(c.name)}</h2><p>${esc(IV_BLURB[c.slug])}</p><p class="muted">${c.questions.length} questions · ${n("Easy")} easy, ${n("Medium")} medium, ${n("Hard")} hard</p></a>`; }).join("\n    ")}
  </div>
  <div class="card prose">
    <h2>How to use these questions</h2>
    <ol>
      <li>Pick a category and read a question. Before opening it, say your own answer aloud.</li>
      <li>Open the question and compare. Read the explanation, then the sample answer, and note what you missed.</li>
      <li>Rewrite the sample answer using your own facts. Interviewers notice memorised answers.</li>
      <li>Use the mock interview to practise a mixed set and see which categories to revise.</li>
    </ol>
    <p>These are original practice questions. They are not taken from any company's interviews, and we do not claim that any of them will be asked. Code examples in Python, Java, JavaScript and SQL were run to check the output shown. HTML and CSS snippets are illustrations to try in a browser.</p>
  </div>
</div>`;
  return layout({ title: "Interview Preparation for Freshers | SkillPrep", desc: `Free interview preparation for freshers: ${ivCount} questions across HR, technical, Python, Java, JavaScript, SQL and more, with sample answers and a mock interview.`, path: "interview/", prefix: "../", nav: "interview", body,
    ld: [crumbList(["Home", ""], ["Interview prep", "interview/"])] });
}

function ivCode(code) {
  if (!code) return "";
  const lang = IV_LANG[code.lang];
  const out = code.output !== undefined ? `<p class="iv-code-label">Output</p><pre class="iv-pre" tabindex="0"><code>${esc(code.output)}</code></pre>` : "";
  const note = code.output !== undefined ? `Run with ${IV_RUN[code.lang]} to check the output` : "Illustration, not run by the site";
  return `<div class="iv-code"><p class="iv-code-label">${lang} example <span class="muted">(${note})</span></p><pre class="iv-pre" tabindex="0"><code>${esc(code.source)}</code></pre>${out}</div>`;
}

function interviewCategoryPage(c, i) {
  const next = INTERVIEW[(i + 1) % INTERVIEW.length], prev = INTERVIEW[(i + INTERVIEW.length - 1) % INTERVIEW.length];
  const q = (x) => `<details class="card iv-q" id="${x.id}">
    <summary><span class="iv-qtext">${esc(x.q)}</span><span class="iv-level iv-lv-${x.level.toLowerCase()}">${x.level}</span></summary>
    <div class="iv-body">
      <h3>Explanation</h3><p>${esc(x.explanation)}</p>
      <h3>Sample answer</h3><p>${esc(x.answer)}</p>
      <h3>Example</h3><p>${esc(x.example)}</p>${ivCode(x.code)}
      <h3>Related questions</h3><ul>${x.related.map((r) => { const t = ivFind(r, c); return `<li><a href="${t.cat.slug === c.slug ? "" : `../${t.cat.slug}/`}#${t.q.id}">${esc(t.q.q)}</a>${t.cat.slug === c.slug ? "" : ` <span class="muted">(${esc(t.cat.name)})</span>`}</li>`; }).join("")}</ul>
    </div>
  </details>`;
  const sqlNote = c.slug === "sql" ? `<p class="muted">The queries were run on SQLite. Syntax for dates, limits and some functions differs between MySQL, PostgreSQL and SQL Server.</p>` : "";
  const body = `<section class="page-hero"><div class="container">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../../">Home</a> <span aria-hidden="true" class="sep">›</span> <a href="../">Interview prep</a> <span aria-hidden="true" class="sep">›</span> <span aria-current="page">${esc(c.name)}</span></nav>
  <h1>${esc(ivH1(c))}</h1><p>${esc(c.intro)}</p></div></section>
<div class="container iv-wrap">
  <div class="card apt-mock-cta"><div><h2>Practise it as a mock interview</h2><p class="muted">Answer first, then compare with the model answer.</p></div><a class="btn" href="../mock/">Start a mock interview</a></div>
  <h2 class="section-title">${c.questions.length} questions</h2>
  <div class="iv-tools" id="ivTools"></div>
  <div class="iv-list">
    ${c.questions.map(q).join("\n    ")}
  </div>
  ${sqlNote}
  <div class="card"><h2>More interview topics</h2><ul><li><a href="../${prev.slug}/">${esc(prev.name)}</a></li><li><a href="../${next.slug}/">${esc(next.name)}</a></li><li><a href="../">All interview categories</a></li></ul>
  <p class="muted">These are original practice questions, not taken from any company's interviews. Use the sample answers as a structure, and replace the details with your own facts.</p></div>
</div>
<script src="../../js/interview.js" defer></script>`;
  return layout({ title: c.title + " | SkillPrep", desc: c.description, path: `interview/${c.slug}/`, prefix: "../../", nav: "interview", body,
    ld: [crumbList(["Home", ""], ["Interview prep", "interview/"], [c.name, `interview/${c.slug}/`])] });
}

function interviewMockPage() {
  const payload = JSON.stringify({ categories: INTERVIEW.map((c) => ({ slug: c.slug, name: c.name, questions: c.questions.map((x) => ({ id: x.id, q: x.q, level: x.level, explanation: x.explanation, answer: x.answer, example: x.example, code: x.code ? { lang: IV_LANG[x.code.lang], source: x.code.source, output: x.code.output } : null })) })) }).replace(/</g, "\\u003c");
  const body = `<section class="page-hero"><div class="container">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../../">Home</a> <span aria-hidden="true" class="sep">›</span> <a href="../">Interview prep</a> <span aria-hidden="true" class="sep">›</span> <span aria-current="page">Mock interview</span></nav>
  <h1>Mock Interview Practice</h1><p>Answer each question in your own words, then compare with the model answer and rate yourself honestly.</p></div></section>
<div class="container iv-wrap">
  <div class="card" id="ivApp"><p>The mock interview needs JavaScript. The <a href="../">category pages</a> list every question with its answer and work without it.</p></div>
  <div class="card prose">
    <h2>How it works</h2>
    <ul>
      <li>Choose the categories and how many questions you want. Questions are mixed and shared between the categories.</li>
      <li>Type or say your answer first. What you type is not saved, and nothing leaves your browser.</li>
      <li>Open the model answer, then rate how your answer compared. The rating is your own judgement, not a score from the site.</li>
      <li>At the end you see which categories to revise, with links to those questions.</li>
    </ul>
    <p>Your recent session summaries (date and your own ratings) are saved in this browser only, and you can delete them at any time. This page loads no advertising or tag manager scripts. The questions are original practice questions, not taken from any company's interviews.</p>
  </div>
</div>
<script type="application/json" id="ivData">${payload}</script>
<script src="../../js/interview.js" defer></script>`;
  return layout({ title: "Mock Interview Practice for Freshers | SkillPrep", desc: "Free mock interview practice: mixed HR, technical and programming questions, model answers and a self-assessment. Nothing is uploaded or saved except your ratings.", path: "interview/mock/", prefix: "../../", nav: "interview", body, thirdParty: false,
    ld: [crumbList(["Home", ""], ["Interview prep", "interview/"], ["Mock interview", "interview/mock/"])] });
}

function aptitudeHub() {
  const body = `${pageHero("Placement Aptitude Practice", `Free quantitative and logical reasoning practice for campus placements and entry-level tests: ${APTITUDE.length} topics, ${aptCount} explained questions, no sign-up.`)}
<div class="container">
  <div class="card apt-mock-cta"><div><h2>Mock test</h2><p class="muted">Mixed topics, one timer and a topic-wise score.</p></div><a class="btn" href="mock/">Start a mock test</a></div>
  ${APT_SECTIONS.map((sec) => `<h2 class="section-title">${esc(sec)}</h2>
  <div class="apt-topics">
    ${APTITUDE.filter((t) => t.section === sec).map((t) => `<a class="card" href="${t.slug}/"><h3>${esc(t.name)}</h3><p>${esc(t.description.split(": ")[1].replace(/^./, (c) => c.toUpperCase()))}</p><p class="muted">${t.questions.length} questions · practice or timed</p></a>`).join("\n    ")}
  </div>`).join("\n  ")}
  <div class="card prose">
    <h2>How to use these sets</h2>
    <p>Start a topic in practice mode, where each answer is checked and explained as soon as you choose it. Once the method feels familiar, retake it as a timed test with one minute per question. Questions and options are shuffled each time.</p>
    <p>These are original practice questions. They are not taken from any employer’s test, and a score here does not predict a placement result.</p>
  </div>
</div>`;
  return layout({ title: "Placement Aptitude Practice Questions | SkillPrep", desc: `Free aptitude practice for placements: ${APTITUDE.length} quantitative and reasoning topics, ${aptCount} explained questions, practice and timed modes.`, path: "aptitude/", prefix: "../", nav: "aptitude", body,
    ld: [crumbList(["Home", ""], ["Aptitude", "aptitude/"])] });
}

const MOCK_SIZES = [10, 20, 30];
function aptitudeMockPage() {
  const payload = JSON.stringify({ slug: "mock", mock: true, sizes: MOCK_SIZES, topics: APTITUDE.map((t) => ({ name: t.name, questions: t.questions })) }).replace(/</g, "\\u003c");
  const body = `<section class="page-hero"><div class="container">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../../">Home</a> <span aria-hidden="true" class="sep">›</span> <a href="../">Aptitude</a> <span aria-hidden="true" class="sep">›</span> <span aria-current="page">Mock test</span></nav>
  <h1>Aptitude Mock Test</h1><p>A timed test that mixes questions from the topics you choose, with a topic-by-topic score at the end.</p></div></section>
<div class="container apt-wrap">
  <div class="card" id="apt"><p>The mock test needs JavaScript. The <a href="../">topic pages</a> have formulas and worked examples that work without it.</p></div>
  <div class="card"><h2>How the test works</h2><ul>
    <li>Choose ${MOCK_SIZES.join(", ")} questions and any of the ${APTITUDE.length} quantitative and reasoning topics. Questions are shared as evenly as possible between them.</li>
    <li>You get one minute per question. The test submits itself when time runs out.</li>
    <li>Move between questions freely, change answers, and mark questions to revisit.</li>
    <li>Negative marking is optional: a wrong answer then costs a quarter of a mark. Unanswered questions cost nothing.</li>
    <li>Your last score is saved only in this browser. Reloading the page ends a test in progress.</li></ul></div>
  <div class="card"><h2>Using your result</h2><p>Look at the topic table first. Revise the formulas for your weakest topic on its own page, practise it with explanations, then take another mock. These are original practice questions, and a score here does not predict a placement result.</p></div>
</div>
<script type="application/json" id="aptData">${payload}</script>
<script src="../../js/aptitude.js" defer></script>`;
  return layout({ title: "Aptitude Mock Test with Timer | SkillPrep", desc: "Free timed aptitude mock test for placements: mix quantitative and reasoning topics, optional negative marking and a topic-wise score. No sign-up.", path: "aptitude/mock/", prefix: "../../", nav: "aptitude", body,
    ld: [crumbList(["Home", ""], ["Aptitude", "aptitude/"], ["Mock test", "aptitude/mock/"])] });
}

function aptitudePage(t, i) {
  const next = APTITUDE[(i + 1) % APTITUDE.length], prev = APTITUDE[(i + APTITUDE.length - 1) % APTITUDE.length];
  const list = (a, tag = "ul") => `<${tag}>${a.map((x) => `<li>${esc(x)}</li>`).join("")}</${tag}>`;
  const payload = JSON.stringify({ slug: t.slug, questions: t.questions }).replace(/</g, "\\u003c");
  const body = `<section class="page-hero"><div class="container">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../../">Home</a> <span aria-hidden="true" class="sep">›</span> <a href="../">Aptitude</a> <span aria-hidden="true" class="sep">›</span> <span aria-current="page">${esc(t.name)}</span></nav>
  <h1>${esc(t.name)} Practice Questions</h1><p>${esc(t.intro)}</p></div></section>
<div class="container apt-wrap">
  <div class="card" id="apt"><p>The interactive practice needs JavaScript. The formulas and worked example below work without it.</p></div>
  <div class="card"><h2>Key formulas</h2>${list(t.formulas)}</div>
  <div class="card"><h2>Worked example</h2><p><b>${esc(t.example.question)}</b></p>${list(t.example.steps, "ol")}</div>
  <div class="card"><h2>Common mistakes</h2>${list(t.mistakes)}</div>
  <div class="card"><h2>More topics</h2><ul><li><a href="../${prev.slug}/">${esc(prev.name)}</a></li><li><a href="../${next.slug}/">${esc(next.name)}</a></li><li><a href="../">All aptitude topics</a></li></ul></div>
</div>
<script type="application/json" id="aptData">${payload}</script>
<script src="../../js/aptitude.js" defer></script>`;
  const short = `${t.name} Questions | SkillPrep`;
  return layout({ title: short, desc: t.description, path: `aptitude/${t.slug}/`, prefix: "../../", nav: "aptitude", body,
    ld: [crumbList(["Home", ""], ["Aptitude", "aptitude/"], [t.name, `aptitude/${t.slug}/`])] });
}

write("index.html", homePage());
write("guides/index.html", guidesHub());
write("practice-tests/index.html", testsHub());
posts.forEach((p) => write(p.url + "index.html", guidePage(p)));
write("aptitude/index.html", aptitudeHub());
APTITUDE.forEach((t, i) => write(`aptitude/${t.slug}/index.html`, aptitudePage(t, i)));
write("aptitude/mock/index.html", aptitudeMockPage());
write("resume-builder/index.html", resumePage());
write("ats-checker/index.html", atsPage());
/* ---------------- student calculators ---------------- */
const calcTable = (t) => `<div class="calc-scroll"><table class="calc-table"><thead><tr>${t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r, ri) => `<tr${ri === t.rows.length - 1 && r[0] === "Total" ? ' class="calc-total"' : ""}>${r.map((c, ci) => (ci === 0 ? `<th scope="row">${esc(c)}</th>` : `<td>${esc(c)}</td>`)).join("")}</tr>`).join("")}</tbody></table></div>`;

function calculatorsHub() {
  const body = `${pageHero("Student Calculators and Study Tools", "Free calculators for marks, grades and results, and tools to plan, pace and write your study work. Each one explains how it works and runs in your browser.")}
<div class="container calc-wrap">
  ${["Calculators", "Study tools"].map((g) => `<h2 class="section-title">${g}</h2>
  <div class="apt-topics">
    ${CALCS.filter((c) => c.group === g).map((c) => `<a class="card" href="${c.slug}/"><h3>${esc(c.name)}</h3><p>${esc(c.short)}</p></a>`).join("\n    ")}
  </div>`).join("\n  ")}
  <div class="card prose">
    <h2>About these calculators</h2>
    <p>The numbers and subjects you type stay in your browser. They are not sent to us and are not saved. Each page explains how it works, gives a worked example and lists common mistakes. Grading rules differ between universities, so for official results always follow your own university's rules.</p>
  </div>
</div>`;
  return layout({ title: "Student Calculators and Study Tools | SkillPrep", desc: "Free student calculators (percentage, average, CGPA, GPA) and study tools (timetable, Pomodoro, flashcards, quiz maker, planner and more). Nothing you type is saved.", path: "calculators/", prefix: "../", nav: "calculators", body,
    ld: [crumbList(["Home", ""], ["Calculators", "calculators/"])] });
}

function calculatorPage(c) {
  const ex = c.examples.map((e) => (e.head ? calcTable(e) : `<p><strong>${esc(e.title)}.</strong> ${esc(e.text)}</p>`)).join("\n    ");
  const scale = c.scale ? `<h2>Grade scale used</h2><p>This is a common 4.0 scale. An A+ counts as 4.0 or 4.3, as you choose. Your school may differ.</p>${calcTable({ head: ["Grade", "Points"], rows: c.scale.map((g) => [g[0], g[1].toFixed(1)]) })}` : "";
  const faq = c.faq.map((q) => `<details class="faq"><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join("\n    ");
  const rel = c.related.map((slug) => CALCS.find((x) => x.slug === slug)).map((r) => `<li><a href="../${r.slug}/">${esc(r.name)}</a>: ${esc(r.short)}</li>`).join("");
  const body = `<section class="page-hero"><div class="container">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../../">Home</a> <span aria-hidden="true" class="sep">›</span> <a href="../">Calculators</a> <span aria-hidden="true" class="sep">›</span> <span aria-current="page">${esc(c.name)}</span></nav>
  <h1>${esc(c.h1)}</h1><p>${esc(c.intro)}</p></div></section>
<div class="container calc-wrap">
  <div class="card calc-app" id="${c.appId}"><noscript><p>This calculator needs JavaScript. The formulas and worked example below work without it.</p></noscript></div>
  <div class="card prose">
    <h2>How to use it</h2>
    <ol>${c.howTo.map((h) => `<li>${esc(h)}</li>`).join("")}</ol>
    <h2>Formula</h2>
    <ul>${c.formulas.map((f) => `<li><strong>${esc(f[0])}:</strong> <code>${esc(f[1])}</code></li>`).join("")}</ul>
    <h2>Worked example</h2>
    ${ex}
    ${scale}
    <h2>Common mistakes</h2>
    <ul>${c.mistakes.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>
  </div>
  <h2 class="section-title">Frequently asked questions</h2>
  <div class="faq-list">
    ${faq}
  </div>
  <div class="card"><h2>Related calculators</h2><ul>${rel}</ul><p class="muted">Results are for guidance. Your university or school decides how official grades are calculated. The numbers you enter are not saved or sent anywhere.</p></div>
</div>
<script src="../../js/calc.js" defer></script>`;
  return layout({ title: c.title + " | SkillPrep", desc: c.description, path: `calculators/${c.slug}/`, prefix: "../../", nav: "calculators", body,
    ld: [crumbList(["Home", ""], ["Calculators", "calculators/"], [c.name, `calculators/${c.slug}/`]), { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: c.faq.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) }] });
}

write("typing-test/index.html", typingPage());
write("interview/index.html", interviewHub());
INTERVIEW.forEach((c, i) => write(`interview/${c.slug}/index.html`, interviewCategoryPage(c, i)));
write("interview/mock/index.html", interviewMockPage());
write("calculators/index.html", calculatorsHub());
CALCS.forEach((c) => write(`calculators/${c.slug}/index.html`, calculatorPage(c)));
write("projects/index.html", projectsHub());
PROJECTS.forEach((pr) => write(`projects/${pr.slug}/index.html`, projectPage(pr)));
write("about/index.html", aboutPage());
write("contact/index.html", contactPage());
write("privacy/index.html", privacyPage());
write("terms/index.html", termsPage());
write("404.html", notFoundPage());

// lastmod must be accurate (Google ignores it otherwise): each page uses the date it was really last changed.
const latestGuide = posts.map((p) => p.reviewed).sort().pop();
const pageDate = (key, fallback) => (cfg.pageUpdated || {})[key] || fallback;
const urls = [["", latestGuide], ["guides/", latestGuide], ["practice-tests/", pageDate("practice-tests/", latestGuide)], ["about/", pageDate("about/", cfg.lastReviewed)], ["contact/", pageDate("contact/", cfg.lastReviewed)],
  ["privacy/", cfg.privacyUpdated || cfg.lastReviewed], ["terms/", cfg.lastReviewed],
  ["projects/", pageDate("projects/", cfg.lastReviewed)], ...PROJECTS.map((pr) => [`projects/${pr.slug}/`, pageDate("projects/", cfg.lastReviewed)]),
  ...posts.map((p) => [p.url, p.reviewed]),
  ["aptitude/", pageDate("aptitude/", cfg.lastReviewed)], ["aptitude/mock/", pageDate("aptitude/", cfg.lastReviewed)], ["resume-builder/", pageDate("resume-builder/", cfg.lastReviewed)], ["ats-checker/", pageDate("ats-checker/", cfg.lastReviewed)], ["calculators/", pageDate("calculators/", cfg.lastReviewed)], ...CALCS.map((c) => [`calculators/${c.slug}/`, pageDate("calculators/", cfg.lastReviewed)]), ["typing-test/", pageDate("typing-test/", cfg.lastReviewed)], ["interview/", pageDate("interview/", cfg.lastReviewed)], ...INTERVIEW.map((c) => [`interview/${c.slug}/`, pageDate("interview/", cfg.lastReviewed)]), ["interview/mock/", pageDate("interview/", cfg.lastReviewed)], ...APTITUDE.map((t) => [`aptitude/${t.slug}/`, pageDate("aptitude/", cfg.lastReviewed)])];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, d]) => `  <url><loc>${SITE}${u}</loc><lastmod>${d}</lastmod></url>`).join("\n")}
</urlset>
`);
write("ads.txt", "google.com, pub-9455217122501464, DIRECT, f08c47fec0942fa0\n");
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
write(".nojekyll", "");
// Stats self-check: the numbers rendered on the key pages must come from STATS.
if (!new RegExp("n \\* " + TIMING.timedSecPerQ + "\\b").test(fs.readFileSync(path.join(ROOT, "js/site.js"), "utf8"))) throw new Error("Timer constant in js/site.js no longer matches TIMING.timedSecPerQ");
[["index.html", [STATS.guides, STATS.questions, APTITUDE.length, STATS.assessments]], ["about/index.html", [STATS.guides, STATS.assessments, STATS.articles, STATS.entries, STATS.questions, STATS.categories]], ["guides/index.html", [STATS.entries]],
 ["practice-tests/index.html", [STATS.assessments, STATS.assessmentQuestions]]].forEach(([f, nums]) => {
  const h = fs.readFileSync(path.join(ROOT, f), "utf8");
  nums.forEach((n) => { if (!h.includes(`>${n}<`) && !h.includes(`${n} full-length`) && !h.includes(`${n} questions`) && !h.includes(`${n} entries`)) throw new Error(`Stats mismatch: ${f} does not show ${n}`); });
});

console.log(`Built ${posts.length} guides + 9 pages + ${APTITUDE.length + 2} aptitude pages + ${INTERVIEW.length + 2} interview pages + ${CALCS.length + 1} calculator pages + 404 + sitemap (${urls.length} URLs). Practice questions: ${TOTAL_QS}.`);
