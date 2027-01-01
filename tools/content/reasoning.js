// Logical reasoning practice sets. Same shape as aptitude.json; the correct answer is placed at a rotating position.
// Every answer is recomputed from the question's own numbers or relationships by tools/test_reasoning.js.
let n = 0;
const Q = (slug, q, right, wrong, why) => {
  const pos = (n * 3 + slug.length) % 4; n++;
  const options = wrong.slice(); options.splice(pos, 0, right);
  return { id: `${slug}-${n}`, q, options, answer: pos, why };
};
const set = (slug, qs) => { n = 0; return qs.map((x) => Q(slug, ...x)); };

const SERIES = "number-series", CODING = "coding-decoding", BLOOD = "blood-relations", DIR = "direction-sense", CLOCK = "clocks-and-calendars";

module.exports = [
  {
    slug: SERIES, section: "Logical reasoning", name: "Number Series",
    description: "Number series questions for placements: spot arithmetic, geometric, square, cube and alternating patterns, with the rule explained.",
    intro: "Number series questions show a list of numbers that follow a hidden rule and ask for the next or the missing term. Find the rule from the differences or ratios, test it on every pair, then apply it once more.",
    formulas: [
      "Arithmetic series: each term adds the same difference d, so term n = a + (n − 1)d.",
      "Geometric series: each term is multiplied by the same ratio r, so term n = a × r^(n − 1).",
      "Squares are 1, 4, 9, 16, 25 and cubes are 1, 8, 27, 64, 125. When the gaps keep growing, test n² ± k and n³ ± k.",
      "If the differences are not constant, take the differences of the differences (second differences), as in 2, 6, 12, 20, 30.",
      "For two interleaved series, read every second term on its own.",
      "Primes are 2, 3, 5, 7, 11, 13, 17. In a Fibonacci series each term is the sum of the two before it."
    ],
    example: { question: "Find the next term: 2, 5, 10, 17, 26, ?", steps: ["The differences are 3, 5, 7, 9, so they grow by 2 each time.", "The next difference is 11.", "26 + 11 = 37. (Each term is a square plus 1: 1 + 1, 4 + 1, 9 + 1, 16 + 1, 25 + 1, 36 + 1.)"] },
    mistakes: [
      "Checking only the first gap. Test your rule on every pair of terms before choosing an answer.",
      "Missing an alternating series. If the gaps look random, split the terms into odd and even positions.",
      "Assuming a Fibonacci pattern whenever terms grow quickly. Check that each term really is the sum of the previous two.",
      "Not checking the answer. Run the rule from the first term to the one you chose."
    ],
    questions: set(SERIES, [
      ["What comes next: 7, 12, 17, 22, 27, ?", "32", ["31", "33", "34"], "The difference is 5 each time, so 27 + 5 = 32."],
      ["What comes next: 4, 12, 36, 108, ?", "324", ["216", "432", "320"], "Each term is 3 times the one before: 108 × 3 = 324."],
      ["What comes next: 2, 6, 12, 20, 30, ?", "42", ["40", "44", "48"], "The differences are 4, 6, 8, 10, so the next is 12. 30 + 12 = 42. (The terms are 1×2, 2×3, 3×4, 4×5, 5×6, 6×7.)"],
      ["What comes next: 1, 1, 2, 3, 5, 8, 13, ?", "21", ["20", "24", "26"], "Each term is the sum of the previous two: 8 + 13 = 21."],
      ["What comes next: 100, 91, 82, 73, ?", "64", ["63", "65", "54"], "Subtract 9 each time: 73 − 9 = 64."],
      ["What comes next: 1, 2, 6, 24, 120, ?", "720", ["240", "600", "840"], "The multipliers are 2, 3, 4, 5, so the next is 6: 120 × 6 = 720. (These are factorials.)"],
      ["What comes next: 2, 3, 5, 7, 11, 13, ?", "17", ["15", "19", "21"], "These are the prime numbers in order. The prime after 13 is 17."],
      ["What comes next: 1, 8, 27, 64, 125, ?", "216", ["196", "206", "343"], "These are cubes: 1³, 2³, 3³, 4³, 5³. The next is 6³ = 216."],
      ["Find the missing term: 3, 8, 15, 24, ?, 48", "35", ["32", "36", "40"], "Each term is a square minus 1: 2² − 1, 3² − 1, 4² − 1, 5² − 1, so the missing term is 6² − 1 = 35, and 7² − 1 = 48 fits."],
      ["What comes next: 2, 4, 3, 9, 4, 16, ?", "5", ["6", "25", "20"], "Read alternate terms. The first series is 2, 3, 4, which goes up by 1, and the second is 4, 9, 16, the squares of 2, 3, 4. The next term belongs to the first series: 5."]
    ])
  },
  {
    slug: CODING, section: "Logical reasoning", name: "Coding and Decoding",
    description: "Coding-decoding questions for placements: letter shifts, reversed alphabets, letter values and word reversal, with each rule shown.",
    intro: "Coding and decoding questions give a word and its code, and ask you to code a new word the same way. Work out the rule from the example, check it on every letter, then apply it to the new word.",
    formulas: [
      "Letter positions: A = 1, B = 2, … Z = 26. Write the positions down to check a shift.",
      "Fixed shift: every letter moves the same number of places, for example +1 turns C into D. After Z, count on from A.",
      "Mirror alphabet: A↔Z, B↔Y, C↔X, so a letter at position p becomes the letter at position 27 − p.",
      "Position values: add or list the positions of the letters, so BAD is 2, 1, 4 and its sum is 7.",
      "Increasing shift: the first letter moves 1 place, the second 2 places, the third 3 places, and so on.",
      "Always find the rule from the given pair first, then apply the same rule, letter by letter, to the new word."
    ],
    example: { question: "If TABLE is coded as UBCMF, how is CHAIR coded?", steps: ["Compare letter by letter: T→U, A→B, B→C, L→M, E→F.", "Every letter moves one place forward.", "C→D, H→I, A→B, I→J, R→S, so CHAIR is coded as DIBJS."] },
    mistakes: [
      "Guessing the rule from one letter. Check every letter of the example before you use the rule.",
      "Forgetting to wrap round. After Z comes A, so Y moved 3 places forward is B.",
      "Mixing up the mirror alphabet (A↔Z) with reversing the word. They are different rules.",
      "Counting positions in your head. Write A = 1 up to the letters you need."
    ],
    questions: set(CODING, [
      ["If CAT is coded as DBU, how is DOG coded?", "EPH", ["EPI", "DPH", "FPH"], "Each letter moves 1 place forward: D→E, O→P, G→H, so DOG is EPH."],
      ["If every letter moves 2 places forward, how is PLAN coded?", "RNCP", ["QMBO", "RNCO", "SODQ"], "P→R, L→N, A→C, N→P, so PLAN is RNCP."],
      ["In a code, A is written as Z, B as Y, C as X and so on. How is LOVE written?", "OLEV", ["MPWF", "OLVE", "PMFW"], "A letter at position p becomes the letter at position 27 − p. L (12) → O (15), O (15) → L (12), V (22) → E (5), E (5) → V (22), so LOVE is OLEV."],
      ["If A = 1, B = 2, C = 3 and so on, what is the sum of the values of the letters in FACE?", "15", ["14", "16", "18"], "F = 6, A = 1, C = 3, E = 5, and 6 + 1 + 3 + 5 = 15."],
      ["If PLANET is written as TENALP, how is MOUSE written?", "ESUOM", ["MOUES", "ESUMO", "OMSUE"], "The word is written backwards. Reading MOUSE from the end gives E, S, U, O, M."],
      ["In a code, MAN is written as NCQ. How is ROW written in the same code?", "SQZ", ["SQY", "TQZ", "SRZ"], "The first letter moves 1 place, the second 2 and the third 3. In MAN: M+1 = N, A+2 = C, N+3 = Q. So R+1 = S, O+2 = Q, W+3 = Z."],
      ["In a code, BOOK is written as CPPL. How is PEN written?", "QFO", ["QFN", "OFM", "PFO"], "Each letter moves 1 place forward: P→Q, E→F, N→O."],
      ["In a code, each letter is replaced by the letter 3 places before it. How is HELLO coded?", "EBIIL", ["KHOOR", "EBIIM", "FCJJM"], "H→E, E→B, L→I, L→I, O→L, so HELLO is EBIIL."],
      ["If every letter moves 1 place forward, how is ZOO coded?", "APP", ["AOO", "ZPP", "BPP"], "Z is followed by A, then O→P and O→P, so ZOO is APP."],
      ["If CODE is written as 3 15 4 5, how is BAG written?", "2 1 7", ["2 1 8", "1 2 7", "3 1 7"], "Each letter is replaced by its position in the alphabet. B = 2, A = 1, G = 7."]
    ])
  },
  {
    slug: BLOOD, section: "Logical reasoning", name: "Blood Relations",
    description: "Blood relation questions for placements: father, mother, brother, uncle, cousin and in-law puzzles solved with a family tree.",
    intro: "Blood relation questions describe how people in a family are connected and ask how two of them are related. Draw a small family tree, mark who is male and who is female, and read the relationship off the tree.",
    formulas: [
      "Draw a family tree: use a square for a male and a circle for a female, join a married couple with =, and put children below their parents.",
      "Your father's or mother's brother is your uncle, and their sister is your aunt.",
      "The children of your uncle or aunt are your cousins.",
      "Your brother's or sister's son is your nephew, and their daughter is your niece.",
      "Your spouse's parents are your parents-in-law, and your spouse's brother or sister is your brother-in-law or sister-in-law.",
      "Start with the person named last in the statement and work back to the person you are asked about."
    ],
    example: { question: "Pointing to a man, Asha says, 'He is the son of my father's only sister.' How is the man related to Asha?", steps: ["Asha's father's sister is Asha's aunt.", "The aunt's son is a child of Asha's aunt.", "The children of an aunt are cousins, so the man is Asha's cousin."] },
    mistakes: [
      "Assuming a gender the question does not give. Words such as cousin and sibling do not tell you the gender, so use only what the question states.",
      "Missing the word 'only'. 'My mother's only brother' means there is exactly one brother, so the person is a known uncle.",
      "Mixing up 'the son of my father' (my brother, or me) with 'the son of my uncle' (my cousin).",
      "Solving it in your head. Even a quick sketch of the tree catches most slips."
    ],
    questions: set(BLOOD, [
      ["Pointing to a man, Rita says, 'He is the son of my mother's only brother.' How is the man related to Rita?", "Cousin", ["Brother", "Nephew", "Uncle"], "Rita's mother's brother is Rita's uncle. His son is a child of her uncle, so the man is Rita's cousin."],
      ["A is the brother of B. B is the sister of C. C is the father of D. How is A related to D?", "Uncle", ["Father", "Cousin", "Brother"], "A, B and C are brothers and sister. C is D's father, so A is D's father's brother, which makes him D's uncle."],
      ["A woman says to a boy, 'Your mother is the only daughter of my mother.' How is the woman related to the boy?", "Mother", ["Aunt", "Grandmother", "Sister"], "The only daughter of the woman's mother is the woman herself. So the boy's mother is the woman."],
      ["Pointing to a photograph, a man says, 'I have no brother or sister, but that man's father is my father's son.' Whose photograph is it?", "His son", ["His father", "Himself", "His nephew"], "The man has no brother or sister, so 'my father's son' is the man himself. The person in the photograph has the man as his father, so it is the man's son."],
      ["P is the father of Q. R is the mother of P. S is the husband of R. How is S related to Q?", "Grandfather", ["Father", "Uncle", "Great-grandfather"], "R is P's mother and S is R's husband, so S is P's father. P is Q's father, so S is Q's grandfather."],
      ["Anil's wife is the sister of Bimal. How is Bimal related to Anil?", "Brother-in-law", ["Brother", "Uncle", "Son-in-law"], "Bimal is the brother of Anil's wife, which makes him Anil's brother-in-law."],
      ["Pointing to a girl, Kiran, a man, says, 'She is the daughter of my mother's only son.' How is the girl related to Kiran?", "Daughter", ["Niece", "Sister", "Cousin"], "Kiran's mother's only son is Kiran himself. So the girl is Kiran's daughter."],
      ["A is the mother of B. B is the sister of C. C is the son of D. How is D related to A?", "Husband", ["Brother", "Father", "Son"], "B and C are sister and brother, so A, their mother, is also C's mother. D is C's other parent, which makes D A's husband."],
      ["Pointing to a lady, a man says, 'She is the daughter of my father's father's only son.' How is the lady related to the man?", "Sister", ["Cousin", "Aunt", "Niece"], "My father's father's only son is my father. His daughter is my sister."],
      ["A is B's brother. C is A's father. D is C's father. E is B's son. How is D related to E?", "Great-grandfather", ["Grandfather", "Father", "Uncle"], "D is the father of C, C is the father of A and B, and B is E's parent. That is three generations above E, so D is E's great-grandfather."]
    ])
  },
  {
    slug: DIR, section: "Logical reasoning", name: "Direction Sense",
    description: "Direction sense questions for placements: turns, distances and compass directions, solved by drawing the path on a grid.",
    intro: "Direction sense questions describe a person walking and turning, and ask how far they are from the start or which way they face. Draw the path on a grid with north at the top and follow each turn carefully.",
    formulas: [
      "Draw the path on a grid with north at the top, east on the right, south at the bottom and west on the left.",
      "A right turn changes north to east, east to south, south to west and west to north. A left turn does the opposite.",
      "If the final position is x units east or west and y units north or south of the start, the straight-line distance is √(x² + y²).",
      "Common right-angled triples are (3, 4, 5), (5, 12, 13) and (8, 15, 17).",
      "Measure the facing direction in degrees clockwise from north: N = 0°, E = 90°, S = 180°, W = 270°.",
      "Distances in opposite directions cancel, so subtract them. Distances at right angles combine using the distance formula."
    ],
    example: { question: "Ravi walks 4 km north, turns right and walks 3 km. How far is he from the start?", steps: ["Turning right from north means facing east.", "He is now 3 km east and 4 km north of the start.", "Distance = √(3² + 4²) = √25 = 5 km."] },
    mistakes: [
      "Turning the wrong way. A right turn when facing south leaves you facing west, not east.",
      "Confusing the direction you are facing with the direction of the start from where you are.",
      "Adding distances that point in opposite directions. Subtract them instead.",
      "Skipping the sketch. Even a rough grid shows the final position at once."
    ],
    questions: set(DIR, [
      ["Ravi walks 5 km north, turns right and walks 3 km, then turns right and walks 5 km. How far is he from the starting point, and in which direction?", "3 km east", ["3 km west", "5 km east", "8 km east"], "North 5, east 3, south 5. The north and south parts cancel, so he is 3 km east of the start."],
      ["Asha walks 8 km west, turns left and walks 6 km. How far is she from the start?", "10 km", ["14 km", "2 km", "12 km"], "Left of west is south. She is 8 km west and 6 km south, so the distance is √(8² + 6²) = 10 km."],
      ["A man faces north. He turns right, then right again, then left. Which direction does he face now?", "East", ["North", "South", "West"], "North → right → east → right → south → left → east."],
      ["Sam walks 10 m south, turns left and walks 15 m, then turns left and walks 10 m. In which direction is he from the start?", "East", ["West", "North", "South"], "Facing south, a left turn leads east. After 15 m east, a left turn leads north for 10 m, which cancels the south walk. He is 15 m east of the start."],
      ["A boy walks 3 km east, then 4 km north, then 3 km west. How far is he from the start?", "4 km", ["10 km", "3 km", "5 km"], "The east and west walks cancel, so he is only 4 km north of the start."],
      ["Priya walks 12 km north and then 5 km east. What is the shortest distance back to the start?", "13 km", ["17 km", "7 km", "11 km"], "The distance is √(12² + 5²) = √169 = 13 km."],
      ["A man faces east. He turns left, walks 4 km, turns left and walks 6 km, then turns left and walks 4 km. How far is he from the start, and in which direction?", "6 km west", ["6 km east", "4 km west", "10 km west"], "East → left → north: 4 km. Then left → west: 6 km. Then left → south: 4 km. The north and south walks cancel, leaving 6 km west."],
      ["At sunrise, Kiran stands facing the sun. In which direction is his right hand pointing?", "South", ["North", "East", "West"], "The sun rises in the east, so Kiran faces east. Facing east, his right hand points south."],
      ["Tara faces south-west. She turns 90° clockwise. Which direction does she face now?", "North-west", ["North-east", "South-east", "South-west"], "South-west is 225° clockwise from north. Adding 90° gives 315°, which is north-west."],
      ["From a point P, Raj walks 6 km south, then 8 km east, then 6 km north. How far is he from P, and in which direction?", "8 km east", ["8 km west", "6 km east", "14 km east"], "The south and north walks cancel, so he is only 8 km east of P."]
    ])
  },
  {
    slug: CLOCK, section: "Logical reasoning", name: "Clocks and Calendars",
    description: "Clock and calendar questions for placements: angle between the hands, overlap times, odd days and the day of the week for a date.",
    intro: "Clock questions ask for the angle between the hands or the time they meet. Calendar questions ask for the day of the week on a date. Both come down to a few fixed rules for how the hands move and how days of the week repeat.",
    formulas: [
      "In one minute the minute hand moves 6° and the hour hand moves 0.5°.",
      "Angle between the hands at h hours and m minutes = |30h − 5.5m|. If this is more than 180°, subtract it from 360°.",
      "The hands overlap 11 times in 12 hours, and point in opposite directions 11 times in 12 hours.",
      "An ordinary year has 365 days (1 odd day) and a leap year has 366 days (2 odd days). Odd days are the days left over after taking away whole weeks.",
      "A year is a leap year if it is divisible by 4, but a century year must be divisible by 400. So 1900 was not a leap year and 2000 was.",
      "A century counted from the start of a year ending in 01, such as 1801 to 1900, has 5 odd days. Two centuries have 3, three have 1 and four have 0."
    ],
    example: { question: "What is the angle between the hands of a clock at 3:30?", steps: ["Use |30h − 5.5m| with h = 3 and m = 30.", "30 × 3 = 90 and 5.5 × 30 = 165.", "|90 − 165| = 75°."] },
    mistakes: [
      "Forgetting that the hour hand moves between the hour marks. At 3:30 it is halfway between 3 and 4, not on 3.",
      "Giving the larger angle. If the result is more than 180°, subtract it from 360° to get the angle between the hands.",
      "Treating every century year as a leap year. Only those divisible by 400 are.",
      "Counting both the first and the last day when finding the days between two dates."
    ],
    questions: set(CLOCK, [
      ["What is the angle between the hour hand and the minute hand at 3:30?", "75°", ["60°", "90°", "105°"], "|30 × 3 − 5.5 × 30| = |90 − 165| = 75°."],
      ["What is the angle between the hands of a clock at 9:00?", "90°", ["60°", "120°", "180°"], "|30 × 9 − 0| = 270°, and 360° − 270° = 90°."],
      ["What is the angle between the hands of a clock at 2:20?", "50°", ["40°", "60°", "70°"], "|30 × 2 − 5.5 × 20| = |60 − 110| = 50°."],
      ["What is the angle between the hands of a clock at 12:15?", "82.5°", ["90°", "75°", "85°"], "|30 × 12 − 5.5 × 15| = |360 − 82.5| = 277.5°, and 360° − 277.5° = 82.5°."],
      ["After how many minutes past 4 o'clock do the two hands first overlap?", "21 9/11 minutes", ["20 minutes", "22 minutes", "21 1/11 minutes"], "At 4:00 the hour hand is 120° ahead. The minute hand gains 5.5° a minute, so it needs 120 ÷ 5.5 = 240/11 = 21 9/11 minutes."],
      ["How many odd days are there in the 100 years from 1 January 1801 to 31 December 1900?", "5", ["0", "3", "6"], "The century year 1900 is not a leap year, so these 100 years have 24 leap years and 76 ordinary years. Odd days = 24 × 2 + 76 × 1 = 124, and 124 leaves a remainder of 5 when divided by 7."],
      ["If 1 January 2027 is a Friday, what day of the week is 31 December 2027?", "Friday", ["Thursday", "Saturday", "Sunday"], "2027 is not a leap year, so it has 365 days. 31 December is the 365th day, which is 364 days after 1 January. 364 = 52 weeks, so the day is the same: Friday."],
      ["Which day of the week was 15 August 1947?", "Friday", ["Thursday", "Saturday", "Sunday"], "Counting the odd days from a known date gives Friday for 15 August 1947."],
      ["How many leap years are there from 1901 to 2000, both years included?", "25", ["24", "23", "26"], "The leap years are 1904, 1908, … 1996, which is 24 years, and 2000, which is divisible by 400. That makes 25."],
      ["A watch loses 2 minutes every hour. It is set right at 8:00 AM. What time does it show when the real time is 8:00 PM the same day?", "7:36 PM", ["7:38 PM", "8:24 PM", "7:24 PM"], "In 12 hours the watch loses 12 × 2 = 24 minutes. It shows 8:00 PM − 24 minutes = 7:36 PM."]
    ])
  }
];
