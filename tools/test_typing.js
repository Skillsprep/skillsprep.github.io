// Tests for the typing speed test (js/typing.js) and its built page. Expected values are worked out by hand.
"use strict";
const assert = require("assert");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const t = require("../js/typing.js");
let errors = 0;
const test = (name, fn) => { try { fn(); } catch (e) { console.error(`[Error] typing: ${name}: ${e.message}`); errors++; } };
const seeded = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const words = (s) => (s.match(/\S+/g) || []).length;

test("scoring: 60 seconds, perfect typing", () => {
  const target = "abcde fghij klmno";
  const s = t.score(target, "abcde fghij klmno", 60000);
  assert.deepStrictEqual(s, { typed: 17, correct: 17, incorrect: 0, accuracy: 100, wpm: 3.4, grossWpm: 3.4 }); // 17 / 5 = 3.4 words in 1 minute
});

test("scoring: mistakes lower accuracy and speed, gross speed counts them", () => {
  const s = t.score("the quick brown fox", "the quack brown fix", 30000);
  assert.strictEqual(s.typed, 19);
  assert.strictEqual(s.correct, 17); // u->a and o->i are wrong
  assert.strictEqual(s.incorrect, 2);
  assert.strictEqual(s.accuracy, 89.5); // 17 / 19
  assert.strictEqual(s.wpm, 6.8); // 17 / 5 words in half a minute = 6.8
  assert.strictEqual(s.grossWpm, 7.6); // 19 / 5 / 0.5
});

test("scoring: nothing typed, no time, and extra text", () => {
  assert.deepStrictEqual(t.score("abc", "", 10000), { typed: 0, correct: 0, incorrect: 0, accuracy: 0, wpm: 0, grossWpm: 0 });
  assert.strictEqual(t.score("abc", "abc", 0).wpm, 0);
  assert.strictEqual(t.score("abc", "abcdef", 60000).typed, 3); // cannot type past the end of the text
  assert.strictEqual(t.score("abc", null, 1000).typed, 0);
});

test("scoring: a space typed for a letter is a mistake", () => {
  const s = t.score("a b", "a  ", 60000);
  assert.strictEqual(s.correct, 2);
  assert.strictEqual(s.incorrect, 1);
});

