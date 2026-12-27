// Calculator pages: prose, formulas and worked examples.
// Every number in a worked example is produced here by the same functions the page uses (js/calc.js),
// and tools/test_calc.js checks each one against a hand-calculated value.
const C = require("../../js/calc.js");
const f = (n, d) => C.formatNumber(n, d);

// ---- worked examples (inputs are the only hand-typed numbers) ----
const pct = {
  marks: C.percentage("whatPercent", 432, 600),
  of: C.percentage("of", 20, 150),
  change: C.percentage("change", 80, 100),
  up: C.percentage("increase", 15, 2000),
  down: C.percentage("decrease", 15, 2000)
};
const SGPA_ROWS = [["Mathematics", 4, 9], ["Physics", 4, 8], ["Chemistry", 3, 7], ["English", 2, 10], ["Workshop lab", 2, 9]];
const sg = C.sgpa(SGPA_ROWS.map((r) => ({ credits: r[1], point: r[2] })));
const SEMS = [[1, 8.2, 22], [2, 8.6, 24], [3, 7.9, 22], [4, 8.8, 24]];
const cg = C.cgpa(SEMS.map((s) => ({ sgpa: s[1], credits: s[2] })));
const cgSimple = C.cgpa(SEMS.map((s) => ({ sgpa: s[1], credits: null })));
const GPA_ROWS = [["Calculus", 3, "A"], ["Data structures", 4, "B+"], ["Psychology", 3, "A-"], ["Technical writing", 2, "B"]];
const gp = C.gpa(GPA_ROWS.map((r) => ({ credits: r[1], grade: r[2] })), 4.0);
const cum = C.cumulativeGpa(3.2, 60, gp.value, gp.credits);

const table = (head, rows) => ({ head, rows });

