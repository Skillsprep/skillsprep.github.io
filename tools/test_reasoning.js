// Recomputes every logical-reasoning answer independently of the answer key:
// series from their rule (and the rule must reproduce the terms shown), codes by applying the rule, relationships on a family tree,
// directions by walking a grid, clock and calendar answers by arithmetic and the Date object.
"use strict";
const assert = require("assert");
const topics = require("./content/reasoning.js");
const T = Object.fromEntries(topics.map((t) => [t.slug, t]));
const sum = (a) => a.reduce((x, y) => x + y, 0);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const wrap = (p) => ((p % 26) + 26) % 26;

/* ---------- number series ---------- */
const primes = (k) => { const out = []; for (let x = 2; out.length < k; x++) if (out.every((p) => x % p)) out.push(x); return out; };
const fib = (k) => { const out = [1, 1]; while (out.length < k) out.push(out[out.length - 1] + out[out.length - 2]); return out; };
const fact = (k) => (k < 2 ? 1 : k * fact(k - 1));
// Each rule gives term i (1-based). The terms shown in the question must equal the rule, and the answer is the rule's next term.
const RULES = [
  (i) => 7 + 5 * (i - 1),
  (i) => 4 * 3 ** (i - 1),
  (i) => i * (i + 1),
  (i) => fib(i)[i - 1],
  (i) => 100 - 9 * (i - 1),
  (i) => fact(i),
  (i) => primes(i)[i - 1],
  (i) => i ** 3,
  (i) => (i + 1) ** 2 - 1,
  (i) => (i % 2 ? (i + 3) / 2 : (i / 2 + 1) ** 2)
];
const series = T["number-series"].questions.map((q, k) => {
  const shown = q.q.split(": ")[1].split(",").map((s) => s.trim());
  const rule = RULES[k];
  let want = null;
  shown.forEach((s, i) => {
    if (s === "?") want = rule(i + 1);
    else assert.strictEqual(Number(s), rule(i + 1), `${q.id}: rule does not reproduce term ${i + 1}`);
  });
  if (want === null) want = rule(shown.length + 1);
  return String(want);
});

/* ---------- coding and decoding ---------- */
const shift = (w, k) => [...w].map((c) => A[wrap(A.indexOf(c) + k)]).join("");
const mirror = (w) => [...w].map((c) => A[25 - A.indexOf(c)]).join("");
const grow = (w) => [...w].map((c, i) => A[wrap(A.indexOf(c) + i + 1)]).join("");
assert.strictEqual(shift("CAT", 1), "DBU"); assert.strictEqual(shift("BOOK", 1), "CPPL"); assert.strictEqual(grow("MAN"), "NCQ"); assert.strictEqual(shift("TABLE", 1), "UBCMF");
assert.strictEqual(mirror("AZ"), "ZA"); assert.strictEqual([..."PLANET"].reverse().join(""), "TENALP");
const pos = (w) => [...w].map((c) => A.indexOf(c) + 1);
assert.deepStrictEqual(pos("CODE"), [3, 15, 4, 5]);
const coding = [shift("DOG", 1), shift("PLAN", 2), mirror("LOVE"), String(sum(pos("FACE"))), [..."MOUSE"].reverse().join(""), grow("ROW"), shift("PEN", 1), shift("HELLO", -3), shift("ZOO", 1), pos("BAG").join(" ")];

