// Student calculators: percentage, SGPA/CGPA and 4.0-scale GPA.
// Everything runs in this browser: no network requests and nothing is stored. Every node is built with textContent.
// The maths is plain functions so tools/test_calc.js can run it in Node, and tools/build.js uses it to print the worked examples.
(function (root) {
  "use strict";

  /* ---------- numbers ---------- */

  var NUM_RE = /^[+-]?(\d+\.?\d*|\.\d+)$/;
  // Accepts 1200, 1,200 and 12,00,000 (commas and spaces are ignored). Returns null for anything else, including empty text and 1e5.
  function parseNumber(s) {
    if (typeof s === "number") return isFinite(s) ? s : null;
    var t = String(s == null ? "" : s).replace(/[,\s]/g, "");
    if (!NUM_RE.test(t)) return null;
    var n = Number(t);
    return isFinite(n) ? n : null;
  }

  // Rounds half up to `digits` decimals (so 1.005 shows as 1.01), groups digits the Indian way and never prints "-0".
  function formatNumber(n, digits) {
    if (typeof n !== "number" || !isFinite(n)) return "";
    digits = digits == null ? 2 : digits;
    var abs = Math.abs(n), f = Math.pow(10, digits), r = Math.round(abs * f + 1e-9) / f, sign = n < 0 ? "-" : "";
    if (r === 0) {
      if (abs === 0 || abs < 0.0001) return "0";
      return sign + Number(abs.toPrecision(2)).toString();
    }
    var s;
    try { s = new Intl.NumberFormat("en-IN", { maximumFractionDigits: digits }).format(r); } catch (e) { s = String(r); }
    return sign + s;
  }
  var fmt = formatNumber;

  /* ---------- percentage ---------- */

  var PCT_MODES = ["of", "whatPercent", "change", "increase", "decrease"];

  function percentage(mode, x, y) {
    var r, out = { ok: true, value: null, text: "", working: "", note: "" };
    function bad(msg) { return { ok: false, error: msg }; }
    switch (mode) {
      case "of":
        r = x * y / 100;
        out.text = fmt(x, 4) + "% of " + fmt(y, 4) + " is " + fmt(r);
        out.working = fmt(x, 4) + " × " + fmt(y, 4) + " ÷ 100 = " + fmt(r);
        break;
      case "whatPercent":
        if (y === 0) return bad("The whole (the second number) cannot be zero.");
        r = x / y * 100;
        out.text = fmt(x, 4) + " is " + fmt(r) + "% of " + fmt(y, 4);
        out.working = "(" + fmt(x, 4) + " ÷ " + fmt(y, 4) + ") × 100 = " + fmt(r) + "%";
        if (x > y && y > 0) out.note = "The part is larger than the whole, so the answer is more than 100%.";
        break;
      case "change":
        if (x === 0) return bad("The old value cannot be zero, because a percentage change from zero is undefined.");
        r = (y - x) / Math.abs(x) * 100;
        out.text = "From " + fmt(x, 4) + " to " + fmt(y, 4) + " is " + (r > 0 ? "an increase" : r < 0 ? "a decrease" : "no change") + (r === 0 ? " (0%)" : " of " + fmt(Math.abs(r)) + "%");
        out.working = "((" + fmt(y, 4) + " − " + fmt(x, 4) + ") ÷ " + (x < 0 ? "|" + fmt(x, 4) + "|" : fmt(x, 4)) + ") × 100 = " + fmt(r) + "%";
        if (x < 0) out.note = "The old value is negative, so the change is measured against its size (absolute value).";
        break;
      case "increase":
        r = y * (1 + x / 100);
        out.text = fmt(y, 4) + " increased by " + fmt(x, 4) + "% is " + fmt(r);
        out.working = fmt(y, 4) + " × (1 + " + fmt(x, 4) + " ÷ 100) = " + fmt(r);
        break;
      case "decrease":
        r = y * (1 - x / 100);
        out.text = fmt(y, 4) + " decreased by " + fmt(x, 4) + "% is " + fmt(r);
        out.working = fmt(y, 4) + " × (1 − " + fmt(x, 4) + " ÷ 100) = " + fmt(r);
        if (x > 100) out.note = "A decrease of more than 100% takes the number below zero.";
        break;
      default: return bad("Unknown calculation.");
    }
    out.value = r;
    return out;
  }

  /* ---------- weighted averages: SGPA, CGPA, GPA ---------- */

  // items: [{weight, value}]. Items with weight 0 are ignored. Returns null if there is no weight at all.
  function weighted(items) {
    var w = 0, t = 0;
    items.forEach(function (i) { if (i.weight > 0) { w += i.weight; t += i.weight * i.value; } });
    return w > 0 ? { value: t / w, weight: w, total: t } : null;
  }

  // rows: [{credits, point}] with the grade point on your university's 10-point scale.
  function sgpa(rows) {
    var r = weighted(rows.map(function (x) { return { weight: x.credits, value: x.point }; }));
    return r ? { value: r.value, credits: r.weight, points: r.total } : null;
  }

  // semesters: [{sgpa, credits}] where credits is a number for every row or null for every row (then it is a plain average).
  function cgpa(semesters) {
    if (!semesters.length) return null;
    var withCredits = semesters.filter(function (s) { return s.credits !== null && s.credits !== undefined; }).length;
    if (withCredits !== 0 && withCredits !== semesters.length) return null;
    if (withCredits === 0) {
      var sum = semesters.reduce(function (a, s) { return a + s.sgpa; }, 0);
      return { value: sum / semesters.length, credits: null, mode: "average", count: semesters.length };
    }
    var r = weighted(semesters.map(function (s) { return { weight: s.credits, value: s.sgpa }; }));
    return r ? { value: r.value, credits: r.weight, mode: "weighted", count: semesters.length } : null;
  }

  function cgpaToPercent(c, multiplier) { return c * multiplier; }
  function percentToCgpa(p, multiplier) { return p / multiplier; }

  // A common 4.0-scale table. Schools differ on A+ (4.0 or 4.3), on plus and minus grades, and on whether D- exists.
  var GRADES = [["A+", 4.0], ["A", 4.0], ["A-", 3.7], ["B+", 3.3], ["B", 3.0], ["B-", 2.7], ["C+", 2.3], ["C", 2.0], ["C-", 1.7], ["D+", 1.3], ["D", 1.0], ["D-", 0.7], ["F", 0.0]];
  function gradePoints(letter, aPlus) {
    if (letter === "A+") return aPlus === 4.3 ? 4.3 : 4.0;
    for (var i = 0; i < GRADES.length; i++) if (GRADES[i][0] === letter) return GRADES[i][1];
    return null;
  }

  // rows: [{credits, grade}] -> term GPA
  function gpa(rows, aPlus) {
    var items = [];
    for (var i = 0; i < rows.length; i++) {
      var p = gradePoints(rows[i].grade, aPlus);
      if (p === null) return null;
      items.push({ weight: rows[i].credits, value: p });
    }
    var r = weighted(items);
    return r ? { value: r.value, credits: r.weight, points: r.total } : null;
  }

  // Combines an earlier cumulative GPA with a new term.
  function cumulativeGpa(prevGpa, prevCredits, termGpa, termCredits) {
    var r = weighted([{ weight: prevCredits, value: prevGpa }, { weight: termCredits, value: termGpa }]);
    return r ? { value: r.value, credits: r.weight } : null;
  }

  /* ---------- average, median and mode ---------- */

  // Splits on spaces, commas, semicolons and new lines. Thousands separators are not supported because a comma would split the number.
  function parseList(text) {
    var tokens = String(text == null ? "" : text).split(/[\s,;]+/).filter(Boolean), values = [], bad = [];
    tokens.forEach(function (t) { var n = parseNumber(t); if (n === null) bad.push(t); else values.push(n); });
    return { values: values, bad: bad };
  }

  function stats(nums) {
    if (!nums.length) return null;
    var sorted = nums.slice().sort(function (a, b) { return a - b; }), n = sorted.length, sum = 0, i;
    for (i = 0; i < n; i++) sum += sorted[i];
    var mean = sum / n, mid = Math.floor(n / 2), median = n % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    var counts = {}, best = 1;
    sorted.forEach(function (v) { counts[v] = (counts[v] || 0) + 1; if (counts[v] > best) best = counts[v]; });
    var modes = best > 1 ? Object.keys(counts).filter(function (k) { return counts[k] === best; }).map(Number).sort(function (a, b) { return a - b; }) : [];
    var ss = 0; sorted.forEach(function (v) { ss += (v - mean) * (v - mean); });
    return { count: n, sum: sum, mean: mean, median: median, modes: modes, modeCount: best > 1 ? best : 0, min: sorted[0], max: sorted[n - 1], range: sorted[n - 1] - sorted[0],
      sdPopulation: Math.sqrt(ss / n), sdSample: n > 1 ? Math.sqrt(ss / (n - 1)) : null, sorted: sorted };
  }

  /* ---------- study timetable ---------- */

  function blocksText(b, blockMin) {
    var m = b * blockMin, h = Math.floor(m / 60), r = m % 60;
    return (h ? h + " h" : "") + (h && r ? " " : "") + (r ? r + " min" : "");
  }

  // Splits `total` 30-minute blocks between subjects in proportion to their priority (largest-remainder method).
  // When there are enough blocks, every subject gets at least one.
  function allocateBlocks(subjects, total) {
    var n = subjects.length, wsum = 0, out = [], i;
    if (!n || total < 1) return null;
    subjects.forEach(function (s) { wsum += s.weight; });
    if (!(wsum > 0)) return null;
    var floorOne = total >= n;
    var exact = subjects.map(function (s) { return total * s.weight / wsum; });
    for (i = 0; i < n; i++) out.push(Math.floor(exact[i]));
    if (floorOne) for (i = 0; i < n; i++) if (out[i] < 1) out[i] = 1;
    var used = out.reduce(function (a, b) { return a + b; }, 0);
    // Hand out missing blocks by largest fractional part; take back extra blocks from the biggest subjects.
    while (used < total) {
      var bi = 0, bf = -1;
      for (i = 0; i < n; i++) { var fr = exact[i] - out[i]; if (fr > bf) { bf = fr; bi = i; } }
      out[bi]++; used++;
    }
    while (used > total) {
      var ti = -1, tv = -1;
      for (i = 0; i < n; i++) if (out[i] > (floorOne ? 1 : 0) && out[i] - exact[i] > tv) { tv = out[i] - exact[i]; ti = i; }
      if (ti < 0) break;
      out[ti]--; used--;
    }
    return out;
  }

  // Orders the blocks so that subjects alternate instead of sitting in one long run.
  function interleave(alloc) {
    var left = alloc.slice(), seq = [], total = alloc.reduce(function (a, b) { return a + b; }, 0), i;
    for (var k = 0; k < total; k++) {
      var best = -1, bs = -1;
      for (i = 0; i < left.length; i++) {
        if (left[i] <= 0) continue;
        var score = left[i] / alloc[i] + (i === seq[seq.length - 1] ? -0.5 : 0);
        if (score > bs + 1e-12 || (Math.abs(score - bs) <= 1e-12 && alloc[i] > alloc[best])) { bs = score; best = i; }
      }
      seq.push(best); left[best]--;
    }
    return seq;
  }

  // subjects: [{name, weight}], days: ["Mon", ...], hoursPerDay: a whole number of sessions, blockMin: 30 or 60.
  // Returns {days: [{day, sessions: [{subject, blocks}]}], totals: [blocks per subject], totalBlocks, perDay, blockMin}
  function timetable(subjects, days, hoursPerDay, blockMin) {
    blockMin = blockMin || 60;
    var exactPerDay = hoursPerDay * 60 / blockMin, perDay = Math.round(exactPerDay), total = perDay * days.length;
    if (!days.length || perDay < 1 || Math.abs(exactPerDay - perDay) > 1e-9) return null;
    var alloc = allocateBlocks(subjects, total);
    if (!alloc) return null;
    var seq = interleave(alloc), plan = [];
    days.forEach(function (d, di) {
      var slice = seq.slice(di * perDay, (di + 1) * perDay), sessions = [];
      slice.forEach(function (s) {
        var last = sessions[sessions.length - 1];
        if (last && last.subject === s) last.blocks++; else sessions.push({ subject: s, blocks: 1 });
      });
      plan.push({ day: d, sessions: sessions });
    });
    return { days: plan, totals: alloc, totalBlocks: total, perDay: perDay, blockMin: blockMin };
  }

  /* ---------- Pomodoro ---------- */

  var POMO_DEFAULTS = { focus: 25, short: 5, long: 15, cycles: 4 };
  function pomoConfig(c) {
    function pick(v, d, lo, hi) { var n = typeof v === "number" ? v : parseNumber(v); return n !== null && n === Math.floor(n) && n >= lo && n <= hi ? n : d; }
    c = c || {};
    return { focus: pick(c.focus, 25, 1, 180), short: pick(c.short, 5, 1, 60), long: pick(c.long, 15, 1, 60), cycles: pick(c.cycles, 4, 2, 8) };
  }
  // After a finished focus session, `done` is the number of focus sessions completed so far (including that one).
  function nextPhase(phase, done, cfg) {
    if (phase !== "focus") return "focus";
    return done > 0 && done % cfg.cycles === 0 ? "long" : "short";
  }
  function phaseMs(phase, cfg) { return (phase === "focus" ? cfg.focus : phase === "long" ? cfg.long : cfg.short) * 60000; }
  function clockText(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }

  /* ---------- word counter and reading time ---------- */

  var WORD_RE = /[\p{L}\p{N}]/u;
  function countChars(s) {
    try { if (typeof Intl !== "undefined" && Intl.Segmenter) { var n = 0, it = new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s)[Symbol.iterator](), r; while (!(r = it.next()).done) n++; return n; } } catch (e) { /* fall back below */ }
    return Array.from(s).length;
  }
  // A word is any run of non-space characters that contains a letter or a digit, so "well-known" and "don't" are one word and a lone dash is none.
  // Sentences are counted by . ! ? endings, so abbreviations such as "Mr." can add one by mistake.
  function countText(text) {
    var t = String(text == null ? "" : text), words = 0, tokens = t.split(/\s+/);
    tokens.forEach(function (w) { if (w && WORD_RE.test(w)) words++; });
    var sentences = 0;
    if (words > 0) {
      var parts = t.split(/[.!?…]+(?:["')\]]*)(?=\s|$)/);
      parts.forEach(function (p) { if (WORD_RE.test(p)) sentences++; });
    }
    var paragraphs = t.split(/\n\s*\n/).filter(function (p) { return WORD_RE.test(p); }).length;
    var noSpace = t.replace(/\s/g, "");
    return { words: words, characters: countChars(t), charactersNoSpaces: countChars(noSpace), sentences: sentences, paragraphs: paragraphs };
  }

  function formatDuration(seconds) {
    var s = Math.round(seconds);
    if (!(s >= 0)) return "";
    if (s < 60) return s + " sec";
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    if (h) return h + " h" + (m ? " " + m + " min" : "");
    return m + " min" + (r ? " " + r + " sec" : "");
  }
  function readingSeconds(words, wpm) { return wpm > 0 ? words / wpm * 60 : null; }

  /* ---------- flashcards, quiz maker and daily planner ---------- */

  var MAX_CARDS = 200, MAX_SIDE = 300;
  // One card per line: "term | meaning". A tab or | wins if the line has one. Otherwise the earliest of " - " (also with an en or em dash), ":" and "=" splits the line.
  function splitCard(line) {
    var seps = line.indexOf("\t") > 0 ? ["\t"] : line.indexOf("|") > 0 ? ["|"] : [" - ", " – ", " — ", ":", "="], best = null, at;
    seps.forEach(function (sp) { at = line.indexOf(sp); if (at > 0 && (best === null || at < best.at)) best = { at: at, len: sp.length }; });
    return best ? [line.slice(0, best.at).trim(), line.slice(best.at + best.len).trim()] : [null, null];
  }
  function parseCards(text) {
    var lines = String(text == null ? "" : text).split(/\r?\n/), cards = [], bad = [], i;
    for (i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      var parts = splitCard(line), front = parts[0], back = parts[1];
      if (!front || !back || front.length > MAX_SIDE || back.length > MAX_SIDE) { bad.push({ line: i + 1, text: line.length > 60 ? line.slice(0, 57) + "…" : line }); continue; }
      cards.push({ front: front, back: back });
    }
    var tooMany = cards.length > MAX_CARDS;
    return { cards: tooMany ? cards.slice(0, MAX_CARDS) : cards, bad: bad, tooMany: tooMany };
  }

  function shuffle(arr, rnd) {
    rnd = rnd || Math.random;
    var a = arr.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // direction "term" asks for the meaning, "meaning" asks for the term. Needs at least 4 different answers to offer 4 options.
  function makeQuiz(cards, count, direction, rnd) {
    rnd = rnd || Math.random;
    var ask = direction === "meaning" ? "back" : "front", pick = direction === "meaning" ? "front" : "back";
    var norm = function (s) { return s.toLowerCase().replace(/\s+/g, " "); };
    var pool = [], seenPrompt = {};
    shuffle(cards, rnd).forEach(function (c) { var k = norm(c[ask]); if (!seenPrompt[k]) { seenPrompt[k] = 1; pool.push(c); } });
    var answers = {}; pool.forEach(function (c) { answers[norm(c[pick])] = 1; });
    if (Object.keys(answers).length < 4) return null;
    var chosen = pool.slice(0, Math.max(1, Math.min(count, pool.length)));
    return chosen.map(function (c) {
      var right = c[pick], seen = {}, others = [];
      seen[norm(right)] = 1;
      shuffle(pool, rnd).forEach(function (o) { var k = norm(o[pick]); if (!seen[k] && others.length < 3) { seen[k] = 1; others.push(o[pick]); } });
      var opts = shuffle(others.concat([right]), rnd);
      return { prompt: c[ask], options: opts, answer: opts.indexOf(right) };
    });
  }

  function parseTime(s) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(s || "").trim());
    if (!m) return null;
    var h = Number(m[1]), mi = Number(m[2]);
    return h < 24 && mi < 60 ? h * 60 + mi : null;
  }
  function formatTime(mins) {
    var h = Math.floor(mins / 60) % 24, m = mins % 60, ap = h >= 12 ? "PM" : "AM";
    return (h % 12 || 12) + ":" + (m < 10 ? "0" : "") + m + " " + ap;
  }

  // tasks: [{name, minutes, priority}] with priority 0 (high), 1 (normal) or 2 (low). Tasks are ordered by priority, keeping the given order within a priority.
  // A break of breakLen minutes follows every breakEvery minutes of study, but only when more study comes after it. breakEvery 0 means no breaks.
  function planDay(start, end, tasks, breakEvery, breakLen) {
    var order = tasks.map(function (t, i) { return { t: t, i: i }; }).sort(function (a, b) { return a.t.priority - b.t.priority || a.i - b.i; }).map(function (x) { return x.t; });
    var cur = start, since = 0, blocks = [], left = [], study = 0, rest = 0, pending = false;
    order.forEach(function (task) {
      var remaining = task.minutes;
      while (remaining > 0) {
        // A break only goes in if study time is left after it; otherwise the rest of this task is left out.
        if (pending && end - cur > breakLen) {
          blocks.push({ type: "break", start: cur, end: cur + breakLen }); cur += breakLen; rest += breakLen; since = 0; pending = false;
        }
        if (cur >= end || pending) { left.push({ name: task.name, minutes: remaining }); remaining = 0; break; }
        var chunk = Math.min(remaining, breakEvery > 0 ? breakEvery - since : remaining, end - cur);
        blocks.push({ type: "study", name: task.name, start: cur, end: cur + chunk });
        cur += chunk; since += chunk; remaining -= chunk; study += chunk;
        if (breakEvery > 0 && since >= breakEvery) pending = true;
      }
    });
    return { blocks: blocks, unscheduled: left, studyMinutes: study, breakMinutes: rest, finish: cur };
  }

  var api = { parseNumber: parseNumber, formatNumber: formatNumber, percentage: percentage, PCT_MODES: PCT_MODES, weighted: weighted, sgpa: sgpa, cgpa: cgpa, cgpaToPercent: cgpaToPercent, percentToCgpa: percentToCgpa, GRADES: GRADES, gradePoints: gradePoints, gpa: gpa, cumulativeGpa: cumulativeGpa, parseList: parseList, stats: stats, blocksText: blocksText, allocateBlocks: allocateBlocks, interleave: interleave, timetable: timetable, POMO_DEFAULTS: POMO_DEFAULTS, pomoConfig: pomoConfig, nextPhase: nextPhase, phaseMs: phaseMs, clockText: clockText, countText: countText, formatDuration: formatDuration, readingSeconds: readingSeconds, parseCards: parseCards, shuffle: shuffle, makeQuiz: makeQuiz, parseTime: parseTime, formatTime: formatTime, planDay: planDay };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  root.SkillPrepCalc = api;
  if (typeof document === "undefined") return;

  /* ---------- page helpers ---------- */

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function btn(text, cls, fn, type) { var b = el("button", cls, text); b.type = type || "button"; if (fn) b.addEventListener("click", fn); return b; }
  var uid = 0;

  // A labelled text input. `hint` is read out with the field. Returns {wrap, input}.
  function field(label, opts) {
    opts = opts || {};
    var id = "calc-f" + (++uid), wrap = el("div", "rf calc-field"), lab = el("label", "", label); lab.setAttribute("for", id);
    var input = el("input"); input.id = id; input.type = "text"; input.inputMode = "decimal"; input.autocomplete = "off"; input.spellcheck = false;
    if (opts.placeholder) input.placeholder = opts.placeholder;
    if (opts.value !== undefined) input.value = opts.value;
    if (opts.maxLength) input.maxLength = opts.maxLength;
    wrap.appendChild(lab); wrap.appendChild(input);
    if (opts.hint) { var h = el("p", "calc-hint", opts.hint); h.id = id + "h"; input.setAttribute("aria-describedby", h.id); wrap.appendChild(h); }
    return { wrap: wrap, input: input, label: lab };
  }
  function textField(label, placeholder) { var f = field(label, { placeholder: placeholder, maxLength: 60 }); f.input.type = "text"; f.input.removeAttribute("inputmode"); f.input.autocomplete = "off"; return f; }

  function selectField(label, options, value) {
    var id = "calc-f" + (++uid), wrap = el("div", "rf calc-field"), lab = el("label", "", label); lab.setAttribute("for", id);
    var s = el("select"); s.id = id;
    options.forEach(function (o) { var op = el("option", "", o[1]); op.value = o[0]; if (o[0] === value) op.selected = true; s.appendChild(op); });
    wrap.appendChild(lab); wrap.appendChild(s);
    return { wrap: wrap, input: s, label: lab };
  }

  function mark(input, bad) { if (bad) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid"); }

  // Reads a number from a field and checks the range. Pushes a message to `errs` and marks the field when invalid.
  function read(f, name, errs, o) {
    o = o || {};
    var raw = f.input.value.trim();
    mark(f.input, false);
    if (raw === "") { if (o.optional) return null; errs.push("Enter " + name + "."); mark(f.input, true); return undefined; }
    var n = parseNumber(raw);
    if (n === null) { errs.push(name.charAt(0).toUpperCase() + name.slice(1) + " must be a number, for example 7.5."); mark(f.input, true); return undefined; }
    if (o.min !== undefined && (o.exclusiveMin ? n <= o.min : n < o.min)) { errs.push(name.charAt(0).toUpperCase() + name.slice(1) + " must be " + (o.exclusiveMin ? "more than " : "at least ") + fmt(o.min, 4) + "."); mark(f.input, true); return undefined; }
    if (o.max !== undefined && n > o.max) { errs.push(name.charAt(0).toUpperCase() + name.slice(1) + " must be " + fmt(o.max, 4) + " or less."); mark(f.input, true); return undefined; }
    return n;
  }

  function resultBox() {
    var box = el("div", "calc-result"); box.setAttribute("role", "status"); box.tabIndex = -1;
    return box;
  }
  function showErrors(box, errs) {
    box.textContent = ""; box.className = "calc-result calc-has-error";
    box.setAttribute("role", "alert");
    var p = el("p", "calc-err-title", errs.length === 1 ? "Please fix this:" : "Please fix these:"); box.appendChild(p);
    var ul = el("ul"); errs.slice(0, 6).forEach(function (m) { ul.appendChild(el("li", "", m)); }); box.appendChild(ul);
    if (errs.length > 6) box.appendChild(el("p", "calc-hint", "And " + (errs.length - 6) + " more."));
  }
  function showResult(box, big, lines) {
    box.textContent = ""; box.className = "calc-result calc-has-result"; box.setAttribute("role", "status");
    box.appendChild(el("p", "calc-big", big));
    lines.forEach(function (l) { if (l) box.appendChild(el("p", l.cls || "calc-line", l.text || l)); });
  }
  function clearBox(box) { box.textContent = ""; box.className = "calc-result"; box.setAttribute("role", "status"); }

  /* ---------- percentage calculator ---------- */

  var PCT_UI = {
    of: { q: "What is X% of Y?", a: "Percentage (X)", b: "Number (Y)", ph: ["20", "150"] },
    whatPercent: { q: "X is what percent of Y?", a: "Part (X), for example marks obtained", b: "Whole (Y), for example total marks", ph: ["432", "600"] },
    change: { q: "Percentage change from X to Y", a: "Old value (X)", b: "New value (Y)", ph: ["80", "100"] },
    increase: { q: "Increase Y by X%", a: "Percentage to add (X)", b: "Number (Y)", ph: ["15", "2000"] },
    decrease: { q: "Decrease Y by X%", a: "Percentage to subtract (X)", b: "Number (Y)", ph: ["15", "2000"] }
  };

  function initPercentage(host) {
    var form = el("form", "calc-form"); form.noValidate = true;
    var mode = selectField("What do you want to find?", PCT_MODES.map(function (m) { return [m, PCT_UI[m].q]; }), "of");
    var a = field(""), b = field("");
    var box = resultBox();
    function relabel() {
      var u = PCT_UI[mode.input.value];
      a.label.textContent = u.a; b.label.textContent = u.b; a.input.placeholder = "e.g. " + u.ph[0]; b.input.placeholder = "e.g. " + u.ph[1];
    }
    mode.input.addEventListener("change", function () { relabel(); clearBox(box); mark(a.input, false); mark(b.input, false); });
    relabel();
    var row = el("div", "calc-grid2"); row.appendChild(a.wrap); row.appendChild(b.wrap);
    var actions = el("div", "tt-actions");
    actions.appendChild(btn("Calculate", "btn", null, "submit"));
    actions.appendChild(btn("Reset", "btn btn-outline", function () { a.input.value = ""; b.input.value = ""; mark(a.input, false); mark(b.input, false); clearBox(box); a.input.focus(); }));
    form.appendChild(mode.wrap); form.appendChild(row); form.appendChild(actions); form.appendChild(box);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var errs = [], m = mode.input.value, u = PCT_UI[m];
      var x = read(a, u.a.split(",")[0].toLowerCase().replace(/ \(x\)/, "") + " (X)", errs), y = read(b, u.b.split(",")[0].toLowerCase().replace(/ \(y\)/, "") + " (Y)", errs);
      if (errs.length) return showErrors(box, errs);
      var r = percentage(m, x, y);
      if (!r.ok) { mark(m === "change" ? a.input : b.input, true); return showErrors(box, [r.error]); }
      showResult(box, r.text, [{ text: "Working: " + r.working, cls: "calc-line" }, r.note ? { text: r.note, cls: "calc-hint" } : null]);
      box.focus({ preventScroll: true });
    });
    host.textContent = ""; host.appendChild(form);
  }

  /* ---------- row tables shared by SGPA, CGPA and GPA ---------- */

  // spec: [{key, label, kind: "text"|"number"|"select", options, placeholder}]
  function rowTable(spec, startRows, rowName, maxRows) {
    var wrap = el("div", "calc-rows"), list = el("div", "calc-rowlist"), rows = [];
    function renumber() { rows.forEach(function (r, i) { r.title.textContent = rowName + " " + (i + 1); r.remove.setAttribute("aria-label", "Remove " + rowName.toLowerCase() + " " + (i + 1)); r.remove.disabled = rows.length === 1; }); }
    function add() {
      if (rows.length >= maxRows) return;
      var line = el("div", "calc-row"), r = { fields: {}, line: line };
      r.title = el("p", "calc-row-title");
      line.appendChild(r.title);
      spec.forEach(function (s) {
        var f = s.kind === "select" ? selectField(s.label, s.options, s.value) : s.kind === "text" ? textField(s.label, s.placeholder) : field(s.label, { placeholder: s.placeholder });
        f.wrap.classList.add("calc-col-" + s.key); line.appendChild(f.wrap); r.fields[s.key] = f;
      });
      r.remove = btn("Remove", "btn btn-outline btn-sm calc-remove", function () { var i = rows.indexOf(r); rows.splice(i, 1); line.remove(); renumber(); });
      line.appendChild(r.remove);
      rows.push(r); list.appendChild(line); renumber();
      return r;
    }
    for (var i = 0; i < startRows; i++) add();
    wrap.appendChild(list);
    var addBtn = btn("Add " + rowName.toLowerCase(), "btn btn-outline btn-sm", function () { var r = add(); if (r) r.fields[spec[0].key].input.focus(); else addBtn.textContent = "Row limit reached"; });
    wrap.appendChild(addBtn);
    return { wrap: wrap, rows: rows, add: add, reset: function () { while (rows.length > startRows) { rows.pop().line.remove(); } rows.forEach(function (r) { spec.forEach(function (s) { var inp = r.fields[s.key].input; inp.value = s.kind === "select" ? (s.value || inp.options[0].value) : ""; mark(inp, false); }); }); renumber(); } };
  }
  function rowEmpty(r, keys) { return keys.every(function (k) { var v = r.fields[k].input.value.trim(); return v === "" || v === "-"; }); }

  /* ---------- SGPA / CGPA calculator ---------- */

  function initCgpa(host) {
    var tabs = [["sgpa", "SGPA (one semester)"], ["cgpa", "CGPA (all semesters)"], ["convert", "CGPA and percentage"]];
    var tablist = el("div", "calc-tabs"); tablist.setAttribute("role", "tablist"); tablist.setAttribute("aria-label", "Calculator type");
    var panels = {}, tabBtns = {};
    host.textContent = ""; host.appendChild(tablist);
    function select(key, focus) {
      tabs.forEach(function (t) { var on = t[0] === key; tabBtns[t[0]].setAttribute("aria-selected", String(on)); tabBtns[t[0]].tabIndex = on ? 0 : -1; panels[t[0]].hidden = !on; });
      if (focus) tabBtns[key].focus();
    }
    tabs.forEach(function (t, i) {
      var b = el("button", "calc-tab", t[1]); b.type = "button"; b.setAttribute("role", "tab"); b.id = "calc-tab-" + t[0]; b.setAttribute("aria-controls", "calc-panel-" + t[0]);
      b.addEventListener("click", function () { select(t[0]); });
      b.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
        e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length][0], true);
      });
      tabBtns[t[0]] = b; tablist.appendChild(b);
      var p = el("div", "calc-panel"); p.id = "calc-panel-" + t[0]; p.setAttribute("role", "tabpanel"); p.setAttribute("aria-labelledby", b.id); panels[t[0]] = p; host.appendChild(p);
    });

    // SGPA
    (function () {
      var p = panels.sgpa, form = el("form", "calc-form"); form.noValidate = true;
      p.appendChild(el("p", "calc-hint", "Enter each subject's credits and the grade point you got on your university's 10-point scale. Leave unused rows empty."));
      var t = rowTable([{ key: "name", label: "Subject (optional)", kind: "text", placeholder: "e.g. Mathematics" }, { key: "credits", label: "Credits", placeholder: "e.g. 4" }, { key: "point", label: "Grade point (0 to 10)", placeholder: "e.g. 9" }], 6, "Subject", 15);
      var box = resultBox(), actions = el("div", "tt-actions");
      actions.appendChild(btn("Calculate SGPA", "btn", null, "submit"));
      actions.appendChild(btn("Reset", "btn btn-outline", function () { t.reset(); clearBox(box); }));
      form.appendChild(t.wrap); form.appendChild(actions); form.appendChild(box); p.appendChild(form);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var errs = [], items = [];
        t.rows.forEach(function (r, i) {
          if (rowEmpty(r, ["credits", "point"])) { mark(r.fields.credits.input, false); mark(r.fields.point.input, false); return; }
          var n = "credits for subject " + (i + 1), g = "the grade point for subject " + (i + 1);
          var c = read(r.fields.credits, n, errs, { min: 0, max: 30 }), pt = read(r.fields.point, g, errs, { min: 0, max: 10 });
          if (c !== undefined && pt !== undefined) items.push({ credits: c, point: pt });
        });
        if (!errs.length && !items.length) errs.push("Enter the credits and grade point for at least one subject.");
        if (errs.length) return showErrors(box, errs);
        var r = sgpa(items);
        if (!r) return showErrors(box, ["The credits add up to zero, so there is nothing to average."]);
        showResult(box, "SGPA: " + fmt(r.value), [
          "Working: total of (credits × grade point) = " + fmt(r.points, 4) + ", divided by total credits " + fmt(r.credits, 4) + " = " + fmt(r.value, 4),
          { text: "Subjects with 0 credits are ignored. Failed or absent subjects are included if you entered a grade point for them; some universities treat them differently, so check your own rules.", cls: "calc-hint" }]);
        box.focus({ preventScroll: true });
      });
    })();

    // CGPA
    (function () {
      var p = panels.cgpa, form = el("form", "calc-form"); form.noValidate = true;
      p.appendChild(el("p", "calc-hint", "Enter the SGPA of each semester. If your semesters have different total credits, enter the credits for every row; if you leave credits blank in every row, the CGPA is a simple average."));
      var t = rowTable([{ key: "sgpa", label: "SGPA", placeholder: "e.g. 8.2" }, { key: "credits", label: "Total credits (optional)", placeholder: "e.g. 22" }], 4, "Semester", 12);
      var box = resultBox(), actions = el("div", "tt-actions");
      actions.appendChild(btn("Calculate CGPA", "btn", null, "submit"));
      actions.appendChild(btn("Reset", "btn btn-outline", function () { t.reset(); clearBox(box); }));
      form.appendChild(t.wrap); form.appendChild(actions); form.appendChild(box); p.appendChild(form);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var errs = [], sems = [], withC = 0, withoutC = 0;
        t.rows.forEach(function (r, i) {
          if (rowEmpty(r, ["sgpa", "credits"])) { mark(r.fields.sgpa.input, false); mark(r.fields.credits.input, false); return; }
          var s = read(r.fields.sgpa, "the SGPA for semester " + (i + 1), errs, { min: 0, max: 10 }), c = read(r.fields.credits, "the credits for semester " + (i + 1), errs, { optional: true, min: 0, max: 100 });
          if (s === undefined || c === undefined) return;
          if (c === null) withoutC++; else withC++;
          sems.push({ sgpa: s, credits: c });
        });
        if (!errs.length && !sems.length) errs.push("Enter the SGPA for at least one semester.");
        if (!errs.length && withC && withoutC) errs.push("Enter the credits for every semester, or leave credits blank in every row.");
        if (errs.length) return showErrors(box, errs);
        var r = cgpa(sems);
        if (!r) return showErrors(box, ["The credits add up to zero, so there is nothing to average."]);
        showResult(box, "CGPA: " + fmt(r.value), [
          r.mode === "weighted" ? "Working: total of (SGPA × credits), divided by total credits " + fmt(r.credits, 4) + " = " + fmt(r.value, 4) : "Working: the SGPAs added up and divided by " + r.count + " semesters = " + fmt(r.value, 4),
          r.mode === "average" ? { text: "This is a simple average. If your semesters carry different credits, enter the credits for a weighted result, which is what most universities use.", cls: "calc-hint" } : null]);
        box.focus({ preventScroll: true });
      });
    })();

    // Conversion
    (function () {
      var p = panels.convert, form = el("form", "calc-form"); form.noValidate = true;
      p.appendChild(el("p", "calc-hint", "Universities use different rules to turn CGPA into a percentage. The multiplier 9.5 is common, but yours may differ, so check your university's notification and change the multiplier if needed."));
      var dir = selectField("Convert", [["toPercent", "CGPA to percentage"], ["toCgpa", "Percentage to CGPA"]], "toPercent");
      var val = field("CGPA", { placeholder: "e.g. 8.4" }), mult = field("Multiplier", { value: "9.5", hint: "Percentage = CGPA × multiplier" });
      var box = resultBox();
      dir.input.addEventListener("change", function () { val.label.textContent = dir.input.value === "toPercent" ? "CGPA" : "Percentage"; val.input.placeholder = dir.input.value === "toPercent" ? "e.g. 8.4" : "e.g. 75"; clearBox(box); mark(val.input, false); });
      var row = el("div", "calc-grid2"); row.appendChild(val.wrap); row.appendChild(mult.wrap);
      var actions = el("div", "tt-actions");
      actions.appendChild(btn("Convert", "btn", null, "submit"));
      actions.appendChild(btn("Reset", "btn btn-outline", function () { val.input.value = ""; mult.input.value = "9.5"; mark(val.input, false); mark(mult.input, false); clearBox(box); }));
      form.appendChild(dir.wrap); form.appendChild(row); form.appendChild(actions); form.appendChild(box); p.appendChild(form);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var errs = [], toP = dir.input.value === "toPercent";
        var v = read(val, toP ? "the CGPA" : "the percentage", errs, { min: 0, max: toP ? 10 : 100 }), m = read(mult, "the multiplier", errs, { min: 1, max: 10 });
        if (errs.length) return showErrors(box, errs);
        if (toP) { var pc = cgpaToPercent(v, m); showResult(box, fmt(v, 4) + " CGPA is about " + fmt(pc) + "%", ["Working: " + fmt(v, 4) + " × " + fmt(m, 4) + " = " + fmt(pc, 4) + "%", pc > 100 ? { text: "A result above 100% means this multiplier does not suit your scale. Check your university's rule.", cls: "calc-hint" } : null]); }
        else { var cg = percentToCgpa(v, m); showResult(box, fmt(v, 4) + "% is about " + fmt(cg) + " CGPA", ["Working: " + fmt(v, 4) + " ÷ " + fmt(m, 4) + " = " + fmt(cg, 4), cg > 10 ? { text: "A result above 10 means this multiplier does not suit your scale. Check your university's rule.", cls: "calc-hint" } : null]); }
        box.focus({ preventScroll: true });
      });
    })();
    select("sgpa");
  }

  /* ---------- 4.0-scale GPA calculator ---------- */

  function initGpa(host) {
    var form = el("form", "calc-form"); form.noValidate = true;
    var aPlus = selectField("Value of an A+", [["4.0", "A+ = 4.0"], ["4.3", "A+ = 4.3"]], "4.0");
    var gradeOpts = function () { return GRADES.map(function (g) { return [g[0], g[0] + " (" + (g[0] === "A+" ? (aPlus.input.value === "4.3" ? "4.3" : "4.0") : g[1].toFixed(1)) + ")"]; }); };
    var t = rowTable([{ key: "name", label: "Course (optional)", kind: "text", placeholder: "e.g. Physics" }, { key: "credits", label: "Credits", placeholder: "e.g. 3" }, { key: "grade", label: "Grade", kind: "select", options: gradeOpts(), value: "A" }], 5, "Course", 15);
    aPlus.input.addEventListener("change", function () {
      t.rows.forEach(function (r) { var s = r.fields.grade.input, cur = s.value; s.textContent = ""; gradeOpts().forEach(function (o) { var op = el("option", "", o[1]); op.value = o[0]; if (o[0] === cur) op.selected = true; s.appendChild(op); }); });
    });
    var prevBox = el("fieldset", "tt-group calc-prev"); prevBox.appendChild(el("legend", "", "Optional: add to an earlier cumulative GPA"));
    var pg = field("Current cumulative GPA", { placeholder: "e.g. 3.2" }), pc = field("Credits completed so far", { placeholder: "e.g. 60" });
    var pr = el("div", "calc-grid2"); pr.appendChild(pg.wrap); pr.appendChild(pc.wrap); prevBox.appendChild(pr);
    var box = resultBox(), actions = el("div", "tt-actions");
    actions.appendChild(btn("Calculate GPA", "btn", null, "submit"));
    actions.appendChild(btn("Reset", "btn btn-outline", function () { t.reset(); pg.input.value = ""; pc.input.value = ""; mark(pg.input, false); mark(pc.input, false); clearBox(box); }));
    form.appendChild(el("p", "calc-hint", "Enter each course's credits and grade. Leave the credits of unused rows empty. Schools differ on plus and minus grades, so check your own scale."));
    form.appendChild(aPlus.wrap); form.appendChild(t.wrap); form.appendChild(prevBox); form.appendChild(actions); form.appendChild(box);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var errs = [], items = [], ap = aPlus.input.value === "4.3" ? 4.3 : 4.0;
      t.rows.forEach(function (r, i) {
        var raw = r.fields.credits.input.value.trim();
        mark(r.fields.credits.input, false);
        if (raw === "") return;
        var c = read(r.fields.credits, "credits for course " + (i + 1), errs, { min: 0, max: 30 });
        if (c !== undefined) items.push({ credits: c, grade: r.fields.grade.input.value });
      });
      var prevG = read(pg, "the current cumulative GPA", errs, { optional: true, min: 0, max: 4.3 }), prevC = read(pc, "the credits completed so far", errs, { optional: true, min: 0, exclusiveMin: true, max: 500 });
      if ((prevG === null) !== (prevC === null) && prevG !== undefined && prevC !== undefined) { errs.push("To add to an earlier GPA, enter both the current GPA and the credits completed."); mark(prevG === null ? pg.input : pc.input, true); }
      if (!errs.length && !items.length) errs.push("Enter the credits for at least one course.");
      if (errs.length) return showErrors(box, errs);
      var r = gpa(items, ap);
      if (!r) return showErrors(box, ["The credits add up to zero, so there is nothing to average."]);
      var lines = ["Working: total of (credits × grade points) = " + fmt(r.points, 4) + ", divided by total credits " + fmt(r.credits, 4) + " = " + fmt(r.value, 4)];
      var big = "Term GPA: " + fmt(r.value);
      if (prevG !== null && prevC !== null) {
        var cum = cumulativeGpa(prevG, prevC, r.value, r.credits);
        lines.push("Cumulative GPA: " + fmt(cum.value) + " over " + fmt(cum.credits, 4) + " credits (earlier " + fmt(prevG, 4) + " over " + fmt(prevC, 4) + " credits, plus this term).");
        big += " · Cumulative GPA: " + fmt(cum.value);
      }
      lines.push({ text: "Courses taken pass/fail, withdrawn or repeated may be handled differently by your school, so check its rules.", cls: "calc-hint" });
      showResult(box, big, lines);
      box.focus({ preventScroll: true });
    });
    host.textContent = ""; host.appendChild(form);
  }

  /* ---------- average calculator ---------- */

  function areaField(label, placeholder, hint) {
    var id = "calc-f" + (++uid), wrap = el("div", "rf calc-field"), lab = el("label", "", label); lab.setAttribute("for", id);
    var t = el("textarea"); t.id = id; t.rows = 5; t.maxLength = 8000; t.placeholder = placeholder; t.spellcheck = false; t.autocomplete = "off";
    wrap.appendChild(lab); wrap.appendChild(t);
    if (hint) { var h = el("p", "calc-hint", hint); h.id = id + "h"; t.setAttribute("aria-describedby", h.id); wrap.appendChild(h); }
    return { wrap: wrap, input: t, label: lab };
  }

  function initAverage(host) {
    var tabs = [["stats", "Mean, median and mode"], ["weighted", "Weighted average"]];
    var tablist = el("div", "calc-tabs"); tablist.setAttribute("role", "tablist"); tablist.setAttribute("aria-label", "Calculator type");
    var panels = {}, tabBtns = {};
    host.textContent = ""; host.appendChild(tablist);
    function select(key, focus) {
      tabs.forEach(function (t) { var on = t[0] === key; tabBtns[t[0]].setAttribute("aria-selected", String(on)); tabBtns[t[0]].tabIndex = on ? 0 : -1; panels[t[0]].hidden = !on; });
      if (focus) tabBtns[key].focus();
    }
    tabs.forEach(function (t, i) {
      var b = el("button", "calc-tab", t[1]); b.type = "button"; b.setAttribute("role", "tab"); b.id = "calc-tab-" + t[0]; b.setAttribute("aria-controls", "calc-panel-" + t[0]);
      b.addEventListener("click", function () { select(t[0]); });
      b.addEventListener("keydown", function (e) { var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length][0], true); });
      tabBtns[t[0]] = b; tablist.appendChild(b);
      var p = el("div", "calc-panel"); p.id = "calc-panel-" + t[0]; p.setAttribute("role", "tabpanel"); p.setAttribute("aria-labelledby", b.id); panels[t[0]] = p; host.appendChild(p);
    });

    (function () {
      var p = panels.stats, form = el("form", "calc-form"); form.noValidate = true;
      var list = areaField("Your numbers", "e.g. 72 85 90 64 85", "Separate numbers with spaces, commas or new lines. Do not use thousands separators, because a comma splits the number.");
      var box = resultBox(), actions = el("div", "tt-actions");
      actions.appendChild(btn("Calculate", "btn", null, "submit"));
      actions.appendChild(btn("Reset", "btn btn-outline", function () { list.input.value = ""; mark(list.input, false); clearBox(box); list.input.focus(); }));
      form.appendChild(list.wrap); form.appendChild(actions); form.appendChild(box); p.appendChild(form);
      form.addEventListener("submit", function (e) {
        e.preventDefault(); mark(list.input, false);
        var r = parseList(list.input.value);
        if (r.bad.length) { mark(list.input, true); return showErrors(box, ["These entries are not numbers: " + r.bad.slice(0, 5).join(", ") + (r.bad.length > 5 ? " and " + (r.bad.length - 5) + " more" : "") + "."]); }
        if (!r.values.length) { mark(list.input, true); return showErrors(box, ["Enter at least one number."]); }
        if (r.values.length > 1000) { mark(list.input, true); return showErrors(box, ["Enter at most 1,000 numbers."]); }
        var s = stats(r.values);
        var modeText = s.modes.length ? s.modes.map(function (m) { return fmt(m, 4); }).join(", ") + " (appears " + s.modeCount + " times)" : "none, because no value repeats";
        showResult(box, "Mean: " + fmt(s.mean), [
          "Count: " + s.count + " · Sum: " + fmt(s.sum, 4),
          "Median: " + fmt(s.median, 4) + " · Mode: " + modeText,
          "Smallest: " + fmt(s.min, 4) + " · Largest: " + fmt(s.max, 4) + " · Range: " + fmt(s.range, 4),
          "Standard deviation: " + fmt(s.sdPopulation) + " (population)" + (s.sdSample === null ? "" : ", " + fmt(s.sdSample) + " (sample)"),
          { text: "Sorted: " + s.sorted.slice(0, 60).map(function (v) { return fmt(v, 4); }).join(", ") + (s.sorted.length > 60 ? " …" : ""), cls: "calc-hint" }]);
        box.focus({ preventScroll: true });
      });
    })();

    (function () {
      var p = panels.weighted, form = el("form", "calc-form"); form.noValidate = true;
      p.appendChild(el("p", "calc-hint", "Use this when some values count more than others, for example exam marks with different weightage. Weights can be percentages, credits or any positive number."));
      var t = rowTable([{ key: "name", label: "Item (optional)", kind: "text", placeholder: "e.g. Final exam" }, { key: "value", label: "Value", placeholder: "e.g. 78" }, { key: "weight", label: "Weight", placeholder: "e.g. 50" }], 4, "Item", 20);
      var box = resultBox(), actions = el("div", "tt-actions");
      actions.appendChild(btn("Calculate", "btn", null, "submit"));
      actions.appendChild(btn("Reset", "btn btn-outline", function () { t.reset(); clearBox(box); }));
      form.appendChild(t.wrap); form.appendChild(actions); form.appendChild(box); p.appendChild(form);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var errs = [], items = [];
        t.rows.forEach(function (r, i) {
          if (rowEmpty(r, ["value", "weight"])) { mark(r.fields.value.input, false); mark(r.fields.weight.input, false); return; }
          var v = read(r.fields.value, "the value for item " + (i + 1), errs), w = read(r.fields.weight, "the weight for item " + (i + 1), errs, { min: 0 });
          if (v !== undefined && w !== undefined) items.push({ value: v, weight: w });
        });
        if (!errs.length && !items.length) errs.push("Enter a value and weight for at least one item.");
        if (errs.length) return showErrors(box, errs);
        var r = weighted(items);
        if (!r) return showErrors(box, ["The weights add up to zero, so there is nothing to average."]);
        showResult(box, "Weighted average: " + fmt(r.value), ["Working: total of (value × weight) = " + fmt(r.total, 4) + ", divided by total weight " + fmt(r.weight, 4) + " = " + fmt(r.value, 4), { text: "Items with weight 0 are ignored. A plain average would give every item the same weight.", cls: "calc-hint" }]);
        box.focus({ preventScroll: true });
      });
    })();
    select("stats");
  }

  /* ---------- study timetable generator ---------- */

  var DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  function initTimetable(host) {
    var form = el("form", "calc-form"); form.noValidate = true;
    form.appendChild(el("p", "calc-hint", "List your subjects and give each a priority from 1 (light) to 5 (needs the most time). The study time is shared out in proportion to the priorities. Leave unused rows empty."));
    var prio = [["1", "1 (light)"], ["2", "2"], ["3", "3 (normal)"], ["4", "4"], ["5", "5 (most time)"]];
    var t = rowTable([{ key: "name", label: "Subject", kind: "text", placeholder: "e.g. Mathematics" }, { key: "prio", label: "Priority", kind: "select", options: prio, value: "3" }], 4, "Subject", 12);
    form.appendChild(t.wrap);

    var days = el("fieldset", "tt-group calc-days"); days.appendChild(el("legend", "", "Study days"));
    var dayBoxes = [], dl = el("div", "tt-options");
    DAY_NAMES.forEach(function (d, i) {
      var lab = el("label", "tt-opt"), cb = el("input"); cb.type = "checkbox"; cb.value = d; cb.checked = i < 5;
      lab.appendChild(cb); lab.appendChild(el("span", "", d.slice(0, 3))); lab.title = d; dl.appendChild(lab); dayBoxes.push(cb);
    });
    days.appendChild(dl); form.appendChild(days);

    var hours = field("Study hours per day", { value: "3", placeholder: "e.g. 3", hint: "Between 1 and 12. Use half hours such as 2.5 only with 30-minute sessions." });
    var block = selectField("Session length", [["60", "1 hour"], ["30", "30 minutes"]], "60");
    var row = el("div", "calc-grid2"); row.appendChild(hours.wrap); row.appendChild(block.wrap); form.appendChild(row);

    var box = resultBox(), out = el("div", "calc-plan"), actions = el("div", "tt-actions"), lastText = "";
    actions.appendChild(btn("Generate timetable", "btn", null, "submit"));
    var copy = btn("Copy as text", "btn btn-outline", function () {
      if (!lastText) return;
      var done = function (m) { copy.textContent = m; setTimeout(function () { copy.textContent = "Copy as text"; }, 2000); };
      try { navigator.clipboard.writeText(lastText).then(function () { done("Copied"); }, function () { done("Copy failed"); }); } catch (e) { done("Copy failed"); }
    }); copy.hidden = true;
    var printB = btn("Print", "btn btn-outline", function () { window.print(); }); printB.hidden = true;
    actions.appendChild(copy); actions.appendChild(printB);
    actions.appendChild(btn("Reset", "btn btn-outline", function () { t.reset(); dayBoxes.forEach(function (c, i) { c.checked = i < 5; }); hours.input.value = "3"; block.input.value = "60"; mark(hours.input, false); clearBox(box); out.textContent = ""; copy.hidden = true; printB.hidden = true; lastText = ""; }));
    form.appendChild(actions); form.appendChild(box); form.appendChild(out);

    function cell(tag, text, scope) { var c = el(tag, "", text); if (scope) c.setAttribute("scope", scope); return c; }
    form.addEventListener("submit", function (e) {
      e.preventDefault(); out.textContent = ""; copy.hidden = true; printB.hidden = true;
      var errs = [], subs = [];
      t.rows.forEach(function (r) {
        var name = r.fields.name.input.value.trim(); mark(r.fields.name.input, false);
        if (name) subs.push({ name: name, weight: Number(r.fields.prio.input.value) });
      });
      if (!subs.length) { errs.push("Enter at least one subject."); }
      var chosen = dayBoxes.filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
      if (!chosen.length) errs.push("Choose at least one study day.");
      var h = read(hours, "the study hours per day", errs, { min: 1, max: 12 }), bm = Number(block.input.value);
      if (h !== undefined && Math.abs(h * 60 / bm - Math.round(h * 60 / bm)) > 1e-9) { errs.push("Study hours per day must be a whole number of " + (bm === 60 ? "hours" : "half hours") + " for " + (bm === 60 ? "1-hour" : "30-minute") + " sessions."); mark(hours.input, true); }
      if (errs.length) return showErrors(box, errs);
      var tt = timetable(subs, chosen, h, bm);
      if (!tt) return showErrors(box, ["Could not build a timetable from these settings."]);
      var weekHours = tt.totalBlocks * bm / 60, notes = [];
      var left = subs.filter(function (s, i) { return tt.totals[i] === 0; });
      if (left.length) notes.push({ text: "Not enough study time for every subject: " + left.map(function (s) { return s.name; }).join(", ") + " got no session. Add study time or remove a subject.", cls: "calc-line" });
      showResult(box, "Weekly plan: " + fmt(weekHours, 2) + " hours over " + chosen.length + " day" + (chosen.length === 1 ? "" : "s"), notes.concat([{ text: "This is a template that repeats every week. Adjust it to your exam dates and your own pace.", cls: "calc-hint" }]));

      var lines = ["Weekly study timetable"], tbl = el("table", "calc-table"), cap = el("caption", "calc-cap", "Day-by-day timetable"), head = el("thead"), hr = el("tr");
      tbl.appendChild(cap); hr.appendChild(cell("th", "Day", "col")); hr.appendChild(cell("th", "Sessions", "col")); head.appendChild(hr); tbl.appendChild(head);
      var body = el("tbody");
      tt.days.forEach(function (d) {
        var r = el("tr"), txt = d.sessions.map(function (s) { return subs[s.subject].name + " " + blocksText(s.blocks, bm); }).join(", ");
        r.appendChild(cell("th", d.day, "row")); r.appendChild(cell("td", txt)); body.appendChild(r); lines.push(d.day + ": " + txt);
      });
      tbl.appendChild(body);
      var tb2 = el("table", "calc-table"), cap2 = el("caption", "calc-cap", "Weekly time per subject"), h2 = el("thead"), hr2 = el("tr");
      tb2.appendChild(cap2); ["Subject", "Priority", "Time per week"].forEach(function (x) { hr2.appendChild(cell("th", x, "col")); }); h2.appendChild(hr2); tb2.appendChild(h2);
      var b2 = el("tbody"); lines.push("", "Time per subject each week:");
      subs.forEach(function (s, i) {
        var r = el("tr"), tm = tt.totals[i] ? blocksText(tt.totals[i], bm) : "none";
        r.appendChild(cell("th", s.name, "row")); r.appendChild(cell("td", String(s.weight))); r.appendChild(cell("td", tm)); b2.appendChild(r); lines.push(s.name + ": " + tm);
      });
      tb2.appendChild(b2);
      var w1 = el("div", "calc-scroll"), w2 = el("div", "calc-scroll"); w1.appendChild(tbl); w2.appendChild(tb2); out.appendChild(w1); out.appendChild(w2);
      lastText = lines.join("\n"); copy.hidden = false; printB.hidden = false;
      box.focus({ preventScroll: true });
    });
    host.textContent = ""; host.appendChild(form);
  }

  /* ---------- Pomodoro timer ---------- */

  var PHASE_LABEL = { focus: "Focus", short: "Short break", long: "Long break" };

  function initPomodoro(host) {
    var cfg = pomoConfig(POMO_DEFAULTS), phase = "focus", remaining = phaseMs(phase, cfg), endAt = 0, running = false, done = 0, timer = null, audio = null, origTitle = document.title;
    var wrap = el("div", "pomo");
    var label = el("p", "pomo-phase", PHASE_LABEL.focus), clock = el("p", "pomo-clock", clockText(remaining)); clock.setAttribute("role", "timer"); clock.setAttribute("aria-live", "off"); clock.setAttribute("aria-label", "Time left");
    var status = el("p", "calc-hint pomo-status"); status.setAttribute("role", "status");
    var count = el("p", "calc-line pomo-count");
    var controls = el("div", "tt-actions pomo-controls");
    var startB = btn("Start", "btn btn-lg", toggle), skipB = btn("Skip", "btn btn-outline", function () { finish(true); }), resetB = btn("Reset", "btn btn-outline", reset);
    controls.appendChild(startB); controls.appendChild(skipB); controls.appendChild(resetB);

    var opts = el("div", "pomo-opts");
    var auto = el("label", "rf-pick"), autoCb = el("input"); autoCb.type = "checkbox"; autoCb.checked = true; auto.appendChild(autoCb); auto.appendChild(el("span", "", "Start the next session automatically"));
    var snd = el("label", "rf-pick"), sndCb = el("input"); sndCb.type = "checkbox"; sndCb.checked = true; snd.appendChild(sndCb); snd.appendChild(el("span", "", "Play a short beep when a session ends"));
    opts.appendChild(auto); opts.appendChild(snd);

    var form = el("form", "calc-form pomo-settings"); form.noValidate = true;
    var fs = el("fieldset", "tt-group"); fs.appendChild(el("legend", "", "Session lengths (minutes)"));
    var ff = field("Focus", { value: String(cfg.focus) }), fsb = field("Short break", { value: String(cfg.short) }), fl = field("Long break", { value: String(cfg.long) }), fc = field("Focus sessions before a long break", { value: String(cfg.cycles) });
    var g = el("div", "calc-grid4"); [ff, fsb, fl, fc].forEach(function (x) { g.appendChild(x.wrap); }); fs.appendChild(g); form.appendChild(fs);
    var errBox = resultBox(); form.appendChild(errBox);
    var apply = btn("Apply settings", "btn btn-outline btn-sm", null, "submit"); form.appendChild(apply);

    wrap.appendChild(label); wrap.appendChild(clock); wrap.appendChild(controls); wrap.appendChild(status); wrap.appendChild(count); wrap.appendChild(opts); wrap.appendChild(form);
    host.textContent = ""; host.appendChild(wrap);

    function render() {
      label.textContent = PHASE_LABEL[phase]; label.className = "pomo-phase pomo-" + phase;
      clock.textContent = clockText(remaining); startB.textContent = running ? "Pause" : (remaining < phaseMs(phase, cfg) ? "Resume" : "Start");
      count.textContent = "Focus sessions completed: " + done + " · Next after this: " + PHASE_LABEL[phase === "focus" ? nextPhase("focus", done + 1, cfg) : "focus"];
      document.title = running ? clockText(remaining) + " " + PHASE_LABEL[phase] + " | SkillPrep" : origTitle;
    }
    function beep() {
      if (!sndCb.checked || !audio) return;
      try {
        [0, 0.25, 0.5].forEach(function (t) {
          var o = audio.createOscillator(), gn = audio.createGain(); o.type = "sine"; o.frequency.value = 880; o.connect(gn); gn.connect(audio.destination);
          var now = audio.currentTime + t; gn.gain.setValueAtTime(0.0001, now); gn.gain.exponentialRampToValueAtTime(0.2, now + 0.02); gn.gain.exponentialRampToValueAtTime(0.0001, now + 0.2); o.start(now); o.stop(now + 0.22);
        });
      } catch (e) { /* sound is optional */ }
    }
    function stop() { running = false; if (timer) { clearInterval(timer); timer = null; } }
    function go() { running = true; endAt = Date.now() + remaining; if (!timer) timer = setInterval(tick, 250); }
    function tick() {
      remaining = Math.max(0, endAt - Date.now());
      if (remaining <= 0) finish(false); else render();
    }
    function finish(skipped) {
      var was = phase, wasRunning = running;
      if (was === "focus" && !skipped) done++;
      phase = was === "focus" && skipped ? "short" : nextPhase(was, done, cfg);
      remaining = phaseMs(phase, cfg);
      status.textContent = PHASE_LABEL[was] + (skipped ? " skipped. " : " finished. ") + "Now: " + PHASE_LABEL[phase] + ", " + cfg[phase] + " minutes.";
      if (!skipped) beep();
      var cont = skipped ? wasRunning : autoCb.checked;
      stop(); if (cont) go();
      render();
    }
    function toggle() {
      if (!audio) { try { var AC = window.AudioContext || window.webkitAudioContext; if (AC) audio = new AC(); } catch (e) { audio = null; } }
      if (audio && audio.state === "suspended") { try { audio.resume(); } catch (e) { /* ignore */ } }
      if (running) { remaining = Math.max(0, endAt - Date.now()); stop(); status.textContent = "Paused."; } else { go(); status.textContent = PHASE_LABEL[phase] + " started."; }
      render();
    }
    function reset() { stop(); phase = "focus"; done = 0; remaining = phaseMs(phase, cfg); status.textContent = "Timer reset."; render(); }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var errs = [], a = read(ff, "the focus length", errs, { min: 1, max: 180 }), b = read(fsb, "the short break", errs, { min: 1, max: 60 }), c = read(fl, "the long break", errs, { min: 1, max: 60 }), d = read(fc, "the number of focus sessions", errs, { min: 2, max: 8 });
      [[a, "focus length"], [b, "short break"], [c, "long break"], [d, "number of focus sessions"]].forEach(function (x) { if (x[0] !== undefined && x[0] !== Math.floor(x[0])) errs.push("Use a whole number for the " + x[1] + "."); });
      if (errs.length) return showErrors(errBox, errs);
      clearBox(errBox);
      cfg = pomoConfig({ focus: a, short: b, long: c, cycles: d }); stop(); phase = "focus"; done = 0; remaining = phaseMs(phase, cfg); status.textContent = "Settings applied. The timer was reset."; render();
    });
    render();
  }

  /* ---------- word counter and reading time pages ---------- */

  function statList(items) {
    var dl = el("dl", "calc-stats"), out = {};
    items.forEach(function (it) { var d = el("div", "calc-stat"); d.appendChild(el("dt", "", it[1])); var dd = el("dd", "", "0"); d.appendChild(dd); dl.appendChild(d); out[it[0]] = dd; });
    return { dl: dl, vals: out };
  }

  function initWordCounter(host) {
    var form = el("form", "calc-form"); form.noValidate = true; form.addEventListener("submit", function (e) { e.preventDefault(); });
    var area = areaField("Your text", "Type or paste your text here", "Counts update as you type. Your text stays in this browser and is not saved.");
    area.input.rows = 10; area.input.maxLength = 200000;
    var limit = field("Character limit (optional)", { placeholder: "e.g. 280", hint: "For example 280 for a post, or 160 for an SMS or a search result description." });
    var st = statList([["words", "Words"], ["characters", "Characters"], ["charactersNoSpaces", "Characters without spaces"], ["sentences", "Sentences"], ["paragraphs", "Paragraphs"], ["reading", "Reading time"], ["speaking", "Speaking time"]]);
    var limitMsg = el("p", "calc-line calc-limit"); limitMsg.setAttribute("role", "status");
    var actions = el("div", "tt-actions"), clearB = btn("Clear text", "btn btn-outline", function () { area.input.value = ""; update(); area.input.focus(); });
    actions.appendChild(clearB);
    form.appendChild(area.wrap); form.appendChild(limit.wrap); form.appendChild(st.dl); form.appendChild(limitMsg); form.appendChild(actions);
    function update() {
      var c = countText(area.input.value), v = st.vals;
      v.words.textContent = fmt(c.words, 0); v.characters.textContent = fmt(c.characters, 0); v.charactersNoSpaces.textContent = fmt(c.charactersNoSpaces, 0);
      v.sentences.textContent = fmt(c.sentences, 0); v.paragraphs.textContent = fmt(c.paragraphs, 0);
      v.reading.textContent = c.words ? formatDuration(readingSeconds(c.words, 238)) : "0 sec"; v.speaking.textContent = c.words ? formatDuration(readingSeconds(c.words, 130)) : "0 sec";
      var raw = limit.input.value.trim(); mark(limit.input, false); limitMsg.textContent = ""; limitMsg.className = "calc-line calc-limit";
      if (raw !== "") {
        var n = parseNumber(raw);
        if (n === null || n < 1 || n !== Math.floor(n) || n > 1000000) { mark(limit.input, true); limitMsg.textContent = "Enter the limit as a whole number such as 280."; limitMsg.className += " calc-over"; }
        else { var left = n - c.characters; limitMsg.textContent = left >= 0 ? fmt(left, 0) + " character" + (left === 1 ? "" : "s") + " left of " + fmt(n, 0) + "." : fmt(-left, 0) + " character" + (left === -1 ? "" : "s") + " over the limit of " + fmt(n, 0) + "."; if (left < 0) limitMsg.className += " calc-over"; }
      }
    }
    area.input.addEventListener("input", update); limit.input.addEventListener("input", update);
    host.textContent = ""; host.appendChild(form); update();
  }

  function initReadingTime(host) {
    var form = el("form", "calc-form"); form.noValidate = true;
    var area = areaField("Paste your text (optional)", "Paste an essay, article or speech here", "Or leave this empty and enter a word count below. Your text is not saved.");
    area.input.rows = 6; area.input.maxLength = 200000;
    var wc = field("Word count", { placeholder: "e.g. 1500", hint: "Used only when the text box is empty." });
    var rs = field("Reading speed (words per minute)", { value: "238", hint: "About 200 to 250 is common for adults reading silently. Slow it down for difficult material." });
    var ss = field("Speaking speed (words per minute)", { value: "130", hint: "About 125 to 150 is a comfortable pace for a talk or presentation." });
    var g = el("div", "calc-grid2"); g.appendChild(rs.wrap); g.appendChild(ss.wrap);
    var box = resultBox(), actions = el("div", "tt-actions");
    actions.appendChild(btn("Calculate", "btn", null, "submit"));
    actions.appendChild(btn("Reset", "btn btn-outline", function () { area.input.value = ""; wc.input.value = ""; rs.input.value = "238"; ss.input.value = "130"; [wc, rs, ss].forEach(function (f) { mark(f.input, false); }); clearBox(box); }));
    form.appendChild(area.wrap); form.appendChild(wc.wrap); form.appendChild(g); form.appendChild(actions); form.appendChild(box);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var errs = [], words, fromText = area.input.value.trim() !== "";
      var r = read(rs, "the reading speed", errs, { min: 50, max: 1000 }), sp = read(ss, "the speaking speed", errs, { min: 50, max: 400 });
      if (fromText) { words = countText(area.input.value).words; mark(wc.input, false); if (!words) errs.push("The text has no words to count."); }
      else { words = read(wc, "the word count", errs, { min: 1, max: 10000000 }); if (words !== undefined && words !== Math.floor(words)) { errs.push("The word count must be a whole number."); mark(wc.input, true); } }
      if (errs.length) return showErrors(box, errs);
      showResult(box, "Reading time: " + formatDuration(readingSeconds(words, r)), [
        "Speaking time: " + formatDuration(readingSeconds(words, sp)),
        "Working: " + fmt(words, 0) + " words ÷ " + fmt(r, 4) + " words per minute = " + fmt(words / r, 2) + " minutes" + (fromText ? " (words counted from your text)" : ""),
        { text: "These are estimates. Real reading and speaking speed vary with the material and the person.", cls: "calc-hint" }]);
      box.focus({ preventScroll: true });
    });
    host.textContent = ""; host.appendChild(form);
  }

  /* ---------- flashcards, quiz maker and daily planner pages ---------- */

  var SAMPLE_CARDS = "Photosynthesis | The process plants use to make glucose from carbon dioxide and water using light\nMitochondria | The part of a cell that releases most of its energy\nNewton's first law | An object stays at rest or keeps moving at a constant speed unless a force acts on it\nPythagoras theorem | In a right-angled triangle, the square of the longest side equals the sum of the squares of the other two\nSupply | The quantity of a good that sellers are willing to offer at each price";

  // Textarea for "term | meaning" lines with a sample button. `onParsed(cards)` runs when the text is valid.
  function cardsInput(submitLabel, onParsed, extra) {
    var form = el("form", "calc-form"); form.noValidate = true;
    var area = areaField("Your terms and meanings", "Term | meaning\nOne card per line", "One card per line, written as term | meaning. A tab, a dash with spaces (term - meaning), a colon or an equals sign also works, and the first one found in the line is used. Up to " + MAX_CARDS + " cards.");
    area.input.rows = 8; area.input.maxLength = 60000;
    var box = resultBox(), actions = el("div", "tt-actions");
    actions.appendChild(btn(submitLabel, "btn", null, "submit"));
    actions.appendChild(btn("Use a sample", "btn btn-outline", function () { area.input.value = SAMPLE_CARDS; mark(area.input, false); clearBox(box); }));
    actions.appendChild(btn("Clear", "btn btn-outline", function () { area.input.value = ""; mark(area.input, false); clearBox(box); area.input.focus(); }));
    form.appendChild(area.wrap); if (extra) form.appendChild(extra.wrap || extra); form.appendChild(actions); form.appendChild(box);
    form.addEventListener("submit", function (e) {
      e.preventDefault(); mark(area.input, false);
      var r = parseCards(area.input.value), errs = [];
      if (r.bad.length) errs.push("These lines have no term and meaning: " + r.bad.slice(0, 4).map(function (b) { return "line " + b.line + " (" + b.text + ")"; }).join("; ") + (r.bad.length > 4 ? " and " + (r.bad.length - 4) + " more" : "") + ". Write each line as term | meaning, and keep each side under " + MAX_SIDE + " characters.");
      if (r.tooMany) errs.push("Please use at most " + MAX_CARDS + " cards.");
      if (!errs.length && !r.cards.length) errs.push("Enter at least one line written as term | meaning.");
      if (errs.length) { mark(area.input, true); return showErrors(box, errs); }
      clearBox(box); onParsed(r.cards, box);
    });
    return { form: form, area: area, box: box };
  }

  function initFlashcards(host) {
    var stage = el("div", "fc-stage"), deck = [], order = [], at = 0, back = false;
    var input = cardsInput("Make flashcards", function (cards) { start(cards); });
    host.textContent = ""; host.appendChild(input.form); host.appendChild(stage);

    var card, counter, status, live;
    function start(cards) {
      deck = cards.map(function (c) { return { front: c.front, back: c.back, state: "new" }; });
      order = deck.map(function (_, i) { return i; }); at = 0; back = false; build(); render(); card.focus();
    }
    function build() {
      stage.textContent = "";
      var h = el("h2", "", "Your flashcards"); stage.appendChild(h);
      counter = el("p", "calc-hint fc-count"); stage.appendChild(counter);
      card = el("button", "fc-card"); card.type = "button"; card.addEventListener("click", function () { back = !back; render(); });
      card.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { e.preventDefault(); move(1); } else if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); } });
      stage.appendChild(card);
      stage.appendChild(el("p", "calc-hint", "Press the card or Enter to turn it over. Use the left and right arrow keys to move between cards."));
      var rate = el("div", "tt-actions fc-rate");
      rate.appendChild(btn("I know this", "btn", function () { mark2("known"); }));
      rate.appendChild(btn("Still learning", "btn btn-outline", function () { mark2("learning"); }));
      stage.appendChild(rate);
      var nav = el("div", "tt-actions");
      nav.appendChild(btn("Previous", "btn btn-outline btn-sm", function () { move(-1); }));
      nav.appendChild(btn("Next", "btn btn-outline btn-sm", function () { move(1); }));
      nav.appendChild(btn("Shuffle", "btn btn-outline btn-sm", function () { order = shuffle(order); at = 0; back = false; render(); }));
      nav.appendChild(btn("Study only the ones I'm still learning", "btn btn-outline btn-sm", function () {
        var keep = order.filter(function (i) { return deck[i].state !== "known"; });
        if (!keep.length) { status.textContent = "You know every card. Press Restart to go through them again."; return; }
        order = keep; at = 0; back = false; render(); card.focus();
      }));
      nav.appendChild(btn("Restart", "btn btn-outline btn-sm", function () { deck.forEach(function (d) { d.state = "new"; }); order = deck.map(function (_, i) { return i; }); at = 0; back = false; render(); card.focus(); }));
      stage.appendChild(nav);
      status = el("p", "calc-line fc-status"); status.setAttribute("role", "status"); stage.appendChild(status);
    }
    function move(d) { at = (at + d + order.length) % order.length; back = false; render(); }
    function mark2(state) {
      deck[order[at]].state = state;
      var left = deck.filter(function (x) { return x.state === "new"; }).length;
      if (at < order.length - 1) { at++; back = false; render(); status.textContent = left ? left + " not yet rated." : "All cards rated."; }
      else { render(); status.textContent = "That was the last card in this round. " + summary(); }
    }
    function summary() { var k = deck.filter(function (x) { return x.state === "known"; }).length, l = deck.filter(function (x) { return x.state === "learning"; }).length; return "Known: " + k + ". Still learning: " + l + ". Not yet rated: " + (deck.length - k - l) + "."; }
    function render() {
      var d = deck[order[at]];
      counter.textContent = "Card " + (at + 1) + " of " + order.length + (order.length !== deck.length ? " (filtered from " + deck.length + ")" : "") + " · " + summary();
      card.textContent = ""; card.appendChild(el("span", "fc-side", back ? "Meaning" : "Term")); card.appendChild(el("span", "fc-text", back ? d.back : d.front));
      card.className = "fc-card" + (back ? " fc-back" : "") + (d.state !== "new" ? " fc-" + d.state : "");
      card.setAttribute("aria-label", (back ? "Meaning: " : "Term: ") + (back ? d.back : d.front) + ". Card " + (at + 1) + " of " + order.length + ". " + (d.state === "known" ? "Marked as known. " : d.state === "learning" ? "Marked as still learning. " : "") + (back ? "Press to show the term." : "Press to show the meaning."));
    }
  }

  function initQuizMaker(host) {
    var stage = el("div", "fc-stage");
    var dir = selectField("Ask for", [["term", "The meaning, given the term"], ["meaning", "The term, given the meaning"]], "term");
    var cnt = selectField("Number of questions", [["5", "5"], ["10", "10"], ["20", "20"], ["999", "All cards"]], "10");
    var row = el("div", "calc-grid2"); row.appendChild(dir.wrap); row.appendChild(cnt.wrap);
    var input = cardsInput("Make a quiz", function (cards, box) {
      var qs = makeQuiz(cards, Number(cnt.input.value), dir.input.value);
      if (!qs) return showErrors(box, ["A quiz needs at least 4 cards with different answers, so that every question can offer 4 options. Add more cards."]);
      run(qs, cards);
    }, row);
    host.textContent = ""; host.appendChild(input.form); host.appendChild(stage);

    function run(qs, cards) {
      var at = 0, picks = [], right = 0;
      function show(focus) {
        stage.textContent = "";
        var q = qs[at], done = picks[at] !== undefined;
        stage.appendChild(el("p", "calc-hint", "Question " + (at + 1) + " of " + qs.length));
        var set = el("fieldset", "apt-q"), leg = el("legend", "", q.prompt); leg.tabIndex = -1; set.appendChild(leg);
        q.options.forEach(function (o, i) {
          var lab = el("label", "apt-opt"), inp = el("input"); inp.type = "radio"; inp.name = "qmOpt"; inp.checked = picks[at] === i; inp.disabled = done;
          inp.addEventListener("change", function () { picks[at] = i; if (i === q.answer) right++; show(false); var f = stage.querySelector(".apt-feedback"); if (f) f.focus(); });
          lab.appendChild(inp); lab.appendChild(el("span", "", o));
          if (done && i === q.answer) { lab.classList.add("right"); lab.appendChild(el("b", "", "✓ Correct")); }
          if (done && picks[at] === i && i !== q.answer) { lab.classList.add("wrong"); lab.appendChild(el("b", "", "✗ Your answer")); }
          set.appendChild(lab);
        });
        stage.appendChild(set);
        if (done) { var fb = el("div", "apt-feedback"); fb.tabIndex = -1; fb.appendChild(el("strong", "", picks[at] === q.answer ? "Correct. " : "Not quite. The answer is: ")); if (picks[at] !== q.answer) fb.appendChild(document.createTextNode(q.options[q.answer])); stage.appendChild(fb); }
        var acts = el("div", "tt-actions");
        if (done) acts.appendChild(btn(at < qs.length - 1 ? "Next question" : "See results", "btn", function () { if (at < qs.length - 1) { at++; show(true); } else results(); }));
        stage.appendChild(acts);
        if (focus) leg.focus();
      }
      function results() {
        stage.textContent = "";
        var h = el("h2", "", "You scored " + right + " / " + qs.length); h.tabIndex = -1; stage.appendChild(h);
        stage.appendChild(el("p", "calc-line", "Accuracy: " + Math.round(right / qs.length * 100) + "%"));
        var missed = qs.filter(function (q, i) { return picks[i] !== q.answer; });
        if (missed.length) {
          stage.appendChild(el("h3", "", "To revise"));
          var ul = el("ul", "calc-missed"); missed.forEach(function (q) { var li = el("li"); li.appendChild(el("strong", "", q.prompt)); li.appendChild(document.createTextNode(" → " + q.options[q.answer])); ul.appendChild(li); }); stage.appendChild(ul);
        } else stage.appendChild(el("p", "calc-line", "No mistakes. Every answer was right."));
        var acts = el("div", "tt-actions");
        acts.appendChild(btn("New quiz from the same cards", "btn", function () { var n = makeQuiz(cards, Number(cnt.input.value), dir.input.value); if (n) run(n, cards); }));
        stage.appendChild(acts); h.focus();
      }
      show(true);
    }
  }

  function initPlanner(host) {
    var form = el("form", "calc-form"); form.noValidate = true;
    var st = field("Start time", { value: "16:00" }), en = field("Finish by", { value: "19:00" });
    [st, en].forEach(function (f) { f.input.type = "time"; f.input.removeAttribute("inputmode"); });
    var g = el("div", "calc-grid2"); g.appendChild(st.wrap); g.appendChild(en.wrap); form.appendChild(g);
    var be = selectField("Take a break after", [["0", "No breaks"], ["25", "25 minutes of study"], ["45", "45 minutes of study"], ["50", "50 minutes of study"], ["60", "60 minutes of study"], ["90", "90 minutes of study"]], "50");
    var bl = field("Break length (minutes)", { value: "10" });
    var g2 = el("div", "calc-grid2"); g2.appendChild(be.wrap); g2.appendChild(bl.wrap); form.appendChild(g2);
    form.appendChild(el("p", "calc-hint", "List what you want to study and for how long. Higher priority tasks are scheduled first. Leave unused rows empty."));
    var t = rowTable([{ key: "name", label: "Task", kind: "text", placeholder: "e.g. Maths practice" }, { key: "min", label: "Minutes", placeholder: "e.g. 60" }, { key: "prio", label: "Priority", kind: "select", options: [["0", "High"], ["1", "Normal"], ["2", "Low"]], value: "1" }], 4, "Task", 12);
    form.appendChild(t.wrap);
    var box = resultBox(), out = el("div", "calc-plan"), actions = el("div", "tt-actions"), lastText = "";
    actions.appendChild(btn("Plan my day", "btn", null, "submit"));
    var copy = btn("Copy as text", "btn btn-outline", function () {
      if (!lastText) return;
      var done = function (m) { copy.textContent = m; setTimeout(function () { copy.textContent = "Copy as text"; }, 2000); };
      try { navigator.clipboard.writeText(lastText).then(function () { done("Copied"); }, function () { done("Copy failed"); }); } catch (e) { done("Copy failed"); }
    }); copy.hidden = true;
    var printB = btn("Print", "btn btn-outline", function () { window.print(); }); printB.hidden = true;
    actions.appendChild(copy); actions.appendChild(printB);
    actions.appendChild(btn("Reset", "btn btn-outline", function () { t.reset(); st.input.value = "16:00"; en.input.value = "19:00"; be.input.value = "50"; bl.input.value = "10"; [st, en, bl].forEach(function (f) { mark(f.input, false); }); clearBox(box); out.textContent = ""; copy.hidden = true; printB.hidden = true; lastText = ""; }));
    form.appendChild(actions); form.appendChild(box); form.appendChild(out);
    form.addEventListener("submit", function (e) {
      e.preventDefault(); out.textContent = ""; copy.hidden = true; printB.hidden = true;
      var errs = [], s = parseTime(st.input.value), f = parseTime(en.input.value), tasks = [];
      mark(st.input, false); mark(en.input, false);
      if (s === null) { errs.push("Enter a start time."); mark(st.input, true); }
      if (f === null) { errs.push("Enter a finish time."); mark(en.input, true); }
      if (s !== null && f !== null && f <= s) { errs.push("The finish time must be after the start time on the same day."); mark(en.input, true); }
      var every = Number(be.input.value), len = read(bl, "the break length", errs, { min: 1, max: 60 });
      if (len !== undefined && len !== Math.floor(len)) { errs.push("Use a whole number of minutes for the break length."); mark(bl.input, true); }
      t.rows.forEach(function (r, i) {
        var name = r.fields.name.input.value.trim(), raw = r.fields.min.input.value.trim();
        mark(r.fields.min.input, false);
        if (!name && raw === "") return;
        if (!name) { errs.push("Give task " + (i + 1) + " a name."); mark(r.fields.name.input, true); return; } else mark(r.fields.name.input, false);
        var m = read(r.fields.min, "the minutes for task " + (i + 1), errs, { min: 5, max: 720 });
        if (m !== undefined && m !== Math.floor(m)) { errs.push("Use a whole number of minutes for task " + (i + 1) + "."); mark(r.fields.min.input, true); m = undefined; }
        if (m !== undefined) tasks.push({ name: name, minutes: m, priority: Number(r.fields.prio.input.value) });
      });
      if (!errs.length && !tasks.length) errs.push("Enter at least one task with its minutes.");
      if (errs.length) return showErrors(box, errs);
      var plan = planDay(s, f, tasks, every, len), lines = ["Study plan for the day"];
      var notes = [];
      if (plan.unscheduled.length) notes.push({ text: "Not enough time for everything. Left out: " + plan.unscheduled.map(function (u) { return u.name + " (" + u.minutes + " min)"; }).join(", ") + ". Start earlier, finish later or trim a task.", cls: "calc-line" });
      showResult(box, "Study time: " + formatDuration(plan.studyMinutes * 60) + " · Breaks: " + formatDuration(plan.breakMinutes * 60), notes.concat([{ text: "Finishes at " + formatTime(plan.finish) + ", " + (f - plan.finish > 0 ? formatDuration((f - plan.finish) * 60) + " before your finish time." : "right at your finish time."), cls: "calc-hint" }]));
      var tbl = el("table", "calc-table"), hd = el("thead"), hr = el("tr"); tbl.appendChild(el("caption", "calc-cap", "Your plan"));
      ["Time", "What"].forEach(function (x) { var c = el("th", "", x); c.setAttribute("scope", "col"); hr.appendChild(c); }); hd.appendChild(hr); tbl.appendChild(hd);
      var body = el("tbody");
      plan.blocks.forEach(function (b) {
        var r = el("tr", b.type === "break" ? "calc-break" : ""), time = formatTime(b.start) + " to " + formatTime(b.end), what = b.type === "break" ? "Break (" + (b.end - b.start) + " min)" : b.name + " (" + (b.end - b.start) + " min)";
        var th = el("th", "", time); th.setAttribute("scope", "row"); r.appendChild(th); r.appendChild(el("td", "", what)); body.appendChild(r); lines.push(time + ": " + what);
      });
      tbl.appendChild(body); var w = el("div", "calc-scroll"); w.appendChild(tbl); out.appendChild(w);
      if (plan.unscheduled.length) lines.push("", "Left out: " + plan.unscheduled.map(function (u) { return u.name + " (" + u.minutes + " min)"; }).join(", "));
      lastText = lines.join("\n"); copy.hidden = false; printB.hidden = false; box.focus({ preventScroll: true });
    });
    host.textContent = ""; host.appendChild(form);
  }

  var hp = document.getElementById("pctApp"), hc = document.getElementById("cgpaApp"), hg = document.getElementById("gpaApp");
  if (hp) initPercentage(hp);
  if (hc) initCgpa(hc);
  if (hg) initGpa(hg);
  var ha = document.getElementById("avgApp"), ht = document.getElementById("ttApp"), hm = document.getElementById("pomoApp");
  if (ha) initAverage(ha);
  if (ht) initTimetable(ht);
  if (hm) initPomodoro(hm);
  var hw = document.getElementById("wcApp"), hr = document.getElementById("rtApp");
  if (hw) initWordCounter(hw);
  if (hr) initReadingTime(hr);
  var hf = document.getElementById("fcApp"), hq = document.getElementById("qmApp"), hpl = document.getElementById("dpApp");
  if (hf) initFlashcards(hf);
  if (hq) initQuizMaker(hq);
  if (hpl) initPlanner(hpl);
})(typeof window !== "undefined" ? window : this);