module.exports = [
  {
    slug: "percentage-calculator",
    name: "Percentage calculator",
    short: "Percent of a number, marks percentage, increase, decrease and change.",
    appId: "pctApp",
    title: "Percentage Calculator: Marks, Increase and Change",
    description: "Free percentage calculator for students: X% of a number, marks percentage, percentage change, increase and decrease, with the working shown.",
    h1: "Percentage Calculator",
    intro: "Work out marks percentage, discounts, increases and percentage change. Pick what you want to find, enter two numbers and the working is shown under the answer.",
    howTo: [
      "Choose what you want to find from the first list, for example \"X is what percent of Y?\".",
      "Type the two numbers. Commas are fine, so 1,20,000 and 120000 mean the same.",
      "Press Calculate. The answer and the working appear below the button.",
      "Press Reset to clear both numbers and start again."
    ],
    formulas: [
      ["X% of Y", "X × Y ÷ 100"],
      ["X is what percent of Y", "(X ÷ Y) × 100"],
      ["Percentage change from X to Y", "((Y − X) ÷ |X|) × 100"],
      ["Increase Y by X%", "Y × (1 + X ÷ 100)"],
      ["Decrease Y by X%", "Y × (1 − X ÷ 100)"]
    ],
    examples: [
      { title: "Marks percentage", text: `You scored 432 out of 600. ${pct.marks.working}, so your percentage is ${f(pct.marks.value)}%.` },
      { title: "Percent of a number", text: `${pct.of.working}. So 20% of 150 is ${f(pct.of.value)}.` },
      { title: "Percentage change", text: `A value goes from 80 to 100. ${pct.change.working}. That is an increase of ${f(pct.change.value)}%.` },
      { title: "Increase and decrease", text: `A course fee of 2000 raised by 15% becomes ${f(pct.up.value)}. The same fee reduced by 15% becomes ${f(pct.down.value)}.` }
    ],
    mistakes: [
      "Dividing by the wrong number. In percentage change, divide by the old value, not the new one. A rise from 80 to 100 is 25%, but a fall from 100 to 80 is 20%.",
      "Adding and subtracting percentages. A 20% rise followed by a 20% fall does not return you to the start: 100 becomes 120, then 96.",
      "Mixing up the part and the whole. In \"432 out of 600\", the part is 432 and the whole is 600.",
      "Rounding too early. Round only the final answer."
    ],
    faq: [
      ["How do I calculate my marks percentage?", "Divide the marks you obtained by the total marks and multiply by 100. Use the \"X is what percent of Y\" option with your marks as X and the total as Y."],
      ["Can a percentage be more than 100?", "Yes. If the part is larger than the whole, or a value more than doubles, the percentage is above 100. The calculator tells you when this happens."],
      ["Why can't I calculate a change from zero?", "A percentage change divides by the old value, and dividing by zero is undefined. The calculator asks for a non-zero old value."],
      ["How many decimals does it show?", "Up to two, rounded normally. The working line shows the exact steps so you can check them."]
    ],
    related: ["cgpa-calculator", "gpa-calculator"]
  },
  {
    slug: "cgpa-calculator",
    name: "CGPA and SGPA calculator",
    short: "SGPA from credits and grade points, CGPA across semesters, and CGPA to percentage.",
    appId: "cgpaApp",
    title: "CGPA and SGPA Calculator (10-Point Scale)",
    description: "Free SGPA and CGPA calculator for the 10-point scale: enter credits and grade points, then convert CGPA to percentage with an editable multiplier.",
    h1: "CGPA and SGPA Calculator",
    intro: "Calculate your semester result (SGPA), your overall result (CGPA) and an approximate percentage. The conversion multiplier can be changed, because universities use different rules.",
    howTo: [
      "For SGPA, open the first tab. Enter each subject's credits and the grade point you got (0 to 10). Leave unused rows empty.",
      "For CGPA, open the second tab and enter the SGPA of each semester. Add each semester's total credits for a weighted result, or leave credits blank in every row for a simple average.",
      "To convert, open the third tab. The default multiplier is 9.5. Replace it with the number your university uses if it is different.",
      "Press Reset to clear a tab. Nothing you type is saved."
    ],
    formulas: [
      ["SGPA", "Σ (credits × grade point) ÷ Σ credits"],
      ["CGPA (weighted)", "Σ (SGPA × semester credits) ÷ Σ semester credits"],
      ["CGPA (simple average)", "sum of SGPAs ÷ number of semesters"],
      ["CGPA to percentage", "CGPA × multiplier (9.5 is common, not universal)"]
    ],
    examples: [
      table(["Subject", "Credits", "Grade point", "Credits × point"], SGPA_ROWS.map((r) => [r[0], String(r[1]), String(r[2]), String(r[1] * r[2])]).concat([["Total", String(sg.credits), "", String(sg.points)]])),
      { title: "SGPA", text: `Total of credits × grade point is ${f(sg.points)}, and total credits are ${f(sg.credits)}. SGPA = ${f(sg.points)} ÷ ${f(sg.credits)} = ${f(sg.value)}.` },
      table(["Semester", "SGPA", "Credits", "SGPA × credits"], SEMS.map((s) => [String(s[0]), f(s[1], 1), String(s[2]), f(s[1] * s[2], 1)])),
      { title: "CGPA", text: `Weighted by credits, CGPA = ${f(cg.value * cg.credits, 1)} ÷ ${f(cg.credits)} = ${f(cg.value)}. A simple average of the four SGPAs gives ${f(cgSimple.value)}, which is slightly different because the semesters carry different credits.` },
      { title: "Percentage", text: `With a multiplier of 9.5, ${f(cg.value)} × 9.5 = ${f(C.cgpaToPercent(cg.value, 9.5))}%. Use your university's own multiplier if it differs.` }
    ],
    mistakes: [
      "Using a grade table from another university. Letter grades map to grade points differently between universities, so use the points printed on your own marksheet.",
      "Averaging SGPAs when semesters have different credits. Most universities weight by credits, which is why the credits column exists.",
      "Treating 9.5 as a rule. Some universities use another multiplier or a formula that is not a straight multiplication. For official documents, follow the university's notification.",
      "Including subjects that your university excludes from the SGPA, such as audit or non-credit courses. Leave those rows empty."
    ],
    faq: [
      ["What is the difference between SGPA and CGPA?", "SGPA is the grade point average for one semester. CGPA is the average across all semesters so far, weighted by credits."],
      ["Is the 9.5 multiplier correct for my university?", "Not necessarily. 9.5 is widely used, but universities set their own rule. This calculator lets you change the multiplier so you can match your university's notification."],
      ["Does it work for a 4.0 scale?", "Not this page. Use the GPA calculator for the 4.0 scale."],
      ["Are my marks saved or sent anywhere?", "No. The calculation runs in your browser, and nothing you type is stored or uploaded."]
    ],
    related: ["gpa-calculator", "percentage-calculator"]
  },
  {
    slug: "gpa-calculator",
    name: "GPA calculator (4.0 scale)",
    short: "Credit-weighted GPA from letter grades, plus a cumulative GPA option.",
    appId: "gpaApp",
    title: "GPA Calculator (4.0 Scale) with Cumulative GPA",
    description: "Free GPA calculator for the 4.0 scale: enter credits and letter grades from A+ to F to get your term GPA, and add an earlier GPA to find your new cumulative GPA.",
    h1: "GPA Calculator (4.0 Scale)",
    intro: "Calculate a term GPA from credits and letter grades, and optionally combine it with your earlier cumulative GPA. It uses the common plus and minus scale, and you can choose whether an A+ counts as 4.0 or 4.3.",
    howTo: [
      "Choose whether an A+ is worth 4.0 or 4.3 at your school.",
      "For each course, enter the credits and pick the letter grade. Leave the credits of unused rows empty.",
      "To find a cumulative GPA, also enter your current GPA and the credits you have already completed.",
      "Press Calculate GPA. Press Reset to clear everything. Nothing you type is saved."
    ],
    formulas: [
      ["Term GPA", "Σ (credits × grade points) ÷ Σ credits"],
      ["Cumulative GPA", "(old GPA × old credits + term GPA × term credits) ÷ (old credits + term credits)"]
    ],
    scale: C.GRADES,
    examples: [
      table(["Course", "Credits", "Grade", "Grade points", "Credits × points"], GPA_ROWS.map((r) => [r[0], String(r[1]), r[2], f(C.gradePoints(r[2], 4.0), 1), f(r[1] * C.gradePoints(r[2], 4.0), 1)]).concat([["Total", String(gp.credits), "", "", f(gp.points, 1)]])),
      { title: "Term GPA", text: `${f(gp.points, 1)} ÷ ${f(gp.credits)} = ${f(gp.value, 3)}, which shows as ${f(gp.value)}.` },
      { title: "Cumulative GPA", text: `Suppose you already had a 3.2 GPA over 60 credits. Adding this term gives (3.2 × 60 + ${f(gp.value, 3)} × ${f(gp.credits)}) ÷ ${f(60 + gp.credits)} = ${f(cum.value)} over ${f(cum.credits)} credits.` }
    ],
    mistakes: [
      "Assuming every school uses the same scale. Some have no minus grades, some count an A+ as 4.3, and some use different points for D. Check your school's table.",
      "Forgetting credit weights. A 4-credit course affects your GPA more than a 1-credit course.",
      "Counting courses that your school excludes, such as pass/fail or withdrawn courses. Leave those rows empty.",
      "Rounding each course before averaging. Round only the final GPA."
    ],
    faq: [
      ["What is a good GPA?", "It depends on your school, course and goal. Some scholarships and programmes publish a minimum GPA, so check the requirement for the one you want. This calculator only computes the number."],
      ["How do I convert a 10-point CGPA to a 4.0 GPA?", "There is no single official rule, and universities and credential evaluators use different methods. Check the conversion that the institution you are applying to asks for."],
      ["How is cumulative GPA different from term GPA?", "Term GPA covers one term. Cumulative GPA combines all terms so far, weighted by credits."],
      ["Does repeating a course change the result?", "At many schools a repeated course replaces the earlier grade, but rules differ. This calculator counts every row you enter, so remove the old attempt if your school replaces it."]
    ],
    related: ["cgpa-calculator", "percentage-calculator"]
  }
];