/* ---------- blood relations: a tiny family tree and a relation finder ---------- */
function Tree() {
  const people = {}, t = {
    add(name, gender) { people[name] = { gender, parents: [], spouse: null }; return t; },
    child(name, ...parents) { people[name].parents = parents; return t; },
    marry(a, b) { people[a].spouse = b; people[b].spouse = a; return t; },
    people
  };
  return t;
}
function relation(tree, a, b) { // "a is the ___ of b"
  const P = tree.people, m = (x) => P[x].gender === "m";
  const parents = (x) => P[x].parents, kids = (x) => Object.keys(P).filter((y) => P[y].parents.includes(x));
  const sibs = (x) => Object.keys(P).filter((y) => y !== x && P[y].parents.some((p) => P[x].parents.includes(p)));
  const up = (x, n) => (n === 0 ? [x] : parents(x).flatMap((p) => up(p, n - 1)));
  const pick = (male, female) => (m(a) ? male : female);
  if (parents(b).includes(a)) return pick("father", "mother");
  if (parents(a).includes(b)) return pick("son", "daughter");
  if (P[b].spouse === a) return pick("husband", "wife");
  if (sibs(b).includes(a)) return pick("brother", "sister");
  if (up(b, 2).includes(a)) return pick("grandfather", "grandmother");
  if (up(b, 3).includes(a)) return pick("great-grandfather", "great-grandmother");
  if (up(a, 2).includes(b)) return pick("grandson", "granddaughter");
  if (parents(b).some((p) => sibs(p).includes(a))) return pick("uncle", "aunt");
  if (parents(a).some((p) => sibs(p).includes(b))) return pick("nephew", "niece");
  if (parents(a).some((p) => parents(b).some((q) => sibs(p).includes(q)))) return "cousin";
  const sp = P[b].spouse;
  if (sp && sibs(sp).includes(a)) return pick("brother-in-law", "sister-in-law");
  throw new Error(`no relation found for ${a} of ${b}`);
}
const cap = (s) => s.replace(/^./, (c) => c.toUpperCase());
const blood = [];
{ // 1 Rita; the man is the son of her mother's only brother
  const t = Tree().add("Rita", "f").add("Mother", "f").add("Uncle", "m").add("Man", "m").add("GP", "m").child("Rita", "Mother").child("Mother", "GP").child("Uncle", "GP").child("Man", "Uncle");
  assert.strictEqual(Object.keys(t.people).filter((x) => t.people[x].gender === "m" && t.people[x].parents.includes("GP")).length, 1, "only brother");
  blood.push(cap(relation(t, "Man", "Rita")));
}
{ // 2 A brother of B, B sister of C, C father of D
  const t = Tree().add("A", "m").add("B", "f").add("C", "m").add("D", "m").add("Par", "m").child("A", "Par").child("B", "Par").child("C", "Par").child("D", "C");
  blood.push(cap(relation(t, "A", "D")));
}
{ // 3 the woman's mother's only daughter is the boy's mother, so the woman is that daughter
  const t = Tree().add("Woman", "f").add("WM", "f").add("Boy", "m").child("Woman", "WM").child("Boy", "Woman");
  blood.push(cap(relation(t, "Woman", "Boy")));
}
{ // 4 no siblings; that man's father is my father's son = me, so the photo shows my son
  const t = Tree().add("Me", "m").add("MyFather", "m").add("Photo", "m").child("Me", "MyFather").child("Photo", "Me");
  assert.strictEqual(Object.keys(t.people).filter((x) => t.people[x].parents.includes("MyFather")).length, 1, "no siblings");
  blood.push("His " + relation(t, "Photo", "Me"));
}
{ // 5 P father of Q, R mother of P, S husband of R
  const t = Tree().add("P", "m").add("Q", "m").add("R", "f").add("S", "m").marry("R", "S").child("P", "R", "S").child("Q", "P");
  blood.push(cap(relation(t, "S", "Q")));
}
{ // 6 Anil's wife is Bimal's sister
  const t = Tree().add("Anil", "m").add("Wife", "f").add("Bimal", "m").add("Par", "m").marry("Anil", "Wife").child("Wife", "Par").child("Bimal", "Par");
  blood.push(cap(relation(t, "Bimal", "Anil")));
}
{ // 7 Kiran (male) is his mother's only son; the girl is his daughter
  const t = Tree().add("Kiran", "m").add("KMother", "f").add("Girl", "f").child("Kiran", "KMother").child("Girl", "Kiran");
  blood.push(cap(relation(t, "Girl", "Kiran")));
}
{ // 8 A mother of B and C; D is the other parent of C
  const t = Tree().add("A", "f").add("D", "m").add("B", "f").add("C", "m").marry("A", "D").child("B", "A", "D").child("C", "A", "D");
  blood.push(cap(relation(t, "D", "A")));
}
{ // 9 the lady is the daughter of my father's father's only son
  const t = Tree().add("GF", "m").add("Dad", "m").add("Man", "m").add("Lady", "f").child("Dad", "GF").child("Man", "Dad").child("Lady", "Dad");
  assert.strictEqual(Object.keys(t.people).filter((x) => t.people[x].parents.includes("GF")).length, 1, "only son");
  blood.push(cap(relation(t, "Lady", "Man")));
}
{ // 10 A brother of B, C father of A, D father of C, E son of B
  const t = Tree().add("D", "m").add("C", "m").add("A", "m").add("B", "f").add("E", "m").child("C", "D").child("A", "C").child("B", "C").child("E", "B");
  blood.push(cap(relation(t, "D", "E")));
}

/* ---------- direction sense: walk on a grid ---------- */
const HEAD = { N: [0, 1], E: [1, 0], S: [0, -1], W: [-1, 0] }, ORDER = ["N", "E", "S", "W"];
function walk(start, moves) {
  let h = ORDER.indexOf(start), x = 0, y = 0;
  moves.forEach((mv) => {
    if (mv === "R") h = (h + 1) % 4; else if (mv === "L") h = (h + 3) % 4;
    else if (typeof mv === "string") { h = ORDER.indexOf(mv[0]); x += HEAD[mv[0]][0] * Number(mv.slice(1)); y += HEAD[mv[0]][1] * Number(mv.slice(1)); } // absolute move such as "N5"
    else { x += HEAD[ORDER[h]][0] * mv; y += HEAD[ORDER[h]][1] * mv; }
  });
  return { x, y, facing: ORDER[h] };
}
const NAME = { N: "north", E: "east", S: "south", W: "west" };
const dist = (p) => { const d = Math.sqrt(p.x * p.x + p.y * p.y); assert.ok(Number.isInteger(d), "distance should be a whole number"); return d; };
const axis = (p) => { assert.ok(p.x === 0 || p.y === 0, "final position should be on an axis"); return p.x > 0 ? "east" : p.x < 0 ? "west" : p.y > 0 ? "north" : "south"; };
const D = [];
{ const p = walk("N", [5, "R", 3, "R", 5]); D.push(`${dist(p)} km ${axis(p)}`); }
{ const p = walk("W", [8, "L", 6]); D.push(`${dist(p)} km`); }
{ D.push(cap(NAME[walk("N", ["R", "R", "L"]).facing])); }
{ const p = walk("S", [10, "L", 15, "L", 10]); D.push(cap(axis(p))); }
{ const p = walk("N", ["E3", "N4", "W3"]); D.push(`${dist(p)} km`); }
{ const p = walk("N", [12, "R", 5]); D.push(`${dist(p)} km`); }
{ const p = walk("E", ["L", 4, "L", 6, "L", 4]); D.push(`${dist(p)} km ${axis(p)}`); }
{ D.push(cap(NAME[ORDER[(ORDER.indexOf("E") + 1) % 4]])); } // facing east, the right hand points south
{ const deg = (225 + 90) % 360, names = { 0: "North", 45: "North-east", 90: "East", 135: "South-east", 180: "South", 225: "South-west", 270: "West", 315: "North-west" }; D.push(names[deg]); }
{ const p = walk("N", ["S6", "E8", "N6"]); D.push(`${dist(p)} km ${axis(p)}`); }

