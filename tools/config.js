// ===== SkillPrep site configuration — edit these, then run:  node tools/build.js =====
module.exports = {
  siteName: "SkillPrep",
  // Public address of the site (no trailing slash needed). Used for canonical URLs,
  // the sitemap and social-share tags. If you move the site, change it here and rebuild.
  siteUrl: "https://skillsprep.github.io/",
  // Path the site is served from. "/" for a user site (username.github.io),
  // "/repo-name/" for a project site. Only the 404 page needs it (GitHub Pages serves
  // 404.html from any URL depth); every other page uses relative links.
  basePath: "/",
  // Date shown as "Last reviewed" on every guide (ISO). Update when you re-check content.
  lastReviewed: "2026-10-18",
  // Date shown as "Last updated" on the Privacy page only (kept separate so it doesn't claim guides were re-reviewed).
  privacyUpdated: "2026-12-19",
  // Homepage category filter: these six chips show first; every other category sits behind "More categories".
  // Reorder from Search Console / AdSense page data when you have it. Each name must match a guide's category (the build checks).
  featuredCategories: ["Excel", "Python", "SQL", "Power BI", "Generative AI", "Project Management"],
  // Old hash-style links (#/post/<old-slug>) are redirected to the new pages.
  legacySlugs: {
    "excel-assessment-guide": "excel-study-guide",
    "python-assessment-guide": "python-study-guide",
    "javascript-assessment-guide": "javascript-study-guide",
    "project-management-assessment-guide": "project-management-study-guide",
    "sql-assessment-guide": "sql-study-guide",
    "digital-marketing-assessment-guide": "digital-marketing-study-guide",
    "git-github-assessment-guide": "git-study-guide",
    "powerpoint-assessment-guide": "powerpoint-study-guide",
    "assessment-basics-faq": "linkedin-skill-assessments-retired",
    "generative-ai-microsoft-linkedin-guide": "generative-ai-career-essentials-practice-test",
    "lean-six-sigma-sustainability-mock-test": "lean-six-sigma-practice-test"
  },
  // Meta descriptions for guides whose excerpt is longer than 158 characters (the build fails otherwise, so a
  // description is never cut off mid-sentence). Write complete sentences; Google shows what fits the screen.
  descriptions: {
    "excel-study-guide": "Core Excel skills for work and interviews: lookup formulas, text and logical functions, pivot tables, and 20 practice questions with explanations.",
    "python-study-guide": "Python fundamentals for interviews and skills tests: data structures, comprehensions, exceptions and functions, with explained practice questions.",
    "lean-six-sigma-practice-test": "30 practice questions on the 5-Whys, PDCA, the DOWNTIME wastes, stakeholder engagement and sustainability, with instant scoring and explanations.",
    "power-bi-study-guide": "Power BI essentials for interviews and the PL-300 skill areas: Power Query, star schemas, DAX measures, reports and security, with a 20-question quiz.",
    "power-bi-practice-test": "40 unofficial practice questions across the four PL-300 skill areas, with topic practice, bookmarks, an optional timer and an explanation for every answer.",
    "lean-six-sigma-study-guide": "DMAIC, PDCA, 5 Whys, fishbone diagrams, Pareto analysis, Cp and Cpk, control charts and the DOWNTIME wastes, with worked examples and a 20-question quiz.",
    "google-sheets-study-guide": "Core and advanced Google Sheets formulas, QUERY, IMPORTRANGE, pivot tables, sharing and Apps Script, with exercises and a 20-question quiz.",
    "advanced-python-study-guide": "Advanced Python for interviews: generators, decorators, dataclasses, context managers and async, with runnable examples and a 20-question quiz.",
    "practical-ai-study-guide": "Practical AI at work: write clear prompts, check AI output, protect private data and understand NIST and EU AI rules, with a 20-question quiz.",
    "developer-skills-study-guide": "Developer fundamentals: the command line, HTTP and APIs, JSON, debugging, testing and security basics, with runnable examples and a 20-question quiz.",
    "generative-ai-career-essentials-practice-test": "An unofficial 164-question practice test on generative AI: Copilot in Microsoft 365, LLMs, prompt engineering and AI ethics, with scoring and explanations."
  },
  // Shorter page titles (shown in search results and browser tabs) where "<title> | SkillPrep" would exceed 60
  // characters. The on-page H1 keeps the full title.
  seoTitles: {
    "excel-study-guide": "Excel Study Guide: Lookups, Pivots & Functions",
    "project-management-study-guide": "Project Management Study Guide: Key Concepts",
    "digital-marketing-study-guide": "Digital Marketing Study Guide: SEO & Metrics",
    "linkedin-skill-assessments-retired": "LinkedIn Skill Assessments Retired: Alternatives",
    "generative-ai-career-essentials-practice-test": "Career Essentials in Generative AI Practice Test",
    "lean-six-sigma-practice-test": "Lean Six Sigma Practice Test: 30 Questions",
    "advanced-python-study-guide": "Advanced Python Study Guide: Generators & Async",
    "lean-six-sigma-study-guide": "Lean Six Sigma Study Guide: DMAIC & Tools",
    "google-sheets-study-guide": "Google Sheets Study Guide: Formulas & QUERY",
    "practical-ai-study-guide": "Practical AI at Work: Prompting and Checking",
    "developer-skills-study-guide": "Developer Fundamentals: HTTP, APIs, Debugging"
  },
  // Real last-change dates for sitemap lastmod, for pages that are not guides (guides use their own "reviewed" date).
  pageUpdated: { "aptitude/": "2026-12-30", "calculators/": "2026-12-26", "interview/": "2026-12-19", "typing-test/": "2026-12-15", "ats-checker/": "2026-12-15", "resume-builder/": "2026-12-14", "contact/": "2026-11-14", "projects/": "2026-11-22", "practice-tests/": "2026-11-27", "about/": "2026-11-27" },
  // Hand-picked "Related guides" shown in each guide's sidebar (slug -> up to 3 slugs). Edit freely;
  // the build fails if a slug doesn't exist. Guides not listed fall back to the first other guides.
  related: {
    "excel-study-guide": ["google-sheets-study-guide", "sql-study-guide", "power-bi-study-guide"],
    "python-study-guide": ["advanced-python-study-guide", "sql-study-guide", "javascript-study-guide"],
    "advanced-python-study-guide": ["python-study-guide", "javascript-study-guide", "git-study-guide"],
    "javascript-study-guide": ["git-study-guide", "python-study-guide", "sql-study-guide"],
    "project-management-study-guide": ["lean-six-sigma-practice-test", "excel-study-guide", "powerpoint-study-guide"],
    "power-bi-practice-test": [
      ["Study guide for Exam PL-300: Microsoft Power BI Data Analyst — Microsoft Learn", "https://learn.microsoft.com/en-us/certifications/resources/study-guides/PL-300"],
      ["Use Performance Analyzer to examine report element performance — Microsoft Learn", "https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-performance-analyzer"],
      ["Create calculation groups in Power BI Desktop — Microsoft Learn", "https://learn.microsoft.com/en-us/power-bi/transform-model/calculation-groups"],
      ["DATEADD function (DAX) — Microsoft Learn", "https://learn.microsoft.com/en-us/dax/dateadd-function-dax"],
      ["Model relationships in Power BI Desktop — Microsoft Learn", "https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-relationships-understand"],
      ["Understand star schema and the importance for Power BI — Microsoft Learn", "https://learn.microsoft.com/en-us/power-bi/guidance/star-schema"],
      ["Data profiling tools in Power Query — Microsoft Learn", "https://learn.microsoft.com/en-us/power-query/data-profiling-tools"],
      ["Privacy levels in Power Query — Microsoft Learn", "https://learn.microsoft.com/en-us/power-query/privacy-levels"],
      ["DirectQuery in Power BI — Microsoft Learn", "https://learn.microsoft.com/en-us/power-bi/connect-data/desktop-directquery-about"],
      ["Paginated reports in Power BI — Microsoft Learn", "https://learn.microsoft.com/en-us/power-bi/paginated-reports/paginated-reports-report-builder-power-bi"],
      ["Roles in workspaces in Power BI — Microsoft Learn", "https://learn.microsoft.com/en-us/power-bi/collaborate-share/service-roles-new-workspaces"],
      ["Row-level security (RLS) with Power BI — Microsoft Learn", "https://learn.microsoft.com/en-us/fabric/security/service-admin-row-level-security"],
      ["What is an on-premises data gateway? — Microsoft Learn", "https://learn.microsoft.com/en-us/power-bi/connect-data/service-gateway-onprem"],
      ["Configure scheduled refresh — Microsoft Learn", "https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-scheduled-refresh"],
      ["Create and publish a workspace app — Microsoft Learn", "https://learn.microsoft.com/en-us/power-bi/collaborate-share/service-create-distribute-apps"],
      ["Endorse your content — Microsoft Learn", "https://learn.microsoft.com/en-us/power-bi/collaborate-share/service-endorse-content"]
    ],
    "power-bi-study-guide": [
      ["Study guide for Exam PL-300: Microsoft Power BI Data Analyst — Microsoft Learn", "https://learn.microsoft.com/en-us/certifications/resources/study-guides/PL-300"],
      ["New name for Power BI datasets (semantic models) — Microsoft Learn", "https://learn.microsoft.com/power-bi/connect-data/service-datasets-rename"],
      ["Understand star schema and the importance for Power BI — Microsoft Learn", "https://learn.microsoft.com/en-us/power-bi/guidance/star-schema"],
      ["Model relationships in Power BI Desktop — Microsoft Learn", "https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-relationships-understand"],
      ["Set and use date tables in Power BI Desktop — Microsoft Learn", "https://learn.microsoft.com/en-us/power-bi/guidance/model-date-tables"],
      ["CALCULATE function (DAX) — Microsoft Learn", "https://learn.microsoft.com/en-us/dax/calculate-function-dax"],
      ["DirectQuery in Power BI — Microsoft Learn", "https://learn.microsoft.com/en-us/power-bi/connect-data/desktop-directquery-about"],
      ["Configure scheduled refresh — Microsoft Learn", "https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-scheduled-refresh"],
      ["Row-level security (RLS) with Power BI — Microsoft Learn", "https://learn.microsoft.com/en-us/fabric/security/service-admin-row-level-security"]
    ],
    "google-sheets-study-guide": ["excel-study-guide", "sql-study-guide", "power-bi-study-guide"],
    "sql-study-guide": ["excel-study-guide", "power-bi-study-guide", "python-study-guide"],
    "power-bi-study-guide": ["power-bi-practice-test", "excel-study-guide", "sql-study-guide"],
    "power-bi-practice-test": ["power-bi-study-guide", "excel-study-guide", "sql-study-guide"],
    "digital-marketing-study-guide": ["excel-study-guide", "powerpoint-study-guide", "generative-ai-career-essentials-practice-test"],
    "git-study-guide": ["developer-skills-study-guide", "javascript-study-guide", "python-study-guide"],
    "developer-skills-study-guide": ["git-study-guide", "javascript-study-guide", "python-study-guide"],
    "powerpoint-study-guide": ["excel-study-guide", "digital-marketing-study-guide", "generative-ai-career-essentials-practice-test"],
    "linkedin-skill-assessments-retired": ["generative-ai-career-essentials-practice-test", "excel-study-guide", "python-study-guide"],
    "generative-ai-career-essentials-practice-test": ["practical-ai-study-guide", "powerpoint-study-guide", "digital-marketing-study-guide"],
    "practical-ai-study-guide": ["generative-ai-career-essentials-practice-test", "google-sheets-study-guide", "excel-study-guide"],
    "lean-six-sigma-study-guide": ["lean-six-sigma-practice-test", "project-management-study-guide", "excel-study-guide"],
    "lean-six-sigma-practice-test": ["lean-six-sigma-study-guide", "project-management-study-guide", "excel-study-guide"]
  },
  // Authoritative references shown under each guide ("Sources & further reading").
  sources: {
    "developer-skills-study-guide": [
      ["HTTP request methods — MDN Web Docs", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods"],
      ["HTTP response status codes — MDN Web Docs", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status"],
      ["JSON — MDN Web Docs", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON"],
      ["unittest — The Python Standard Library", "https://docs.python.org/3/library/unittest.html"],
      ["OWASP Top Ten", "https://owasp.org/www-project-top-ten/"],
      ["SQL Injection Prevention Cheat Sheet — OWASP", "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html"],
      ["Input Validation Cheat Sheet — OWASP", "https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html"],
      ["Secrets Management Cheat Sheet — OWASP", "https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html"]
    ],
    "practical-ai-study-guide": [
      ["Prompt design strategies — Google AI for Developers", "https://ai.google.dev/gemini-api/docs/prompting-strategies"],
      ["Prompt engineering overview — Claude Docs", "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview"],
      ["AI Risk Management Framework — NIST", "https://www.nist.gov/itl/ai-risk-management-framework"],
      ["The EU Artificial Intelligence Act", "https://artificialintelligenceact.eu/"]
    ],
    "advanced-python-study-guide": [
      ["Yield expressions — The Python Language Reference", "https://docs.python.org/3/reference/expressions.html#yield-expressions"],
      ["functools — The Python Standard Library", "https://docs.python.org/3/library/functools.html"],
      ["dataclasses — The Python Standard Library", "https://docs.python.org/3/library/dataclasses.html"],
      ["Coroutines and tasks — asyncio", "https://docs.python.org/3/library/asyncio-task.html"],
      ["Glossary: global interpreter lock", "https://docs.python.org/3/glossary.html#term-global-interpreter-lock"],
      ["contextlib — The Python Standard Library", "https://docs.python.org/3/library/contextlib.html"],
      ["Errors and exceptions — The Python Tutorial", "https://docs.python.org/3/tutorial/errors.html"]
    ],
    "google-sheets-study-guide": [
      ["QUERY — Google Docs Editors Help", "https://support.google.com/docs/answer/3093343"],
      ["FILTER — Google Docs Editors Help", "https://support.google.com/docs/answer/3093197"],
      ["XLOOKUP — Google Docs Editors Help", "https://support.google.com/docs/answer/12405947"],
      ["ARRAYFORMULA — Google Docs Editors Help", "https://support.google.com/docs/answer/3093275"],
      ["LET — Google Docs Editors Help", "https://support.google.com/docs/answer/13190535"],
      ["LAMBDA — Google Docs Editors Help", "https://support.google.com/docs/answer/12508718"],
      ["Named functions — Google Docs Editors Help", "https://support.google.com/docs/answer/12504534"],
      ["IMPORTRANGE — Google Docs Editors Help", "https://support.google.com/docs/answer/3093340"],
      ["Pivot tables — Google Docs Editors Help", "https://support.google.com/docs/answer/1272900"],
      ["Share files from Google Drive — Google Docs Editors Help", "https://support.google.com/docs/answer/2494822"],
      ["Protect, hide and edit sheets — Google Docs Editors Help", "https://support.google.com/docs/answer/1218656"],
      ["Data validation — Google Docs Editors Help", "https://support.google.com/docs/answer/186103"],
      ["Macros in Google Sheets — Google Docs Editors Help", "https://support.google.com/docs/answer/7665004"],
      ["Simple triggers — Apps Script, Google for Developers", "https://developers.google.com/apps-script/guides/triggers"],
      ["Installable triggers — Apps Script, Google for Developers", "https://developers.google.com/apps-script/guides/triggers/installable"]
    ],
    "excel-study-guide": [
      ["XLOOKUP function — Microsoft Support", "https://support.microsoft.com/en-us/office/xlookup-function-b7fd680e-6d10-43e6-84f9-88eae8bf5929"],
      ["Create a PivotTable to analyze worksheet data — Microsoft Support", "https://support.microsoft.com/office/18fb0032-b01a-4c99-9a5f-7ab09edde05a"]
    ],
    "python-study-guide": [
      ["Default argument values — The Python Tutorial", "https://docs.python.org/3/tutorial/controlflow.html#default-argument-values"],
      ["Errors and exceptions — The Python Tutorial", "https://docs.python.org/3/tutorial/errors.html"],
      ["Data structures — The Python Tutorial", "https://docs.python.org/3/tutorial/datastructures.html"]
    ],
    "javascript-study-guide": [
      ["Closures — MDN Web Docs", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures"],
      ["JavaScript execution model (event loop) — MDN Web Docs", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop"],
      ["Falsy — MDN Web Docs", "https://developer.mozilla.org/en-US/docs/Glossary/Falsy"]
    ],
    "project-management-study-guide": [
      ["The Scrum Guide (2020)", "https://scrumguides.org/scrum-guide.html"],
      ["PMBOK Guide", "https://www.pmi.org/pmbok-guide-standards/foundational/pmbok"]
    ],
    "sql-study-guide": [
      ["Window functions — PostgreSQL documentation", "https://www.postgresql.org/docs/current/tutorial-window.html"],
      ["Joins and table expressions — PostgreSQL documentation", "https://www.postgresql.org/docs/current/queries-table-expressions.html"]
    ],
    "digital-marketing-study-guide": [
      ["SEO Starter Guide — Google Search Central", "https://developers.google.com/search/docs/fundamentals/seo-starter-guide"],
      ["CAN-SPAM Act: A Compliance Guide for Business — FTC", "https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business"],
      ["Bounce rate — Google Analytics Help", "https://support.google.com/analytics/answer/12195621"]
    ],
    "git-study-guide": [
      ["git-revert — Git documentation", "https://git-scm.com/docs/git-revert"],
      ["git-restore — Git documentation", "https://git-scm.com/docs/git-restore"],
      ["Rebasing — Pro Git book", "https://git-scm.com/book/en/v2/Git-Branching-Rebasing"]
    ],
    "powerpoint-study-guide": [
      ["PowerPoint help & learning — Microsoft Support", "https://support.microsoft.com/en-us/powerpoint"]
    ],
    "linkedin-skill-assessments-retired": [
      ["Skill Assessments - no longer available — LinkedIn Help", "https://www.linkedin.com/help/learning/answer/a1690529"]
    ],
    "generative-ai-career-essentials-practice-test": [
      ["AI Risk Management Framework — NIST", "https://www.nist.gov/itl/ai-risk-management-framework"],
      ["The EU Artificial Intelligence Act", "https://artificialintelligenceact.eu/"],
      ["Microsoft Copilot documentation — Microsoft Learn", "https://learn.microsoft.com/en-us/copilot/"]
    ],
    "lean-six-sigma-study-guide": [
      ["DMAIC — ASQ", "https://asq.org/quality-resources/dmaic"],
      ["PDCA cycle — ASQ", "https://asq.org/quality-resources/pdca-cycle"],
      ["Five Whys — ASQ", "https://asq.org/quality-resources/five-whys"],
      ["Fishbone (cause-and-effect) diagram — ASQ", "https://asq.org/quality-resources/fishbone"],
      ["Pareto chart — ASQ", "https://asq.org/quality-resources/pareto"],
      ["Control chart — ASQ", "https://asq.org/quality-resources/control-chart"],
      ["Process capability — ASQ", "https://asq.org/quality-resources/process-capability"],
      ["Lean — ASQ", "https://asq.org/quality-resources/lean"],
      ["Process capability — NIST/SEMATECH e-Handbook of Statistical Methods", "https://www.itl.nist.gov/div898/handbook/pmc/section1/pmc16.htm"],
      ["Control chart basics — NIST/SEMATECH e-Handbook of Statistical Methods", "https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc31.htm"]
    ],
    "lean-six-sigma-practice-test": [
      ["PDCA cycle — ASQ", "https://asq.org/quality-resources/pdca-cycle"],
      ["Five Whys — ASQ", "https://asq.org/quality-resources/five-whys"],
      ["NAE Grand Challenges for Engineering", "https://www.engineeringchallenges.org/"]
    ]
  }
};
