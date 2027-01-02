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

// parseList and stats
eq("parseList mixed separators", JSON.stringify(C.parseList("1, 2;3\n4  5").values), "[1,2,3,4,5]");
eq("parseList bad tokens", JSON.stringify(C.parseList("1 x 2 1,200a").bad), '["x","200a"]');
eq("parseList empty", C.parseList("  ").values.length, 0);
let st = C.stats([72, 85, 90, 64, 85]);
near("mean", st.mean, 79.2); near("median odd", st.median, 85); eq("mode", JSON.stringify(st.modes), "[85]"); near("range", st.range, 26); near("sum", st.sum, 396);
near("median even", C.stats([1, 2, 3, 10]).median, 2.5);
eq("no mode when nothing repeats", C.stats([1, 2, 3]).modes.length, 0);
eq("multi mode", JSON.stringify(C.stats([1, 1, 2, 2, 3]).modes), "[1,2]");
near("population sd", C.stats([2, 4, 4, 4, 5, 5, 7, 9]).sdPopulation, 2);
near("sample sd", C.stats([2, 4, 4, 4, 5, 5, 7, 9]).sdSample, Math.sqrt(32 / 7));
eq("single value sample sd", C.stats([5]).sdSample, null);
eq("empty stats", C.stats([]), null);
near("negative numbers mean", C.stats([-4, 4, -2]).mean, -2 / 3);
near("weighted average example", C.weighted([{ value: 80, weight: 20 }, { value: 70, weight: 30 }, { value: 90, weight: 50 }]).value, 82);

// timetable allocation: hand-checked cases and properties
eq("alloc 5:3:2 of 10", JSON.stringify(C.allocateBlocks([{ weight: 5 }, { weight: 3 }, { weight: 2 }], 10)), "[5,3,2]");
eq("alloc 5:3:2 of 14", JSON.stringify(C.allocateBlocks([{ weight: 5 }, { weight: 3 }, { weight: 2 }], 14)), "[7,4,3]");
eq("alloc too few blocks", JSON.stringify(C.allocateBlocks([{ weight: 1 }, { weight: 1 }, { weight: 1 }], 2)), "[1,1,0]");
eq("alloc each at least one", C.allocateBlocks([{ weight: 5 }, { weight: 1 }], 3).every((x) => x >= 1), true);
eq("alloc zero blocks", C.allocateBlocks([{ weight: 1 }], 0), null);
eq("alloc no subjects", C.allocateBlocks([], 4), null);
eq("alloc zero weights", C.allocateBlocks([{ weight: 0 }], 4), null);
let seed = 12345; const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
for (let i = 0; i < 400; i++) {
  const n = 1 + rnd(8), subs = Array.from({ length: n }, () => ({ name: "s", weight: 1 + rnd(5) })), nd = 1 + rnd(7), bm = rnd(2) ? 60 : 30, hpd = bm === 60 ? 1 + rnd(8) : (1 + rnd(16)) / 2;
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].slice(0, nd), tt = C.timetable(subs, days, hpd, bm);
  if (!tt) { fail(`timetable null for ${n} subjects, ${nd} days, ${hpd} h, ${bm} min`); break; }
  const total = nd * hpd * 60 / bm;
  if (tt.totalBlocks !== total || tt.totals.reduce((a, b) => a + b, 0) !== total) { fail("timetable total blocks wrong"); break; }
  if (tt.days.length !== nd || !tt.days.every((d) => d.sessions.reduce((a, x) => a + x.blocks, 0) === tt.perDay)) { fail("a day does not hold exactly perDay sessions"); break; }
  const per = subs.map(() => 0); tt.days.forEach((d) => d.sessions.forEach((x) => { per[x.subject] += x.blocks; }));
  if (JSON.stringify(per) !== JSON.stringify(tt.totals)) { fail("sessions do not add up to the allocation"); break; }
  if (total >= n && tt.totals.some((x) => x < 1)) { fail("a subject got nothing although there was room"); break; }
  const w = subs.map((s) => s.weight);
  if (subs.some((a, x) => subs.some((b, y) => w[x] > w[y] && tt.totals[x] < tt.totals[y]))) { fail("a higher priority got less time than a lower one"); break; }
  const spread = tt.totals.map((v, k) => Math.abs(v - total * w[k] / w.reduce((a, b) => a + b, 0)));
  if (total >= n && Math.max.apply(null, spread) > 1.0001 + (n > 1 ? 0 : 0)) { fail("allocation strays more than one session from the proportional share"); break; }
  if (tt.days.some((d) => d.sessions.some((x, k) => k && d.sessions[k - 1].subject === x.subject))) { fail("adjacent sessions of the same subject were not merged"); break; }
}
eq("half hours need 30-minute sessions", C.timetable([{ weight: 1 }], ["Mon"], 1.5, 60), null);
eq("no days", C.timetable([{ weight: 1 }], [], 2, 60), null);
eq("blocksText hour", C.blocksText(2, 60), "2 h"); eq("blocksText half", C.blocksText(3, 30), "1 h 30 min"); eq("blocksText minutes", C.blocksText(1, 30), "30 min");

