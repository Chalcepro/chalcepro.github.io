/* Brim — the guided tour (coach marks / spotlight).
 *
 * The rest of the screen dims; one thing stays lit. A card next to it says what
 * it is. You move on by pressing Next, or by tapping the lit thing itself — and
 * while the tour is running, tapping the lit thing does NOT follow its link, it
 * just advances, so a first run never wanders off the page.
 *
 * No library, no network — the same vanilla-JS, data-attribute style as ui.js.
 *
 * Marking up a page:
 *   <element data-tour="pay"> ... </element>
 * Defining a tour: add an entry to TOURS below, listing step keys in order with
 * the words to show. A step whose element is not on the page is skipped, so the
 * same tour works whether or not an optional card is shown.
 *
 * Starting it:
 *   - auto, once, the first time a resident lands on a page that has a tour
 *     (remembered per tour in localStorage);
 *   - by hand, from anything with data-tour-start="<name>" (a "show me around"
 *     button), or window.WBTour.start("<name>").
 */
(function () {
  "use strict";

  // Which tour belongs to which path, and the steps each one walks through.
  // `on: "target"` (the default) lets a tap on the lit element advance too;
  // the text is deliberately short — this is read on a phone, mid-task.
  var TOURS = {
    dashboard: {
      path: "/dashboard",
      steps: [
        { k: "standing", title: "Where you stand",
          text: "Your subscription at a glance — how many days you have left, and when it runs out." },
        { k: "pay", title: "Paying",
          text: "Tap here to pay. Pay more than the minimum to cover several months at once." },
        { k: "token", title: "Meter tokens",
          text: "Got a prepaid pin by SMS? Send it here and your admin keys it into the meter." },
        { k: "report", title: "Something wrong?",
          text: "Burst pipe or no water? Report it here so your admin sees it straight away." },
        { k: "bell", title: "Messages",
          text: "Notices and replies from your admin arrive here. A dot means something new." },
        { k: "you", title: "Your account",
          text: "Your details, password, and this is where you can take this tour again." },
      ],
    },
  };

  // ---- styles, injected once so the page needs no extra stylesheet ----------
  var CSS =
    "#wb-tour{position:fixed;inset:0;z-index:4000;pointer-events:none}" +
    "#wb-tour .wb-mask{position:fixed;background:rgba(8,24,30,.66);pointer-events:auto;" +
      "transition:all .18s ease}" +
    "#wb-tour .wb-ring{position:fixed;border-radius:14px;pointer-events:none;" +
      "box-shadow:0 0 0 3px var(--brand-accent,#31c3f3),0 0 0 7px rgba(49,195,243,.35);" +
      "transition:all .18s ease}" +
    "#wb-tour .wb-card{position:fixed;max-width:320px;width:calc(100vw - 32px);" +
      "background:var(--surface,#fff);color:var(--text,#12303d);border-radius:14px;" +
      "box-shadow:0 10px 40px rgba(8,24,30,.45);padding:16px 16px 14px;pointer-events:auto;" +
      "transition:top .18s ease,left .18s ease}" +
    "#wb-tour .wb-card h3{margin:0 0 6px;font-size:1.02rem;color:var(--text,#12303d)}" +
    "#wb-tour .wb-card p{margin:0;font-size:.9rem;line-height:1.45;color:var(--text-muted,#5b7683)}" +
    "#wb-tour .wb-foot{display:flex;align-items:center;gap:8px;margin-top:14px}" +
    "#wb-tour .wb-dots{display:flex;gap:5px;margin-right:auto}" +
    "#wb-tour .wb-dot{width:6px;height:6px;border-radius:50%;background:var(--border,#d9e6ee)}" +
    "#wb-tour .wb-dot.on{background:var(--brand-accent,#31c3f3)}" +
    "#wb-tour .wb-b{font:inherit;font-size:.86rem;font-weight:600;border-radius:9px;" +
      "padding:8px 14px;border:1px solid var(--border,#d9e6ee);background:transparent;" +
      "color:var(--text,#12303d);cursor:pointer}" +
    "#wb-tour .wb-b.primary{background:var(--brand,#165c74);border-color:var(--brand,#165c74);color:#fff}" +
    "#wb-tour .wb-skip{position:absolute;top:10px;right:12px;font:inherit;font-size:.78rem;" +
      "background:none;border:0;color:var(--text-muted,#5b7683);cursor:pointer;padding:4px}" +
    "@media (prefers-reduced-motion: reduce){#wb-tour .wb-mask,#wb-tour .wb-ring,#wb-tour .wb-card{transition:none}}";

  function injectCSS() {
    if (document.getElementById("wb-tour-css")) return;
    var s = document.createElement("style");
    s.id = "wb-tour-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  // ---- a running tour -------------------------------------------------------
  var active = null;   // { name, steps, i, nodes...} while a tour is on screen

  function storeKey(name) { return "wb_tour_" + name; }
  function seen(name) {
    try { return localStorage.getItem(storeKey(name)) === "done"; } catch (e) { return false; }
  }
  function markSeen(name) {
    try { localStorage.setItem(storeKey(name), "done"); } catch (e) {}
  }

  // The first VISIBLE element with this hook. A hook can appear twice — e.g.
  // "you" is both the header account (hidden on phones) and the bottom-tab
  // "You" (hidden on desktop) — and an off-screen one measures 0x0 at (0,0),
  // which is the top-left speck bug. So pick the one actually on screen.
  function target(key) {
    var all = document.querySelectorAll('[data-tour="' + key + '"]');
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.offsetWidth > 0 && e.offsetHeight > 0 && e.getClientRects().length) return e;
    }
    return null;
  }

  function el(cls, parent) {
    var d = document.createElement("div");
    d.className = cls;
    (parent || active.root).appendChild(d);
    return d;
  }

  // The dim is four rectangles around the target, not one sheet with a hole:
  // that way the target itself is covered by nothing and stays fully clickable.
  function place() {
    if (!active) return;
    var step = active.steps[active.i];
    var t = target(step.k);
    if (!t) { next(); return; }   // optional element not on this page

    var r = t.getBoundingClientRect();
    var pad = 6;
    var x = Math.max(0, r.left - pad), y = Math.max(0, r.top - pad);
    var w = Math.min(innerWidth, r.right + pad) - x;
    var h = Math.min(innerHeight, r.bottom + pad) - y;
    var W = innerWidth, H = innerHeight;

    set(active.mTop,    0, 0, W, y);
    set(active.mBottom, 0, y + h, W, H - (y + h));
    set(active.mLeft,   0, y, x, h);
    set(active.mRight,  x + w, y, W - (x + w), h);

    active.ring.style.left = x + "px";
    active.ring.style.top = y + "px";
    active.ring.style.width = w + "px";
    active.ring.style.height = h + "px";

    // Card below the target if there's room, otherwise above it.
    var card = active.card;
    card.style.visibility = "hidden";
    card.style.left = "0px"; card.style.top = "0px";
    var cw = card.offsetWidth, ch = card.offsetHeight;
    var cx = Math.min(Math.max(12, r.left), W - cw - 12);
    var below = r.bottom + 14;
    var cy = (below + ch < H - 12) ? below : Math.max(12, r.top - ch - 14);
    card.style.left = cx + "px";
    card.style.top = cy + "px";
    card.style.visibility = "visible";
  }
  function set(node, x, y, w, h) {
    node.style.left = x + "px"; node.style.top = y + "px";
    node.style.width = Math.max(0, w) + "px"; node.style.height = Math.max(0, h) + "px";
  }

  function render() {
    var step = active.steps[active.i];
    active.title.textContent = step.title;
    active.text.textContent = step.text;
    var n = active.steps.length;
    active.dots.forEach(function (d, k) { d.classList.toggle("on", k === active.i); });
    active.nextBtn.textContent = active.i === n - 1 ? "Done" : "Next";
    active.backBtn.style.visibility = active.i === 0 ? "hidden" : "visible";
    // Let the card lay out, then position everything around the target.
    requestAnimationFrame(function () {
      var step2 = active.steps[active.i];
      var t = target(step2.k);
      if (t && t.scrollIntoView) t.scrollIntoView({ block: "center", behavior: "smooth" });
      requestAnimationFrame(place);
    });
  }

  function next() {
    if (!active) return;
    if (active.i >= active.steps.length - 1) { finish(); return; }
    active.i++; render();
  }
  function back() {
    if (!active || active.i === 0) return;
    active.i--; render();
  }
  function finish() {
    if (!active) return;
    markSeen(active.name);
    stop();
  }
  function stop() {
    if (!active) return;
    document.removeEventListener("click", onDocClick, true);
    window.removeEventListener("resize", place);
    window.removeEventListener("scroll", place, true);
    document.removeEventListener("keydown", onKey, true);
    active.root.remove();
    document.body.classList.remove("wb-tour-on");
    active = null;
  }

  // A tap on the lit element advances instead of following its link.
  function onDocClick(e) {
    if (!active) return;
    var step = active.steps[active.i];
    var t = target(step.k);
    if (t && (e.target === t || t.contains(e.target))) {
      e.preventDefault(); e.stopPropagation();
      next();
    }
  }
  function onKey(e) {
    if (!active) return;
    if (e.key === "Escape") { finish(); }
    else if (e.key === "Enter" || e.key === "ArrowRight") { e.preventDefault(); next(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); back(); }
  }

  function start(name) {
    var def = TOURS[name];
    if (!def || active) return;
    // Nothing to point at? Don't open an empty tour.
    var any = def.steps.some(function (s) { return target(s.k); });
    if (!any) return;

    injectCSS();
    var root = document.createElement("div");
    root.id = "wb-tour";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Guided tour");
    document.body.appendChild(root);
    document.body.classList.add("wb-tour-on");

    active = { name: name, steps: def.steps.slice(), i: 0, root: root };
    active.mTop = el("wb-mask"); active.mBottom = el("wb-mask");
    active.mLeft = el("wb-mask"); active.mRight = el("wb-mask");
    active.ring = el("wb-ring");

    var card = el("wb-card");
    active.card = card;
    card.setAttribute("role", "document");
    var skip = document.createElement("button");
    skip.type = "button"; skip.className = "wb-skip"; skip.textContent = "Skip tour";
    skip.addEventListener("click", finish);
    active.title = document.createElement("h3");
    active.text = document.createElement("p");
    active.text.setAttribute("aria-live", "polite");
    var foot = document.createElement("div"); foot.className = "wb-foot";
    var dots = document.createElement("div"); dots.className = "wb-dots";
    active.dots = def.steps.map(function () {
      var d = document.createElement("span"); d.className = "wb-dot"; dots.appendChild(d); return d;
    });
    active.backBtn = document.createElement("button");
    active.backBtn.type = "button"; active.backBtn.className = "wb-b"; active.backBtn.textContent = "Back";
    active.backBtn.addEventListener("click", back);
    active.nextBtn = document.createElement("button");
    active.nextBtn.type = "button"; active.nextBtn.className = "wb-b primary"; active.nextBtn.textContent = "Next";
    active.nextBtn.addEventListener("click", next);
    foot.appendChild(dots); foot.appendChild(active.backBtn); foot.appendChild(active.nextBtn);
    card.appendChild(skip); card.appendChild(active.title); card.appendChild(active.text); card.appendChild(foot);

    document.addEventListener("click", onDocClick, true);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    document.addEventListener("keydown", onKey, true);

    render();
    active.nextBtn.focus({ preventScroll: true });
  }

  // ---- wiring ---------------------------------------------------------------
  function autoStart() {
    var path = (location.pathname || "").replace(/\/+$/, "") || "/";
    for (var name in TOURS) {
      if (TOURS[name].path === path && !seen(name)) { start(name); break; }
    }
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-tour-start]");
    if (!b) return;
    e.preventDefault();
    var name = b.getAttribute("data-tour-start");
    try { localStorage.removeItem(storeKey(name)); } catch (err) {}
    var def = TOURS[name];
    var here = (location.pathname || "").replace(/\/+$/, "") || "/";
    // Run it where its steps live: if we're on another page, go there and let
    // autoStart pick it up (the seen flag was just cleared).
    if (def && def.path && def.path !== here) { location.href = def.path; return; }
    start(name);
  });

  window.WBTour = { start: start, stop: stop };

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", autoStart);
  else autoStart();
})();
