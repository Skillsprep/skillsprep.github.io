# Changelog

## 2027-01-02 (study tools, batch 4)
- Added three pages under `/calculators/`: a flashcard generator (term | meaning lines, flip, know / still learning, shuffle, revise only the missed cards), a random quiz generator (multiple choice from the same kind of list, instant feedback, score and answers to revise) and a daily study planner (tasks with minutes and priority fitted into a time window with breaks, copy or print).
- Logic is in `js/calc.js` and covered by `tools/test_calc.js`: card parsing, shuffle, 300 random quizzes (four different options, one right, no repeated prompt), and 500 random plans (no gaps or overruns, minutes conserved, breaks only between study, priority order).
- The planner does not put a break into the last minutes of the window when no study time would follow it. The left-out tasks are listed instead.
- Nothing typed is saved or sent. The cards and answers are lost when the page is left, and the pages say so.

## 2027-01-01 (logical reasoning, plan step 9 part 1)
- Added five logical reasoning topics to `/aptitude/`: number series, coding and decoding, blood relations, direction sense, and clocks and calendars. 50 questions, each with an explanation, plus formulas, a worked example and common mistakes on every page.
- The aptitude hub is now split into "Quantitative aptitude" and "Logical reasoning". The mock test, homepage cards and search include the new topics (15 topics, 150 questions in all).
- Content is in `tools/content/reasoning.js`. `tools/test_reasoning.js` recomputes every answer without using the key: series rules must reproduce the terms shown, relationships are solved on a family tree, directions by walking a grid, clock and calendar answers by arithmetic and the Date object. It caught one ambiguous question ("odd days in 100 years"), which now names the years.
- Not included yet: verbal ability, because its answers cannot be machine-checked. It needs a reviewer.

## 2026-12-30 (study tools, batch 3)
- Added `/calculators/word-counter/` (words, characters with and without spaces, sentences, paragraphs, reading and speaking time, optional character limit check, live as you type) and `/calculators/reading-time-calculator/` (reading and speaking time from pasted text or a word count, with editable speeds).
- Words are runs of non-space characters containing a letter or digit; emoji count as one character; sentence count is approximate and the page says so. The text is never saved or sent.
- `tools/test_calc.js` covers the counting rules, durations, and the worked examples (counted by hand).

## 2026-12-28 (calculators and study tools, batch 2)
- Added three pages under `/calculators/`: an average calculator (mean, median, mode, range, standard deviation, and a weighted average), a study timetable generator (weekly plan shared by subject priority, copy or print) and a Pomodoro timer (adjustable lengths, long break after a set of sessions, countdown in the tab title, optional beep).
- `/calculators/` is now "Student Calculators and Study Tools", split into two groups. Footer, homepage card and privacy policy updated.
- `tools/test_calc.js` now also checks statistics against hand-calculated values, the timetable allocation (400 random cases: totals, per-day sessions, priority order, nearest-share rounding), and the Pomodoro phase logic.
- Fixed: the Reset and Remove buttons on the first batch of calculators used `btn-ghost`, which is white text for dark hero sections and was invisible on cards. They use `btn-outline` now, and a test blocks `btn-ghost` in `js/calc.js`.

## 2026-12-26 (student calculators, first batch)
- Added `/calculators/` with three tools: percentage calculator, SGPA/CGPA calculator (with an editable CGPA-to-percentage multiplier, default 9.5) and a 4.0-scale GPA calculator with an optional cumulative GPA. Each page has instructions, the formula, a worked example, common mistakes and an FAQ.
- Logic and UI are in `js/calc.js`. Worked examples on the pages are computed at build time by the same functions. `tools/test_calc.js` checks the maths against hand-calculated values, edge cases, the examples, source safety (no network, no `innerHTML`, no storage) and the built pages.
- Nothing typed into a calculator is saved or sent. Calculator pages keep the AdSense and tag manager scripts, like the aptitude pages.
- Added "Calculators" to the header, footer, homepage, sitemap and privacy policy.
- The header now collapses into the menu button below 1120 px (was 860 px), because the extra item made the inline menu overflow at 1024 px.

## 2026-12-19 (interview preparation)
- Added `/interview/`: 10 categories (HR, technical, Python, Java, JavaScript, HTML and CSS, SQL, data structures and algorithms, group discussion, freshers), 74 original questions. Each has an explanation, a sample answer, an example, a difficulty level and related questions. The pages work without JavaScript; a small script adds expand all and opens the question a link points to.
- Added `/interview/mock/`: a self-assessed mock interview. Pick categories and 5, 10 or 15 questions, practise an answer, compare it with the model answer and rate yourself. The result lists the questions to revisit. The page loads no AdSense or tag manager scripts, typed answers are never stored, and only session counts are saved (`sp-interview:v1`, 20 sessions, with a delete button).
- Question content lives in `tools/content/interview/<slug>.js`. `tools/test_interview.js` checks the structure and related links, compiles or runs every Python, Java, JavaScript and SQL example and compares its output with the stated output (31 examples), tests the question picker and summary logic, and checks the built pages. HTML and CSS snippets are illustrations and are not run.
- Questions are not claimed to come from any company's interviews. No company-specific hiring policies or statistics are stated.
- Added "Interview prep" to the header, footer, homepage, sitemap and privacy policy.

## 2026-12-15 (typing test)
- Added the typing speed test at `/typing-test/`: 30 second, 60 second, 3 minute and 5 minute tests, easy, medium and hard text (90 original passages), live timer, WPM, accuracy, correct and incorrect characters, a results screen and local history.
- Speed counts correct characters only, at 5 characters per word. The timer starts on the first key. Pasting is disabled.
- Saved in the browser only (`sp-typing:v1`): last settings and up to 50 results, never the typed text. Stored data is validated on load, and there is a "Delete my history" button.
- The page loads no AdSense or tag manager scripts, so nothing can pop up or shift the text during a timed test.
- Added `tools/test_typing.js` (hand-computed scoring, passage rules, history validation, no network or unexpected storage), run by `tools/test.js`.
- Added "Typing test" to the Practice menu, footer, homepage, sitemap and privacy policy.

## 2026-12-15 (tests and README)
- Added `.github/workflows/tests.yml`: on every pull request and push to `main` it builds the site, fails if the committed pages differ from the build, and runs `node tools/test.js`.
- Added a root `README.md` (layout, commands, pull request checks, privacy rule for pages where visitors type personal details).

## 2026-12-15
- Added the ATS resume checker at `/ats-checker/`: paste resume text and an optional job description to get keyword match, missing keywords, section and heading checks, contact checks, vague-wording flags and prioritised suggestions. It is an ATS-readiness and quality check, not a simulation of any employer's system, and it shows no single hiring-style score.
- The analysis runs in the browser (`js/ats.js`). It makes no network requests, stores nothing, and the page loads no AdSense or tag manager scripts, as on the resume builder.
- Added `tools/test_ats.js` (hand-computed expectations, edge cases, and a check that the script uses no network, storage or HTML insertion), run by `tools/test.js`.
- Header: "Resume" is now a menu with the resume builder and the ATS checker. Added footer link, homepage card, sitemap entry and a privacy policy sentence.

## 2026-12-10
- Added placement aptitude practice at `/aptitude/`: 10 topics, 100 questions, practice and timed modes, mark for review, results review and retake.
- Added `tools/test_aptitude.js` (independent answer check), run by `tools/test.js`.
- Added "Aptitude" to the header, footer, homepage and sitemap.
- Progress export, import and reset now cover aptitude scores.
