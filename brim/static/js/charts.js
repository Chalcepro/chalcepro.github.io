/* WaterBill charts: bar + line and donut, drawn as SVG with no library.
 *
 * Offline on purpose, like the rest of the app: nothing to fetch from a CDN,
 * so the statistics page works on a laptop with no internet.
 *
 * Markup:  <div class="chart" data-chart='{"type":"bars", ...}'></div>
 *   bars:  {"type":"bars","labels":[..],"money":true,
 *           "series":[{"name":"Collected","color":"--sky-500","values":[..]},
 *                     {"name":"Expected","color":"--warn","values":[..],"line":true}]}
 *   donut: {"type":"donut","items":[{"label":"Cash","value":3,"color":"--ok"}]}
 *
 * Colours may be CSS variables ("--ok"); they are resolved to real values when
 * drawn, so a chart saved as PNG keeps its colours.
 */
(function () {
  var NS = "http://www.w3.org/2000/svg";

  function css(name) {
    if (!name || name.indexOf("--") !== 0) return name;
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#888";
  }
  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function short(v, money) {
    var a = Math.abs(v), s;
    if (a >= 1e6) s = (v / 1e6).toFixed(a >= 1e7 ? 0 : 1) + "m";
    else if (a >= 1e3) s = (v / 1e3).toFixed(a >= 1e4 ? 0 : 1) + "k";
    else s = String(Math.round(v));
    return (money ? "₦" : "") + s.replace(".0", "");
  }
  function full(v, money) {
    return (money ? "₦" : "") + Math.round(v).toLocaleString("en-NG");
  }
  // A step that reads well on an axis (1, 2, 2.5, 5 x 10^n), times four.
  function niceMax(v) {
    if (v <= 0) return 4;
    var raw = v / 4, p = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / p;
    var step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
    return step * 4;
  }

  function bars(box, cfg) {
    var W = 720, H = 260, L = 52, R = 10, T = 14, B = 34;
    var labels = cfg.labels || [], series = cfg.series || [];
    var muted = css("--text-muted"), grid = css("--border");
    var max = 0;
    series.forEach(function (s) { s.values.forEach(function (v) { if (v > max) max = v; }); });
    max = niceMax(max * 1.05);
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, role: "img",
                          "aria-label": cfg.title || "Chart", "font-family": "Segoe UI, system-ui, sans-serif" });
    var pw = W - L - R, ph = H - T - B, n = Math.max(labels.length, 1);
    for (var i = 0; i <= 4; i++) {
      var y = T + ph - (ph * i) / 4;
      el("line", { x1: L, x2: W - R, y1: y, y2: y, stroke: grid, "stroke-width": 1 }, svg);
      var t = el("text", { x: L - 8, y: y + 4, "text-anchor": "end", "font-size": 11, fill: muted }, svg);
      t.textContent = short((max * i) / 4, cfg.money);
    }
    var barSeries = series.filter(function (s) { return !s.line; });
    var slot = pw / n, gap = Math.min(10, slot * 0.25);
    var bw = (slot - gap) / Math.max(barSeries.length, 1);
    var every = Math.ceil(n / 12);
    labels.forEach(function (lab, i) {
      if (i % every) return;
      var t = el("text", { x: L + slot * i + slot / 2, y: H - 12, "text-anchor": "middle", "font-size": 11, fill: muted }, svg);
      t.textContent = lab;
    });
    barSeries.forEach(function (s, si) {
      var colour = css(s.color || "--sky-500");
      s.values.forEach(function (v, i) {
        var h = (v / max) * ph;
        var r = el("rect", { x: L + slot * i + gap / 2 + bw * si, y: T + ph - h,
                             width: Math.max(bw - 2, 1), height: Math.max(h, v > 0 ? 1.5 : 0),
                             rx: 3, fill: colour }, svg);
        el("title", {}, r).textContent = labels[i] + " — " + s.name + ": " + full(v, cfg.money);
      });
    });
    series.filter(function (s) { return s.line; }).forEach(function (s) {
      var colour = css(s.color || "--warn"), pts = [];
      s.values.forEach(function (v, i) { pts.push((L + slot * i + slot / 2) + "," + (T + ph - (v / max) * ph)); });
      el("polyline", { points: pts.join(" "), fill: "none", stroke: colour, "stroke-width": 2.5,
                       "stroke-dasharray": s.dashed ? "6 5" : "", "stroke-linejoin": "round" }, svg);
      s.values.forEach(function (v, i) {
        var c = el("circle", { cx: L + slot * i + slot / 2, cy: T + ph - (v / max) * ph, r: 3.5, fill: colour }, svg);
        el("title", {}, c).textContent = labels[i] + " — " + s.name + ": " + full(v, cfg.money);
      });
    });
    box.innerHTML = "";
    box.appendChild(svg);
    legend(box, series.map(function (s) { return { label: s.name, color: s.color }; }));
  }

  function donut(box, cfg) {
    var items = (cfg.items || []).filter(function (it) { return it.value > 0; });
    var total = items.reduce(function (a, it) { return a + it.value; }, 0);
    var S = 160, C = S / 2, R = 62, w = 22;
    var svg = el("svg", { viewBox: "0 0 " + S + " " + S, role: "img", "aria-label": cfg.title || "Chart",
                          "font-family": "Segoe UI, system-ui, sans-serif" });
    el("circle", { cx: C, cy: C, r: R, fill: "none", stroke: css("--surface-sunken"), "stroke-width": w }, svg);
    var a0 = -Math.PI / 2;
    items.forEach(function (it) {
      var frac = it.value / total, a1 = a0 + frac * Math.PI * 2;
      var large = frac > 0.5 ? 1 : 0;
      var d = frac >= 0.9999
        ? "M " + C + " " + (C - R) + " A " + R + " " + R + " 0 1 1 " + (C - 0.01) + " " + (C - R)
        : "M " + (C + R * Math.cos(a0)) + " " + (C + R * Math.sin(a0)) +
          " A " + R + " " + R + " 0 " + large + " 1 " + (C + R * Math.cos(a1)) + " " + (C + R * Math.sin(a1));
      var p = el("path", { d: d, fill: "none", stroke: css(it.color), "stroke-width": w }, svg);
      el("title", {}, p).textContent = it.label + ": " + full(it.value, cfg.money);
      a0 = a1;
    });
    var t = el("text", { x: C, y: C + 2, "text-anchor": "middle", "font-size": 22, "font-weight": 700, fill: css("--text") }, svg);
    t.textContent = cfg.money ? short(total, true) : String(total);
    var t2 = el("text", { x: C, y: C + 20, "text-anchor": "middle", "font-size": 10.5, fill: css("--text-muted") }, svg);
    t2.textContent = cfg.caption || "total";
    box.innerHTML = "";
    box.appendChild(svg);
    var list = box.parentNode.querySelector("[data-legend]");
    if (list) {
      list.innerHTML = "";
      (cfg.items || []).forEach(function (it) {
        var row = document.createElement("div");
        row.className = "legrow";
        var pct = total ? Math.round((it.value / total) * 100) : 0;
        row.innerHTML = '<i style="background:' + css(it.color) + '"></i><span></span><b></b>';
        row.querySelector("span").textContent = it.label;
        row.querySelector("b").textContent = (cfg.money ? full(it.value, true) : it.value) + " · " + pct + "%";
        list.appendChild(row);
      });
    }
  }

  function legend(box, items) {
    var lg = document.createElement("div");
    lg.className = "legend";
    items.forEach(function (it) {
      var s = document.createElement("span");
      s.innerHTML = '<i style="background:' + css(it.color || "--sky-500") + '"></i>';
      s.appendChild(document.createTextNode(it.label));
      lg.appendChild(s);
    });
    box.appendChild(lg);
  }

  function draw(box) {
    var cfg = JSON.parse(box.getAttribute("data-chart"));
    (cfg.type === "donut" ? donut : bars)(box, cfg);
  }

  /* Save a chart as a PNG: the SVG is drawn onto a canvas at 2x, on the
   * page's own background so the picture isn't transparent. */
  function png(box, filename) {
    var svg = box.querySelector("svg");
    if (!svg) return;
    var vb = svg.viewBox.baseVal, scale = 2;
    var xml = new XMLSerializer().serializeToString(svg);
    var img = new Image();
    img.onload = function () {
      var c = document.createElement("canvas");
      c.width = vb.width * scale; c.height = vb.height * scale;
      var g = c.getContext("2d");
      g.fillStyle = css("--surface") || "#fff";
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      var a = document.createElement("a");
      a.download = filename || "chart.png";
      a.href = c.toDataURL("image/png");
      document.body.appendChild(a); a.click(); a.remove();
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
  }

  window.WBChart = { draw: draw, png: png };
  function init() { document.querySelectorAll("[data-chart]").forEach(draw); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  // Dark mode flips the colours; redraw so the chart follows.
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) mq.addEventListener("change", init);
  }
})();
