/* Shared admin UI: the slide-in detail panel and confirm modals.
 *
 *  <button data-panel="p-12" data-title="Ada Obi">View</button>
 *  <template id="p-12"> ...details... </template>
 *    Opens the right-hand panel (full screen on a phone) with that content.
 *    The phone's back button closes it, the way a new screen would.
 *
 *  <button data-modal="m-del-12">Delete</button>
 *  <template id="m-del-12"> <div class="modal">...<form>...</form></div> </template>
 *    Opens a confirm dialog. Inside it, an <input data-typeto="Ada Obi">
 *    keeps the [data-needs-typeto] button disabled until the name is typed.
 */
(function () {
  function norm(s) { return (s || "").trim().replace(/\s+/g, " ").toLowerCase(); }

  // ---- panel ---------------------------------------------------------------
  var panel, scrim, body, title, pushed = false;
  function ensurePanel() {
    if (panel) return;
    scrim = document.createElement("div");
    scrim.className = "panel-scrim";
    scrim.hidden = true;
    panel = document.createElement("aside");
    panel.className = "panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.innerHTML =
      '<div class="panel-head">' +
      '<button class="iconbtn panel-back" type="button" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15.4 4.6 8 12l7.4 7.4L14 20.8 5.2 12 14 3.2Z"/></svg></button>' +
      '<h2></h2>' +
      '<button class="iconbtn panel-x" type="button" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4Z"/></svg></button>' +
      "</div><div class=\"panel-body\"></div>";
    document.body.appendChild(scrim);
    document.body.appendChild(panel);
    body = panel.querySelector(".panel-body");
    title = panel.querySelector("h2");
    panel.querySelector(".panel-back").addEventListener("click", closePanel);
    panel.querySelector(".panel-x").addEventListener("click", closePanel);
    scrim.addEventListener("click", closePanel);
    window.addEventListener("popstate", function () {
      if (panel.classList.contains("open")) { pushed = false; closePanel(); }
    });
  }
  function openPanel(tplId, heading) {
    var tpl = document.getElementById(tplId);
    if (!tpl) return;
    ensurePanel();
    body.innerHTML = "";
    body.appendChild(tpl.content.cloneNode(true));
    title.textContent = heading || "";
    scrim.hidden = false;
    panel.classList.add("open");
    document.body.classList.add("panel-open");
    body.scrollTop = 0;
    wire(body);
    if (!pushed) { history.pushState({ wbPanel: 1 }, ""); pushed = true; }
    panel.querySelector(".panel-x").focus({ preventScroll: true });
  }
  function closePanel() {
    if (!panel || !panel.classList.contains("open")) return;
    panel.classList.remove("open");
    scrim.hidden = true;
    document.body.classList.remove("panel-open");
    if (pushed) { pushed = false; history.back(); }
  }

  // ---- modal ---------------------------------------------------------------
  var overlay;
  function openModal(tplId) {
    var tpl = document.getElementById(tplId);
    if (!tpl) return;
    closeModal();
    overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.appendChild(tpl.content.cloneNode(true));
    overlay.addEventListener("click", function (e) { if (e.target === overlay) closeModal(); });
    document.body.appendChild(overlay);
    wire(overlay);
    var first = overlay.querySelector("input:not([type=hidden]), button");
    if (first) first.focus();
  }
  function closeModal() { if (overlay) { overlay.remove(); overlay = null; } }

  // ---- wiring --------------------------------------------------------------
  function wire(root) {
    root.querySelectorAll("[data-panel]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault();
        openPanel(b.getAttribute("data-panel"), b.getAttribute("data-title"));
      });
    });
    root.querySelectorAll("[data-modal]").forEach(function (b) {
      b.addEventListener("click", function (e) { e.preventDefault(); openModal(b.getAttribute("data-modal")); });
    });
    root.querySelectorAll("[data-modal-close]").forEach(function (b) {
      b.addEventListener("click", function (e) { e.preventDefault(); closeModal(); });
    });
    root.querySelectorAll("[data-typeto]").forEach(function (inp) {
      var form = inp.form, btn = form && form.querySelector("[data-needs-typeto]");
      if (!btn) return;
      var check = function () { btn.disabled = norm(inp.value) !== norm(inp.getAttribute("data-typeto")); };
      inp.addEventListener("input", check);
      check();
    });
    // Week / month / year / all toggles: show the matching [data-when] block.
    root.querySelectorAll("[data-segs]").forEach(function (group) {
      var scope = group.closest("[data-seg-scope]") || root;
      group.querySelectorAll("button").forEach(function (b) {
        b.addEventListener("click", function () {
          group.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
          scope.querySelectorAll("[data-when]").forEach(function (blk) {
            blk.hidden = blk.getAttribute("data-when") !== b.value;
          });
        });
      });
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (overlay) closeModal(); else closePanel();
  });
  // The bell: load the inbox fragment into the panel. If the session has run
  // out the fetch lands on the login page, so go there for real instead.
  function openPanelUrl(url, heading, fallback) {
    ensurePanel();
    body.innerHTML = '<p class="empty">Loading…</p>';
    title.textContent = heading || "";
    scrim.hidden = false;
    panel.classList.add("open");
    document.body.classList.add("panel-open");
    if (!pushed) { history.pushState({ wbPanel: 1 }, ""); pushed = true; }
    fetch(url, { credentials: "same-origin", headers: { Accept: "text/html" } })
      .then(function (r) {
        if (r.redirected || !r.ok) { location.href = fallback || url; return null; }
        return r.text();
      })
      .then(function (html) {
        if (html === null) return;
        body.innerHTML = html;
        wire(body);
        document.querySelectorAll("[data-inbox] .badge").forEach(function (b) { b.remove(); });
      })
      .catch(function () { location.href = fallback || url; });
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-inbox]");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    openPanelUrl("/inbox/panel", "Notifications", a.getAttribute("href"));
  });

  window.WBUI = { openPanel: openPanel, closePanel: closePanel, openModal: openModal, closeModal: closeModal };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { wire(document); });
  else wire(document);
})();
