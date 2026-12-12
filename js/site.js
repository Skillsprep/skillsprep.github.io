/* SkillPrep — progressive enhancement for the prerendered pages.
   Everything important (content, links, questions) is already in the HTML; this adds interactivity. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  // Respect "reduce motion": scripted scrolling is instant for people who ask for it.
  var SMOOTH = (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) ? "auto" : "smooth";
  function store(key, val) {
    try { if (val === undefined) return window.localStorage.getItem(key); window.localStorage.setItem(key, val); } catch (e) { /* storage unavailable */ }
    return null;
  }

  /* ---------- dark mode toggle ---------- */
  var themeToggle = $("#themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var isDark = document.documentElement.getAttribute("data-theme") === "dark";
      if (isDark) {
        document.documentElement.removeAttribute("data-theme");
        store("skillprep:theme", "light");
      } else {
        document.documentElement.setAttribute("data-theme", "dark");
        store("skillprep:theme", "dark");
      }
    });
  }

  /* ---------- mobile menu ---------- */
  var burger = $("#burger"), nav = $("#mainNav");
  if (burger && nav) {
    var setMenu = function (open) { nav.classList.toggle("open", open); burger.setAttribute("aria-expanded", String(open)); };
    burger.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); burger.focus(); } });
  }

  var group = $(".nav-group");
  if (group) {
    document.addEventListener("click", function (e) { if (!group.contains(e.target)) group.open = false; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && group.open) { group.open = false; $("summary", group).focus(); e.stopImmediatePropagation(); } });
    group.addEventListener("focusout", function (e) { if (e.relatedTarget && !group.contains(e.relatedTarget)) group.open = false; });
  }

  /* ---------- share button ---------- */
  var shareBtn = $("#shareBtn");
  if (shareBtn) {
    var shareLabel = shareBtn.textContent, shareTimer = null;
    // Polite live region so screen-reader users hear the result, not just see the label change.
    var shareStatus = document.createElement("span");
    shareStatus.className = "visually-hidden";
    shareStatus.setAttribute("role", "status");
    shareBtn.insertAdjacentElement("afterend", shareStatus);
    var shareDone = function (label, announce) {
      shareBtn.textContent = label;
      shareStatus.textContent = announce;
      clearTimeout(shareTimer);
      shareTimer = setTimeout(function () { shareBtn.textContent = shareLabel; shareStatus.textContent = ""; }, 2000);
    };
    // Old-browser / insecure-context fallback: copy through a temporary textarea.
    var legacyCopy = function (text) {
      var ta = document.createElement("textarea"), ok = false;
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;";
      document.body.appendChild(ta);
      try { ta.select(); ta.setSelectionRange(0, text.length); ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    };
    // Last resort: show the link so it can be copied by hand.
    var showManually = function (text) {
      shareDone(shareLabel, "Could not copy automatically. The link is shown so you can copy it.");
      try { window.prompt("Copy this link:", text); } catch (e) {}
    };
    var copyLink = function (text) {
      var copied = function () { shareDone("Copied!", "Link copied to clipboard."); };
      var fallback = function () { if (legacyCopy(text)) copied(); else showManually(text); };
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard.writeText(text).then(copied, fallback);
          return;
        }
      } catch (e) { /* fall through to the legacy path */ }
      fallback();
    };
    shareBtn.addEventListener("click", function () {
      var url = shareBtn.getAttribute("data-url");
      var title = shareBtn.getAttribute("data-title");
      if (navigator.share) {
        var p;
        try { p = navigator.share({ title: title, url: url }); } catch (e) { copyLink(url); return; }
        if (p && typeof p.catch === "function") {
          // A cancelled share sheet is not an error; any other failure falls back to copying.
          p.catch(function (err) { if (!err || err.name !== "AbortError") copyLink(url); });
        }
      } else {
        copyLink(url);
      }
    });
  }

  /* ---------- back-to-top + reading progress (single scroll listener) ---------- */
  var backTop = $("#backTop"), bar = $("#progress"), ticking = false;
  function onScroll() {
    ticking = false;
    if (backTop) backTop.classList.toggle("show", window.scrollY > 500);
    if (bar) {
      var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
      bar.style.width = (max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0) + "%";
    }
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  if (backTop) backTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: SMOOTH }); });

  /* ---------- table of contents highlighting ---------- */
  var tocLinks = $$("[data-toc]");
  if (tocLinks.length && "IntersectionObserver" in window) {
    var byId = {};
    tocLinks.forEach(function (l) { byId[l.getAttribute("data-toc")] = l; });
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        tocLinks.forEach(function (l) { l.classList.remove("active"); l.removeAttribute("aria-current"); });
        var link = byId[en.target.id];
        if (link) { link.classList.add("active"); link.setAttribute("aria-current", "true"); }
      });
    }, { rootMargin: "-80px 0px -65% 0px" });
    Object.keys(byId).forEach(function (id) { var el = document.getElementById(id); if (el) obs.observe(el); });
  }

  /* ---------- inline practice questions ---------- */
  function resetQuiz(quiz) {
    $$(".opt", quiz).forEach(function (o) { o.classList.remove("correct", "wrong"); });
    $$("input", quiz).forEach(function (i) { i.checked = false; i.disabled = false; });
    $(".q-explain", quiz).classList.remove("show");
    $(".q-result", quiz).textContent = "";
    var b = $(".check-btn", quiz); b.textContent = "Check answer"; quiz.removeAttribute("data-checked");
  }
  // Guide quizzes save the latest result per question ("0" unanswered, "1" correct, "2" wrong) plus a last-activity time,
  // so the homepage dashboard can show real progress. Keys: skillprep:quiz:<page path>, skillprep:last:<page path>.
  var pagePath = window.location.pathname.replace(/^\/|\/$/g, "") + "/";
  var inlineQuizzes = $$("[data-quiz]");
  function saveInline(i, ok) {
    if (pagePath === "/" || inlineQuizzes.length > 100) return;
    var k = "skillprep:quiz:" + pagePath, cur = store(k) || "";
    if (!/^[012]*$/.test(cur) || cur.length !== inlineQuizzes.length) cur = new Array(inlineQuizzes.length + 1).join("0");
    store(k, cur.slice(0, i) + (ok ? "1" : "2") + cur.slice(i + 1));
    store("skillprep:last:" + pagePath, String(Date.now()));
  }
  inlineQuizzes.forEach(function (quiz, qi) {
    var btn = $(".check-btn", quiz), out = $(".q-result", quiz);
    btn.addEventListener("click", function () {
      if (quiz.getAttribute("data-checked")) { resetQuiz(quiz); return; }
      var picked = $("input:checked", quiz);
      if (!picked) { out.textContent = "Pick an answer first."; return; }
      var label = picked.closest(".opt"), ok = label.hasAttribute("data-correct");
      $$(".opt", quiz).forEach(function (o) { if (o.hasAttribute("data-correct")) o.classList.add("correct"); });
      if (!ok) label.classList.add("wrong");
      $$("input", quiz).forEach(function (i) { i.disabled = true; });
      $(".q-explain", quiz).classList.add("show");
      out.textContent = ok ? "✓ Correct!" : "✗ Not quite — read the explanation below.";
      saveInline(qi, ok);
      btn.textContent = "Try again";
      quiz.setAttribute("data-checked", "1");
    });
  });

  /* ---------- full practice tests ---------- */
  $$("[data-mock]").forEach(function (box) {
    var total = Number(box.getAttribute("data-total")), key = "skillprep:best:" + box.getAttribute("data-key");
    var qs = $$("[data-q]", box), countEl = $(".mock-count", box), result = $(".mock-result", box);
    var finishBtn = $(".mock-finish", box), actions = $(".mock-actions", box), finished = false;
    var timedOn = false, deadline = 0, tick = null, expired = false, timerEl = null;
    var active = qs, mode = "all", modeLabel = "";   // "all" = full test; otherwise a practice subset (never saved)
    var best = store(key);
    var bmKey = "skillprep:bm:" + box.getAttribute("data-key"), bmSel = null;
    function bmList() { var v = store(bmKey); return v ? v.split(",").filter(Boolean) : []; }
    function bmSave(list) { try { if (list.length) localStorage.setItem(bmKey, list.join(",")); else localStorage.removeItem(bmKey); } catch (e) {} }
    function bmRefreshOption() {
      if (!bmSel) return;
      var o = bmSel.querySelector('option[value="__bm"]'); if (!o) return;
      var n = bmList().length; o.textContent = "Bookmarked questions (" + n + ")"; o.disabled = n === 0;
    }
    qs.forEach(function (q) {
      var b = $(".bm-btn", q); if (!b) return; b.hidden = false;
      var id = q.getAttribute("data-qid");
      function paint() { var on = bmList().indexOf(id) !== -1; b.setAttribute("aria-pressed", on ? "true" : "false"); b.textContent = on ? "★ Bookmarked" : "☆ Bookmark"; }
      paint();
      b.addEventListener("click", function () {
        var l = bmList(), i = l.indexOf(id);
        if (i === -1) l.push(id); else l.splice(i, 1);
        bmSave(l); paint(); bmRefreshOption();
      });
    });
    if (best !== null && best !== "") $(".mock-hint", box).textContent = "Untimed · scored at the end · your best: " + best + "%";

    function answered() { return $$("input:checked", box).length; }
    function updateProgress() {
      if (finished) return;
      var ans = answered();
      countEl.textContent = "Answered " + ans + " / " + active.length;
      var pct = Math.round((ans / active.length) * 100);
      var progPct = $(".progress-pct", box);
      var progFill = $(".progress-fill", box);
      if (progPct) progPct.textContent = pct + "%";
      if (progFill) progFill.style.width = pct + "%";
    }
    box.addEventListener("change", updateProgress);

    function secsFor(n) { return n * 45; }   // 45 s per question, same basis as the "About N min test" label
    function fmt(ms) { var t = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), x = t % 60;
      return (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + (x < 10 ? "0" : "") + x; }
    function stopTimer() { if (tick) { clearInterval(tick); tick = null; } }
    function timerTick() {
      var left = deadline - Date.now();
      if (timerEl) timerEl.textContent = "Time left: " + fmt(left);
      if (left <= 0 && !finished) { stopTimer(); expired = true; finishBtn.click(); }
    }
    function startTimer() {
      stopTimer(); expired = false;
      if (!timedOn || finished || !timerEl) return;
      deadline = Date.now() + secsFor(active.length) * 1000;
      timerEl.hidden = false; timerTick(); tick = setInterval(timerTick, 500);
    }
    function setHint() {
      var hint = $(".mock-hint", box), t = timedOn ? "Timed · " + Math.ceil(secsFor(active.length) / 60) + " min" : "Untimed";
      if (mode === "all") hint.textContent = t + " · scored at the end" + (best !== null && best !== "" ? " · your best: " + best + "%" : "");
      else hint.textContent = "Practice set: " + modeLabel + " · " + t.toLowerCase() + " · not saved to your best score or progress";
    }

    function reset() {
      stopTimer();
      finished = false;
      qs.forEach(function (q) {
        $$(".opt", q).forEach(function (o) { o.classList.remove("correct", "wrong"); });
        $$("input", q).forEach(function (i) { i.checked = false; i.disabled = false; });
        $(".q-explain", q).classList.remove("show");
      });
      result.innerHTML = ""; countEl.textContent = "Answered 0 / " + active.length;
      finishBtn.disabled = false; finishBtn.textContent = "Finish & score";
      var rb = $(".mock-retake", actions); if (rb) rb.remove();
      var rm0 = $(".mock-retry-missed", actions); if (rm0) rm0.remove();
      if (timerEl && !timedOn) timerEl.hidden = true;
      startTimer();
      box.scrollIntoView({ behavior: SMOOTH, block: "start" });
    }

    function startSet(list, label) {
      active = list; mode = list.length === qs.length ? "all" : "set"; modeLabel = label;
      qs.forEach(function (q) { q.style.display = list.indexOf(q) === -1 ? "none" : ""; });
      $$(".mock-part", box).forEach(function (h) {
        var el = h.nextElementSibling, any = false;
        while (el && !el.classList.contains("mock-part") && !el.classList.contains("mock-tools")) {
          if (el.hasAttribute("data-q") && el.style.display !== "none") any = true;
          el = el.nextElementSibling;
        }
        h.style.display = any ? "" : "none";
      });
      reset();
      setHint();
    }
    // Topic practice: pick one topic to drill without touching saved progress.
    var topics = []; qs.forEach(function (q) { var t = q.getAttribute("data-part"); if (topics.indexOf(t) === -1) topics.push(t); });
    if (topics.length > 1) {
      var tools = document.createElement("div"); tools.className = "mock-tools";
      var lbl = document.createElement("label"); lbl.textContent = "Practise one topic: ";
      var sel = document.createElement("select"); sel.className = "mock-topic";
      var all = document.createElement("option"); all.value = ""; all.textContent = "All topics (full test)"; sel.appendChild(all);
      topics.forEach(function (t) { var o = document.createElement("option"); o.value = t; o.textContent = t; sel.appendChild(o); });
      var bmo = document.createElement("option"); bmo.value = "__bm"; sel.appendChild(bmo); bmSel = sel; bmRefreshOption();
      lbl.appendChild(sel); tools.appendChild(lbl);
      var tl = document.createElement("label"); tl.className = "mock-timed";
      var tcb = document.createElement("input"); tcb.type = "checkbox"; tl.appendChild(tcb);
      tl.appendChild(document.createTextNode(" Timed mode (45 s per question)")); tools.appendChild(tl);
      timerEl = document.createElement("div"); timerEl.className = "mock-timer"; timerEl.setAttribute("role", "timer"); timerEl.hidden = true;
      result.parentNode.insertBefore(tools, result);
      result.parentNode.insertBefore(timerEl, result);
      tcb.addEventListener("change", function () {
        timedOn = tcb.checked; setHint();
        if (!timedOn) { stopTimer(); timerEl.hidden = true; } else startTimer();
      });
      sel.addEventListener("change", function () {
        if (!finished && answered() > 0 && !confirm("Switching topic clears your current answers. Continue?")) { sel.value = mode === "set" ? (modeLabel === "bookmarked questions" ? "__bm" : (topics.indexOf(modeLabel) !== -1 ? modeLabel : "")) : ""; return; }
        if (sel.value === "") startSet(qs, "all");
        else if (sel.value === "__bm") {
          var ids = bmList(), picked = qs.filter(function (q) { return ids.indexOf(q.getAttribute("data-qid")) !== -1; });
          if (!picked.length) { sel.value = ""; return; }
          startSet(picked, "bookmarked questions");
        } else startSet(qs.filter(function (q) { return q.getAttribute("data-part") === sel.value; }), sel.value);
      });
      // Arriving from the dashboard ("#bookmarks") opens the bookmarked-only practice set.
      if (window.location.hash === "#bookmarks" && bmList().length) { sel.value = "__bm"; sel.dispatchEvent(new Event("change")); }
    }

    finishBtn.addEventListener("click", function () {
      if (finished) return;
      finished = true; stopTimer();
      var timeNote = expired ? " · time expired" : "";
      var score = 0, done = 0, parts = {}, order = [], missed = [], total = active.length;
      active.forEach(function (q, n) {
        var ans = Number(q.getAttribute("data-answer")), part = q.getAttribute("data-part");
        if (!parts[part]) { parts[part] = { ok: 0, n: 0 }; order.push(part); }
        parts[part].n++;
        var picked = $("input:checked", q);
        $$(".opt", q).forEach(function (o, j) { if (j === ans) o.classList.add("correct"); });
        $$("input", q).forEach(function (i) { i.disabled = true; });
        $(".q-explain", q).classList.add("show");
        if (picked) {
          done++;
          if (Number(picked.value) === ans) { score++; parts[part].ok++; }
          else { picked.closest(".opt").classList.add("wrong"); missed.push({ n: qs.indexOf(q) + 1, id: q.id, el: q, skipped: false }); }
        } else { missed.push({ n: qs.indexOf(q) + 1, id: q.id, el: q, skipped: true }); }
      });
      var pct = Math.round((score / total) * 100);
      var verdict = pct >= 85 ? "Excellent — you're well prepared." : pct >= 70 ? "Pass — solid grounding." : "Below 70% — review the weaker topics below and retake.";
      var tone = pct >= 70 ? "good" : "low";
      var prevBest = store(key);
      var isBest = mode === "all" && (prevBest === null || prevBest === "" || pct > Number(prevBest));
      if (isBest) store(key, String(pct));
      
      // Update global dashboard progress tracking 
      // format: skillprep:progress:pathname = "answeredCount,correctCount,totalCount"
      var path = window.location.pathname.replace(/^\/|\/$/g, "") + "/";
      if (!path || path === "/") path = box.getAttribute("data-key");
      var saveNote = "";
      if (mode === "all") {
        try {
          localStorage.setItem("skillprep:progress:" + path, done + "," + score + "," + total);
          // per-topic "correct/questions" in page order (names come from the homepage card's data-topics) + activity time
          localStorage.setItem("skillprep:topics:" + path, topics.map(function (t) { var s = parts[t] || { ok: 0, n: 0 }; return s.ok + "/" + s.n; }).join(","));
          localStorage.setItem("skillprep:last:" + path, String(Date.now()));
        }
        catch (e) { saveNote = " · progress couldn't be saved (browser storage is blocked or full)"; }
      }
      var rows = order.map(function (p) {
        var s = parts[p], pp = Math.round((s.ok / s.n) * 100);
        return '<tr><th scope="row">' + esc(p) + "</th><td>" + s.ok + " / " + s.n + '</td><td><span class="pbar"><i style="width:' + pp + '%" class="' + (pp >= 70 ? "ok" : "weak") + '"></i></span> ' + pp + "%" + (pp < 70 ? ' <b class="flag">revisit</b>' : "") + "</td></tr>";
      }).join("");
      var review = missed.length
        ? '<p class="review"><b>Review:</b> ' + missed.map(function (m) { return '<a href="#' + m.id + '">Q' + m.n + (m.skipped ? " (skipped)" : "") + "</a>"; }).join(" · ") + "</p>"
        : '<p class="review"><b>Perfect score!</b></p>';
      result.innerHTML =
        '<div class="score ' + tone + '"><div class="big">' + score + " / " + total + " (" + pct + "%)</div>" +
        '<div class="verdict">' + verdict + "</div>" +
        '<div class="sub">Answered ' + done + " of " + total + (mode !== "all" ? " · practice set (" + modeLabel + ") — not saved" : isBest ? " · new personal best" : " · your best: " + prevBest + "%") + timeNote + saveNote + "</div>" +
        '<table class="breakdown"><thead><tr><th scope="col">Topic</th><th scope="col">Score</th><th scope="col">Result</th></tr></thead><tbody>' + rows + "</tbody></table>" +
        review + "</div>";
      countEl.textContent = "Scored " + score + " / " + total;
      finishBtn.disabled = true; finishBtn.textContent = "Scored ✓";
      var rb = document.createElement("button"); rb.type = "button"; rb.className = "btn mock-retake"; rb.textContent = "Retake";
      rb.addEventListener("click", reset); actions.appendChild(rb);
      if (missed.length) {
        var rm = document.createElement("button"); rm.type = "button"; rm.className = "btn btn-alt mock-retry-missed";
        rm.textContent = "Retry " + missed.length + " missed";
        rm.addEventListener("click", function () { startSet(missed.map(function (m) { return m.el; }), "missed questions"); });
        actions.appendChild(rm);
      }
      result.focus({ preventScroll: true });
      result.scrollIntoView({ behavior: SMOOTH, block: "start" });
    });
  });
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  /* ---------- practice tests hub: show the saved best score on each assessment card ---------- */
  $$("[data-best-key]").forEach(function (c) {
    var v = store("skillprep:best:" + c.getAttribute("data-best-key")), box = $(".exam-best", c);
    if (!box || v === null || v === "" || !isFinite(+v) || +v < 0 || +v > 100) return;
    $("b", box).textContent = v + "%" + (+v >= 70 ? " · pass mark reached" : "");
    box.classList.toggle("low", +v < 70);
    box.hidden = false;
  });

  /* ---------- home page: search (suggestions, highlighting) + category filter ---------- */
  var grid = $("#grid");
  if (grid) {
    var cards = $$(".post-card", grid), chips = $$(".chip[data-cat]"), input = $("#searchInput"), form = $("#searchForm");
    var title = $("#gridTitle"), sub = $("#gridSub"), empty = $("#emptyState"), status = $("#searchStatus");
    var clearBtn = $("#searchClear"), sugBox = $("#searchSuggest"), moreBtn = $("#chipMore"), moreRow = $("#chipsMore");
    var emptyMsg = $("#emptyMsg"), emptyReset = $("#emptyReset");
    var statusTimer = null;
    var params = new URLSearchParams(window.location.search);
    var state = { cat: params.get("cat") || "All", q: (params.get("q") || "").trim() };
    if (!chips.some(function (c) { return c.getAttribute("data-cat") === state.cat; })) state.cat = "All";
    input.value = state.q;
    var DEFAULT_SUB = sub.textContent;
    var reEsc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
    var tokens = function (q) { return q.toLowerCase().split(/\s+/).filter(Boolean); };

    // Screen-reader announcement of the result count / empty state / category. Typing is debounced so
    // it is not read out on every keystroke; chip clicks and form submits announce immediately.
    var announce = function (shown, delay) {
      if (!status) return;
      var msg = shown === 0
        ? "No results" + (state.q ? " for “" + state.q + "”" : "") + (state.cat !== "All" ? " in " + state.cat : "") + ". Try a different keyword or category."
        : shown + (shown === 1 ? " result" : " results") + (state.q ? " for “" + state.q + "”" : "") + (state.cat !== "All" ? " in " + state.cat : ", all categories");
      clearTimeout(statusTimer);
      statusTimer = setTimeout(function () { status.textContent = msg; }, delay);
    };

    // Highlight matched words in a card's title and description (text nodes only, never innerHTML from input).
    cards.forEach(function (c) { $$("[data-hl]", c).forEach(function (el) { el._orig = el.textContent; }); });
    var paint = function (el, re) {
      el.textContent = "";
      if (!re) { el.textContent = el._orig; return; }
      el._orig.split(re).forEach(function (part, i) {
        if (!part) return;
        if (i % 2) { var m = document.createElement("mark"); m.textContent = part; el.appendChild(m); }
        else el.appendChild(document.createTextNode(part));
      });
    };

    var setMoreOpen = function (open) {
      if (!moreBtn || !moreRow) return;
      moreRow.hidden = !open;
      moreBtn.setAttribute("aria-expanded", String(open));
      moreBtn.firstChild.textContent = open ? "Fewer categories" : "More categories";
    };

    var apply = function (updateUrl) {
      var toks = tokens(state.q), shown = 0;
      var re = toks.length ? new RegExp("(" + toks.map(reEsc).join("|") + ")", "gi") : null;
      cards.forEach(function (c) {
        var hay = c.getAttribute("data-search");
        var ok = (state.cat === "All" || c.getAttribute("data-cat") === state.cat) && toks.every(function (t) { return hay.indexOf(t) !== -1; });
        c.hidden = !ok;
        if (ok) {
          shown++;
          $$("[data-hl]", c).forEach(function (el) { paint(el, re); });
          c.style.animation = "none"; c.offsetHeight; c.style.animation = null; // replay the fade-in
        }
      });
      chips.forEach(function (c) { var on = c.getAttribute("data-cat") === state.cat; c.classList.toggle("active", on); c.setAttribute("aria-pressed", String(on)); });
      // A category chosen from the hidden row (e.g. via ?cat=) keeps that row open so the active chip is visible.
      if (moreRow && state.cat !== "All" && $(".chip[data-cat=\"" + state.cat.replace(/"/g, '\\"') + "\"]", moreRow)) setMoreOpen(true);
      title.textContent = state.cat === "All" ? "All learning resources" : state.cat + " resources";
      sub.textContent = state.q ? shown + (shown === 1 ? " result" : " results") + " for “" + state.q + "”" : DEFAULT_SUB;
      empty.hidden = shown !== 0;
      if (emptyMsg) emptyMsg.textContent = "Nothing matches" + (state.q ? " “" + state.q + "”" : " this filter") + (state.cat !== "All" ? " in " + state.cat : "") + ". Check the spelling, try a broader word, or pick a subject below.";
      if (clearBtn) clearBtn.hidden = !input.value;
      if (updateUrl) announce(shown, updateUrl === "typing" ? 600 : 50);
      if (updateUrl) {
        var p = new URLSearchParams();
        if (state.q) p.set("q", state.q);
        if (state.cat !== "All") p.set("cat", state.cat);
        try { window.history.replaceState(null, "", window.location.pathname + (p.toString() ? "?" + p.toString() : "") + window.location.hash); } catch (e) { /* ignore */ }
      }
    };
    var toGrid = function () { var g = $("#guides"); if (g) g.scrollIntoView({ behavior: SMOOTH, block: "start" }); };

    /* suggestions: subjects, guide titles and skills, all built from the cards already on the page (no external API) */
    var index = [], seen = {};
    var addSug = function (type, label, extra) { var k = type + "|" + label.toLowerCase(); if (seen[k]) return; seen[k] = 1; var o = { type: type, label: label }; for (var x in extra) o[x] = extra[x]; index.push(o); };
    chips.forEach(function (c) { var v = c.getAttribute("data-cat"); if (v !== "All") addSug("Subject", v, {}); });
    cards.forEach(function (c) { addSug(c.classList.contains("rc-test") ? "Practice test" : "Guide", c.getAttribute("data-title") || "", { href: c.getAttribute("href") }); });
    cards.forEach(function (c) { (c.getAttribute("data-kw") || "").split("|").filter(Boolean).forEach(function (k) { addSug("Skill", k, {}); }); });
    var sugItems = [], active = -1;
    var closeSug = function () { sugBox.hidden = true; sugBox.textContent = ""; sugItems = []; active = -1; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); };
    var setActive = function (i) {
      var opts = $$("[role=option]", sugBox);
      opts.forEach(function (o, j) { o.setAttribute("aria-selected", String(j === i)); });
      active = i;
      if (i >= 0 && opts[i]) { input.setAttribute("aria-activedescendant", opts[i].id); opts[i].scrollIntoView({ block: "nearest" }); }
      else input.removeAttribute("aria-activedescendant");
    };
    var renderSug = function () {
      var toks = tokens(input.value);
      if (!toks.length) { closeSug(); return; }
      var re = new RegExp("(" + toks.map(reEsc).join("|") + ")", "gi");
      sugItems = index.map(function (it) {
        var l = it.label.toLowerCase();
        if (!toks.every(function (t) { return l.indexOf(t) !== -1; })) return null;
        var q = toks.join(" "), score = l.indexOf(q) === 0 ? 0 : (" " + l).indexOf(" " + toks[0]) !== -1 ? 1 : 2;
        return { it: it, score: score + (it.type === "Subject" ? 0 : it.type === "Skill" ? 0.2 : 0.1) };
      }).filter(Boolean).sort(function (a, b) { return a.score - b.score || a.it.label.length - b.it.label.length; }).slice(0, 7).map(function (x) { return x.it; });
      sugBox.textContent = ""; active = -1;
      if (!sugItems.length) { closeSug(); return; }
      sugItems.forEach(function (it, i) {
        var li = document.createElement("li");
        li.id = "sug-" + i; li.setAttribute("role", "option"); li.setAttribute("aria-selected", "false");
        var lab = document.createElement("span"); lab.className = "sug-label"; lab._orig = it.label; paint(lab, re);
        var ty = document.createElement("span"); ty.className = "sug-type"; ty.textContent = it.type;
        li.appendChild(lab); li.appendChild(ty);
        li.addEventListener("mousedown", function (e) { e.preventDefault(); choose(it); });
        sugBox.appendChild(li);
      });
      sugBox.hidden = false; input.setAttribute("aria-expanded", "true");
    };
    var choose = function (it) {
      closeSug();
      if (it.href) { window.location.href = it.href; return; }
      if (it.type === "Subject") { state.cat = it.label; state.q = ""; input.value = ""; }
      else { input.value = it.label; state.q = it.label; }
      apply(true); toGrid();
    };

    input.addEventListener("input", function () { state.q = input.value.trim(); apply("typing"); renderSug(); });
    input.addEventListener("focus", function () { if (input.value) renderSug(); });
    input.addEventListener("blur", function () { setTimeout(closeSug, 120); });
    input.addEventListener("keydown", function (e) {
      var open = !sugBox.hidden && sugItems.length;
      if (e.key === "ArrowDown") { if (!open) renderSug(); if (sugItems.length) { e.preventDefault(); setActive((active + 1) % sugItems.length); } }
      else if (e.key === "ArrowUp" && open) { e.preventDefault(); setActive(active <= 0 ? sugItems.length - 1 : active - 1); }
      else if (e.key === "Enter" && open && active >= 0) { e.preventDefault(); choose(sugItems[active]); }
      else if (e.key === "Escape") { if (open) { e.preventDefault(); closeSug(); } else if (input.value) { e.preventDefault(); input.value = ""; state.q = ""; apply(true); } }
    });
    if (clearBtn) clearBtn.addEventListener("click", function () { input.value = ""; state.q = ""; closeSug(); apply(true); input.focus(); });
    form.addEventListener("submit", function (e) { e.preventDefault(); closeSug(); state.q = input.value.trim(); apply(true); toGrid(); });
    chips.forEach(function (c) { c.addEventListener("click", function () { state.cat = c.getAttribute("data-cat"); apply(true); }); });
    if (moreBtn) moreBtn.addEventListener("click", function () { setMoreOpen(moreRow.hidden); });
    $$("[data-try]", empty).forEach(function (b) { b.addEventListener("click", function () { state.cat = b.getAttribute("data-try"); state.q = ""; input.value = ""; apply(true); }); });
    if (emptyReset) emptyReset.addEventListener("click", function () { state.cat = "All"; state.q = ""; input.value = ""; apply(true); input.focus(); });
    apply(false);
    if (state.q || state.cat !== "All") { var g = $("#guides"); if (g && !window.location.hash) setTimeout(function () { g.scrollIntoView(); }, 0); }
  }

  /* contact form: submitted through Formspree (see handler below); the old mailto composer was removed because it also fired and opened "mailto:null" */
})();

  // Formspree AJAX Submission for Contact Form
  const contactForm = document.getElementById("contactForm");
  if (contactForm && contactForm.action.includes("formspree.io")) {
    contactForm.addEventListener("submit", function(ev) {
      ev.preventDefault();
      
      // Honeypot check
      const hp = document.getElementById("honeypot");
      if (hp && hp.value) {
          // Silent rejection for bots
          return;
      }
      
      var data = new FormData(contactForm);
      fetch(contactForm.action, {
        method: contactForm.method,
        body: data,
        headers: {
            'Accept': 'application/json'
        }
      }).then(response => {
        if (response.ok) {
          contactForm.reset();
          let msg = document.createElement("p");
          msg.textContent = "Thanks for your message! We'll get back to you soon.";
          msg.style.color = "green";
          msg.style.fontWeight = "bold";
          contactForm.appendChild(msg);
          setTimeout(() => msg.remove(), 5000);
        } else {
          response.json().then(data => {
            let errorMsg = document.createElement("p");
            if (Object.hasOwn(data, 'errors')) {
              errorMsg.textContent = data["errors"].map(error => error["message"]).join(", ");
            } else {
              errorMsg.textContent = "Oops! There was a problem submitting your form";
            }
            errorMsg.style.color = "red";
            contactForm.appendChild(errorMsg);
            setTimeout(() => errorMsg.remove(), 5000);
          })
        }
      }).catch(error => {
        let errorMsg = document.createElement("p");
        errorMsg.textContent = "Oops! There was a problem submitting your form";
        errorMsg.style.color = "red";
        contactForm.appendChild(errorMsg);
        setTimeout(() => errorMsg.remove(), 5000);
      });
    });
  }