// Pomodoro
eq("defaults", JSON.stringify(C.pomoConfig({})), JSON.stringify({ focus: 25, short: 5, long: 15, cycles: 4 }));
eq("config strings", C.pomoConfig({ focus: "50", short: "10", long: "20", cycles: "3" }).focus, 50);
eq("config rejects 0", C.pomoConfig({ focus: 0 }).focus, 25);
eq("config rejects decimals", C.pomoConfig({ short: 2.5 }).short, 5);
eq("config rejects too big", C.pomoConfig({ cycles: 20 }).cycles, 4);
const cf = C.pomoConfig({});
eq("short break after 1st focus", C.nextPhase("focus", 1, cf), "short");
eq("long break after 4th focus", C.nextPhase("focus", 4, cf), "long");
eq("short after 5th", C.nextPhase("focus", 5, cf), "short");
eq("long after 8th", C.nextPhase("focus", 8, cf), "long");
eq("focus after short break", C.nextPhase("short", 1, cf), "focus");
eq("focus after long break", C.nextPhase("long", 4, cf), "focus");
eq("phase ms", C.phaseMs("focus", cf), 1500000); eq("long ms", C.phaseMs("long", cf), 900000);
eq("clock 25:00", C.clockText(1500000), "25:00"); eq("clock rounds up", C.clockText(1), "00:01"); eq("clock zero", C.clockText(0), "00:00"); eq("clock negative", C.clockText(-50), "00:00"); eq("clock 1:05", C.clockText(65000), "01:05"); eq("clock 100 min", C.clockText(6000000), "100:00");

// word counter and reading time
const wc = (t) => C.countText(t);
eq("empty text", JSON.stringify(wc("")), JSON.stringify({ words: 0, characters: 0, charactersNoSpaces: 0, sentences: 0, paragraphs: 0 }));
eq("whitespace only has no words", wc("  \n \t ").words, 0);
eq("whitespace only counts characters", wc("  \n \t ").characters, 6);
eq("whitespace only has no characters without spaces", wc("  \n \t ").charactersNoSpaces, 0);
eq("two words", wc("Hello,   world!").words, 2);
eq("hyphen and apostrophe are one word each", wc("well-known don't").words, 2);
eq("number with a decimal point is one word", wc("pi is 3.14").words, 3);
eq("lone dashes are not words", wc("a — b – c").words, 3);
eq("three sentences", wc("Hello. World! How?").sentences, 3);
eq("no end punctuation is one sentence", wc("No end punctuation here").sentences, 1);
eq("ellipsis and ?! end one sentence each", wc("Wait... what?! Really.").sentences, 3);
eq("closing quote after the full stop", wc('He said "Stop." Then left.').sentences, 2);
eq("sentences without words", wc("... ?!").sentences, 0);
eq("paragraphs split on blank lines", wc("a\n\nb\n\n\nc").paragraphs, 3);
eq("windows line breaks", wc("a\r\n\r\nb").paragraphs, 2);
eq("single line break is the same paragraph", wc("a\nb").paragraphs, 1);
eq("emoji is one character", wc("\u{1F600}").characters, 1);
eq("characters without spaces", wc("a b\tc\nd").charactersNoSpaces, 4);
eq("counts without null", wc(null).words, 0);
eq("duration 0", C.formatDuration(0), "0 sec"); eq("duration 59", C.formatDuration(59), "59 sec"); eq("duration 60", C.formatDuration(60), "1 min"); eq("duration 126", C.formatDuration(126), "2 min 6 sec");
eq("duration hour", C.formatDuration(3725), "1 h 2 min"); eq("duration exact hours", C.formatDuration(7200), "2 h"); eq("duration negative", C.formatDuration(-5), "");
near("238 words in a minute", C.readingSeconds(238, 238), 60); near("1500 words at 238", C.readingSeconds(1500, 238), 1500 * 60 / 238, 1e-9);
eq("zero speed", C.readingSeconds(100, 0), null);

