// Typing speed test. Everything stays in this browser: no network requests, and every node is built with textContent.
// Scoring and text building are plain functions so tools/test_typing.js can run them in Node.
(function (root) {
  "use strict";

  var DURATIONS = [30, 60, 180, 300];
  var LEVELS = ["easy", "medium", "hard"];
  var KEY = "sp-typing:v1"; // not "skillprep:", so the progress export and reset never touch it; the page has its own delete button
  var MAX_HISTORY = 50;
  var MAX_WPM = 130; // the passage is built long enough for this speed, so nobody runs out of text

  // All original, plain ASCII, one space between sentences.
  var TEXT = {
    easy: [
      "the cat sat on the warm mat", "we walk to the park after lunch", "she put a red cup on the desk", "my bag is under the blue chair",
      "the sun is up and the sky is clear", "open the door and let the dog out", "he made a cup of tea for his mum", "a small boat moved across the lake",
      "we read a book before we go to bed", "the bus will come in ten minutes", "put your pen and your notes on the table", "the rain stopped and we went outside",
      "she can run fast and jump high", "i will call you when i get home", "they plant seeds in the garden each spring", "the shop is next to the old bank",
      "he got a good mark on the test", "bring a hat because it is hot today", "the train was late but we did not mind", "we sat by the window and watched the road",
      "please keep the room clean and tidy", "my sister likes to draw with a black pen", "the kids made a big sand castle", "take a deep breath and start again",
      "a good plan makes the work much easier", "i left my keys on the kitchen shelf", "the road to the town is long and flat", "we shared a plate of rice and beans",
      "she looked at the clock and smiled", "keep going and you will get better each day"
    ],
    medium: [
      "Good habits are built slowly, one small step at a time.", "Before the exam, she made a list of the topics she found hardest.",
      "The library closes at eight, so we should leave soon.", "Typing without looking at the keys takes practice, but it gets easier.",
      "He explained the idea twice, and then the whole class understood it.", "Please send the report by Friday, and copy the manager on the email.",
      "A clear summary saves the reader's time and shows you understand the work.", "After the interview, they thanked the panel and walked out calmly.",
      "Our team met on Monday to plan the next three weeks of work.", "If a task takes less than two minutes, do it right away.",
      "She keeps a notebook for new words, and she reviews it every weekend.", "The train to the city leaves at six, but the bus is usually faster.",
      "When you make a mistake, fix it and keep going without stopping.", "Reading the question twice can save you from careless errors.",
      "The project was small, yet it taught us how real teams share work.", "He checked his answers carefully, then submitted the paper early.",
      "Fresh graduates often learn the most in their first six months.", "It is easier to focus when your desk is tidy and your phone is away.",
      "Her presentation was short, clear, and full of useful examples.", "We compared two options, listed their costs, and chose the cheaper one.",
      "Rest is part of learning, because the brain sorts new facts during sleep.", "The coach asked everyone to practise a little every day, not all at once.",
      "Write the date, the topic, and the page number at the top of each note.", "Slow and accurate typing beats fast typing that needs constant fixing.",
      "He wanted a job where he could solve problems and keep learning.", "The new tool saved two hours of manual work each week.",
      "Ask for feedback early, because small changes are cheaper than big ones.", "They revised the plan after the first test showed a few weak spots.",
      "A steady rhythm matters more than a short burst of speed.", "At the end of the day, she wrote down what went well and what did not."
    ],
    hard: [
      "Order #4821 shipped on 03/11/2026 and cost Rs. 1,250.", "SELECT name, marks FROM students WHERE marks >= 75 ORDER BY marks DESC;",
      "The array [3, 8, 15, 22] has a sum of 48 and an average of 12.", "Use git commit -m \"fix typo\" and then git push origin main.",
      "Her email is team.lead@example.com, and the meeting code is 7-4-0-2.", "if (count > 10 && flag === true) { total += count * 2; }",
      "Profit = (selling price - cost price) / cost price x 100%.", "Version 2.5.1 adds support for UTF-8 and fixes 14 bugs.",
      "The CSS rule .card:hover { transform: scale(1.02); } adds a lift.", "Call the function with f(3, \"abc\") and print the result.",
      "Quarter 3 revenue rose 12.5% to $4.2M, while costs fell by 3%.", "A path like C:\\Users\\Asha\\Documents\\report_final(2).docx is easy to mistype.",
      "Python lists use square brackets: items = [\"a\", \"b\", \"c\"].", "The ratio 5:3 means 5 parts to 3 parts, so 40 units split as 25 and 15.",
      "HTTP status 404 means not found; 500 means a server error.", "In JavaScript, 0.1 + 0.2 does not equal 0.3 exactly.",
      "Chapter 7 (pages 112-139) covers probability, combinations & permutations.", "Set the timer for 25 minutes, then take a 5-minute break; repeat 4 times.",
      "The formula =SUM(B2:B12)/COUNT(B2:B12) gives the mean of the range.", "Total: 1,024 KB = 1 MB; 1,024 MB = 1 GB; and so on.",
      "Remember: x^2 + y^2 = r^2 describes a circle with radius r.", "Her ID is AB-2049-X, and the file name is notes_v3_FINAL.txt.",
      "The loop for (i = 0; i < 5; i++) runs exactly 5 times.", "An 8% yearly rate on Rs. 10,000 gives Rs. 800 simple interest per year.",
      "Press Ctrl+Shift+T to reopen a closed tab, or Ctrl+F to find text.", "Her score was 87/100, up from 72/100 last month (+15 points).",
      "Keys are unique: {\"id\": 17, \"name\": \"Ravi\", \"active\": true}.", "Between 9:30 a.m. and 5:45 p.m., 3 of the 12 servers were offline.",
      "Use #include <stdio.h> at the top of a C program that prints text.", "Is 2^10 = 1024? Yes; and 2^20 = 1,048,576."
    ]
  };

  /* ---------- text building ---------- */

  function shuffle(a, rand) {
    var r = a.slice(), i, j, t;
    for (i = r.length - 1; i > 0; i--) { j = Math.floor(rand() * (i + 1)); t = r[i]; r[i] = r[j]; r[j] = t; }
    return r;
  }
  function wordsIn(s) { return (s.match(/\S+/g) || []).length; }

  // Enough text for MAX_WPM for the whole test; no sentence twice in a row.
  function makeText(level, seconds, rand) {
    rand = rand || Math.random;
    var pool = TEXT[level] || TEXT.medium, need = Math.ceil(seconds / 60 * MAX_WPM), out = [], count = 0, order = [], last = null;
    while (count < need) {
      if (!order.length) {
        order = shuffle(pool, rand);
        if (order[0] === last) order.push(order.shift());
      }
      last = order.shift(); out.push(last); count += wordsIn(last);
    }
    return out.join(" ");
  }

  /* ---------- scoring ---------- */

  // Characters are compared in place with the final text. A mistake you fixed does not count against you.
  // One "word" is five characters, the usual typing-test convention.
  function score(target, typed, elapsedMs) {
    typed = String(typed || "").slice(0, target.length);
    var correct = 0, i;
    for (i = 0; i < typed.length; i++) if (typed.charAt(i) === target.charAt(i)) correct++;
    var minutes = elapsedMs > 0 ? elapsedMs / 60000 : 0;
    return {
      typed: typed.length, correct: correct, incorrect: typed.length - correct,
      accuracy: typed.length ? round1(correct / typed.length * 100) : 0,
      wpm: minutes ? round1(correct / 5 / minutes) : 0,
      grossWpm: minutes ? round1(typed.length / 5 / minutes) : 0
    };
  }
  function round1(n) { return Math.round(n * 10) / 10; }

  /* ---------- saved history (validates anything read back) ---------- */

  function num(v, lo, hi) { v = Number(v); return isFinite(v) && v >= lo && v <= hi ? v : null; }
  function cleanHistory(raw) {
    var list = raw && Array.isArray(raw.history) ? raw.history : [];
    var out = [];
    list.forEach(function (h) {
      if (!h || typeof h !== "object") return;
      var t = num(h.t, 0, 4102444800000), d = num(h.seconds, 1, 3600), w = num(h.wpm, 0, 400), a = num(h.accuracy, 0, 100), c = num(h.correct, 0, 100000), x = num(h.incorrect, 0, 100000);
      if (t === null || d === null || w === null || a === null || c === null || x === null || LEVELS.indexOf(h.level) < 0 || DURATIONS.indexOf(d) < 0) return;
      out.push({ t: t, seconds: d, level: h.level, wpm: w, accuracy: a, correct: c, incorrect: x });
    });
    return out.slice(-MAX_HISTORY);
  }
  function bestWpm(history, seconds, level) {
    var best = null;
    history.forEach(function (h) { if (h.seconds === seconds && h.level === level && (best === null || h.wpm > best)) best = h.wpm; });
    return best;
  }
  function durationLabel(s) { return s < 60 ? s + " seconds" : s / 60 + (s === 60 ? " minute" : " minutes"); }

  var api = { score: score, makeText: makeText, cleanHistory: cleanHistory, bestWpm: bestWpm, durationLabel: durationLabel, DURATIONS: DURATIONS, LEVELS: LEVELS, TEXT: TEXT, KEY: KEY, MAX_HISTORY: MAX_HISTORY, MAX_WPM: MAX_WPM };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  if (typeof document === "undefined") return;
  var host = document.getElementById("typingApp");
  if (!host) return;

  /* ---------- page ---------- */

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function btn(text, cls, fn) { var b = el("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; }
  function read() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function write(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }

  var saved = read();
  var state = { seconds: DURATIONS.indexOf(saved.seconds) >= 0 ? saved.seconds : 60, level: LEVELS.indexOf(saved.level) >= 0 ? saved.level : "medium", history: cleanHistory(saved) };
  var run = null, tickTimer = null;

  function persist() { return write({ seconds: state.seconds, level: state.level, history: state.history }); }

  function radios(name, legend, items, current, onPick) {
    var fs = el("fieldset", "tt-group"), lg = el("legend", "", legend); fs.appendChild(lg);
    var row = el("div", "tt-options");
    items.forEach(function (it) {
      var lab = el("label", "tt-opt"), inp = el("input"); inp.type = "radio"; inp.name = name; inp.value = String(it[0]); inp.checked = it[0] === current;
      inp.addEventListener("change", function () { onPick(it[0]); });
      lab.appendChild(inp); lab.appendChild(el("span", "", it[1])); row.appendChild(lab);
    });
    fs.appendChild(row); return fs;
  }

  function showSetup() {
    stopTick(); run = null; host.textContent = "";
    var intro = el("div", "tt-setup");
    intro.appendChild(radios("tt-dur", "Length", DURATIONS.map(function (d) { return [d, d < 60 ? d + " sec" : d / 60 + " min"]; }), state.seconds, function (v) { state.seconds = v; persist(); updateBest(); }));
    intro.appendChild(radios("tt-lvl", "Difficulty", [["easy", "Easy: simple words"], ["medium", "Medium: sentences"], ["hard", "Hard: numbers and symbols"]], state.level, function (v) { state.level = v; persist(); updateBest(); }));
    host.appendChild(intro);
    var best = el("p", "tt-best"); best.id = "ttBest"; host.appendChild(best);
    var actions = el("div", "tt-actions"); actions.appendChild(btn("Start test", "btn btn-lg", startTest)); host.appendChild(actions);
    host.appendChild(el("p", "tt-hint", "The timer starts when you type your first character. Backspace works, and pasting is turned off."));
    updateBest();
  }
  function updateBest() {
    var b = document.getElementById("ttBest"); if (!b) return;
    var best = bestWpm(state.history, state.seconds, state.level);
    b.textContent = best === null ? "No result yet for this length and difficulty." : "Your best here: " + best + " WPM.";
  }

  function startTest() {
    stopTick();
    var target = makeText(state.level, state.seconds);
    run = { target: target, typed: "", started: null, done: false, spans: [] };
    host.textContent = "";
    var stats = el("div", "tt-live");
    var tBox = el("p", "tt-stat"), wBox = el("p", "tt-stat"), aBox = el("p", "tt-stat");
    tBox.appendChild(el("span", "tt-stat-label", "Time left")); var tVal = el("span", "tt-stat-num", durationLabelShort(state.seconds)); tBox.appendChild(tVal);
    wBox.appendChild(el("span", "tt-stat-label", "WPM")); var wVal = el("span", "tt-stat-num", "0"); wBox.appendChild(wVal);
    aBox.appendChild(el("span", "tt-stat-label", "Accuracy")); var aVal = el("span", "tt-stat-num", "100%"); aBox.appendChild(aVal);
    [tBox, wBox, aBox].forEach(function (b) { b.setAttribute("aria-hidden", "true"); stats.appendChild(b); });
    host.appendChild(stats);

    var area = el("div", "tt-area"), text = el("div", "tt-text"); text.setAttribute("aria-hidden", "true");
    for (var i = 0; i < target.length; i++) { var s = el("span", "tt-ch", target.charAt(i)); run.spans.push(s); text.appendChild(s); }
    var input = el("textarea", "tt-input"); input.setAttribute("aria-label", "Typing area. Type the text shown above."); input.setAttribute("autocomplete", "off"); input.setAttribute("autocorrect", "off"); input.setAttribute("autocapitalize", "off"); input.spellcheck = false; input.rows = 3;
    area.appendChild(text); area.appendChild(input); host.appendChild(area);
    host.appendChild(el("p", "tt-hint", "Click the text if the cursor is not active. The timer starts when you type."));
    var actions = el("div", "tt-actions"); actions.appendChild(btn("Restart", "btn btn-outline", startTest)); actions.appendChild(btn("Change settings", "btn btn-ghost", showSetup)); host.appendChild(actions);
    var live = el("p", "visually-hidden"); live.setAttribute("role", "status"); host.appendChild(live);
    paint(0, 0); input.focus();

    function elapsed() { return run.started === null ? 0 : Math.min(performance.now() - run.started, state.seconds * 1000); }
    function paint(from, to) {
      var typed = run.typed, lo = Math.max(0, Math.min(from, to) - 1), hi = Math.min(run.spans.length - 1, Math.max(from, to));
      for (var k = lo; k <= hi; k++) {
        var cls = "tt-ch";
        if (k < typed.length) cls += typed.charAt(k) === run.target.charAt(k) ? " tt-ok" : " tt-bad";
        else if (k === typed.length) cls += " tt-cur";
        run.spans[k].className = cls;
      }
      var cur = run.spans[Math.min(typed.length, run.spans.length - 1)];
      if (cur && text.clientHeight) { var top = cur.offsetTop - text.offsetTop; if (top > text.clientHeight - cur.offsetHeight * 2 || top < 0) text.scrollTop = Math.max(0, top - cur.offsetHeight); }
    }
    function refresh() {
      var ms = elapsed(), sc = score(run.target, run.typed, ms);
      tVal.textContent = durationLabelShort(Math.max(0, Math.ceil(state.seconds - ms / 1000)));
      wVal.textContent = String(Math.round(sc.wpm)); aVal.textContent = run.typed.length ? Math.round(sc.accuracy) + "%" : "100%";
    }
    function finish() {
      if (run.done) return; run.done = true; stopTick();
      var ms = run.started === null ? 0 : Math.min(performance.now() - run.started, state.seconds * 1000);
      if (run.typed.length >= run.target.length) ms = Math.min(ms, state.seconds * 1000);
      var sc = score(run.target, run.typed, ms || 1);
      var saved = false;
      if (sc.typed > 0) {
        state.history.push({ t: Date.now(), seconds: state.seconds, level: state.level, wpm: sc.wpm, accuracy: sc.accuracy, correct: sc.correct, incorrect: sc.incorrect });
        state.history = cleanHistory({ history: state.history }); saved = persist();
      }
      showResult(sc, saved);
    }
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") e.preventDefault(); });
    input.addEventListener("paste", function (e) { e.preventDefault(); });
    input.addEventListener("drop", function (e) { e.preventDefault(); });
    input.addEventListener("input", function () {
      if (run.done) return;
      var prev = run.typed.length, v = input.value.replace(/[\r\n]/g, "");
      if (v.length > run.target.length) v = v.slice(0, run.target.length);
      if (input.value !== v) input.value = v;
      if (run.started === null && v.length) { run.started = performance.now(); tickTimer = setInterval(function () { if (elapsed() >= state.seconds * 1000) finish(); else refresh(); }, 100); }
      run.typed = v; paint(Math.min(prev, v.length), Math.max(prev, v.length)); refresh();
      if (v.length >= run.target.length) finish();
    });
    area.addEventListener("click", function () { input.focus(); });
    run.finish = finish;
  }

  function durationLabelShort(s) { var m = Math.floor(s / 60), r = s % 60; return m + ":" + (r < 10 ? "0" : "") + r; }
  function stopTick() { if (tickTimer) { clearInterval(tickTimer); tickTimer = null; } }

  function showResult(sc, saved) {
    host.textContent = "";
    var h = el("h2", "tt-result-title", "Your result"); h.tabIndex = -1; host.appendChild(h);
    var grid = el("div", "tt-results");
    [["Words per minute", String(sc.wpm)], ["Accuracy", sc.accuracy + "%"], ["Correct characters", String(sc.correct)], ["Incorrect characters", String(sc.incorrect)]].forEach(function (p) {
      var c = el("div", "card tt-card"); c.appendChild(el("p", "tt-stat-label", p[0])); c.appendChild(el("p", "tt-stat-num", p[1])); grid.appendChild(c);
    });
    host.appendChild(grid);
    var best = bestWpm(state.history, state.seconds, state.level);
    host.appendChild(el("p", "tt-hint", durationLabel(state.seconds) + ", " + state.level + " difficulty. Speed counts correct characters only, at 5 characters per word." + (best !== null && sc.typed && sc.wpm >= best ? " That is your best here." : "") + (sc.typed && !saved ? " Your result could not be saved in this browser." : "")));
    var actions = el("div", "tt-actions");
    actions.appendChild(btn("Try again", "btn", startTest)); actions.appendChild(btn("Change settings", "btn btn-outline", showSetup)); host.appendChild(actions);
    renderHistory(); h.focus();
  }

  function renderHistory() {
    var box = el("div", "card tt-history"); box.appendChild(el("h3", "", "Your recent results"));
    if (!state.history.length) { box.appendChild(el("p", "tt-hint", "Nothing saved yet. Finish a test and it appears here.")); host.appendChild(box); return; }
    var wrap = el("div", "tt-table-wrap"), t = el("table", "tt-table"), thead = el("thead"), hr = el("tr");
    ["Date", "Length", "Level", "WPM", "Accuracy"].forEach(function (c) { var th = el("th", "", c); th.scope = "col"; hr.appendChild(th); });
    thead.appendChild(hr); t.appendChild(thead);
    var tb = el("tbody");
    state.history.slice(-10).reverse().forEach(function (r) {
      var tr = el("tr"); [new Date(r.t).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }), durationLabel(r.seconds), r.level, String(r.wpm), r.accuracy + "%"].forEach(function (v) { tr.appendChild(el("td", "", v)); });
      tb.appendChild(tr);
    });
    t.appendChild(tb); wrap.appendChild(t); box.appendChild(wrap);
    box.appendChild(el("p", "tt-hint", "Showing the latest " + Math.min(10, state.history.length) + " of " + state.history.length + " saved. Results stay in this browser only."));
    box.appendChild(btn("Delete my history", "btn btn-outline btn-sm", function () {
      state.history = []; persist(); box.textContent = ""; box.appendChild(el("p", "tt-hint", "History deleted from this browser."));
    }));
    host.appendChild(box);
  }

  showSetup();
})(typeof window !== "undefined" ? window : this);