// Progress Export/Import (JSON)
const progressContainer = document.createElement("div");
progressContainer.className = "progress-sync-ui";
progressContainer.style.margin = "1rem 0";
progressContainer.style.display = "flex";
progressContainer.style.gap = "10px";

const exportBtn = document.createElement("button");
exportBtn.className = "btn";
exportBtn.textContent = "Export Progress (JSON)";
exportBtn.onclick = function() {
    let progressData = {};
    try {
        for (let i = 0; i < localStorage.length; i++) {
            let key = localStorage.key(i);
            if (key && key.startsWith("skillprep:")) {
                progressData[key] = localStorage.getItem(key);
            }
        }
    } catch (err) {
        alert("Your browser is blocking storage, so progress can't be read or exported here.");
        return;
    }
    if (Object.keys(progressData).length === 0) {
        alert("No progress to export.");
        return;
    }
    const blob = new Blob([JSON.stringify(progressData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "skillprep_progress.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

const importLabel = document.createElement("label");
importLabel.className = "btn btn-alt";
importLabel.textContent = "Import Progress (JSON)";
importLabel.style.cursor = "pointer";

const importInput = document.createElement("input");
importInput.type = "file";
importInput.accept = ".json";
importInput.style.display = "none";
importInput.onchange = function(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 1048576) { alert("This file is too large to be a SkillPrep progress export. Nothing was imported."); e.target.value = ""; return; }
    const reader = new FileReader();
    reader.onerror = function () { alert("The file could not be read. Nothing was imported."); e.target.value = ""; };
    reader.onload = function(evt) {
        var input = e.target;
        function done() { input.value = ""; }
        // Accept only the key formats SkillPrep itself writes, with strictly validated values.
        function validEntry(key, val) {
            if (typeof key !== "string" || typeof val !== "string" || key.length > 200 || val.length > 100) return false;
            if (key === "skillprep:theme") return val === "light" || val === "dark";
            if (key === "skillprep:cookie_consent") return val === "accepted" || val === "declined";
            if (key.indexOf("skillprep:apt:") === 0) { var a = /^(\d{1,3}),(\d{1,3})$/.exec(val); return !!a && +a[1] <= +a[2]; }
            if (key.indexOf("skillprep:best:") === 0) { var n = Number(val); return val !== "" && isFinite(n) && n >= 0 && n <= 100; }
            if (key.indexOf("skillprep:bm:") === 0) return /^[0-9a-f]{8}(,[0-9a-f]{8}){0,499}$/.test(val);
            if (key.indexOf("skillprep:quiz:") === 0) return /^[012]{1,100}$/.test(val);
            if (key.indexOf("skillprep:last:") === 0) return /^\d{10,13}$/.test(val);
            if (key.indexOf("skillprep:topics:") === 0) return /^\d{1,3}\/\d{1,3}(,\d{1,3}\/\d{1,3}){0,24}$/.test(val);
            if (key.indexOf("skillprep:progress:") === 0) {
                var m = /^(\d{1,5}),(\d{1,5}),(\d{1,5})$/.exec(val);
                return !!m && +m[2] <= +m[1] && +m[1] <= +m[3];
            }
            return false;
        }
        try {
            var data = JSON.parse(evt.target.result);
            if (!data || typeof data !== "object" || Array.isArray(data)) {
                alert("This file is not a SkillPrep progress export. Nothing was imported.");
                return done();
            }
            var valid = [], skipped = 0;
            Object.keys(data).forEach(function (key) {
                if (key.indexOf("skillprep:") !== 0) return;
                if (validEntry(key, data[key])) valid.push(key); else skipped++;
            });
            if (valid.length === 0) {
                alert("No valid SkillPrep progress found in this file. Nothing was imported.");
                return done();
            }
            var conflicts = valid.filter(function (k) {
                var cur = null; try { cur = localStorage.getItem(k); } catch (x) {}
                return cur !== null && cur !== data[k];
            });
            var overwrite = true;
            if (conflicts.length > 0) {
                overwrite = confirm(conflicts.length + " saved item(s) on this device differ from the file.\n\nOK = replace them with the imported values.\nCancel = keep your current progress and import only new items.");
            }
            var imported = 0, failed = 0;
            valid.forEach(function (k) {
                var cur = null; try { cur = localStorage.getItem(k); } catch (x) {}
                if (cur !== null && cur !== data[k] && !overwrite) return;
                try { localStorage.setItem(k, data[k]); imported++; } catch (x) { failed++; }
            });
            alert("Imported " + imported + " item(s)." + (skipped ? " Skipped " + skipped + " invalid item(s)." : "") + (failed ? " " + failed + " item(s) could not be saved because browser storage is blocked or full." : ""));
            done();
            if (imported > 0) window.location.reload();
        } catch (err) {
            alert("This file could not be read as JSON. Nothing was imported.");
            done();
        }
    };
    reader.readAsText(file);
};
importLabel.appendChild(importInput);

progressContainer.appendChild(exportBtn);
progressContainer.appendChild(importLabel);



// Reusable Export/Import pair (dashboard toolbar).
window.SkillPrepSync = function () {
    const wrap = document.createElement("div");
    wrap.className = "progress-sync-ui dash-sync";
    const eBtn = document.createElement("button");
    eBtn.type = "button"; eBtn.className = "btn btn-sm"; eBtn.textContent = "Export";
    eBtn.setAttribute("aria-label", "Export progress as a JSON file");
    eBtn.onclick = exportBtn.onclick;
    const iLabel = document.createElement("label");
    iLabel.className = "btn btn-alt btn-sm"; iLabel.textContent = "Import"; iLabel.style.cursor = "pointer";
    iLabel.title = "Import progress from a JSON file";
    const iInput = document.createElement("input");
    iInput.type = "file"; iInput.accept = ".json"; iInput.className = "visually-hidden"; iInput.setAttribute("aria-label", "Import progress from a JSON file");
    iInput.onchange = importInput.onchange;
    iLabel.appendChild(iInput); wrap.appendChild(eBtn); wrap.appendChild(iLabel);
    return wrap;
};

// Since cloneNode doesn't clone events, a better way is to instantiate it per element.
document.querySelectorAll(".mock-hint").forEach(hint => {
    const pContainer = document.createElement("div");
    pContainer.className = "progress-sync-ui";
    pContainer.style.margin = "1rem 0";
    pContainer.style.display = "flex";
    pContainer.style.gap = "10px";
    
    const eBtn = document.createElement("button");
    eBtn.className = "btn";
    eBtn.textContent = "Export Progress";
    eBtn.onclick = exportBtn.onclick;
    
    const iLabel = document.createElement("label");
    iLabel.className = "btn btn-alt";
    iLabel.textContent = "Import Progress";
    iLabel.style.cursor = "pointer";
    
    const iInput = document.createElement("input");
    iInput.type = "file";
    iInput.accept = ".json";
    iInput.style.display = "none";
    iInput.onchange = importInput.onchange;
    
    iLabel.appendChild(iInput);
    pContainer.appendChild(eBtn);
    pContainer.appendChild(iLabel);
    
    hint.parentElement.insertBefore(pContainer, hint);
});

// Cookie Consent Logic
(function() {
  var consent = document.getElementById("cookieConsent");
  var btnAccept = document.getElementById("cookieAccept");
  // Informational notice only: it does not control ads. Dismissal is remembered in localStorage.
  if (consent && btnAccept) {
    var seen = null;
    try { seen = localStorage.getItem("skillprep:cookie_consent"); } catch (e) {}
    if (!seen) {
      consent.hidden = false;
    }
    // While the notice is showing, reserve its height at the bottom of the page (and lift the back-to-top button) so it never covers content.
    var reserve = function () {
      var open = !consent.hidden;
      document.documentElement.classList.toggle("cookie-open", open);
      document.documentElement.style.setProperty("--cookie-h", open ? Math.ceil(consent.getBoundingClientRect().height) + "px" : "0px");
    };
    reserve();
    window.addEventListener("resize", reserve);
    btnAccept.addEventListener("click", function() {
      try { localStorage.setItem("skillprep:cookie_consent", "accepted"); } catch (e) {}
      consent.hidden = true;
      reserve();
    });
  }
})();

(function() {
  // Learning dashboard: everything here is computed from keys SkillPrep itself saved in this browser. No estimates, no placeholders.
  const dash = document.getElementById("dashboard");
  if (!dash) return;
  const $id = (id) => document.getElementById(id);
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const cards = Array.from(document.querySelectorAll("#grid .post-card"));
  const items = [];
  let totalAvailable = 0, hasData = false;

  cards.forEach(card => {
    const link = (card.getAttribute("href") || "").replace("./", "");
    if (!link) return;
    const total = +card.getAttribute("data-total") || 0;
    totalAvailable += total;
    const title = card.getAttribute("data-title") || (card.querySelector("h3") || {}).textContent || "Guide";
    const it = { card, link, title, total, answered: 0, correct: 0, last: 0, topics: [] };
    // full assessments: latest full attempt
    const pm = /^(\d{1,5}),(\d{1,5}),(\d{1,5})$/.exec(get("skillprep:progress:" + link) || "");
    if (pm && +pm[2] <= +pm[1] && +pm[1] <= +pm[3]) { it.answered += +pm[1]; it.correct += +pm[2]; }
    // guide quizzes: latest result per question
    const q = get("skillprep:quiz:" + link);
    if (q && /^[012]{1,100}$/.test(q)) { it.answered += (q.match(/[12]/g) || []).length; it.correct += (q.match(/1/g) || []).length; }
    if (total) it.answered = Math.min(it.answered, total), it.correct = Math.min(it.correct, it.answered);
    // aptitude results saved before progress was tracked: only "correct,questions" is known
    const am = /^aptitude\/([\w-]+)\/$/.exec(link), ap = am && /^(\d{1,3}),(\d{1,3})$/.exec(get("skillprep:apt:" + am[1]) || "");
    if (!pm && ap && +ap[1] <= +ap[2]) { it.answered = Math.min(+ap[2], total); it.correct = Math.min(+ap[1], it.answered); }
    const ts = get("skillprep:last:" + link);
    if (ts && /^\d{10,13}$/.test(ts)) it.last = +ts;
    const tp = get("skillprep:topics:" + link), names = (card.getAttribute("data-topics") || "").split("|").filter(Boolean);
    if (tp && names.length) tp.split(",").forEach((v, i) => { const m = /^(\d+)\/(\d+)$/.exec(v); if (m && names[i] && +m[2] > 0) it.topics.push({ name: names[i], ok: +m[1], n: +m[2] }); });
    const bank = card.getAttribute("data-bmkey");
    if (bank) {
      const b = get("skillprep:best:" + bank);
      if (b !== null && b !== "" && isFinite(+b) && +b >= 0 && +b <= 100) it.best = +b;
      const bm = get("skillprep:bm:" + bank);
      it.bookmarks = bm ? bm.split(",").filter(Boolean).length : 0;
    }
    if (it.answered || it.best !== undefined || it.bookmarks) hasData = true;
    items.push(it);
  });
  if (!hasData) return;
  dash.hidden = false;

  const pct = (a, b) => b ? Math.round((a / b) * 100) : 0;
  const started = items.filter(i => i.answered > 0);
  const answered = started.reduce((n, i) => n + i.answered, 0), correct = started.reduce((n, i) => n + i.correct, 0);
  $id("dashTotalQs").textContent = answered;
  $id("dashTotalSub").textContent = "of " + totalAvailable + " available";
  $id("dashAccuracy").textContent = answered ? pct(correct, answered) + "%" : "—";
  $id("dashAccBar").style.width = pct(correct, answered) + "%";
  $id("dashCompleted").textContent = started.length;
  $id("dashModSub").textContent = "of " + items.filter(i => i.total).length + " with questions";
  $id("dashOverall").textContent = pct(answered, totalAvailable) + "%";
  $id("dashOverallBar").style.width = pct(answered, totalAvailable) + "%";

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const row = (href, label, sub, value, barPct, tone) => {
    const li = el("li"), a = el("a", "dash-row");
    a.href = href;
    const txt = el("span", "dash-row-text");
    txt.appendChild(el("span", "dash-row-label", label));
    if (sub) txt.appendChild(el("span", "dash-row-sub", sub));
    a.appendChild(txt);
    if (value !== undefined) a.appendChild(el("span", "dash-row-val" + (tone ? " " + tone : ""), value));
    if (barPct !== undefined) { const m = el("span", "dash-meter dash-row-bar"); m.setAttribute("aria-hidden", "true"); const i = el("i" + "", tone || ""); i.style.width = barPct + "%"; m.appendChild(i); a.appendChild(m); }
    li.appendChild(a); return li;
  };
  const ago = (t) => {
    const s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 60) return "just now";
    if (s < 3600) return Math.floor(s / 60) + " min ago";
    if (s < 86400) return Math.floor(s / 3600) + " h ago";
    const d = Math.floor(s / 86400);
    return d === 1 ? "yesterday" : d < 30 ? d + " days ago" : new Date(t).toLocaleDateString();
  };
  const fill = (listId, emptyId, rows) => { const l = $id(listId); rows.forEach(r => l.appendChild(r)); $id(emptyId).hidden = rows.length > 0; };

  // Recent activity (only items with a saved date)
  fill("dashRecent", "dashRecentEmpty", items.filter(i => i.last).sort((a, b) => b.last - a.last).slice(0, 5)
    .map(i => row(i.link, i.title, ago(i.last) + " · " + i.answered + " of " + i.total + " answered", i.answered ? pct(i.correct, i.answered) + "%" : undefined, undefined, pct(i.correct, i.answered) < 70 ? "weak" : "ok")));

  // Weakest topics: assessment topics plus guides as a whole; needs at least 3 answers to count
  const weak = [];
  items.forEach(i => {
    i.topics.forEach(t => { if (t.n >= 3) weak.push({ href: i.link, label: t.name, sub: i.title + " · " + t.ok + "/" + t.n + " correct", p: pct(t.ok, t.n) }); });
    if (!i.topics.length && i.answered >= 3) weak.push({ href: i.link, label: i.title, sub: i.correct + "/" + i.answered + " correct", p: pct(i.correct, i.answered) });
  });
  fill("dashWeak", "dashWeakEmpty", weak.filter(w => w.p < 100).sort((a, b) => a.p - b.p).slice(0, 4)
    .map(w => row(w.href, w.label, w.sub, w.p + "%", w.p, w.p < 70 ? "weak" : "ok")));

  // Best assessment scores
  fill("dashBest", "dashBestEmpty", items.filter(i => i.best !== undefined).sort((a, b) => b.best - a.best)
    .map(i => row(i.link, i.title, i.best >= 70 ? "Pass mark reached (70%)" : "Below the 70% pass mark", i.best + "%", i.best, i.best >= 70 ? "ok" : "weak")));

  // Bookmarked questions: one row per practice test, linking straight to a bookmarked-only set
  const bmItems = items.filter(i => i.bookmarks);
  if (bmItems.length) {
    const l = $id("dashBmList");
    bmItems.forEach(i => { const li = el("li"), a = el("a", "", i.title + " — practise " + i.bookmarks + " bookmarked question" + (i.bookmarks === 1 ? "" : "s")); a.href = i.card.getAttribute("href") + "#bookmarks"; li.appendChild(a); l.appendChild(li); });
    $id("dashBookmarks").hidden = false;
  }

  // Continue learning: started modules, most recent first, each with its real progress bar
  const grid = $id("dashGrid");
  started.sort((a, b) => b.last - a.last).slice(0, 6).forEach(i => {
    const c = i.card.cloneNode(true);
    // the original card may be filtered/highlighted by a ?q= search; the dashboard copy should be plain and visible
    c.removeAttribute("hidden");
    c.querySelectorAll("mark").forEach(m => m.replaceWith(document.createTextNode(m.textContent)));
    const btn = c.querySelector(".btn");
    if (btn) btn.textContent = i.total && i.answered >= i.total ? "Review" : "Resume Learning";
    const prog = el("div", "rc-progress");
    prog.appendChild(el("span", "", i.answered + " of " + i.total + " answered · " + pct(i.correct, i.answered) + "% correct"));
    const m = el("span", "dash-meter"); m.setAttribute("aria-hidden", "true"); const bar = el("i"); bar.style.width = pct(i.answered, i.total) + "%"; m.appendChild(bar); prog.appendChild(m);
    const meta = c.querySelector(".rc-meta");
    if (meta) meta.replaceWith(prog); else c.appendChild(prog);
    grid.appendChild(c);
  });
  if (!grid.children.length) grid.previousElementSibling.hidden = true;

  // Export / import live here too (the same handlers the quiz pages use)
  if (window.SkillPrepSync) $id("dashTools").prepend(window.SkillPrepSync());

  $id("clearDashBtn").addEventListener("click", () => {
    if (!confirm("Reset your learning progress on this device? Answers, activity and topic results are cleared. Best scores and bookmarks are kept. Export first if you want a backup.")) return;
    try {
      Object.keys(localStorage).forEach(key => {
        if (/^skillprep:(progress|quiz|last|topics|apt):/.test(key)) localStorage.removeItem(key);
      });
    } catch (e) { alert("Your browser is blocking storage, so progress couldn't be reset."); return; }
    window.location.reload();
  });
})();

(function () {
  // Accessibility: horizontally scrollable tables (phones) must be keyboard-reachable.
  function markScrollableTables() {
    document.querySelectorAll(".article-body table").forEach(function (t) {
      if (t.scrollWidth > t.clientWidth + 1) { t.setAttribute("tabindex", "0"); }
      else { t.removeAttribute("tabindex"); }
    });
  }
  markScrollableTables();
  window.addEventListener("resize", markScrollableTables);
})();

(function () {
  // Copy buttons for code blocks in study guides. A small bar is added above each <pre>; the code itself is untouched.
  var pres = document.querySelectorAll(".article-body pre");
  if (!pres.length) return;
  var fallbackCopy = function (text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  };
  Array.prototype.forEach.call(pres, function (pre) {
    var wrap = document.createElement("div");
    wrap.className = "code-block";
    var bar = document.createElement("div");
    bar.className = "code-bar";
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "code-copy"; btn.textContent = "Copy";
    btn.setAttribute("aria-label", "Copy code to clipboard");
    var live = document.createElement("span");
    live.className = "visually-hidden"; live.setAttribute("role", "status");
    var timer = null;
    var done = function (ok) {
      btn.textContent = ok ? "Copied" : "Press Ctrl+C";
      live.textContent = ok ? "Code copied to clipboard" : "Could not copy automatically";
      clearTimeout(timer);
      timer = setTimeout(function () { btn.textContent = "Copy"; live.textContent = ""; }, 2000);
    };
    btn.addEventListener("click", function () {
      var text = pre.innerText.replace(/\n$/, "");
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else { done(fallbackCopy(text)); }
    });
    bar.appendChild(btn); bar.appendChild(live);
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(bar); wrap.appendChild(pre);
  });
})();
