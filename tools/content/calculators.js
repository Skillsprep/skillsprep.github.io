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

const AVG_NUMS = [72, 85, 90, 64, 85];
const av = C.stats(AVG_NUMS);
const wv = C.weighted([{ value: 80, weight: 20 }, { value: 70, weight: 30 }, { value: 90, weight: 50 }]);
const TT_SUBJ = [["Mathematics", 5], ["Physics", 3], ["Chemistry", 2]];
const TT_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const tt = C.timetable(TT_SUBJ.map((x) => ({ name: x[0], weight: x[1] })), TT_DAYS, 2, 60);
const POMO = C.pomoConfig({});
const pomoRound = POMO.focus * POMO.cycles + POMO.short * (POMO.cycles - 1) + POMO.long;

const table = (head, rows) => ({ head, rows });

module.exports = [
  {
    slug: "percentage-calculator",
    group: "Calculators",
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
    group: "Calculators",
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
    group: "Calculators",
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
  },
  {
    slug: "average-calculator",
    group: "Calculators",
    name: "Average calculator",
    short: "Mean, median, mode, range and standard deviation, plus a weighted average.",
    appId: "avgApp",
    title: "Average Calculator: Mean, Median, Mode and Weighted",
    description: "Free average calculator: paste your numbers to get the mean, median, mode, range and standard deviation, or work out a weighted average, with the working shown.",
    h1: "Average Calculator",
    intro: "Find the mean, median, mode, range and standard deviation of a list of numbers, or switch to a weighted average when some values count more than others.",
    howTo: [
      "On the first tab, type or paste your numbers. Separate them with spaces, commas or new lines.",
      "Press Calculate. You get the mean, median, mode, smallest and largest value, range and standard deviation.",
      "For a weighted average, open the second tab. Enter each value with its weight, such as exam marks and their percentage weightage.",
      "Press Reset to clear the tab. Nothing you type is saved."
    ],
    formulas: [
      ["Mean", "sum of the numbers ÷ how many numbers"],
      ["Median", "the middle number when sorted (the mean of the two middle numbers if the count is even)"],
      ["Mode", "the value that appears most often (none if no value repeats)"],
      ["Range", "largest − smallest"],
      ["Weighted average", "Σ (value × weight) ÷ Σ weights"]
    ],
    examples: [
      { title: "Mean, median and mode", text: `For ${AVG_NUMS.join(", ")}: the sum is ${f(av.sum)} and there are ${av.count} numbers, so the mean is ${f(av.sum)} ÷ ${av.count} = ${f(av.mean)}. Sorted, the numbers are ${av.sorted.join(", ")}, so the median is ${f(av.median)}. The value ${f(av.modes[0])} appears ${av.modeCount} times, so it is the mode. The range is ${f(av.max)} − ${f(av.min)} = ${f(av.range)}.` },
      table(["Item", "Value", "Weight", "Value × weight"], [["Assignments", "80", "20", "1,600"], ["Mid-term", "70", "30", "2,100"], ["Final exam", "90", "50", "4,500"], ["Total", "", f(wv.weight), f(wv.total)]]),
      { title: "Weighted average", text: `${f(wv.total)} ÷ ${f(wv.weight)} = ${f(wv.value)}. A plain average of 80, 70 and 90 would be 80, but the final exam counts for half, so the weighted result is ${f(wv.value)}.` }
    ],
    mistakes: [
      "Using the mean when the data has an extreme value. One very large or small number pulls the mean, while the median stays near the middle.",
      "Forgetting to sort before finding the median. The calculator sorts for you.",
      "Treating weights as optional. If your marks carry different weightage, a plain average is wrong.",
      "Typing 1,200 as a thousands separator. A comma separates numbers on this page, so write 1200."
    ],
    faq: [
      ["What is the difference between mean, median and mode?", "The mean is the usual average. The median is the middle value. The mode is the most frequent value. They can all differ for the same data."],
      ["What if no number repeats?", "Then there is no mode, and the calculator says so instead of picking one."],
      ["What is the difference between population and sample standard deviation?", "Population standard deviation divides by the count and is used when your numbers are the whole group. Sample standard deviation divides by one less than the count and is used when they are a sample of a larger group. The calculator shows both."],
      ["How many numbers can I enter?", "Up to 1,000. Nothing is sent anywhere; the calculation runs in your browser."]
    ],
    related: ["percentage-calculator", "cgpa-calculator"]
  },
  {
    slug: "study-timetable-generator",
    group: "Study tools",
    name: "Study timetable generator",
    short: "Share your weekly study hours between subjects by priority.",
    appId: "ttApp",
    title: "Study Timetable Generator: Weekly Plan by Priority",
    description: "Free study timetable generator: list subjects with a priority, choose study days and hours, and get a weekly plan shared by priority. Copy or print it.",
    h1: "Study Timetable Generator",
    intro: "Turn your subjects, priorities and available hours into a weekly timetable. Subjects with higher priority get more time, and the sessions are mixed across the day so you do not study one subject for hours in a row.",
    howTo: [
      "Enter your subjects and give each a priority from 1 (light) to 5 (needs the most time). Leave unused rows empty.",
      "Tick the days you can study and enter how many hours you can study on each of those days.",
      "Choose a session length of 1 hour or 30 minutes. Study hours must be a whole number of sessions.",
      "Press Generate timetable. Use Copy as text or Print to keep the plan. Nothing you type is saved."
    ],
    formulas: [
      ["Total time", "study days × hours per day"],
      ["Time for a subject", "total time × its priority ÷ the sum of all priorities, rounded to whole sessions"],
      ["Rounding", "leftover sessions go to the subjects with the largest remainder, and every subject gets at least one session when there is room"]
    ],
    examples: [
      { title: "The setup", text: `Subjects: ${TT_SUBJ.map((x) => x[0] + " (priority " + x[1] + ")").join(", ")}. Study days: Monday to Friday, 2 hours a day, in 1-hour sessions. That is ${tt.totalBlocks} sessions in the week, and the priorities add up to ${TT_SUBJ.reduce((n, x) => n + x[1], 0)}.` },
      table(["Subject", "Priority", "Share of the week", "Sessions"], TT_SUBJ.map((x, i) => [x[0], String(x[1]), f(x[1] / 10 * 100, 0) + "%", String(tt.totals[i])]).concat([["Total", "", "100%", String(tt.totalBlocks)]])),
      table(["Day", "Plan"], tt.days.map((d) => [d.day, d.sessions.map((x) => TT_SUBJ[x.subject][0] + " " + C.blocksText(x.blocks, 60)).join(", ")]))
    ],
    mistakes: [
      "Planning more hours than you can keep up. A smaller plan that you follow is better than a large one you drop in week one.",
      "Giving every subject priority 5. Priorities only work as a comparison, so reserve the highest ones for the subjects that need the most work.",
      "Skipping breaks. Add short breaks between sessions yourself, or use the Pomodoro timer.",
      "Treating the plan as fixed. Change the priorities as your exams get closer and rerun it."
    ],
    faq: [
      ["How is the time divided?", "In proportion to the priorities, in whole sessions. A priority-4 subject gets about twice the time of a priority-2 subject."],
      ["Does it know my exam dates?", "No. It makes a weekly template. Rerun it with different priorities as exams approach."],
      ["Why did a subject get no session?", "When you have fewer sessions than subjects, some cannot fit. Add study time or remove a subject, and the page tells you which one is missing."],
      ["Is my timetable saved?", "No. Use Copy as text or Print to keep it. Nothing is saved or sent anywhere."]
    ],
    related: ["pomodoro-timer", "average-calculator"]
  },
  {
    slug: "pomodoro-timer",
    group: "Study tools",
    name: "Pomodoro timer",
    short: "Focus and break timer with a long break after a set of sessions.",
    appId: "pomoApp",
    title: "Pomodoro Timer for Studying: Focus and Break Cycles",
    description: "Free online Pomodoro timer for studying: 25-minute focus sessions, short and long breaks, adjustable lengths, optional beep and the countdown in the tab title.",
    h1: "Pomodoro Timer",
    intro: "A simple focus timer. Work in short, timed sessions with breaks in between, and take a longer break after a set number of sessions. All lengths can be changed.",
    howTo: [
      "Press Start to begin a focus session. The countdown also shows in the browser tab title, so you can see it from another tab.",
      "When the session ends, the timer moves to a break and, if you left the option on, starts it automatically. After the chosen number of focus sessions you get a long break.",
      "Use Pause or Resume to stop for a moment, Skip to jump to the next phase, and Reset to start over.",
      "To change the lengths, edit the numbers under Session lengths and press Apply settings. This resets the timer. Settings are not saved after you leave the page."
    ],
    formulas: [
      ["Default cycle", `${POMO.focus} minutes of focus, ${POMO.short} minutes of short break`],
      ["Long break", `${POMO.long} minutes, taken instead of the short break after every ${POMO.cycles}th focus session (you can change both numbers)`]
    ],
    examples: [
      { title: "One full round with the defaults", text: `${POMO.cycles} focus sessions of ${POMO.focus} minutes is ${POMO.focus * POMO.cycles} minutes. ${POMO.cycles - 1} short breaks of ${POMO.short} minutes add ${POMO.short * (POMO.cycles - 1)} minutes, and the final long break adds ${POMO.long}. The round lasts ${pomoRound} minutes, which is ${Math.floor(pomoRound / 60)} hours ${pomoRound % 60} minutes.` }
    ],
    mistakes: [
      "Checking your phone during the break and not coming back. Stand up, drink water or stretch instead.",
      "Making focus sessions so long that you stop concentrating. If 25 minutes is too long, try 15.",
      "Treating the timer as a score. It only keeps time. How much you learn depends on what you do in each session.",
      "Closing the tab. The timer runs on this page, so keep it open, and allow sound if you want the beep."
    ],
    faq: [
      ["What is the Pomodoro technique?", "A time management method created by Francesco Cirillo: work in short timed sessions, traditionally 25 minutes, separated by short breaks. Many students use it to start and to pace study sessions."],
      ["Will the timer keep running in a background tab?", "Yes. It measures real elapsed time, so it stays accurate even if the browser slows the page down. The beep may be blocked until you have pressed Start on this page."],
      ["Can I change the lengths?", "Yes. Focus can be 1 to 180 minutes, breaks 1 to 60 minutes, and the long break comes after 2 to 8 focus sessions."],
      ["Does it save my sessions?", "No. The session count is kept only while the page is open. Nothing is stored or sent anywhere."]
    ],
    related: ["study-timetable-generator", "average-calculator"]
  }
];