// flashcards: parsing
const pc = (t) => C.parseCards(t);
eq("pipe", JSON.stringify(pc("Term | Meaning").cards), '[{"front":"Term","back":"Meaning"}]');
eq("colon", pc("Term: Meaning").cards[0].back, "Meaning");
eq("spaced dash", pc("Term - Meaning").cards[0].front, "Term");
eq("en dash", pc("Term \u2013 Meaning").cards[0].back, "Meaning");
eq("tab", pc("Term\tMeaning").cards[0].back, "Meaning");
eq("equals", pc("E = mc2").cards[0].front, "E");
eq("pipe beats colon", pc("Ratio: part to part | Compares parts").cards[0].front, "Ratio: part to part");
eq("earliest separator wins", pc("Mitosis: cell division - stage").cards[0].back, "cell division - stage");
eq("hyphenated term is not a separator", pc("well-known - famous").cards[0].front, "well-known");
eq("blank lines skipped", pc("\n\na | b\n\n").cards.length, 1);
eq("windows line breaks", pc("a | b\r\nc | d").cards.length, 2);
eq("no separator is bad", pc("just words").bad.length, 1);
eq("empty side is bad", pc("term |").bad.length, 1);
eq("empty front is bad", pc("| meaning").bad.length, 1);
eq("bad line number", pc("a | b\nbad\nc | d").bad[0].line, 2);
eq("too long side is bad", pc("a | " + "x".repeat(301)).bad.length, 1);
eq("limit 200", pc(Array.from({ length: 201 }, (_, i) => `t${i} | m${i}`).join("\n")).tooMany, true);
eq("exactly 200 is fine", pc(Array.from({ length: 200 }, (_, i) => `t${i} | m${i}`).join("\n")).tooMany, false);
eq("empty input", pc("").cards.length, 0); eq("null input", pc(null).cards.length, 0);
// shuffle and quiz properties with a seeded generator
const lcg = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
for (let k = 0; k < 200; k++) {
  const r = lcg(k + 1), arr = Array.from({ length: 1 + (k % 12) }, (_, i) => i), sh = C.shuffle(arr, r);
  if (JSON.stringify(sh.slice().sort((a, b) => a - b)) !== JSON.stringify(arr)) { fail("shuffle is not a permutation"); break; }
}
eq("shuffle leaves the input alone", JSON.stringify((() => { const a = [1, 2, 3]; C.shuffle(a, lcg(3)); return a; })()), "[1,2,3]");
const deck = (n, dup) => Array.from({ length: n }, (_, i) => ({ front: "T" + i, back: dup && i % 3 === 0 ? "Same" : "M" + i }));
for (let k = 0; k < 300; k++) {
  const n = 4 + (k % 9), cards = deck(n, k % 2 === 0), dir = k % 3 === 0 ? "meaning" : "term", want = 1 + (k % 15), qz = C.makeQuiz(cards, want, dir, lcg(k + 7));
  const askKey = (c) => (dir === "meaning" ? c.back : c.front).toLowerCase(), seenAsk = {}, pool = cards.filter((c) => (seenAsk[askKey(c)] ? false : (seenAsk[askKey(c)] = true))); // one card per prompt
  const distinctAnswers = new Set(pool.map((c) => (dir === "meaning" ? c.front : c.back).toLowerCase())).size;
  if (distinctAnswers < 4) { if (qz !== null) { fail("quiz built without 4 different answers"); break; } continue; }
  if (!qz) { fail("quiz not built although there are 4 different answers"); break; }
  const prompts = new Set();
  for (const q of qz) {
    const card = cards.find((c) => (dir === "meaning" ? c.back : c.front) === q.prompt && q.options[q.answer] === (dir === "meaning" ? c.front : c.back));
    if (!card) { fail("a question's right option does not belong to its prompt"); break; }
    if (q.options.length !== 4 || new Set(q.options.map((o) => o.toLowerCase())).size !== 4) { fail("options are not 4 different texts"); break; }
    if (prompts.has(q.prompt)) { fail("the same prompt was asked twice"); break; }
    prompts.add(q.prompt);
  }
  if (qz.length > want || qz.length < 1) { fail("wrong number of questions"); break; }
}
eq("three cards are too few", C.makeQuiz(deck(3), 5, "term"), null);
eq("same answers are too few", C.makeQuiz([{ front: "a", back: "x" }, { front: "b", back: "x" }, { front: "c", back: "x" }, { front: "d", back: "x" }, { front: "e", back: "y" }], 5, "term"), null);
eq("questions capped at the number of cards", C.makeQuiz(deck(5), 999, "term", lcg(1)).length, 5);
// planner
eq("parse 09:30", C.parseTime("09:30"), 570); eq("parse 9:05", C.parseTime("9:05"), 545); eq("parse 24:00", C.parseTime("24:00"), null); eq("parse 12:60", C.parseTime("12:60"), null); eq("parse empty", C.parseTime(""), null); eq("parse text", C.parseTime("noon"), null);
eq("12-hour midnight", C.formatTime(0), "12:00 AM"); eq("12-hour noon", C.formatTime(720), "12:00 PM"); eq("12-hour afternoon", C.formatTime(785), "1:05 PM"); eq("12-hour last minute", C.formatTime(1439), "11:59 PM"); eq("12-hour morning", C.formatTime(570), "9:30 AM");
{
  const P = C.planDay(960, 1140, [{ name: "Maths", minutes: 60, priority: 0 }, { name: "Physics", minutes: 45, priority: 1 }, { name: "English", minutes: 30, priority: 2 }], 50, 10);
  eq("example schedule", P.blocks.map((b) => `${b.start}-${b.end}${b.type === "break" ? "B" : b.name[0]}`).join(" "), "960-1010M 1010-1020B 1020-1030M 1030-1070P 1070-1080B 1080-1085P 1085-1115E");
  eq("example totals", `${P.studyMinutes}/${P.breakMinutes}/${P.finish}`, "135/20/1115");
}
eq("priority beats the listed order", C.planDay(0, 600, [{ name: "Low", minutes: 30, priority: 2 }, { name: "High", minutes: 30, priority: 0 }], 0, 5).blocks[0].name, "High");
eq("same priority keeps the order", C.planDay(0, 600, [{ name: "B", minutes: 30, priority: 1 }, { name: "A", minutes: 30, priority: 1 }], 0, 5).blocks[0].name, "B");
eq("no breaks when breakEvery is 0", C.planDay(0, 600, [{ name: "A", minutes: 200, priority: 1 }], 0, 10).blocks.length, 1);
eq("no break when the work ends exactly", C.planDay(0, 600, [{ name: "A", minutes: 50, priority: 1 }], 50, 10).blocks.length, 1);
eq("overflow is reported", JSON.stringify(C.planDay(0, 60, [{ name: "A", minutes: 100, priority: 1 }], 0, 10).unscheduled), '[{"name":"A","minutes":40}]');
{ const P = C.planDay(0, 55, [{ name: "A", minutes: 100, priority: 1 }], 50, 10);
  eq("no break squeezed into the last minutes", P.blocks.length, 1); eq("the rest is left out", JSON.stringify(P.unscheduled), '[{"name":"A","minutes":50}]'); }
{ const P = C.planDay(0, 61, [{ name: "A", minutes: 100, priority: 1 }], 50, 10);
  eq("a break that leaves one minute of study is kept", P.blocks.map((b) => b.type[0] + b.end).join(" "), "s50 b60 s61"); }
