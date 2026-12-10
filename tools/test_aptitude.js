// Recomputes every aptitude answer from the numbers in the question, independently of the answer key.
"use strict";
const assert = require("assert");
const topics = require("./content/aptitude.json");
const gcd = (a, b) => (b ? gcd(b, a % b) : a), lcm = (a, b) => a / gcd(a, b) * b;
const f = (n) => (n < 2 ? 1 : n * f(n - 1)), C = (n, r) => f(n) / f(r) / f(n - r);
const fr = (n, d) => { const g = gcd(n, d); return `${n / g}/${d / g}`; };
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const sum = (a) => a.reduce((x, y) => x + y, 0);
const first = (from, test) => { for (let x = from; x < 1e6; x++) if (test(x)) return x; throw new Error("no solution"); };
const near = (a, b) => Math.abs(a - b) < 1e-9;
const dice = range(1, 6).flatMap((a) => range(1, 6).map((b) => a + b));
const coins = (n) => range(0, 2 ** n - 1).map((m) => m.toString(2).split("1").length - 1);
const perms = (s) => (s.length < 2 ? [s] : [...s].flatMap((c, i) => perms(s.slice(0, i) + s.slice(i + 1)).map((p) => c + p)));
function alternate(a, b) { const total = lcm(a, b); let done = 0, day = 0; for (;;) { const r = total / (day % 2 ? b : a); if (done + r >= total) return day + (total - done) / r; done += r; day++; } }

// Each entry must produce the NUMBER or exact STRING the correct option states.
const EXPECT = {
  "percentages": [0.35 * 480, 432 / 600 * 100, (920 - 800) / 800 * 100, 25000 * 108 / 100, (100 - 100 * 1.2 * 0.8).toFixed(0) + "% decrease", (125 - 100) / 125 * 100, 96 * 100 / 40, 1200 * 100 / 10, 390 * 100 / 130, (178 + 22) * 100 / 40],
  "profit-and-loss": [100 / 500 * 100, (800 - 680) / 800 * 100, 720 * 100 / 120, 1250 * 112 / 100, 2000 * 90 * 95 / 10000, 450 * 100 / 90 * 1.2, (12 - 10) / 10 * 100, (140 * 75 / 100 - 100) + "% profit", (990 * 100 / 110 + 990 * 100 / 90 - 1980) / 2000 * 100 + "% loss", (20 / 4 - 20 / 6) / (20 / 6) * 100],
  "ratio-and-proportion": [720 * 5 / 12, "8 : 12 : 15", 3 * 36 / 4, 480 * 5 / 12, 5 * first(1, (x) => (5 * x - 1600) % 3 === 0 && 4 * x - 2 * (5 * x - 1600) / 3 === 1600), first(0, (w) => (20 + w) === 40 * 2), 3 * first(1, (x) => (3 * x + 8) * 3 === (5 * x + 8) * 2), 9 * 12 / 4, Math.sqrt(9 * 16), 14000 * (20000 * 12) / (20000 * 12 + 30000 * 6)],
  "time-and-work": [1 / (1 / 12 + 1 / 24), 1 / (1 / 10 - 1 / 15), 6 * 12 / 9, fr(60 - 6 * (3 + 2), 60), 14 * 3 / 2, 1 / (1 / 6 - 1 / 8), 1 / (1 / 10 + 1 / 15 + 1 / 30), 15 * 8 * 20 / (20 * 6), 12 / (1 - 5 / 15), alternate(8, 12)],
  "speed-time-distance": [72 * 1000 / 3600, 150 / 2.5, 180 / (54 / 3.6), 500 / (90 / 3.6), 2 / (1 / 40 + 1 / 60), 540 / (60 + 48), 45 / (12 + 3), 10 / (5 / 4 - 1), 200 / (10 - 8), (120 + 130) / ((72 - 54) / 3.6)],
  "averages": [sum([12, 18, 24, 30, 36]) / 5, sum(range(1, 20)) / 20, 5 * 27 - 4 * 25, 11 * 34 - 10 * 32, 31 * 16 - 30 * 15, (20 * 60 + 30 * 70) / 50, 21 * 3, first(2, (x) => (x % 2 === 0) && sum([0, 2, 4, 6, 8, 10].map((d) => x - d)) / 6 === 25), 65 + 8 * 2.5, 6 * 49 + 6 * 52 - 11 * 50],
  "simple-and-compound-interest": [5000 * 8 * 3 / 100, 10000 * 121 / 100 - 10000, 6000 + 6000 * 5 * 4 / 100, 100 / 8, (8000 * 1.05 ** 2 - 8000) - 8000 * 5 * 2 / 100, 8000 * 1.05 ** 2 - 8000, 900 * 100 / (6 * 3), 5000 * 1.2 ** 3, 900 / (4000 * 7.5 / 100), (6500 - 5600) / 3 / (5600 - 2 * 300) * 100],
  "number-systems": [Number(7n ** 95n % 10n), lcm(lcm(12, 18), 30), gcd(84, 126), 2 ** 10 % 7, sum(range(1, 50)), range(1, 360).filter((d) => 360 % d === 0).length, [2728, 2718, 2738, 2748].filter((n) => n % 11 === 0).join(), /0*$/.exec(range(1, 100).reduce((p, n) => p * BigInt(n), 1n).toString())[0].length, 2160 / 12, 9999 - (9999 % 88)],
  "permutations-and-combinations": [new Set(perms("DELHI")).size, new Set(perms("LEVEL")).size, C(8, 3), C(12, 2), 5 * 4 * 3, C(5, 2) * C(4, 2), new Set(perms("ABCDEF").map((p) => { const i = p.indexOf("A"); return p.slice(i) + p.slice(0, i); })).size, C(8, 2) - 8, perms("EQUATION").filter((p) => /[AEIOU]{5}/.test(p)).length, range(111, 666).filter((n) => /^[1-6]{3}$/.test(n) && n % 2 === 0).length],
  "probability": [fr(2, 6), fr(4, 52), fr(coins(2).filter((h) => h >= 1).length, 4), fr(dice.filter((t) => t === 7).length, 36), fr(3, 8), fr(4 * 3, 10 * 9), fr(13 + 4 - 1, 52), fr(coins(3).filter((h) => h === 2).length, 8), fr(6 - 1 * 2, 6), fr(range(1, 30).filter((n) => n % 3 === 0 || n % 5 === 0).length, 30)],
};
const num = (s) => { const t = s.replace(/[₹,%]/g, "").replace("9½", "9.5").replace(/ [a-z/]+$/i, ""); return Number(t); };
const matches = (opt, want) => (typeof want === "number" ? near(num(opt), want) : opt === want);

assert.deepStrictEqual(topics.map((t) => t.slug), Object.keys(EXPECT), "topic list");
let n = 0;
for (const t of topics) {
  assert.strictEqual(t.questions.length, EXPECT[t.slug].length, t.slug + ": question count");
  t.questions.forEach((q, i) => {
    assert.strictEqual(q.options.length, 4, q.id + ": needs 4 options");
    assert.strictEqual(new Set(q.options).size, 4, q.id + ": duplicate options");
    assert.ok(q.why && q.q, q.id + ": missing text");
    const hits = q.options.map((o, j) => (matches(o, EXPECT[t.slug][i]) ? j : -1)).filter((j) => j >= 0);
    assert.deepStrictEqual(hits, [q.answer], `${q.id}: computed ${EXPECT[t.slug][i]}, key is "${q.options[q.answer]}"`);
    n++;
  });
}
console.log(`Aptitude answers verified (${n} questions, ${topics.length} topics).`);
