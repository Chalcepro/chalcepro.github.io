// Offline banner. When the phone has no connection, the service worker hands
// back the last copy of a page it saw; this tells the person that's what they
// are looking at, and from when, in the app's own look rather than a browser
// error. Two ways to tell a page is a saved copy: the device says it's
// offline, or the page is older than a fresh one could be (the server is
// unreachable even though the phone has a signal).
(function () {
  var STALE_MS = 2 * 60 * 1000;
  var meta = document.querySelector('meta[name="wb-rendered"]');
  var rendered = meta ? new Date(meta.content) : null;
  var banner = null;

  function when(d) {
    if (!d || isNaN(d)) return "earlier";
    var now = new Date();
    var time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    if (d.toDateString() === now.toDateString()) return "today at " + time;
    var y = new Date(now); y.setDate(now.getDate() - 1);
    if (d.toDateString() === y.toDateString()) return "yesterday at " + time;
    return d.toLocaleDateString([], { day: "numeric", month: "short" }) + " at " + time;
  }

  function isSavedCopy() {
    if (!navigator.onLine) return true;
    return rendered && !isNaN(rendered) && (Date.now() - rendered.getTime() > STALE_MS);
  }

  function show(state) {
    if (!banner) {
      banner = document.createElement("div");
      banner.className = "offline-banner";
      banner.setAttribute("role", "status");
      var host = document.querySelector("main.page") || document.body;
      host.insertBefore(banner, host.firstChild);
    }
    banner.classList.toggle("back", state === "back");
    if (state === "back") {
      banner.innerHTML =
        '<span class="ob-icon" aria-hidden="true">' + WIFI + "</span>" +
        "<div><b>You're back online</b><small>Refresh to see the latest.</small></div>" +
        '<button type="button" class="ob-btn">Refresh</button>';
      banner.querySelector(".ob-btn").onclick = function () { location.reload(); };
    } else {
      var headline = navigator.onLine ? "Can't reach WaterBill right now" : "You're offline";
      banner.innerHTML =
        '<span class="ob-icon" aria-hidden="true">' + WIFI_OFF + "</span>" +
        "<div><b>" + headline + "</b><small>Showing what was last loaded " + when(rendered) + ".</small></div>";
    }
  }

  var SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">';
  var WIFI = SVG + '<path d="M2 8.8a15 15 0 0 1 20 0"/><path d="M5.2 12.2a10.4 10.4 0 0 1 13.6 0"/><path d="M8.6 15.6a5.6 5.6 0 0 1 6.8 0"/><circle cx="12" cy="19.2" r="1.2" fill="currentColor" stroke="none"/></svg>';
  var WIFI_OFF = SVG + '<path d="M2 8.8a15 15 0 0 1 20 0"/><path d="M5.2 12.2a10.4 10.4 0 0 1 13.6 0"/><path d="M8.6 15.6a5.6 5.6 0 0 1 6.8 0"/><circle cx="12" cy="19.2" r="1.2" fill="currentColor" stroke="none"/><path d="M3 3l18 18"/></svg>';

  function init() {
    if (isSavedCopy()) show("offline");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  addEventListener("offline", function () { show("offline"); });
  addEventListener("online", function () { if (banner) show("back"); });

  // A form sent with no connection would end on the browser's own error page.
  // Stop it here and say so, keeping what was typed.
  document.addEventListener("submit", function (e) {
    if (navigator.onLine) return;
    e.preventDefault();
    show("offline");
    banner.querySelector("small").textContent =
      "That wasn't sent. Nothing you typed is lost. Send it again once you're connected.";
    banner.classList.remove("nudge"); void banner.offsetWidth; banner.classList.add("nudge");
  }, true);
})();