for (let k = 0; k < 500; k++) {
  const r = lcg(k + 99), pick = (n) => Math.floor(r() * n), start = pick(600), end = start + 30 + pick(500), every = [0, 25, 45, 50, 60][pick(5)], len = 1 + pick(20);
  const tasks = Array.from({ length: 1 + pick(5) }, (_, i) => ({ name: "T" + i, minutes: 5 + pick(120), priority: pick(3) }));
  const P = C.planDay(start, end, tasks, every, len), want = tasks.reduce((a, t) => a + t.minutes, 0);
  let cur = start, ok = true, since = 0;
  P.blocks.forEach((b, i) => {
    if (b.start !== cur || b.end <= b.start || b.end > end) ok = false;
    cur = b.end;
    if (b.type === "study") { since += b.end - b.start; if (every && since > every) ok = false; } else { if (b.end - b.start !== len || (every && since !== every)) ok = false; since = 0; if (i === P.blocks.length - 1) ok = false; if (!P.blocks[i + 1] || P.blocks[i + 1].type !== "study") ok = false; }
  });
  if (!ok) { fail(`plan ${k} has a gap, overlap, overrun, wrong break spacing or trailing break`); break; }
  if (P.studyMinutes + P.unscheduled.reduce((a, u) => a + u.minutes, 0) !== want) { fail(`plan ${k} loses study minutes`); break; }
  if (P.blocks.filter((b) => b.type === "study").reduce((a, b) => a + b.end - b.start, 0) !== P.studyMinutes) { fail(`plan ${k} study total is wrong`); break; }
  const prios = []; P.blocks.forEach((b) => { if (b.type === "study") { const t = tasks.find((x) => x.name === b.name); if (!prios.length || prios[prios.length - 1] !== t.priority) prios.push(t.priority); } });
  if (prios.some((p, i) => i && p < prios[i - 1])) { fail(`plan ${k} does not follow the priority order`); break; }
  if (P.unscheduled.length && end - P.finish > (every ? len : 0)) { fail(`plan ${k} left work out although more than a break of time remained`); break; }
}

