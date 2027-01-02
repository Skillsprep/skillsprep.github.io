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

const WC_TEXT = "Revision works best when it is regular. Ten minutes every day beats one long night!\n\nPlan the week, then follow the plan.";
const wcs = C.countText(WC_TEXT);
const RT_WORDS = 1500, rtRead = C.readingSeconds(RT_WORDS, 238), rtSpeak = C.readingSeconds(RT_WORDS, 130);

const FC_LINES = ["Supply | The quantity of a good that sellers are willing to offer at each price", "Demand | The quantity of a good that buyers are willing to buy at each price", "Equilibrium | The price at which the quantity supplied equals the quantity demanded"];
const fcParsed = C.parseCards(FC_LINES.join("\n"));
const lcg = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const qzCards = fcParsed.cards.concat([{ front: "Inflation", back: "A general rise in prices over time" }, { front: "GDP", back: "The total value of goods and services produced in a country in a period" }]);
const qz = C.makeQuiz(qzCards, 10, "term", lcg(7));
const DP_TASKS = [{ name: "Maths practice", minutes: 60, priority: 0 }, { name: "Physics notes", minutes: 45, priority: 1 }, { name: "English reading", minutes: 30, priority: 2 }];
const dp = C.planDay(16 * 60, 19 * 60, DP_TASKS, 50, 10);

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
  },
  {
    slug: "word-counter",
    group: "Study tools",
    name: "Word counter and character counter",
    short: "Words, characters, sentences, paragraphs and a character limit check.",
    appId: "wcApp",
    title: "Word Counter and Character Counter (Free, Live)",
    description: "Free word counter and character counter: paste your text to count words, characters with and without spaces, sentences and paragraphs, and check a character limit.",
    h1: "Word Counter and Character Counter",
    intro: "Paste or type your text to count its words, characters, sentences and paragraphs as you type. Add a character limit to see how many characters are left, which helps with essays, applications and short descriptions.",
    howTo: [
      "Type or paste your text into the box. The counts update as you type.",
      "To check a limit, such as 280 characters or 160 characters, enter it in the limit box. The page tells you how many characters are left or how many you are over.",
      "The reading and speaking times use average speeds. For your own speed, use the reading time calculator.",
      "Press Clear text to start again. Your text is not saved or sent anywhere."
    ],
    formulas: [
      ["Word", "any run of characters between spaces that contains a letter or a digit, so \"well-known\" is one word and a lone dash is none"],
      ["Characters", "every character you typed, including spaces and line breaks (an emoji counts as one)"],
      ["Characters without spaces", "the same count with all spaces, tabs and line breaks removed"],
      ["Sentences", "pieces of text ending in a full stop, question mark or exclamation mark (an approximate count)"],
      ["Paragraphs", "blocks of text separated by at least one blank line"]
    ],
    examples: [
      { title: "The text", text: WC_TEXT.replace(/\n\n/g, " [blank line] ") },
      table(["Count", "Result"], [["Words", String(wcs.words)], ["Characters", String(wcs.characters)], ["Characters without spaces", String(wcs.charactersNoSpaces)], ["Sentences", String(wcs.sentences)], ["Paragraphs", String(wcs.paragraphs)]]),
      { title: "Reading and speaking time", text: `${wcs.words} words take ${C.formatDuration(C.readingSeconds(wcs.words, 238))} to read at 238 words per minute and ${C.formatDuration(C.readingSeconds(wcs.words, 130))} to say aloud at 130 words per minute.` }
    ],
    mistakes: [
      "Trusting the sentence count on text with abbreviations. A full stop after \"Mr.\" or \"e.g.\" can be counted as the end of a sentence.",
      "Comparing counts from different tools. Tools disagree about hyphens, numbers and emoji, so check the rule of the place that sets your limit.",
      "Forgetting that spaces count. Some limits include spaces and some do not, so use the matching figure.",
      "Counting a word limit by the page. Always count the final text, after you have added headings, citations or a bibliography if they are included in the limit."
    ],
    faq: [
      ["Do spaces count as characters?", "In the main character count, yes. The page also shows the count without spaces, so you can use whichever your limit needs."],
      ["How are words counted?", "Anything separated by spaces that contains a letter or a digit is one word. Hyphenated words and contractions count as one. Symbols on their own do not count."],
      ["Does it work for other languages?", "It counts words by spaces, so it works for languages that use spaces between words. For languages written without spaces, such as Chinese or Japanese, the word count is not meaningful, but the character count still is."],
      ["Is my text saved or uploaded?", "No. The counting runs in your browser, and nothing you type leaves it."]
    ],
    related: ["reading-time-calculator", "study-timetable-generator"]
  },
  {
    slug: "reading-time-calculator",
    group: "Study tools",
    name: "Reading time calculator",
    short: "Estimate reading and speaking time from text or a word count.",
    appId: "rtApp",
    title: "Reading Time Calculator: Reading and Speaking Time",
    description: "Free reading time calculator: paste text or enter a word count to estimate how long it takes to read or say aloud, with reading and speaking speeds you can change.",
    h1: "Reading Time Calculator",
    intro: "Estimate how long a text takes to read silently or to say aloud. Paste your text or enter a word count, and change the speeds to match your own pace.",
    howTo: [
      "Paste your text, or leave the box empty and enter the number of words.",
      "Check the reading and speaking speeds. The defaults are common averages, and you can change them.",
      "Press Calculate. You get the reading time, the speaking time and the working.",
      "Press Reset to clear the form. Nothing you type is saved."
    ],
    formulas: [
      ["Reading time", "words ÷ reading speed (words per minute)"],
      ["Speaking time", "words ÷ speaking speed (words per minute)"]
    ],
    examples: [
      { title: "A 1,500-word article", text: `At 238 words per minute, ${f(RT_WORDS, 0)} ÷ 238 = ${f(RT_WORDS / 238, 2)} minutes, which is ${C.formatDuration(rtRead)}. Said aloud at 130 words per minute, ${f(RT_WORDS, 0)} ÷ 130 = ${f(RT_WORDS / 130, 2)} minutes, which is ${C.formatDuration(rtSpeak)}.` },
      { title: "A presentation slot", text: `If you have 5 minutes at 130 words per minute, you can say about ${f(5 * 130, 0)} words. Add a pause between points and aim a little lower.` }
    ],
    mistakes: [
      "Using the reading time for a speech. People speak more slowly than they read, so use the speaking time for anything you will say aloud.",
      "Using the average for difficult material. Technical or unfamiliar text takes longer, so lower the reading speed.",
      "Forgetting pauses, slides and questions in a presentation. Leave a margin and finish a little early.",
      "Treating the result as exact. It is an estimate based on an average speed."
    ],
    faq: [
      ["What reading speed does it use?", "238 words per minute by default, a common average for adults reading non-fiction silently. Change it to your own speed."],
      ["How do I find my own reading speed?", "Time yourself reading a passage of known length at your normal pace, then divide the number of words by the minutes taken."],
      ["How many words fit in a 2-minute speech?", `At 130 words per minute, about ${f(2 * 130, 0)} words. Enter your own speed to adjust.`],
      ["Is my text uploaded?", "No. The calculation runs in your browser and your text is not saved or sent anywhere."]
    ],
    related: ["word-counter", "pomodoro-timer"]
  },
  {
    slug: "flashcard-generator",
    group: "Study tools",
    name: "Flashcard generator",
    short: "Turn a list of terms and meanings into flashcards you can flip and sort.",
    appId: "fcApp",
    title: "Flashcard Generator: Make Study Flashcards Online",
    description: "Free flashcard generator: type or paste terms and meanings, flip the cards, mark what you know, shuffle and revise only the ones you are still learning.",
    h1: "Flashcard Generator",
    intro: "Type or paste your terms and their meanings, one per line, and get a set of flashcards you can flip, shuffle and sort into cards you know and cards you are still learning.",
    howTo: [
      "Write one card per line as term | meaning. A tab, a dash with spaces, a colon or an equals sign also works. Or press Use a sample to see the format.",
      "Press Make flashcards. Press the card to turn it over and see the other side.",
      "Press I know this or Still learning after you have seen the meaning. The counter at the top keeps track.",
      "Press Study only the ones I'm still learning to go through the cards you missed. Shuffle mixes the order and Restart clears your marks.",
      "Your cards are not saved. They stay on this page until you leave it, so keep a copy of your list."
    ],
    formulas: [
      ["Card format", "term | meaning, one card per line"],
      ["Other separators", "a tab, a dash with spaces (term - meaning), a colon or an equals sign. If a line has a tab or a | sign, that is used. Otherwise the earliest of the others in the line splits it."],
      ["Limits", "up to 200 cards, and up to 300 characters on each side"]
    ],
    examples: [
      { title: "Three lines of input", text: FC_LINES.join("  ·  ") },
      table(["Card", "Front (term)", "Back (meaning)"], fcParsed.cards.map((c, i) => [String(i + 1), c.front, c.back])),
      { title: "A term that contains a colon or a dash", text: "If the term itself contains a colon or a dash, use the | sign so that the line splits where you want. For example, Ratio: part to part | Compares one part of a whole with another part." }
    ],
    mistakes: [
      "Writing long paragraphs on a card. One short idea per card is easier to recall and to mark honestly.",
      "Only reading the back. Say or write the answer before you turn the card, or the card tests nothing.",
      "Marking a card as known because it looked familiar. Mark it known only if you could give the meaning without seeing it.",
      "Never revising the missed cards. Use the button that keeps only the cards you are still learning and repeat until it is empty."
    ],
    faq: [
      ["Are my flashcards saved?", "No. Nothing you type is saved or sent anywhere, and the cards disappear when you leave or reload the page. Keep your list in a notes file so you can paste it again."],
      ["How many cards can I make?", "Up to 200, with up to 300 characters on each side."],
      ["Can I use it for languages, formulas or dates?", "Yes. Anything that can be written as a prompt and an answer works: vocabulary, formulas, dates, definitions and so on."],
      ["Can I turn the same list into a quiz?", "Yes. Paste the same list into the random quiz generator, which builds multiple-choice questions from your cards."]
    ],
    related: ["quiz-generator", "study-timetable-generator"]
  },
  {
    slug: "quiz-generator",
    group: "Study tools",
    name: "Random quiz generator",
    short: "Turn your terms and meanings into a multiple-choice quiz.",
    appId: "qmApp",
    title: "Random Quiz Generator: Multiple-Choice Quiz from Notes",
    description: "Free quiz generator: paste your terms and meanings to get a random multiple-choice quiz with instant feedback, a score and a list of answers to revise.",
    h1: "Random Quiz Generator",
    intro: "Paste your terms and their meanings and get a random multiple-choice quiz made from them. Each question has four options, and the wrong options are taken from your other cards.",
    howTo: [
      "Write one card per line as term | meaning. A tab, a dash with spaces, a colon or an equals sign also works. Press Use a sample to see the format.",
      "Choose whether the quiz asks for the meaning (given the term) or the term (given the meaning), and how many questions you want.",
      "Press Make a quiz. Choose an option for each question and you see at once whether it was right.",
      "At the end you get a score and a list of the answers to revise. Press New quiz from the same cards for a different random set. Your cards are not saved."
    ],
    formulas: [
      ["Options", "one right answer plus three wrong answers chosen at random from your other cards"],
      ["Needs", "at least 4 cards whose answers are different, so that every question has 4 different options"],
      ["Score", "correct answers out of the number of questions, shown with the percentage"]
    ],
    examples: [
      { title: "A quiz from five cards", text: `With the three economics cards from the flashcard example plus Inflation and GDP, asking for the meaning given the term, the generator makes ${qz.length} questions with ${qz[0].options.length} options each. For each question the right meaning is mixed in with three meanings taken from the other four cards, so the order of the options changes every time.` },
      { title: "What a question looks like", text: `Question: "${qz[0].prompt}". The options are four of the five meanings, and exactly one of them belongs to that term.` }
    ],
    mistakes: [
      "Using cards that give the same answer. If two cards have the same meaning, the quiz skips the duplicates so that an option is never right twice.",
      "Writing meanings that are far longer than the others. A much longer option gives the answer away, so keep the meanings similar in length.",
      "Taking the quiz once. Repeat with a new random set until you can get every question right.",
      "Guessing. Read all four options before you choose, and note the ones you got wrong."
    ],
    faq: [
      ["How many cards do I need?", "At least 4, with different answers. Otherwise the quiz cannot offer four different options for each question."],
      ["Are the questions the same every time?", "No. The cards and the options are picked at random, so each quiz is different."],
      ["Is anything saved?", "No. Your cards and your answers stay on this page and disappear when you leave it."],
      ["Can I make flashcards from the same list?", "Yes. Use the flashcard generator with the same list."]
    ],
    related: ["flashcard-generator", "average-calculator"]
  },
  {
    slug: "daily-study-planner",
    group: "Study tools",
    name: "Daily study planner",
    short: "Fit your tasks into today's study window with breaks.",
    appId: "dpApp",
    title: "Daily Study Planner: Plan Your Study Day with Breaks",
    description: "Free daily study planner: enter your free hours and tasks with minutes and priority, and get a time-by-time plan with breaks. Copy it or print it.",
    h1: "Daily Study Planner",
    intro: "Enter the hours you have free today and the tasks you want to finish. The planner puts them in order of priority, adds breaks and shows the time of each block, and tells you if something does not fit.",
    howTo: [
      "Set your start time and the time you must finish by.",
      "Choose how often you want a break and how long it should be.",
      "List your tasks with the minutes each needs and a priority. Leave unused rows empty.",
      "Press Plan my day. Use Copy as text or Print to keep the plan. Nothing you type is saved."
    ],
    formulas: [
      ["Order", "High priority tasks first, then normal, then low. Tasks with the same priority keep the order you listed them in."],
      ["Breaks", "a break after every chosen stretch of study, but only when more study follows, so the day never ends on a break"],
      ["Tasks that do not fit", "anything that runs past your finish time is listed as left out, so you can trim it or start earlier"]
    ],
    examples: [
      { title: "The setup", text: `You are free from 4:00 PM to 7:00 PM and want a 10-minute break after every 50 minutes of study. Tasks: Maths practice, 60 minutes, high priority. Physics notes, 45 minutes, normal. English reading, 30 minutes, low.` },
      table(["Time", "What"], dp.blocks.map((b) => [C.formatTime(b.start) + " to " + C.formatTime(b.end), b.type === "break" ? "Break (" + (b.end - b.start) + " min)" : b.name + " (" + (b.end - b.start) + " min)"])),
      { title: "The result", text: `That is ${C.formatDuration(dp.studyMinutes * 60)} of study and ${C.formatDuration(dp.breakMinutes * 60)} of breaks, finishing at ${C.formatTime(dp.finish)}, which is before 7:00 PM. Maths is split in two because the break falls after 50 minutes of study.` }
    ],
    mistakes: [
      "Filling every minute. Leave some spare time, because tasks often take longer than planned.",
      "Giving every task high priority. Priority only decides the order, so keep it for the tasks that must be done today.",
      "Planning too long a stretch without a break. Most people concentrate better with regular short breaks.",
      "Ignoring the left-out list. If a task does not fit, move it to tomorrow instead of squeezing it."
    ],
    faq: [
      ["Can I plan past midnight?", "No. The start and finish times must be on the same day, with the finish after the start."],
      ["Why is a task split into two parts?", "Because a break is due in the middle of it. The two parts add up to the minutes you entered."],
      ["Why is there no break at the end?", "A break is only added when more study follows it, so the plan ends with study."],
      ["Is my plan saved?", "No. Use Copy as text or Print to keep it. Nothing is saved or sent anywhere."]
    ],
    related: ["study-timetable-generator", "pomodoro-timer"]
  }
];