for (const level of t.LEVELS) {
  test(`passages: ${level} is clean ASCII with no stray spaces, no duplicates`, () => {
    const list = t.TEXT[level];
    assert.ok(list.length >= 30, "needs at least 30 passages, has " + list.length);
    assert.strictEqual(new Set(list).size, list.length, "duplicate passage");
    list.forEach((p) => {
      assert.ok(/^[\x20-\x7e]+$/.test(p), "non-ASCII or control character in: " + p);
      assert.ok(p === p.trim() && !/ {2}/.test(p), "stray space in: " + p);
    });
  });
  test(`passages: ${level} features match the difficulty`, () => {
    const all = t.TEXT[level].join(" ");
    if (level === "easy") assert.ok(/^[a-z ]+$/.test(all), "easy text must be lowercase letters and spaces only");
    if (level === "medium") assert.ok(/[A-Z]/.test(all) && /[.,]/.test(all) && !/\d/.test(all), "medium text: capitals and punctuation, no digits");
    if (level === "hard") assert.ok(/\d/.test(all) && /[(){}\[\];:<>=%$#]/.test(all), "hard text: digits and symbols");
  });
  for (const seconds of t.DURATIONS) {
    test(`makeText ${level} ${seconds}s is long enough and never repeats a passage back to back`, () => {
      for (let seed = 1; seed <= 20; seed++) {
        const text = t.makeText(level, seconds, seeded(seed));
        assert.ok(words(text) >= Math.ceil(seconds / 60 * t.MAX_WPM), `${words(text)} words`);
        assert.ok(/^[\x20-\x7e]+$/.test(text) && !/ {2}/.test(text) && text === text.trim());
        // each sentence is placed whole; check that no passage is immediately followed by itself
        t.TEXT[level].forEach((p) => assert.ok(!text.includes(p + " " + p), "back-to-back repeat: " + p));
      }
    });
  }
}

test("makeText is random but reproducible with a seed", () => {
  assert.strictEqual(t.makeText("medium", 60, seeded(7)), t.makeText("medium", 60, seeded(7)));
  assert.notStrictEqual(t.makeText("medium", 60, seeded(7)), t.makeText("medium", 60, seeded(8)));
  assert.ok(t.makeText("nonsense", 30, seeded(1)).length > 0); // unknown level falls back to medium
});

test("history is validated when read back", () => {
  const good = { t: 1760000000000, seconds: 60, level: "easy", wpm: 40.5, accuracy: 96, correct: 200, incorrect: 8 };
  const raw = { history: [good, null, "x", { ...good, level: "insane" }, { ...good, seconds: 45 }, { ...good, wpm: -1 }, { ...good, wpm: "abc" }, { ...good, accuracy: 101 }, { ...good, t: "later" }] };
  assert.deepStrictEqual(t.cleanHistory(raw), [good]);
  assert.deepStrictEqual(t.cleanHistory(null), []);
  assert.deepStrictEqual(t.cleanHistory({ history: "nope" }), []);
  const many = { history: Array.from({ length: 80 }, (_, i) => ({ ...good, t: good.t + i })) };
  const kept = t.cleanHistory(many);
  assert.strictEqual(kept.length, t.MAX_HISTORY);
  assert.strictEqual(kept[kept.length - 1].t, good.t + 79); // newest are kept
});

test("best result is per length and difficulty", () => {
  const h = [{ seconds: 60, level: "easy", wpm: 30 }, { seconds: 60, level: "easy", wpm: 42.5 }, { seconds: 30, level: "easy", wpm: 99 }, { seconds: 60, level: "hard", wpm: 50 }];
  assert.strictEqual(t.bestWpm(h, 60, "easy"), 42.5);
  assert.strictEqual(t.bestWpm(h, 180, "easy"), null);
});

test("duration labels", () => {
  assert.deepStrictEqual(t.DURATIONS.map(t.durationLabel), ["30 seconds", "1 minute", "3 minutes", "5 minutes"]);
});

test("page script makes no network calls and inserts no HTML; storage uses only its own key", () => {
  const src = fs.readFileSync(path.join(ROOT, "js/typing.js"), "utf8").replace(/\/\/.*$/gm, "");
  ["fetch(", "XMLHttpRequest", "sendBeacon", "WebSocket", "innerHTML", "outerHTML", "insertAdjacentHTML", "eval(", "new Function", "document.write", "document.cookie", "sessionStorage", "indexedDB"].forEach((bad) => assert.ok(!src.includes(bad), "js/typing.js contains " + bad));
  const keys = [...src.matchAll(/localStorage\.(?:get|set|remove)Item\(\s*([^,)]+)/g)].map((m) => m[1].trim());
  assert.ok(keys.length > 0 && keys.every((k) => k === "KEY"), "unexpected storage key: " + keys.join(", "));
  assert.strictEqual(t.KEY, "sp-typing:v1");
});

test("built page has the app container, script, duration text and no ad or tag manager scripts", () => {
  const f = path.join(ROOT, "typing-test/index.html");
  if (!fs.existsSync(f)) throw new Error("typing-test/index.html not built; run node tools/build.js first");
  const h = fs.readFileSync(f, "utf8");
  assert.ok(/id="typingApp"/.test(h) && h.includes('src="../js/typing.js"'));
  ["30 seconds", "60 seconds", "3 minutes", "5 minutes"].forEach((d) => assert.ok(h.includes(d), "page text should mention " + d));
  ["googlesyndication", "googletagmanager", "adsbygoogle", "gtag("].forEach((bad) => assert.ok(!h.includes(bad), "page contains " + bad));
});

if (errors) { console.error(`${errors} typing test(s) failed`); process.exit(1); }
console.log("Typing test checks passed.");
