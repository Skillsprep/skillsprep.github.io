// "Key takeaways" shown near the top of each study guide.
// Plain text only (escaped at build time). Each point restates something the guide itself teaches.
module.exports = {
  "sql-study-guide": [
    "Queries are logically evaluated as FROM/JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, then the row limit. That order explains why aggregates cannot go in WHERE and why a SELECT alias cannot be used in WHERE.",
    "WHERE filters rows before grouping; HAVING filters groups afterwards.",
    "NULL means unknown, and WHERE keeps only rows that are TRUE. One NULL in a NOT IN list empties the result, so use NOT EXISTS or LEFT JOIN with IS NULL.",
    "A WHERE condition on the right table of a LEFT JOIN turns it into an inner join; put it in ON. COUNT(column) ignores NULLs while COUNT(*) does not.",
    "Joining to the many side repeats rows (fan-out) and inflates SUM, so aggregate first. ROW_NUMBER never repeats, RANK repeats then skips, DENSE_RANK repeats without skipping."
  ],
  "excel-study-guide": [
    "VLOOKUP's fourth argument decides everything: FALSE for an exact match. TRUE or omitted means approximate, which needs sorted keys and can be silently wrong.",
    "XLOOKUP matches exactly by default but needs Excel 2021 or 365. On older versions use INDEX/MATCH, SUMIFS and COUNTIFS.",
    "A lookup that fails on a value that looks right usually means trailing spaces or numbers stored as text. Check with TRIM and VALUE.",
    "A pivot table is built from a snapshot, so Refresh after the data changes. Basing it on a Table (Ctrl+T) keeps the source range current.",
    "Pivot sources must be tidy: one header row, one record per row, no merged cells, blank rows or subtotals. A Count where you expected a Sum means text numbers or blanks."
  ],
  "python-study-guide": [
    "A variable is a name pointing to an object. b = a creates a second name for the same object; == compares values, while is compares identity (use is for None).",
    "Default arguments are evaluated once, when the function is defined, so a mutable default is shared between calls. Use None and create the object inside.",
    "Scope follows LEGB. Assigning to a name anywhere in a function makes it local for the whole function, and naming a variable after a built-in hides that built-in.",
    "Closures bind late; a default argument fixes a loop variable. Generators are lazy and can be used only once.",
    "Catch the narrowest exception you can. A bare except: also catches KeyboardInterrupt and SystemExit, and type hints are not enforced at runtime."
  ],
  "advanced-python-study-guide": [
    "A function containing yield returns a lazy generator that can be consumed only once.",
    "Closures capture variables, not values. Use functools.wraps inside decorators so the wrapped function keeps its name and docstring.",
    "@dataclass generates __init__, __repr__ and __eq__. A mutable default raises ValueError, so use default_factory; defining __eq__ without __hash__ makes instances unhashable.",
    "super() follows the instance's method resolution order (MRO), not just the parent class, which is how a diamond hierarchy resolves.",
    "A with block calls __exit__ even if the body raises; put cleanup in finally. raise ... from keeps the original error as __cause__.",
    "Use asyncio or threads when work is waiting on I/O, and processes for heavy pure-Python computation, because the GIL lets one thread run bytecode at a time in the standard build."
  ],
  "javascript-study-guide": [
    "Only a fixed set of values are falsy. [], {} and \"0\" are truthy. Prefer === over ==.",
    "?? falls back only on null or undefined, whereas || also replaces legitimate values such as 0.",
    "Execution order is synchronous code, then microtasks (promises, code after await), then macrotasks such as setTimeout.",
    "this is set by the call site, except in arrow functions. A method detached from its object loses this; use bind or an arrow wrapper. Closures capture variables: var is shared across a loop, let is per iteration.",
    "fetch rejects only on network failure, so check res.ok. forEach ignores async callbacks, and await in a loop runs sequentially while Promise.all runs concurrently.",
    "sort without a comparator compares as strings ([10, 9, 1] becomes [1, 10, 9]). map, filter and slice return new arrays; push, splice, sort and reverse mutate. Give reduce an initial value."
  ],
  "git-study-guide": [
    "Changes move from working tree to index (git add) to repository (git commit). Commits are immutable snapshots.",
    "A branch is a movable label and HEAD is \"you are here\". Commits made in a detached HEAD are not on any branch, so run git switch -c before leaving.",
    "reset rewrites history, so avoid it after pushing; revert adds a new commit that undoes an old one and is safe for shared history.",
    "Merge preserves history; rebase replays your commits as new ones. The rule of thumb: rebase local work, merge shared work.",
    "To resolve a conflict, edit the file, remove the markers, git add, then commit (or rebase --continue). git reflog can recover lost commits but not uncommitted work.",
    ".gitignore does not untrack files that are already tracked (use git rm --cached), and a committed secret must be rotated."
  ],
  "developer-skills-study-guide": [
    "On the command line, a pipe passes one command's output to the next, and exit code 0 means success.",
    "GET and HEAD are safe and idempotent; PUT and DELETE are idempotent; POST and PATCH are neither.",
    "401 means the caller is not authenticated; 403 means authenticated but refused.",
    "JSON needs double quotes and allows no trailing commas or comments. Handle a request in order: parse (400), validate (400), then act.",
    "Debug in a sequence: reproduce, read the error, hypothesise, bisect, then fix and add a test. Tests should cover normal, edge and error cases, using fakes for the network and clock.",
    "Use parameterised queries, validate on the server, and read secrets from the environment. Rotate any secret that has been exposed."
  ],
  "google-sheets-study-guide": [
    "XLOOKUP in Sheets matches exactly by default and returns #N/A when nothing matches unless you supply a missing value.",
    "FILTER returns #N/A when no rows match, so wrap it in IFERROR. It cannot mix row and column conditions.",
    "QUERY decides each column's type by majority, and values of the other type become null.",
    "The first IMPORTRANGE shows #REF! until you click Allow access. It has size and refresh limits and cannot use volatile functions such as NOW or RAND.",
    "Protected ranges are not a security measure; control who the sheet is shared with.",
    "Simple triggers cannot use authorised services and do not fire on script edits; installable triggers can."
  ],
  "power-bi-study-guide": [
    "Import is fast but only as fresh as the last refresh; DirectQuery queries the source live and depends on its speed. Set data types early and remove unused columns and rows in Power Query.",
    "Reference starts a new query from the original's output, so upstream changes flow through; Duplicate copies the steps into an independent query.",
    "Model as a star schema: dimensions filter and group, facts are summarised. Prefer one-to-many relationships with Single cross-filter direction.",
    "Time intelligence needs a marked date table with unique, contiguous dates. Only one relationship path can be active; USERELATIONSHIP uses an inactive one inside a measure.",
    "Use measures for totals and ratios, and DIVIDE instead of / to handle zero denominators. A CALCULATE filter on a column overwrites a slicer on that same column.",
    "Row-level security applies to Viewers, not to Admin, Member or Contributor, and filters rows, not columns. Check it with Test as role."
  ],
  "powerpoint-study-guide": [
    "Change the look in the Slide Master, not slide by slide: the theme sets colours and fonts, the master sets shared elements, and layouts define placeholder arrangements.",
    "Use layout placeholders instead of loose text boxes. They appear in Outline view, give screen readers a sensible order and restyle with the theme.",
    "Paste with Use Destination Theme; Keep Source Formatting imports a second master.",
    "Write each title as the takeaway (\"Support tickets fell after the new form\"), keep one message per slide, and use effects only with a purpose.",
    "Run Check Accessibility before sharing, but still write meaningful alt text, give every slide a unique title and never rely on colour alone.",
    "When asked how to improve a deck, start with audience and goal, then structure, one message per slide, the master, accessibility, and rehearsal. Starting with fonts and colours is backwards."
  ],
  "practical-ai-study-guide": [
    "Assistants produce fluent text whether or not it is right, and results vary between tries and between tools. Review every output.",
    "A good prompt states the task, context, audience and tone, format and length, and ideally an example.",
    "Treat the first answer as a draft: say specifically what is wrong, add what was missing, and split big jobs into stages (prompt chaining).",
    "Verify facts, numbers, references and quotes against a source or tool outside the assistant. Asking the same assistant \"are you sure?\" is not verification.",
    "Check your organisation's policy first, share the minimum, and never paste passwords, keys or confidential material into tools not approved for it. You own what you send.",
    "NIST AI RMF is a voluntary framework (Govern, Map, Measure, Manage); the EU AI Act is a risk-based law. Both are changing, so check the official pages."
  ],
  "project-management-study-guide": [
    "Choose the method by the shape of the work: Waterfall for stable scope, Scrum when early feedback should change what you build, Kanban for continuous flow.",
    "In Scrum, the Daily Scrum is a planning meeting for the Developers, not a status report, and the Scrum Master is a coach, not a manager.",
    "The critical path is the longest chain of dependent tasks. Delay on a critical task moves the end date day for day; float absorbs delay on other tasks, and shared float can be used up once.",
    "Earned value: CPI = EV / AC and SPI = EV / PV, with EV always the numerator. Below 1 is bad for both.",
    "RACI allows one Accountable per task. A risk might happen; an issue is happening now.",
    "In scenario questions, assess the situation and communicate before acting or escalating. Handle a new request through change control, or in Scrum through the Product Owner and Product Backlog."
  ],
  "lean-six-sigma-study-guide": [
    "Lean removes waste and speeds up flow; Six Sigma reduces variation and defects using data. DPMO = defects / (units x opportunities) x 1,000,000.",
    "DMAIC (Define, Measure, Analyze, Improve, Control) suits significant problems with unknown causes; PDCA tests a specific change quickly. Record a baseline before changing anything.",
    "5 Whys follows a single chain of reasoning, so confirm the finding with data. A fishbone diagram lists possible causes that still need testing.",
    "A Pareto chart sorts causes from largest to smallest so you start with the biggest. The 80/20 pattern is a rule of thumb, not a law.",
    "Cp looks only at spread; Cpk also accounts for centring using the nearer limit, so Cpk is never higher than Cp.",
    "Control limits come from what the process does; specification limits come from the customer. A stable process can still be out of specification."
  ],
  "digital-marketing-study-guide": [
    "Think of SEO in four layers: technical, on-page, content and links. Problems in a lower layer limit the layers above, and no one can guarantee a position.",
    "Match the page to the search intent. A product page will struggle to serve an \"how to\" query, and a long article serves a \"buy\" query badly.",
    "Know each formula and its denominator: CTR = clicks / impressions, conversion rate = purchases / clicks, CAC = spend / new customers, ROAS = revenue / ad spend.",
    "ROAS measures revenue, not profit. A 1.5 ROAS with a 40% gross margin still loses money on the first sale.",
    "Locate the weakest funnel stage first: low CTR points to the ad or targeting; good CTR but low conversion points to the landing page or offer.",
    "In an A/B test change one thing, fix the metric and sample size in advance, and do not stop early. A small difference can be random noise, and attribution models each favour certain channels."
  ]
};
