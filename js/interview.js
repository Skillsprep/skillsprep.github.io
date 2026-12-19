// Interview pages: on category pages, "expand all" controls and opening the question a link points to;
// on the mock interview page, a self-assessed practice session. Everything stays in this browser:
// no network requests, every node is built with textContent, and typed answers are never stored.
(function (root) {
  "use strict";

  var KEY = "sp-interview:v1"; // not "skillprep:", so the site's progress export and reset never touch it; the page has its own delete button
  var SIZES = [5, 10, 15];
  var MAX_HISTORY = 20;
  var RATINGS = [["well", "Covered it well"], ["partly", "Covered part of it"], ["revise", "Need to revise"]];

  /* ---------- pure logic (also run by tools/test_interview.js) ---------- */

  function shuffle(a, rand) {
    var r = a.slice(), i, j, t;
    for (i = r.length - 1; i > 0; i--) { j = Math.floor(rand() * (i + 1)); t = r[i]; r[i] = r[j]; r[j] = t; }
    return r;
  }

  // Questions are dealt round-robin from the chosen categories, so each category gets an even share.
  function pickQuestions(categories, slugs, count, rand) {
    rand = rand || Math.random;
    var pools = categories.filter(function (c) { return slugs.indexOf(c.slug) >= 0; }).map(function (c) {
      return { slug: c.slug, name: c.name, left: shuffle(c.questions, rand) };
    });
    pools = shuffle(pools, rand);
    var out = [], progressed = true;
    while (out.length < count && progressed) {
      progressed = false;
      for (var i = 0; i < pools.length && out.length < count; i++) {
        if (pools[i].left.length) { out.push({ slug: pools[i].slug, name: pools[i].name, q: pools[i].left.shift() }); progressed = true; }
      }
    }
    return shuffle(out, rand);
  }

  function summarise(answers) {
    var s = { total: answers.length, well: 0, partly: 0, revise: 0, skipped: 0, byCat: {}, order: [] };
    answers.forEach(function (a) {
      var key = RATINGS.some(function (r) { return r[0] === a.rating; }) ? a.rating : "skipped";
      s[key]++;
      if (!s.byCat[a.slug]) { s.byCat[a.slug] = { name: a.name, total: 0, well: 0, partly: 0, revise: 0, skipped: 0 }; s.order.push(a.slug); }
      s.byCat[a.slug].total++; s.byCat[a.slug][key]++;
    });
    return s;
  }

  function num(v, lo, hi) { v = Number(v); return isFinite(v) && v >= lo && v <= hi && Math.floor(v) === v ? v : null; }
  function cleanHistory(raw) {
    var list = raw && Array.isArray(raw.history) ? raw.history : [], out = [];
    list.forEach(function (h) {
      if (!h || typeof h !== "object") return;
      var t = num(h.t, 0, 4102444800000), n = num(h.total, 1, 100), w = num(h.well, 0, 100), p = num(h.partly, 0, 100), r = num(h.revise, 0, 100), k = num(h.skipped, 0, 100);
      if (t === null || n === null || w === null || p === null || r === null || k === null || w + p + r + k !== n) return;
      out.push({ t: t, total: n, well: w, partly: p, revise: r, skipped: k });
    });
    return out.slice(-MAX_HISTORY);
  }

  var api = { pickQuestions: pickQuestions, summarise: summarise, cleanHistory: cleanHistory, KEY: KEY, SIZES: SIZES, MAX_HISTORY: MAX_HISTORY, RATINGS: RATINGS };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  root.SkillPrepInterview = api;
  if (typeof document === "undefined") return;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function btn(text, cls, fn) { var b = el("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; }

  /* ---------- category pages ---------- */

  var tools = document.getElementById("ivTools");
  if (tools) {
    var all = function () { return Array.prototype.slice.call(document.querySelectorAll("details.iv-q")); };
    tools.appendChild(btn("Expand all", "btn btn-outline btn-sm", function () { all().forEach(function (d) { d.open = true; }); }));
    tools.appendChild(btn("Collapse all", "btn btn-outline btn-sm", function () { all().forEach(function (d) { d.open = false; }); }));
    var openHash = function () {
      var id = decodeURIComponent((location.hash || "").slice(1)), d = id && document.getElementById(id);
      if (d && d.tagName === "DETAILS") {
        d.open = true;
        d.scrollIntoView({ behavior: window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      }
    };
    window.addEventListener("hashchange", openHash);
    openHash();
  }

  /* ---------- mock interview ---------- */

  var host = document.getElementById("ivApp"), dataEl = document.getElementById("ivData");
  if (!host || !dataEl) return;
  var DATA;
  try { DATA = JSON.parse(dataEl.textContent); } catch (e) { host.textContent = "The question data could not be loaded."; return; }

  function read() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function write(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }

  var saved = read();
  var state = {
    slugs: Array.isArray(saved.slugs) ? saved.slugs.filter(function (s) { return DATA.categories.some(function (c) { return c.slug === s; }); }) : [],
    size: SIZES.indexOf(saved.size) >= 0 ? saved.size : 10,
    history: cleanHistory(saved)
  };
  if (!state.slugs.length) state.slugs = DATA.categories.map(function (c) { return c.slug; });
  function persist() { return write({ slugs: state.slugs, size: state.size, history: state.history }); }

  var run = null;

  function countAvailable() { return DATA.categories.filter(function (c) { return state.slugs.indexOf(c.slug) >= 0; }).reduce(function (n, c) { return n + c.questions.length; }, 0); }

  function showSetup(message) {
    run = null; host.textContent = "";
    var fs = el("fieldset", "tt-group"); fs.appendChild(el("legend", "", "Categories"));
    var row = el("div", "tt-options");
    DATA.categories.forEach(function (c) {
      var lab = el("label", "tt-opt"), inp = el("input"); inp.type = "checkbox"; inp.value = c.slug; inp.checked = state.slugs.indexOf(c.slug) >= 0;
      inp.addEventListener("change", function () {
        state.slugs = Array.prototype.slice.call(host.querySelectorAll("input[type=checkbox]:checked")).map(function (i) { return i.value; });
        persist(); updateHint();
      });
      lab.appendChild(inp); lab.appendChild(el("span", "", c.name)); row.appendChild(lab);
    });
    fs.appendChild(row); host.appendChild(fs);

    var sz = el("fieldset", "tt-group"); sz.appendChild(el("legend", "", "Number of questions"));
    var srow = el("div", "tt-options");
    SIZES.forEach(function (n) {
      var lab = el("label", "tt-opt"), inp = el("input"); inp.type = "radio"; inp.name = "iv-size"; inp.value = String(n); inp.checked = n === state.size;
      inp.addEventListener("change", function () { state.size = n; persist(); updateHint(); });
      lab.appendChild(inp); lab.appendChild(el("span", "", String(n))); srow.appendChild(lab);
    });
    sz.appendChild(srow); host.appendChild(sz);

    var hint = el("p", "tt-hint"); hint.id = "ivHint"; hint.setAttribute("role", "status"); host.appendChild(hint);
    var actions = el("div", "tt-actions"); actions.appendChild(btn("Start mock interview", "btn btn-lg", start)); host.appendChild(actions);
    if (message) { var m = el("p", "iv-error", message); m.setAttribute("role", "alert"); host.insertBefore(m, hint); }
    updateHint();
    renderHistory();
  }
  function updateHint() {
    var h = document.getElementById("ivHint"); if (!h) return;
    var n = countAvailable();
    h.textContent = state.slugs.length ? (n < state.size ? "Only " + n + " questions are available in the chosen categories, so the session will have " + n + "." : state.size + " questions will be chosen from " + n + " in " + state.slugs.length + (state.slugs.length === 1 ? " category." : " categories.")) : "Choose at least one category.";
  }

  function start() {
    if (!state.slugs.length) { showSetup("Choose at least one category to start."); return; }
    run = { items: pickQuestions(DATA.categories, state.slugs, state.size), i: 0, answers: [] };
    showQuestion();
  }

  function codeBlock(code) {
    var wrap = el("div", "iv-code");
    wrap.appendChild(el("p", "iv-code-label", code.lang + " example"));
    var pre = el("pre", "iv-pre"); pre.tabIndex = 0; pre.appendChild(el("code", "", code.source)); wrap.appendChild(pre);
    if (code.output !== undefined && code.output !== null) {
      wrap.appendChild(el("p", "iv-code-label", "Output"));
      var o = el("pre", "iv-pre"); o.tabIndex = 0; o.appendChild(el("code", "", code.output)); wrap.appendChild(o);
    }
    return wrap;
  }

  function showQuestion() {
    var item = run.items[run.i], q = item.q, last = run.i === run.items.length - 1, rating = null, revealed = false;
    host.textContent = "";
    host.appendChild(el("p", "iv-progress", "Question " + (run.i + 1) + " of " + run.items.length + " · " + item.name + " · " + q.level));
    var bar = el("div", "iv-bar"); bar.setAttribute("aria-hidden", "true");
    var fill = el("div", "iv-bar-fill"); fill.style.width = Math.round(run.i / run.items.length * 100) + "%"; bar.appendChild(fill); host.appendChild(bar);
    var h = el("h2", "iv-question", q.q); h.tabIndex = -1; host.appendChild(h);

    var lab = el("label", "iv-answer-label", "Your answer (practise here or say it aloud; this is not saved)");
    var ta = el("textarea", "iv-answer"); ta.rows = 5; ta.maxLength = 3000; ta.spellcheck = true; lab.appendChild(ta); host.appendChild(lab);

    var panel = el("div", "iv-reveal"); panel.hidden = true; panel.id = "ivModel";
    panel.appendChild(el("h3", "", "Explanation")); panel.appendChild(el("p", "", q.explanation));
    panel.appendChild(el("h3", "", "Sample answer")); panel.appendChild(el("p", "", q.answer));
    panel.appendChild(el("h3", "", "Example")); panel.appendChild(el("p", "", q.example));
    if (q.code) panel.appendChild(codeBlock(q.code));
    var rate = el("fieldset", "tt-group"); rate.appendChild(el("legend", "", "How did your answer compare?"));
    var rrow = el("div", "tt-options");
    RATINGS.forEach(function (r) {
      var l = el("label", "tt-opt"), inp = el("input"); inp.type = "radio"; inp.name = "iv-rate"; inp.value = r[0];
      inp.addEventListener("change", function () { rating = r[0]; });
      l.appendChild(inp); l.appendChild(el("span", "", r[1])); rrow.appendChild(l);
    });
    rate.appendChild(rrow); panel.appendChild(rate);
    host.appendChild(panel);

    var actions = el("div", "tt-actions");
    var reveal = btn("Show model answer", "btn", function () {
      revealed = !revealed; panel.hidden = !revealed; reveal.textContent = revealed ? "Hide model answer" : "Show model answer"; reveal.setAttribute("aria-expanded", String(revealed));
    });
    reveal.setAttribute("aria-expanded", "false"); reveal.setAttribute("aria-controls", "ivModel");
    var next = btn(last ? "See results" : "Next question", "btn btn-outline", function () {
      run.answers.push({ slug: item.slug, name: item.name, id: q.id, q: q.q, rating: rating });
      if (last) finish(); else { run.i++; showQuestion(); }
    });
    actions.appendChild(reveal); actions.appendChild(next); actions.appendChild(btn("Stop", "btn btn-ghost", function () { showSetup(); }));
    host.appendChild(actions);
    host.appendChild(el("p", "tt-hint", "If you skip the rating, the question counts as not rated."));
    h.focus({ preventScroll: true });
    if (run.i > 0) h.scrollIntoView({ block: "start" });
  }

  function finish() {
    var s = summarise(run.answers);
    state.history.push({ t: Date.now(), total: s.total, well: s.well, partly: s.partly, revise: s.revise, skipped: s.skipped });
    state.history = cleanHistory({ history: state.history });
    var ok = persist();
    host.textContent = "";
    var h = el("h2", "tt-result-title", "Your session"); h.tabIndex = -1; host.appendChild(h);
    var grid = el("div", "tt-results");
    [["Covered well", s.well], ["Covered part", s.partly], ["Need to revise", s.revise], ["Not rated", s.skipped]].forEach(function (p) {
      var c = el("div", "card tt-card"); c.appendChild(el("p", "tt-stat-label", p[0])); c.appendChild(el("p", "tt-stat-num", String(p[1]))); grid.appendChild(c);
    });
    host.appendChild(grid);
    host.appendChild(el("p", "tt-hint", "These counts are your own ratings, not a score from the site, and they do not predict how a real interview will go." + (ok ? "" : " Your session could not be saved in this browser.")));

    var table = el("div", "tt-table-wrap"), t = el("table", "tt-table"), thead = el("thead"), hr = el("tr");
    ["Category", "Asked", "Well", "Part", "Revise", "Not rated"].forEach(function (c) { var th = el("th", "", c); th.scope = "col"; hr.appendChild(th); });
    thead.appendChild(hr); t.appendChild(thead);
    var tb = el("tbody");
    s.order.forEach(function (slug) { var c = s.byCat[slug], tr = el("tr"); [c.name, c.total, c.well, c.partly, c.revise, c.skipped].forEach(function (v) { tr.appendChild(el("td", "", String(v))); }); tb.appendChild(tr); });
    t.appendChild(tb); table.appendChild(t);
    var cardT = el("div", "card iv-sum"); cardT.appendChild(el("h3", "", "By category")); cardT.appendChild(table); host.appendChild(cardT);

    var again = run.answers.filter(function (a) { return a.rating !== "well"; });
    var card = el("div", "card iv-sum"); card.appendChild(el("h3", "", "Questions to revisit"));
    if (!again.length) card.appendChild(el("p", "", "You rated every question as covered well. Try a different mix of categories to keep stretching yourself."));
    else {
      var ul = el("ul");
      again.forEach(function (a) { var li = el("li"), link = el("a", "", a.q); link.href = "../" + a.slug + "/#" + a.id; li.appendChild(link); ul.appendChild(li); });
      card.appendChild(ul);
    }
    host.appendChild(card);

    var actions = el("div", "tt-actions");
    actions.appendChild(btn("Practise again", "btn", start)); actions.appendChild(btn("Change settings", "btn btn-outline", function () { showSetup(); }));
    host.appendChild(actions);
    renderHistory(); h.focus();
  }

  function renderHistory() {
    if (!state.history.length) return;
    var box = el("div", "card iv-sum"); box.appendChild(el("h3", "", "Recent sessions"));
    var wrap = el("div", "tt-table-wrap"), t = el("table", "tt-table"), thead = el("thead"), hr = el("tr");
    ["Date", "Questions", "Well", "Part", "Revise", "Not rated"].forEach(function (c) { var th = el("th", "", c); th.scope = "col"; hr.appendChild(th); });
    thead.appendChild(hr); t.appendChild(thead);
    var tb = el("tbody");
    state.history.slice(-8).reverse().forEach(function (r) {
      var tr = el("tr");
      [new Date(r.t).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }), r.total, r.well, r.partly, r.revise, r.skipped].forEach(function (v) { tr.appendChild(el("td", "", String(v))); });
      tb.appendChild(tr);
    });
    t.appendChild(tb); wrap.appendChild(t); box.appendChild(wrap);
    box.appendChild(el("p", "tt-hint", "Saved in this browser only. Your typed answers are never saved."));
    box.appendChild(btn("Delete my history", "btn btn-outline btn-sm", function () { state.history = []; persist(); box.textContent = ""; box.appendChild(el("p", "tt-hint", "History deleted from this browser.")); }));
    host.appendChild(box);
  }

  showSetup();
})(typeof window !== "undefined" ? window : this);
