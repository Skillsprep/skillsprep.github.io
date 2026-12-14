// Resume builder. Everything stays in this browser: no network requests, and every node is built with textContent.
(function () {
  "use strict";
  var root = document.getElementById("resumeForm"), sheet = document.getElementById("resumeSheet");
  if (!root || !sheet) return;
  // not "skillprep:", so the dashboard's progress export and reset never include personal details
  var KEY = "sp-resume:v1";
  var TEMPLATES = [["classic", "Classic"], ["modern", "Modern"], ["compact", "Compact"]];
  var PERSONAL = [["name", "Full name", "name"], ["headline", "Job title or headline", "organization-title"], ["email", "Email", "email"], ["phone", "Phone", "tel"], ["city", "City", "address-level2"], ["links", "Links (LinkedIn, GitHub, portfolio)", "url"]];
  var LISTS = {
    experience: { title: "Experience", one: "job", fields: [["a", "Role"], ["b", "Company"], ["c", "Dates"], ["d", "What you did (one point per line)", true]] },
    education: { title: "Education", one: "qualification", fields: [["a", "Degree or course"], ["b", "School or college"], ["c", "Dates"], ["d", "Marks, subjects or awards (one per line)", true]] },
    projects: { title: "Projects", one: "project", fields: [["a", "Project name"], ["b", "Tools used"], ["c", "Link or dates"], ["d", "What it does and your part (one point per line)", true]] }
  };
  var TEXTS = { summary: ["Summary", "Two or three lines about what you do and what you want next"], skills: ["Skills", "One group per line, for example  Languages: Python, SQL"], certs: ["Certifications", "One per line"] };
  var SECTIONS = ["summary", "experience", "education", "projects", "skills", "certs"];
  var label = function (id) { return (LISTS[id] ? LISTS[id].title : TEXTS[id][0]); };

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function btn(text, cls, fn) { var b = el("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; }
  function str(v) { return typeof v === "string" ? v.slice(0, 4000) : ""; }

  function blankItem() { return { a: "", b: "", c: "", d: "" }; }
  // accepts anything from storage and returns a well-formed resume
  function clean(raw) {
    raw = raw && typeof raw === "object" ? raw : {};
    var s = { template: TEMPLATES.some(function (t) { return t[0] === raw.template; }) ? raw.template : "classic" };
    PERSONAL.forEach(function (f) { s[f[0]] = str(raw[f[0]]); });
    Object.keys(TEXTS).forEach(function (k) { s[k] = str(raw[k]); });
    Object.keys(LISTS).forEach(function (k) {
      var list = Array.isArray(raw[k]) ? raw[k].slice(0, 20) : [];
      s[k] = list.map(function (x) { x = x || {}; return { a: str(x.a), b: str(x.b), c: str(x.c), d: str(x.d) }; });
      if (!s[k].length) s[k] = [blankItem()];
    });
    var order = (Array.isArray(raw.order) ? raw.order : []).filter(function (x, i, a) { return SECTIONS.indexOf(x) >= 0 && a.indexOf(x) === i; });
    s.order = order.concat(SECTIONS.filter(function (x) { return order.indexOf(x) < 0; }));
    return s;
  }

  var status = document.getElementById("resumeStatus"), timer = null;
  function load() { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return clean(); } }
  function save() {
    clearTimeout(timer); timer = null;
    try { localStorage.setItem(KEY, JSON.stringify(state)); status.textContent = "Saved in this browser."; }
    catch (e) { status.textContent = "Couldn't save: browser storage is blocked or full. Download a PDF before you leave."; }
  }
  function changed() { preview(); clearTimeout(timer); timer = setTimeout(save, 400); }
  var state = load();

  function field(obj, key, text, multi, auto, hint) {
    var l = el("label", "rf"), i = el(multi ? "textarea" : "input");
    l.appendChild(el("span", "", text));
    if (multi) i.rows = 3; else i.type = "text";
    i.value = obj[key]; i.maxLength = 4000; if (hint) i.placeholder = hint;
    i.autocomplete = auto || "off";
    i.addEventListener("input", function () { obj[key] = i.value; changed(); });
    l.appendChild(i); return l;
  }
  function group(title) { var f = el("fieldset", "card rf-group"); f.appendChild(el("legend", "", title)); return f; }

  function form(focusSel) {
    root.textContent = "";
    var top = group("Template");
    var row = el("div", "rf-row");
    TEMPLATES.forEach(function (t) {
      var l = el("label", "rf-pick"), i = el("input"); i.type = "radio"; i.name = "template"; i.checked = state.template === t[0];
      i.addEventListener("change", function () { state.template = t[0]; changed(); });
      l.appendChild(i); l.appendChild(el("span", "", t[1])); row.appendChild(l);
    });
    top.appendChild(row); root.appendChild(top);

    var p = group("Personal details");
    PERSONAL.forEach(function (f) { p.appendChild(field(state, f[0], f[1], false, f[2])); });
    root.appendChild(p);

    state.order.forEach(function (id, at) {
      var g = group(label(id)); g.setAttribute("data-section", id);
      var move = el("div", "rf-move");
      [[-1, "↑ Move up"], [1, "↓ Move down"]].forEach(function (m) {
        var b = btn(m[1], "btn btn-alt btn-sm", function () {
          var to = at + m[0]; state.order[at] = state.order[to]; state.order[to] = id; changed();
          // keep keyboard focus on the section that moved
          form('[data-section="' + id + '"] [data-move="' + (to === 0 ? 1 : to === SECTIONS.length - 1 ? -1 : m[0]) + '"]');
        });
        b.setAttribute("data-move", m[0]); b.setAttribute("aria-label", "Move " + label(id) + (m[0] < 0 ? " up" : " down"));
        b.disabled = at + m[0] < 0 || at + m[0] >= SECTIONS.length;
        move.appendChild(b);
      });
      g.appendChild(move);
      if (TEXTS[id]) g.appendChild(field(state, id, label(id), true, "", TEXTS[id][1]));
      else {
        var def = LISTS[id];
        state[id].forEach(function (item, n) {
          var box = el("div", "rf-item");
          def.fields.forEach(function (f) { box.appendChild(field(item, f[0], f[1], f[2])); });
          var rm = btn("Remove this " + def.one, "btn-link rf-remove", function () {
            var filled = item.a || item.b || item.c || item.d;
            if (filled && !confirm("Remove this " + def.one + "?")) return;
            state[id].splice(n, 1); if (!state[id].length) state[id].push(blankItem());
            changed(); form('[data-section="' + id + '"] [data-add]');
          });
          box.appendChild(rm); g.appendChild(box);
        });
        var add = btn("+ Add " + def.one, "btn btn-outline btn-sm", function () {
          state[id].push(blankItem()); changed(); form('[data-section="' + id + '"] .rf-item:last-of-type input');
        });
        add.setAttribute("data-add", ""); add.disabled = state[id].length >= 20; g.appendChild(add);
      }
      root.appendChild(g);
    });
    if (focusSel) { var f = root.querySelector(focusSel); if (f) f.focus(); }
  }

  function lines(text) { return text.split("\n").map(function (l) { return l.replace(/^\s*[-•*]\s*/, "").trim(); }).filter(Boolean); }
  function bullets(text) { var ul = el("ul"); lines(text).forEach(function (l) { ul.appendChild(el("li", "", l)); }); return ul; }

  function preview() {
    sheet.textContent = ""; sheet.className = "resume-sheet t-" + state.template;
    var head = el("div", "rs-head");
    head.appendChild(el("h2", "rs-name", state.name.trim() || "Your name"));
    if (state.headline.trim()) head.appendChild(el("p", "rs-title", state.headline.trim()));
    var contact = [state.email, state.phone, state.city, state.links].map(function (x) { return x.trim(); }).filter(Boolean);
    if (contact.length) head.appendChild(el("p", "rs-contact", contact.join("  ·  ")));
    sheet.appendChild(head);
    state.order.forEach(function (id) {
      var sec = el("section"); sec.appendChild(el("h3", "", label(id)));
      if (LISTS[id]) {
        var items = state[id].filter(function (x) { return (x.a + x.b + x.c + x.d).trim(); });
        if (!items.length) return;
        items.forEach(function (x) {
          var item = el("div", "rs-item"), line = el("p", "rs-line");
          var what = el("span"); what.appendChild(el("b", "", x.a.trim())); if (x.b.trim()) what.appendChild(document.createTextNode((x.a.trim() ? ", " : "") + x.b.trim()));
          line.appendChild(what); if (x.c.trim()) line.appendChild(el("span", "rs-when", x.c.trim()));
          item.appendChild(line); if (lines(x.d).length) item.appendChild(bullets(x.d)); sec.appendChild(item);
        });
      } else {
        if (!lines(state[id]).length) return;
        if (id === "certs") sec.appendChild(bullets(state[id]));
        else lines(state[id]).forEach(function (l) { sec.appendChild(el("p", "", l)); });
      }
      sheet.appendChild(sec);
    });
  }

  var tools = document.getElementById("resumeTools");
  tools.appendChild(btn("Print or save as PDF", "btn", function () { window.print(); }));
  tools.appendChild(btn("Delete my resume", "btn btn-alt", function () {
    if (!confirm("Delete the resume saved in this browser? This can't be undone.")) return;
    clearTimeout(timer); timer = null;
    try { localStorage.removeItem(KEY); status.textContent = "Deleted from this browser."; } catch (e) { status.textContent = "Couldn't delete: browser storage is blocked."; }
    state = clean(); form(); preview();
  }));

  // the page title becomes the suggested PDF file name
  var title = document.title;
  window.addEventListener("beforeprint", function () { document.title = (state.name.trim() || "My") + " Resume"; });
  window.addEventListener("afterprint", function () { document.title = title; });
  window.addEventListener("pagehide", function () { if (timer) save(); });
  form(); preview();
})();
