// ATS-readiness and resume quality checker.
// Runs entirely in the browser: no network requests, no storage, and every node is built with textContent.
// The analysis (SkillPrepATS.analyze) is plain functions so tools/test_ats.js can run it in Node.
(function (root) {
  "use strict";

  var LIMITS = { resume: 20000, jd: 12000 };

  /* ---------- text normalising ---------- */

  // spellings that mean the same thing, rewritten on both texts before matching
  var ALIASES = [
    ["c++", "cpp"], ["c#", "csharp"], [".net", "dotnet"], ["node.js", "nodejs"], ["nodejs", "node"], ["react.js", "react"], ["reactjs", "react"],
    ["vue.js", "vue"], ["next.js", "next"], ["js", "javascript"], ["ts", "typescript"], ["py", "python"], ["postgres", "postgresql"], ["k8s", "kubernetes"],
    ["ms excel", "excel"], ["microsoft excel", "excel"], ["powerbi", "power bi"], ["power-bi", "power bi"], ["ml", "machine learning"],
    ["oop", "object oriented programming"], ["oops", "object oriented programming"], ["object-oriented programming", "object oriented programming"],
    ["ci/cd", "cicd"], ["rest apis", "rest api"], ["restful api", "rest api"], ["restful apis", "rest api"], ["dsa", "data structures algorithms"]
  ];
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&"); }
  var ALIAS_RES = ALIASES.map(function (a) { return [new RegExp("(^|[^a-z0-9+#.])" + escRe(a[0]) + "(?![a-z0-9+#])", "g"), "$1" + a[1]]; });

  function canon(text) {
    var t = String(text).toLowerCase();
    ALIAS_RES.forEach(function (p) { t = t.replace(p[0], p[1]); });
    return t;
  }
  // light stemming, applied identically to both texts, so "tests", "testing" and "tested" meet
  function stem(w) {
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + "y";
    if (w.length > 5 && /ing$/.test(w)) return w.slice(0, -3);
    if (w.length > 5 && /ed$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /s$/.test(w) && !/(ss|us|is)$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function tokens(text) { return (canon(text).match(/[a-z0-9]+/g) || []).map(stem); }

  var STOP = ("a an and are as at be been but by can could do does for from had has have he her his i if in into is it its may me my of on or our she so such than that the their them then there these they this those to us was we were what when where which while who will with would you your " +
    "also about above after all am any because both each few how more most no nor not now off once only other out over own same should some too under until up very just per via within across along among around").split(" ");
  // words that appear in most job adverts and say little about fit
  var GENERIC = ("experience experiences year years work working works team teams ability able strong skill skills knowledge required requirement requirements responsibilities responsibility preferred role roles candidate candidates job position company looking join " +
    "must good excellent understanding plus including include etc related relevant new using use used need needs needed well high level based environment opportunity opportunities help support provide providing ensure ensuring day months month " +
    "salary location apply application applicants applicant fresher freshers graduate graduates degree qualification qualifications minimum maximum least equivalent hiring join looking seeking responsible duties " +
    "benefits employer employees employee people business various multiple like get make making take part full time " +
    "junior senior developer engineer write writes build builds maintain maintains expected important practice practices every each daily regularly familiar familiarity exposure proficiency proficient internal tools tool feature features plus").split(" ");
  var STOP_SET = {}, GEN_SET = {};
  STOP.forEach(function (w) { STOP_SET[w] = 1; STOP_SET[stem(w)] = 1; });
  GENERIC.forEach(function (w) { GEN_SET[w] = 1; GEN_SET[stem(w)] = 1; });

  /* ---------- skill phrases (an IT-leaning list; other fields rely on repeated words) ---------- */

  var SKILL_LIST = [
    "Python", "Java", "JavaScript", "TypeScript", "C", "C++:cpp", "C#:csharp", ".NET:dotnet", "PHP", "Ruby", "Kotlin", "Swift", "MATLAB", "Bash",
    "SQL", "MySQL", "PostgreSQL", "MongoDB", "Oracle", "SQLite", "NoSQL", "Redis", "Power BI", "Tableau", "Excel", "Pandas", "NumPy", "Matplotlib", "Scikit-learn:scikit learn",
    "HTML", "CSS", "React", "Angular", "Vue", "Node.js:node", "Django", "Flask", "Spring Boot", "Spring", "Bootstrap", "Tailwind", "jQuery", "REST API", "API", "JSON", "GraphQL",
    "Git", "GitHub", "GitLab", "Docker", "Kubernetes", "Jenkins", "CI/CD:cicd", "AWS", "Azure", "Google Cloud", "Linux", "Selenium", "Postman", "Jira", "Figma",
    "Machine Learning", "Deep Learning", "Artificial Intelligence", "Data Analysis", "Data Science", "Data Visualization", "Data Structures", "Algorithms",
    "Object Oriented Programming", "Operating Systems", "Computer Networks", "DBMS", "Cloud Computing", "Cyber Security", "Web Development", "Software Testing", "Manual Testing", "Automation Testing",
    "Agile", "Scrum", "Project Management", "Problem Solving", "Communication", "Leadership", "Teamwork", "Time Management", "Critical Thinking",
    "Digital Marketing", "SEO", "Content Writing", "Social Media", "Customer Service", "Accounting", "Tally", "Financial Analysis", "Photoshop", "Canva"
  ].map(function (s) {
    var p = s.split(":"), label = p[0], key = p[1] || label.toLowerCase();
    return { label: label, stems: tokens(key) };
  }).filter(function (s) { return s.stems.length; });

  // find a stem sequence in a token array; returns every start index
  function findAll(toks, seq) {
    var out = [];
    for (var i = 0; i + seq.length <= toks.length; i++) {
      var ok = true;
      for (var j = 0; j < seq.length; j++) if (toks[i + j] !== seq[j]) { ok = false; break; }
      if (ok) out.push(i);
    }
    return out;
  }
  function hasPhrase(toks, seq) { return findAll(toks, seq).length > 0; }

  /* ---------- keywords ---------- */

  function extractKeywords(jdText) {
    var toks = tokens(jdText), used = new Array(toks.length), found = [], i;
    // 1. known skills, longest phrases first so "machine learning" is not also counted as "learning"
    SKILL_LIST.slice().sort(function (a, b) { return b.stems.length - a.stems.length; }).forEach(function (sk) {
      var starts = findAll(toks, sk.stems).filter(function (st) {
        for (var k = 0; k < sk.stems.length; k++) if (used[st + k]) return false;
        return true;
      });
      if (!starts.length) return;
      starts.forEach(function (st) { for (var k = 0; k < sk.stems.length; k++) used[st + k] = true; });
      found.push({ label: sk.label, stems: sk.stems, count: starts.length, skill: true });
    });
    // 2. repeated word pairs ("data analysis" style) from words not already used
    var pairs = {};
    for (i = 0; i + 1 < toks.length; i++) {
      if (used[i] || used[i + 1] || !usable(toks[i]) || !usable(toks[i + 1])) continue;
      var key = toks[i] + " " + toks[i + 1];
      (pairs[key] = pairs[key] || []).push(i);
    }
    Object.keys(pairs).forEach(function (k) {
      if (pairs[k].length < 2) return;
      pairs[k].forEach(function (st) { used[st] = used[st + 1] = true; });
      found.push({ label: k, stems: k.split(" "), count: pairs[k].length, skill: false });
    });
    // 3. repeated single words
    var singles = {};
    toks.forEach(function (t, idx) { if (!used[idx] && usable(t)) (singles[t] = singles[t] || []).push(idx); });
    Object.keys(singles).forEach(function (t) {
      if (singles[t].length >= 2) found.push({ label: t, stems: [t], count: singles[t].length, skill: false });
    });
    found.sort(function (a, b) { return (b.count + (b.skill ? 2 : 0)) - (a.count + (a.skill ? 2 : 0)) || a.label.localeCompare(b.label); });
    return found.slice(0, 30);
  }
  function usable(t) { return t.length >= 3 && !STOP_SET[t] && !GEN_SET[t] && !/^\d+$/.test(t); }

  function matchKeywords(resumeText, jdText) {
    var kws = extractKeywords(jdText), rt = tokens(resumeText);
    var matched = [], missing = [];
    kws.forEach(function (k) { (hasPhrase(rt, k.stems) ? matched : missing).push({ label: k.label, count: k.count, skill: k.skill }); });
    var total = kws.length;
    return { total: total, matched: matched, missing: missing, percent: total >= 3 ? Math.round(matched.length / total * 100) : null };
  }

  /* ---------- sections and headings ---------- */

  var HEADINGS = {
    summary: "summary|professional summary|career summary|profile|professional profile|about me|about|objective|career objective|personal statement|executive summary|summary of qualifications",
    experience: "experience|work experience|professional experience|employment history|work history|employment|internships|internship|internship experience|industry experience|relevant experience|experience and internships",
    education: "education|academic background|academic qualifications|educational qualifications|qualifications|academics|academic details|education and qualifications|education and training",
    skills: "skills|technical skills|key skills|core skills|core competencies|skills and tools|technical proficiency|skills summary|areas of expertise|tools and technologies|technologies|technical expertise|it skills",
    projects: "projects|academic projects|personal projects|key projects|project work|selected projects|technical projects|projects and internships",
    certifications: "certifications|certificates|licenses and certifications|licences and certifications|courses|training and certifications|courses and certifications|professional certifications|online courses|certifications and courses",
    achievements: "achievements|accomplishments|awards|honors|honours|awards and achievements|achievements and awards|extracurricular activities|extracurriculars|positions of responsibility|activities|leadership|co curricular activities",
    other: "languages|interests|hobbies|hobbies and interests|declaration|references|personal details|personal information|volunteering|volunteer experience|publications|links|contact|contact details|contact information"
  };
  var HEAD_MAP = {};
  Object.keys(HEADINGS).forEach(function (type) { HEADINGS[type].split("|").forEach(function (h) { HEAD_MAP[h] = type; }); });

  function headingKey(s) { return s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim(); }

  function scanHeadings(text) {
    var lines = text.split(/\r?\n/), found = {}, list = [], odd = [], first = true;
    lines.forEach(function (raw) {
      var line = raw.trim();
      if (!line) return;
      var isFirst = first; first = false;
      // "Skills: Python, SQL" on one line still counts as a skills heading
      var inline = /^([A-Za-z &\/]{3,35}):\s*\S/.exec(line);
      if (inline && HEAD_MAP[headingKey(inline[1])]) { var ti = HEAD_MAP[headingKey(inline[1])]; found[ti] = true; list.push({ text: inline[1].trim(), type: ti }); return; }
      if (line.length > 50 || /[.!?]$/.test(line)) return;
      var key = headingKey(line);
      if (key && key.split(" ").length <= 5 && HEAD_MAP[key]) { found[HEAD_MAP[key]] = true; list.push({ text: line.replace(/:$/, ""), type: HEAD_MAP[key] }); return; }
      if (isFirst) return; // the name
      var words = line.replace(/:$/, "").split(/\s+/);
      var caps = /^[A-Z][A-Z &\/\-]{2,}$/.test(line) && words.length <= 4;
      var colon = /:$/.test(line) && words.length <= 4 && !/[@\d]/.test(line);
      if ((caps || colon) && !/[@\d]/.test(line)) odd.push(line.replace(/:$/, ""));
    });
    return { found: found, list: list, odd: odd.filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(0, 6) };
  }

  /* ---------- contact details ---------- */

  function scanContact(text) {
    return {
      email: /[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/.test(text),
      phone: /(?:\+?\d[\s\-().]?){10,14}/.test(text.replace(/\d{4}\s*[-–]\s*\d{4}/g, "")),
      linkedin: /linkedin\.com\/\S+/i.test(text),
      github: /github\.com\/\S+/i.test(text)
    };
  }

  /* ---------- vague and weak wording ---------- */

  var WEAK = [
    ["responsible for", "Duty wording", "Start with an action verb and say what changed: led, built, tested, reduced."],
    ["duties included", "Duty wording", "Describe outcomes, not a list of duties."],
    ["worked on", "Duty wording", "Say what you did and what came of it: built, designed, tested, fixed."],
    ["worked with", "Duty wording", "Name your own part: what you did with it, and the result."],
    ["helped with", "Unclear contribution", "State your own contribution instead of the group's."],
    ["helped to", "Unclear contribution", "State your own contribution instead of the group's."],
    ["assisted", "Unclear contribution", "State what you did yourself, for example built, tested, wrote."],
    ["involved in", "Unclear contribution", "Say what your role was."],
    ["participated in", "Unclear contribution", "Say what your role was."],
    ["tasked with", "Duty wording", "Lead with the action and its result."],
    ["hard working", "Claim without proof", "Show it with an example or a result instead of describing yourself."],
    ["hard-working", "Claim without proof", "Show it with an example or a result instead of describing yourself."],
    ["hardworking", "Claim without proof", "Show it with an example or a result instead of describing yourself."],
    ["team player", "Claim without proof", "Replace with a real example, such as a group project and your role in it."],
    ["fast learner", "Claim without proof", "Give an example: a tool or course you picked up and what you made with it."],
    ["quick learner", "Claim without proof", "Give an example: a tool or course you picked up and what you made with it."],
    ["detail oriented", "Claim without proof", "Show it with a result, such as defects you caught or errors you removed."],
    ["detail-oriented", "Claim without proof", "Show it with a result, such as defects you caught or errors you removed."],
    ["self motivated", "Claim without proof", "Show it with something you started on your own."],
    ["self-motivated", "Claim without proof", "Show it with something you started on your own."],
    ["result oriented", "Claim without proof", "State the result instead."],
    ["results oriented", "Claim without proof", "State the result instead."],
    ["results-oriented", "Claim without proof", "State the result instead."],
    ["go-getter", "Claim without proof", "Replace with something you achieved."],
    ["motivated individual", "Claim without proof", "Replace with what you can do and have done."],
    ["good communication skills", "Claim without proof", "Show communication through an example: a presentation, a report, a team you coordinated."],
    ["excellent communication skills", "Claim without proof", "Show communication through an example: a presentation, a report, a team you coordinated."],
    ["think outside the box", "Cliché", "Describe one idea of yours and what it changed."],
    ["challenging position", "Cliché objective", "Replace the objective with two lines on what you can do and the role you want."],
    ["challenging role", "Cliché objective", "Replace the objective with two lines on what you can do and the role you want."],
    ["challenging environment", "Cliché objective", "Replace the objective with two lines on what you can do and the role you want."],
    ["references available", "Not needed", "Leave this out and use the space for your work."],
    ["various", "Vague word", "Name the specific items, tools or tasks."],
    ["and so on", "Vague word", "Name the specific items."],
    ["etc", "Vague word", "Name the specific items, or drop the list ending."],
    ["many ", "Vague word", "Give the number, for example 5 projects."],
    ["several ", "Vague word", "Give the number."],
    ["stuff", "Vague word", "Name the specific thing."]
  ].map(function (w) {
    var core = w[0].trim();
    return { phrase: core, kind: w[1], tip: w[2], re: new RegExp("\\b" + escRe(core).replace(/\\?[ \-]/g, "[\\s\\-]") + (/[a-z]$/i.test(core) ? "\\b" : ""), "gi") };
  });

  function scanWeak(text) {
    var out = [], MAX = 40;
    WEAK.forEach(function (w) {
      var m; w.re.lastIndex = 0;
      while ((m = w.re.exec(text)) && out.length < MAX) {
        out.push({ phrase: m[0], kind: w.kind, tip: w.tip, index: m.index, length: m[0].length });
        if (m[0].length === 0) w.re.lastIndex++;
      }
    });
    out.sort(function (a, b) { return a.index - b.index; });
    // drop overlaps ("worked on" inside a longer match)
    return out.filter(function (x, i) { return !i || x.index >= out[i - 1].index + out[i - 1].length; }).map(function (x) {
      var start = text.lastIndexOf("\n", x.index) + 1, end = text.indexOf("\n", x.index); if (end < 0) end = text.length;
      var line = text.slice(start, end).trim();
      x.snippet = line.length > 140 ? line.slice(0, 137) + "..." : line;
      return x;
    });
  }

  /* ---------- bullets, numbers, length ---------- */

  function scanBullets(text) {
    var lines = text.split(/\r?\n/).map(function (l) { return l.trim(); });
    var bullets = lines.filter(function (l) { return /^[\-•*–·▪●◦‣]\s*\S/.test(l); });
    var withNum = bullets.filter(function (l) { return /\d/.test(l); });
    return { bullets: bullets.length, withNumbers: withNum.length };
  }
  function wordCount(text) { return (text.match(/\S+/g) || []).length; }

  /* ---------- the analysis ---------- */

  function analyze(resumeIn, jdIn) {
    var truncated = { resume: false, jd: false };
    var resume = String(resumeIn || ""), jd = String(jdIn || "");
    if (resume.length > LIMITS.resume) { resume = resume.slice(0, LIMITS.resume); truncated.resume = true; }
    if (jd.length > LIMITS.jd) { jd = jd.slice(0, LIMITS.jd); truncated.jd = true; }
    var words = wordCount(resume);
    var res = { words: words, truncated: truncated, empty: words === 0, keywords: null, checks: [], weak: [], headings: null, contact: null, bullets: null, suggestions: [] };
    if (res.empty) return res;

    var heads = scanHeadings(resume), contact = scanContact(resume), bl = scanBullets(resume), weak = scanWeak(resume);
    res.headings = heads; res.contact = contact; res.bullets = bl; res.weak = weak;
    if (wordCount(jd) >= 5) res.keywords = matchKeywords(resume, jd);

    function add(id, status, title, detail) { res.checks.push({ id: id, status: status, title: title, detail: detail }); }
    add("email", contact.email ? "pass" : "fail", "Email address", contact.email ? "An email address was found." : "No email address found. Recruiters need a way to reach you; put it near the top as plain text.");
    add("phone", contact.phone ? "pass" : "warn", "Phone number", contact.phone ? "A phone number was found." : "No phone number found. Add one in plain text, with the country code if you apply from abroad.");
    add("links", contact.linkedin || contact.github ? "pass" : "warn", "Profile link", contact.linkedin || contact.github ? "A LinkedIn or GitHub link was found." : "No LinkedIn or GitHub link found. For technical roles, a GitHub profile with your projects helps.");
    add("education", heads.found.education ? "pass" : "fail", "Education section", heads.found.education ? "An education heading was recognised." : "No education heading recognised. Use a plain heading such as \"Education\".");
    add("skills", heads.found.skills ? "pass" : "fail", "Skills section", heads.found.skills ? "A skills heading was recognised." : "No skills heading recognised. A plain \"Skills\" section is the first place many tools and recruiters look.");
    var exp = heads.found.experience || heads.found.projects;
    add("experience", exp ? "pass" : "fail", "Experience or projects", exp ? "An experience, internship or projects heading was recognised." : "No experience, internship or projects heading recognised. If you are a fresher, a \"Projects\" section counts.");
    add("summary", heads.found.summary ? "pass" : "warn", "Summary", heads.found.summary ? "A summary or objective heading was recognised." : "No summary found. Two lines on what you do and want can help, but it is optional.");
    add("headings", heads.odd.length ? "warn" : "pass", "Recognisable headings", heads.odd.length ? "These lines look like headings but are not standard names: " + heads.odd.join(", ") + ". If they are headings, consider a standard name. Ignore any that are company names." : "No unusual headings found.");
    add("dates", /\b(?:19|20)\d{2}\b/.test(resume) ? "pass" : "warn", "Dates", /\b(?:19|20)\d{2}\b/.test(resume) ? "Years were found." : "No years found. Add dates for your education, internships and projects.");
    var lenStatus = words < 150 ? "warn" : words > 900 ? "warn" : "pass";
    add("length", lenStatus, "Length", words + " words. " + (words < 150 ? "This is short; add detail about your projects and results." : words > 900 ? "This is long for most students and early-career resumes. A one-page resume is often around 400 to 700 words." : "A reasonable length."));
    if (bl.bullets >= 3) {
      var share = bl.withNumbers / bl.bullets;
      add("numbers", share >= 0.3 ? "pass" : "warn", "Measurable results", bl.withNumbers + " of " + bl.bullets + " bullet points contain a number. " + (share >= 0.3 ? "" : "Add figures you can support, such as users, marks, time saved or size of data."));
    } else {
      add("numbers", "warn", "Bullet points", "Few bullet points were found. If your resume uses bullets, they may have been lost when you pasted. Short bullets make results easier to scan.");
    }
    var pronouns = (resume.match(/\b(?:I|my|me)\b/g) || []).length;
    add("pronouns", pronouns >= 3 ? "warn" : "pass", "First-person wording", pronouns >= 3 ? "\"I\", \"my\" or \"me\" appears " + pronouns + " times. Resumes usually drop these: write \"Built a quiz app\" instead of \"I built my quiz app\"." : "Little first-person wording.");
    add("weak", weak.length ? "warn" : "pass", "Vague or weak wording", weak.length ? weak.length + " phrase" + (weak.length === 1 ? "" : "s") + " flagged below." : "None of the flagged phrases were found.");

    // prioritised suggestions
    var s = res.suggestions;
    res.checks.filter(function (c) { return c.status === "fail"; }).forEach(function (c) { s.push(c.detail); });
    if (res.keywords && res.keywords.missing.length) {
      var top = res.keywords.missing.slice(0, 6).map(function (k) { return k.label; }).join(", ");
      s.push("The job description repeats these terms that your resume does not contain: " + top + ". Add one only where it honestly describes something you have done or know.");
    } else if (!res.keywords) {
      s.push("Paste a job description to see which of its keywords your resume already contains.");
    }
    if (weak.length) s.push("Rewrite the flagged phrases: lead with an action verb and show what you achieved.");
    res.checks.filter(function (c) { return c.status === "warn" && c.id !== "weak"; }).slice(0, 4).forEach(function (c) { s.push(c.detail); });
    return res;
  }

  var api = { analyze: analyze, extractKeywords: extractKeywords, matchKeywords: matchKeywords, scanHeadings: scanHeadings, scanContact: scanContact, scanWeak: scanWeak, scanBullets: scanBullets, tokens: tokens, LIMITS: LIMITS };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  root.SkillPrepATS = api;

  /* ---------- page ---------- */
  if (typeof document === "undefined") return;
  var host = document.getElementById("atsApp");
  if (!host) return;

  var SAMPLE_RESUME = [
    "Asha Verma", "asha.sample@example.com | +91 98765 43210 | Pune", "github.com/asha-sample", "",
    "OBJECTIVE", "To obtain a challenging position in a reputed company where I can use my skills.", "",
    "EDUCATION", "B.Tech in Computer Science, Sample Institute of Technology, 2022 - 2026, CGPA 8.1", "",
    "PROJECTS", "Library Manager", "- Responsible for a small app to track book loans, built with Python and SQLite",
    "- Worked on search and due-date reminders for 3 test users", "Portfolio Site", "- Built a responsive portfolio with HTML and CSS and published it on GitHub Pages", "",
    "Technical Skills", "Python, SQL, HTML, CSS, Git", "",
    "STRENGTHS", "Hard working team player and fast learner with good communication skills."
  ].join("\n");
  var SAMPLE_JD = [
    "Junior Python Developer (Fresher)",
    "We are looking for a junior developer to build and maintain internal tools in Python.",
    "You will write SQL queries, work with REST APIs and use Git for version control.",
    "Knowledge of data structures and algorithms, Flask or Django, and problem solving is expected.",
    "Our team uses Agile practices and writes unit tests for every feature. Python testing experience is a plus.",
    "Good communication and the ability to work with a team are important."
  ].join("\n");

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function btn(text, cls, fn) { var b = el("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; }

  var resumeBox, jdBox, resumeCount, jdCount, out;

  function field(id, label, hint, rows, max) {
    var wrap = el("div", "rf"), lab = el("label", "", label); lab.setAttribute("for", id);
    var ta = el("textarea"); ta.id = id; ta.rows = rows; ta.maxLength = max; ta.spellcheck = false; ta.setAttribute("aria-describedby", id + "Hint");
    var hintEl = el("p", "ats-hint", hint); hintEl.id = id + "Hint";
    var count = el("span", "ats-count", ""); count.setAttribute("aria-hidden", "true");
    function upd() { count.textContent = ta.value.length.toLocaleString("en-IN") + " / " + max.toLocaleString("en-IN") + " characters"; }
    ta.addEventListener("input", upd); upd();
    lab.appendChild(ta); wrap.appendChild(lab); wrap.appendChild(hintEl); wrap.appendChild(count);
    return { wrap: wrap, ta: ta, update: upd };
  }

  function section(title, id) { var s = el("section", "card ats-block"); var h = el("h3", "", title); if (id) h.id = id; s.appendChild(h); return s; }

  var STATUS = { pass: ["Pass", "ats-pass"], warn: ["Check", "ats-warn"], fail: ["Fix", "ats-fail"] };

  function render(r) {
    out.textContent = "";
    var head = el("h2", "ats-result-title", "Your results"); head.tabIndex = -1; out.appendChild(head);
    if (r.empty) { out.appendChild(el("p", "card", "Paste your resume text first. Copy it from your document, or press \"Load sample\" to see how the checker works.")); return head; }
    if (r.truncated.resume || r.truncated.jd) out.appendChild(el("p", "card ats-note", "Some text was over the length limit and was cut off before checking: " + [r.truncated.resume ? "resume" : "", r.truncated.jd ? "job description" : ""].filter(Boolean).join(" and ") + "."));

    var passed = r.checks.filter(function (c) { return c.status === "pass"; }).length;
    var stats = el("div", "ats-stats");
    var s1 = el("div", "card ats-stat"); s1.appendChild(el("p", "ats-stat-label", "Keyword match"));
    s1.appendChild(el("p", "ats-stat-num", r.keywords && r.keywords.percent !== null ? r.keywords.percent + "%" : "Not available"));
    s1.appendChild(el("p", "ats-stat-note", r.keywords ? (r.keywords.percent !== null ? r.keywords.matched.length + " of " + r.keywords.total + " keywords from the job description appear in your resume." : "Too few keywords found in the job description. Paste the full advert.") : "Paste a job description to calculate this."));
    var s2 = el("div", "card ats-stat"); s2.appendChild(el("p", "ats-stat-label", "Structure and wording checks"));
    s2.appendChild(el("p", "ats-stat-num", passed + " of " + r.checks.length + " passed"));
    s2.appendChild(el("p", "ats-stat-note", "These are rule-of-thumb checks on the text you pasted."));
    stats.appendChild(s1); stats.appendChild(s2); out.appendChild(stats);
    out.appendChild(el("p", "ats-note", "This is a readiness and quality check, not a copy of any employer's system, and the percentage does not predict whether you will be shortlisted."));

    // suggestions
    var sug = section("What to improve first"); var ol = el("ol");
    r.suggestions.slice(0, 8).forEach(function (t) { ol.appendChild(el("li", "", t)); });
    if (!r.suggestions.length) ol.appendChild(el("li", "", "No major problems found by these checks. Read the resume once more for accuracy and spelling."));
    sug.appendChild(ol); out.appendChild(sug);

    // keywords
    if (r.keywords && r.keywords.total) {
      var kb = section("Keywords from the job description");
      kb.appendChild(el("h4", "", "Missing (" + r.keywords.missing.length + ")"));
      kb.appendChild(tagList(r.keywords.missing, "Nothing missing: every keyword found in the job description also appears in your resume."));
      kb.appendChild(el("h4", "", "Found in your resume (" + r.keywords.matched.length + ")"));
      kb.appendChild(tagList(r.keywords.matched, "No keywords from the job description were found in your resume."));
      kb.appendChild(el("p", "ats-hint", "The number after a keyword is how often it appears in the job description. Only add a missing keyword if it describes something you really have done or know."));
      out.appendChild(kb);
    }

    // structure
    var sb = section("Resume structure"); var ul = el("ul", "ats-checks");
    r.checks.forEach(function (c) {
      var li = el("li", "ats-check"), st = STATUS[c.status], badge = el("span", "ats-badge " + st[1], st[0]);
      var body = el("div"); body.appendChild(el("p", "ats-check-title", c.title)); body.appendChild(el("p", "ats-check-detail", c.detail));
      li.appendChild(badge); li.appendChild(body); ul.appendChild(li);
    });
    sb.appendChild(ul);
    if (r.headings.list.length) sb.appendChild(el("p", "ats-hint", "Headings recognised: " + r.headings.list.map(function (h) { return h.text; }).join(", ") + "."));
    out.appendChild(sb);

    // weak language
    if (r.weak.length) {
      var wb = section("Vague or weak wording"); var wl = el("ul", "ats-weak");
      r.weak.slice(0, 20).forEach(function (w) {
        var li = el("li"); var p = el("p", "ats-weak-phrase");
        p.appendChild(el("mark", "", w.phrase)); p.appendChild(document.createTextNode(" " + w.kind));
        li.appendChild(p); li.appendChild(el("p", "ats-weak-line", w.snippet)); li.appendChild(el("p", "ats-weak-tip", w.tip));
        wl.appendChild(li);
      });
      wb.appendChild(wl);
      if (r.weak.length > 20) wb.appendChild(el("p", "ats-hint", "Showing the first 20 of " + r.weak.length + "."));
      out.appendChild(wb);
    }
    return head;
  }

  function tagList(items, empty) {
    if (!items.length) return el("p", "ats-hint", empty);
    var ul = el("ul", "ats-tags");
    items.forEach(function (k) { ul.appendChild(el("li", "ats-tag", k.label + (k.count > 1 ? " (" + k.count + ")" : ""))); });
    return ul;
  }

  function run() {
    var r = analyze(resumeBox.value, jdBox.value), head = render(r);
    head.focus({ preventScroll: true });
    head.scrollIntoView({ behavior: window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  host.textContent = "";
  var grid = el("div", "ats-inputs");
  var f1 = field("atsResume", "Your resume text", "Paste plain text copied from your resume. Nothing is uploaded or saved.", 16, LIMITS.resume);
  var f2 = field("atsJd", "Job description (optional)", "Paste the advert for the job you want. Without it you still get the structure and wording checks.", 16, LIMITS.jd);
  resumeBox = f1.ta; jdBox = f2.ta; grid.appendChild(f1.wrap); grid.appendChild(f2.wrap); host.appendChild(grid);
  var actions = el("div", "ats-actions");
  actions.appendChild(btn("Check my resume", "btn", run));
  actions.appendChild(btn("Load sample", "btn btn-outline", function () { resumeBox.value = SAMPLE_RESUME; jdBox.value = SAMPLE_JD; f1.update(); f2.update(); }));
  actions.appendChild(btn("Clear", "btn btn-ghost", function () { resumeBox.value = ""; jdBox.value = ""; f1.update(); f2.update(); out.textContent = ""; resumeBox.focus(); }));
  host.appendChild(actions);
  out = el("div", "ats-out"); out.id = "atsOut"; out.setAttribute("aria-live", "polite"); host.appendChild(out);
})(typeof window !== "undefined" ? window : this);