// worked examples shown on the pages are the same numbers as the hand-calculated ones above
const text = (slug) => JSON.stringify(CALCS.find((c) => c.slug === slug).examples);
["72%", "= 30.", "25%", "2,300", "1,700"].forEach((t) => { if (!text("percentage-calculator").includes(t)) fail("percentage example missing " + t); });
["8.47", "127", "8.39", "771.8", "79.7%"].forEach((t) => { if (!text("cgpa-calculator").includes(t)) fail("cgpa example missing " + t); });
["3.53", "42.3", "3.25"].forEach((t) => { if (!text("gpa-calculator").includes(t)) fail("gpa example missing " + t); });
["79.2", "median is 85", "26", "82", "8,200"].forEach((t) => { if (!text("average-calculator").includes(t)) fail("average example missing " + t); });
["\"5\"", "50%", "Mathematics 1 h, Physics 1 h"].forEach((t) => { if (!text("study-timetable-generator").includes(t)) fail("timetable example missing " + t); });
// the sample text was counted by hand: 22 words, 121 characters (22 of them spaces or line breaks), 3 sentences, 2 paragraphs
const wcEx = JSON.stringify(CALCS.find((c) => c.slug === "word-counter").examples);
["[\"Words\",\"22\"]", "[\"Characters\",\"121\"]", "[\"Characters without spaces\",\"99\"]", "[\"Sentences\",\"3\"]", "[\"Paragraphs\",\"2\"]"].forEach((t) => { if (!wcEx.includes(t)) fail("word counter example missing " + t); });
["6 min 18 sec", "11 min 32 sec", "650"].forEach((t) => { if (!text("reading-time-calculator").includes(t)) fail("reading time example missing " + t); });
["Supply", "Equilibrium", "quantity supplied equals the quantity demanded"].forEach((t) => { if (!text("flashcard-generator").includes(t)) fail("flashcard example missing " + t); });
["5 questions", "4 options"].forEach((t) => { if (!text("quiz-generator").includes(t)) fail("quiz example missing " + t); });
["4:00 PM to 4:50 PM", "Maths practice (50 min)", "2 h 15 min of study", "20 min of breaks", "6:35 PM"].forEach((t) => { if (!text("daily-study-planner").includes(t)) fail("planner example missing " + t); });
["130 minutes", "2 hours 10 minutes"].forEach((t) => { if (!text("pomodoro-timer").includes(t)) fail("pomodoro example missing " + t); });

// source safety: no network, no unsafe HTML, nothing stored
const src = fs.readFileSync(path.join(root, "js/calc.js"), "utf8");
[/fetch\(/, /XMLHttpRequest/, /sendBeacon/, /innerHTML/, /outerHTML/, /insertAdjacentHTML/, /document\.write/, /\beval\(/, /new Function/, /localStorage/, /sessionStorage/, /indexedDB/, /document\.cookie/].forEach((re) => { if (re.test(src)) fail("js/calc.js must not use " + re); });

if (/btn-ghost/.test(src)) fail("js/calc.js must not use btn-ghost: it is white text for dark heroes and is invisible on cards");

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
console.log("Calculator checks passed (maths, edge cases, worked examples, source safety, 12 pages).");