/* ---------- clocks and calendars ---------- */
const angle = (h, m) => { const a = Math.abs(30 * (h % 12) - 5.5 * m); return a > 180 ? 360 - a : a; };
const fr = (n, d) => { const g = gcd(n, d); return [n / g, d / g]; };
const overlap = (h) => { const [n, d] = fr(h * 30 * 2, 11); const w = Math.floor(n / d), r = n - w * d; return r ? `${w} ${r}/${d} minutes` : `${w} minutes`; }; // 30h degrees ahead, closing 5.5 deg/min
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const oddDays = (years, startYear) => sum(Array.from({ length: years }, (_, i) => (isLeap(startYear + i) ? 2 : 1))) % 7;
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const dayOf = (y, m, d) => DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
const watch = () => { const lost = 12 * 2; const shownMin = 8 * 60 + 12 * 60 - lost; const h = Math.floor(shownMin / 60) % 12 || 12, mm = shownMin % 60; return `${h}:${String(mm).padStart(2, "0")} ${shownMin >= 12 * 60 ? "PM" : "AM"}`; };
const deg = (x) => `${x}°`;
const clocks = [deg(angle(3, 30)), deg(angle(9, 0)), deg(angle(2, 20)), deg(angle(12, 15)), overlap(4), String(oddDays(100, 1801)),
  dayOf(2027, 12, 31), dayOf(1947, 8, 15), String(Array.from({ length: 100 }, (_, i) => 1901 + i).filter(isLeap).length), watch()];
assert.strictEqual(dayOf(2027, 1, 1), "Friday", "the 1 January 2027 given in the question");
assert.strictEqual(oddDays(100, 1601), 5); assert.strictEqual(oddDays(200, 1601), 3); assert.strictEqual(oddDays(300, 1601), 1); assert.strictEqual(oddDays(400, 1601), 0); // the rule on the page
assert.strictEqual(oddDays(100, 1901), 6, "1901 to 2000 ends with the leap year 2000, so it is not a 5-odd-day century");

/* ---------- compare with the answer keys ---------- */
const EXPECT = { "number-series": series, "coding-decoding": coding, "blood-relations": blood, "direction-sense": D, "clocks-and-calendars": clocks };
assert.deepStrictEqual(topics.map((t) => t.slug), Object.keys(EXPECT), "topic list");
const ids = new Set();
let count = 0;
for (const t of topics) {
  assert.strictEqual(t.questions.length, EXPECT[t.slug].length, t.slug + ": question count");
  assert.ok(t.section === "Logical reasoning", t.slug + ": section");
  assert.ok(/: /.test(t.description) && t.description.length <= 165, t.slug + ": description needs 'topic: detail' and at most 165 characters");
  assert.ok(t.intro && t.formulas.length >= 5 && t.mistakes.length >= 3 && t.example.steps.length >= 2, t.slug + ": page text");
  t.questions.forEach((q, i) => {
    assert.ok(!ids.has(q.id), q.id + ": duplicate id"); ids.add(q.id);
    assert.strictEqual(q.options.length, 4, q.id + ": needs 4 options");
    assert.strictEqual(new Set(q.options).size, 4, q.id + ": duplicate options");
    assert.ok(q.why && q.q, q.id + ": missing text");
    assert.strictEqual(q.options[q.answer], EXPECT[t.slug][i], `${q.id}: computed "${EXPECT[t.slug][i]}", key is "${q.options[q.answer]}"`);
    assert.ok(q.options.filter((o) => o === EXPECT[t.slug][i]).length === 1, q.id + ": the computed answer must appear exactly once");
    count++;
  });
}
const per = [0, 0, 0, 0]; topics.forEach((t) => t.questions.forEach((q) => per[q.answer]++));
assert.ok(Math.max(...per) / count <= 0.3, "answer position is spread: " + per);
console.log(`Reasoning answers verified (${count} questions, ${topics.length} topics).`);
