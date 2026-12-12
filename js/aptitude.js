// Aptitude practice engine. Builds every node with textContent; nothing is sent anywhere.
(function () {
  "use strict";
  var root = document.getElementById("apt"), data = document.getElementById("aptData");
  if (!root || !data) return;
  var topic = JSON.parse(data.textContent), SECS = 60, key = "skillprep:apt:" + topic.slug;
  var run = null, tick = null;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function btn(label, cls, fn) { var b = el("button", cls, label); b.type = "button"; b.addEventListener("click", fn); return b; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clock(s) { s = Math.max(0, Math.round(s)); var x = s % 60; return Math.floor(s / 60) + ":" + (x < 10 ? "0" : "") + x; }
  function lastScore() {
    try { var m = /^(\d{1,3}),(\d{1,3})$/.exec(localStorage.getItem(key) || ""); return m && +m[1] <= +m[2] ? m[1] + " / " + m[2] : ""; } catch (e) { return ""; }
  }
  function clear() { if (tick) { clearInterval(tick); tick = null; } root.textContent = ""; }

  function intro(focus) {
    clear(); run = null;
    var n = topic.questions.length, last = lastScore();
    var h = el("h2", "", "Start practising"); h.tabIndex = -1;
    root.appendChild(h);
    root.appendChild(el("p", "muted", n + " questions in random order. Practice mode explains each answer as you go. Timed test gives " + clock(n * SECS) + " and shows answers at the end."));
    if (last) root.appendChild(el("p", "apt-last", "Your last score on this device: " + last));
    var row = el("div", "apt-actions");
    row.appendChild(btn("Practice mode", "btn", function () { start(false); }));
    row.appendChild(btn("Timed test", "btn btn-outline", function () { start(true); }));
    root.appendChild(row);
    if (focus) h.focus();
  }

  function start(timed) {
    run = {
      timed: timed, at: 0, began: Date.now(), ends: Date.now() + topic.questions.length * SECS * 1000,
      items: shuffle(topic.questions).map(function (q) {
        var opts = shuffle(q.options.map(function (text, i) { return { text: text, ok: i === q.answer }; }));
        return { q: q.q, why: q.why, opts: opts, pick: -1, checked: false, mark: false };
      })
    };
    show(true);
    if (timed) tick = setInterval(function () {
      var left = (run.ends - Date.now()) / 1000, t = document.getElementById("aptTime");
      if (t) t.textContent = clock(left) + " left";
      if (left <= 0) finish(true);
    }, 500);
  }

  function status(it) { return it.pick < 0 ? "not answered" : "answered"; }

  function show(focus) {
    var it = run.items[run.at], n = run.items.length;
    root.textContent = "";
    var head = el("div", "apt-head");
    head.appendChild(el("span", "", "Question " + (run.at + 1) + " of " + n));
    var time = el("span", "apt-time", run.timed ? clock((run.ends - Date.now()) / 1000) + " left" : "Practice mode");
    if (run.timed) time.id = "aptTime";
    head.appendChild(time);
    root.appendChild(head);

    var nav = el("div", "apt-palette"); nav.setAttribute("role", "group"); nav.setAttribute("aria-label", "Jump to question");
    run.items.forEach(function (x, i) {
      var b = btn(String(i + 1), "apt-dot" + (x.pick >= 0 ? " done" : "") + (x.mark ? " mark" : ""), function () { run.at = i; show(true); });
      b.setAttribute("aria-label", "Question " + (i + 1) + ", " + status(x) + (x.mark ? ", marked for review" : ""));
      if (i === run.at) b.setAttribute("aria-current", "step");
      nav.appendChild(b);
    });
    root.appendChild(nav);

    var set = el("fieldset", "apt-q"), leg = el("legend", "", it.q); leg.tabIndex = -1;
    set.appendChild(leg);
    it.opts.forEach(function (o, i) {
      var label = el("label", "apt-opt"), input = el("input");
      input.type = "radio"; input.name = "aptOpt"; input.checked = it.pick === i; input.disabled = it.checked;
      input.addEventListener("change", function () {
        it.pick = i;
        if (!run.timed) { it.checked = true; show(false); var f = root.querySelector(".apt-feedback"); if (f) f.focus(); }
        else { var d = nav.children[run.at]; d.classList.add("done"); d.setAttribute("aria-label", "Question " + (run.at + 1) + ", answered" + (it.mark ? ", marked for review" : "")); }
      });
      label.appendChild(input); label.appendChild(el("span", "", o.text));
      if (it.checked && o.ok) { label.classList.add("right"); label.appendChild(el("b", "", "✓ Correct")); }
      if (it.checked && !o.ok && it.pick === i) { label.classList.add("wrong"); label.appendChild(el("b", "", "✗ Your answer")); }
      set.appendChild(label);
    });
    root.appendChild(set);

    if (it.checked) {
      var fb = el("div", "apt-feedback"); fb.tabIndex = -1;
      fb.appendChild(el("strong", "", it.opts[it.pick].ok ? "Correct. " : "Not quite. "));
      fb.appendChild(document.createTextNode(it.why));
      root.appendChild(fb);
    }

    var row = el("div", "apt-actions");
    var prev = btn("Previous", "btn btn-outline", function () { run.at--; show(true); }); prev.disabled = run.at === 0;
    var next = btn("Next", "btn", function () { run.at++; show(true); }); next.disabled = run.at === n - 1;
    var mark = btn(it.mark ? "Unmark" : "Mark for review", "btn btn-outline", function () { it.mark = !it.mark; show(false); root.querySelector("[data-mark]").focus(); });
    mark.setAttribute("data-mark", "");
    row.appendChild(prev); row.appendChild(mark); row.appendChild(next);
    row.appendChild(btn("Finish", "btn apt-finish", function () { finish(false); }));
    root.appendChild(row);
    if (focus) leg.focus();
  }

  function finish(expired) {
    var n = run.items.length;
    var open = run.items.filter(function (i) { return i.pick < 0; }).length;
    var marked = run.items.filter(function (i) { return i.mark; }).length;
    if (!expired && (open || marked) && !confirm(open + " unanswered and " + marked + " marked for review. Finish now?")) return;
    // the clock keeps running behind the dialog; never report more than the allowed time
    var took = (Date.now() - run.began) / 1000; if (run.timed) took = Math.min(took, n * SECS);
    var right = run.items.filter(function (i) { return i.pick >= 0 && i.opts[i.pick].ok; }).length;
    var answered = n - run.items.filter(function (i) { return i.pick < 0; }).length;
    var items = run.items;
    clear();
    if (answered) { try { localStorage.setItem(key, right + "," + n); localStorage.setItem("skillprep:progress:aptitude/" + topic.slug + "/", answered + "," + right + "," + n); localStorage.setItem("skillprep:last:aptitude/" + topic.slug + "/", String(Date.now())); } catch (e) {} }
    var h = el("h2", "", (expired ? "Time is up. " : "") + "You scored " + right + " / " + n); h.tabIndex = -1;
    root.appendChild(h);
    var dl = el("dl", "apt-summary");
    [["Accuracy", answered ? Math.round(right / answered * 100) + "%" : "—"], ["Time taken", clock(took)], ["Correct", right], ["Incorrect", answered - right], ["Unanswered", n - answered]].forEach(function (r) {
      var d = el("div"); d.appendChild(el("dt", "", r[0])); d.appendChild(el("dd", "", String(r[1]))); dl.appendChild(d);
    });
    root.appendChild(dl);
    var row = el("div", "apt-actions");
    row.appendChild(btn("Retake", "btn", function () { intro(true); }));
    var all = el("a", "btn btn-outline", "All aptitude topics"); all.href = "../"; row.appendChild(all);
    root.appendChild(row);
    root.appendChild(el("h3", "", "Review answers"));
    var list = el("ol", "apt-review");
    items.forEach(function (i) {
      var li = el("li"), ok = i.pick >= 0 && i.opts[i.pick].ok;
      li.appendChild(el("p", "apt-rq", i.q));
      li.appendChild(el("p", ok ? "apt-ok" : "apt-no", i.pick < 0 ? "Not answered" : (ok ? "✓ " : "✗ ") + "Your answer: " + i.opts[i.pick].text));
      if (!ok) li.appendChild(el("p", "apt-ok", "Correct answer: " + i.opts.filter(function (o) { return o.ok; })[0].text));
      li.appendChild(el("p", "muted", i.why));
      list.appendChild(li);
    });
    root.appendChild(list);
    h.focus();
  }

  window.addEventListener("beforeunload", function (e) { if (run && root.querySelector(".apt-q") && run.items.some(function (i) { return i.pick >= 0; })) { e.preventDefault(); e.returnValue = ""; } });
  intro(false);
})();
