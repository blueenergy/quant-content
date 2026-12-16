(function () {
  "use strict";

  var DATES = ["2025-12-31", "2026-07-06", "2026-12-04"];
  var SHORT_DATES = ["25-12", "26-07", "26-12"];
  var SERIES = [
    { name: "沪深300", cls: "s1", color: "var(--s1)", values: [2429, 389, 1363], low: "+250%" },
    { name: "上证50", cls: "s2", color: "var(--s2)", values: [567, 64, 249], low: "+289%" },
    { name: "中证1000", cls: "s3", color: "var(--s3)", values: [532, 68, 388], low: "+471%" },
    { name: "中证500", cls: "s4", color: "var(--s4)", values: [287, 84, 198], low: "+136%" },
    { name: "创业板", cls: "s5", color: "var(--s5)", values: [437, 176, 808], low: "+359%" },
    { name: "科创50", cls: "s6", color: "var(--s6)", values: [1135, 557, 1684], low: "+202%" }
  ];

  function esc(value) {
    return String(value).replace(/[&<>"]/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch];
    });
  }

  function renderShareChart() {
    var host = document.getElementById("shareChart");
    if (!host) return;
    var W = Math.max(288, host.clientWidth);
    var narrow = W < 560;
    var H = narrow ? 300 : 360;
    var pad = { l: narrow ? 34 : 48, r: narrow ? 100 : 92, t: 30, b: 42 };
    var plotW = W - pad.l - pad.r;
    var plotH = H - pad.t - pad.b;
    var x = [pad.l, pad.l + plotW / 2, pad.l + plotW];
    var Y_MAX = 2600;
    var y = function (v) { return pad.t + (1 - v / Y_MAX) * plotH; };
    var ticks = [0, 500, 1000, 1500, 2000, 2500];
    var svg = '<svg class="share-svg" viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="六个干净 ETF 池的份额变化：2025 年 12 月 31 日到 2026 年 7 月 6 日大幅下降，随后回补至 2026 年 12 月 4 日。">';

    ticks.forEach(function (t) {
      var ty = y(t);
      svg += '<line class="grid-line" x1="' + pad.l + '" x2="' + (W - pad.r) + '" y1="' + ty + '" y2="' + ty + '"/>';
      svg += '<text class="axis-text" x="' + (pad.l - 7) + '" y="' + (ty + 3.5) + '" text-anchor="end">' + t + "</text>";
    });

    svg += '<line class="trough-line" x1="' + x[1] + '" x2="' + x[1] + '" y1="' + pad.t + '" y2="' + (H - pad.b) + '"/>';
    svg += '<text class="trough-label" x="' + x[1] + '" y="' + (pad.t - 10) + '" text-anchor="middle">份额低点</text>';

    DATES.forEach(function (d, i) {
      svg += '<text class="axis-text" x="' + x[i] + '" y="' + (H - pad.b + 20) + '" text-anchor="middle">' + esc(narrow ? SHORT_DATES[i] : d) + "</text>";
    });

    SERIES.forEach(function (s) {
      var pts = s.values.map(function (v, i) { return x[i] + "," + y(v); }).join(" ");
      svg += '<polyline class="series-line ' + s.cls + '" points="' + pts + '"/>';
      s.values.forEach(function (v, i) {
        svg += '<circle class="series-dot ' + s.cls + '" cx="' + x[i] + '" cy="' + y(v) + '" r="4"/>';
        svg += '<circle class="hit" cx="' + x[i] + '" cy="' + y(v) + '" r="13" tabindex="0" role="img" aria-label="' + esc(datesAria(s.name, DATES[i], v)) + '" data-name="' + esc(s.name) + '" data-value="' + v + '" data-date="' + esc(DATES[i]) + '"/>';
      });
    });

    var labels = SERIES.map(function (s) {
      return { name: s.name, value: s.values[2], y: y(s.values[2]) };
    }).sort(function (a, b) { return a.y - b.y; });
    var lastY = -999;
    labels.forEach(function (l) {
      if (l.y - lastY >= 15) {
        svg += '<text class="end-label" x="' + (W - pad.r + 8) + '" y="' + (l.y + 3.5) + '">' + esc(l.name) + " " + l.value + "</text>";
        lastY = l.y;
      }
    });

    svg += "</svg>";
    host.innerHTML = svg + '<div class="chart-tip" id="shareTip" hidden></div>';
    wireShareTip(host);
  }

  function datesAria(name, date, value) {
    return name + "，" + date + "，" + value + " 亿份";
  }

  function wireShareTip(host) {
    var tip = host.querySelector("#shareTip");
    if (!tip) return;
    var hits = host.querySelectorAll(".hit");
    function show(el, event) {
      var box = host.getBoundingClientRect();
      tip.hidden = false;
      tip.innerHTML = "<b>" + esc(el.getAttribute("data-date")) + "</b><br>" + esc(el.getAttribute("data-name")) + " · " + esc(el.getAttribute("data-value")) + " 亿份";
      var px, py;
      if (event && typeof event.clientX === "number" && event.clientX > 0) {
        px = event.clientX - box.left;
        py = event.clientY - box.top;
      } else {
        var r = el.getBoundingClientRect();
        px = r.left - box.left + r.width / 2;
        py = r.top - box.top;
      }
      var tw = Math.min(190, box.width - 16);
      tip.style.left = Math.max(8, Math.min(px + 14, box.width - tw - 8)) + "px";
      tip.style.top = Math.max(6, py - 48) + "px";
    }
    function hide() { tip.hidden = true; }
    hits.forEach(function (el) {
      el.addEventListener("pointerenter", function (e) { show(el, e); });
      el.addEventListener("pointermove", function (e) { show(el, e); });
      el.addEventListener("pointerleave", hide);
      el.addEventListener("focus", function () { show(el, null); });
      el.addEventListener("blur", hide);
    });
  }

  function renderLegend() {
    var legend = document.getElementById("shareLegend");
    if (!legend) return;
    legend.innerHTML = '<span class="legend-cap">相对 2026-07-06 低点</span>' + SERIES.map(function (s, i) {
      return '<span class="l' + (i + 1) + '"><i></i>' + esc(s.name) + " <b>" + esc(s.low) + "</b></span>";
    }).join("");
  }

  var resizeFrame = 0;
  function scheduleRender() {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(function () {
      renderShareChart();
      var tip = document.getElementById("shareTip");
      if (tip) tip.hidden = true;
    });
  }

  function initProgress() {
    var head = document.getElementById("siteHead");
    var bar = document.getElementById("progressBar");
    if (!head || !bar) return;
    function update() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, doc.scrollTop / max)) : 0;
      bar.style.transform = "scaleX(" + ratio + ")";
      head.classList.toggle("is-scrolled", doc.scrollTop > 8);
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function initCopy() {
    var btn = document.getElementById("copyQq");
    var msg = document.getElementById("copyMsg");
    if (!btn || !msg) return;
    btn.addEventListener("click", function () {
      var number = "1094178091";
      function ok() { msg.textContent = "群号已复制：1094178091"; }
      function fallback() {
        var input = document.createElement("textarea");
        input.value = number;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        try { document.execCommand("copy"); ok(); }
        catch (err) { msg.textContent = "请手动复制群号：1094178091"; }
        document.body.removeChild(input);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(number).then(ok, fallback);
      } else {
        fallback();
      }
    });
  }

  function initFeedback() {
    var form = document.getElementById("articleFeedbackForm");
    if (!form) return;
    var slugInput = document.getElementById("feedbackSlug");
    var msg = document.getElementById("feedbackMsg");
    var button = form.querySelector('button[type="submit"]');
    var match = window.location.pathname.match(/^\/articles\/([^/]+)\/?$/);
    if (slugInput && match) slugInput.value = match[1];

    function field(name) {
      return form.elements.namedItem(name);
    }
    function setMsg(text, kind) {
      if (!msg) return;
      msg.textContent = text;
      msg.className = "feedback-msg" + (kind ? " is-" + kind : "");
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var contentEl = field("content");
      var content = ((contentEl && contentEl.value) || "").trim();
      if (!content) {
        setMsg("请先写下你的问题或想法。", "err");
        if (contentEl) contentEl.focus();
        return;
      }
      var slug = (slugInput && slugInput.value) || (match ? match[1] : "");
      if (!slug) {
        setMsg("无法识别当前文章，请刷新页面后重试。", "err");
        return;
      }
      function valueOf(name) {
        var el = field(name);
        return ((el && el.value) || "").trim();
      }
      var payload = {
        slug: slug,
        content: content,
        name: valueOf("name"),
        contact: valueOf("contact"),
        website: valueOf("website"),
        page_url: window.location.pathname
      };
      if (button) { button.disabled = true; button.textContent = "提交中…"; }
      setMsg("", "");
      fetch("/api/articles/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (res) {
        if (res.ok) {
          form.reset();
          if (slugInput) slugInput.value = slug;
          setMsg("已收到，谢谢你的提问。若留了联系方式，我们会回复你。", "ok");
          return;
        }
        if (res.status === 429) {
          setMsg("提交太频繁，请稍后再试。", "err");
          return;
        }
        setMsg("提交失败，请稍后再试。", "err");
      }).catch(function () {
        setMsg("网络异常，请稍后再试。", "err");
      }).then(function () {
        if (button) { button.disabled = false; button.textContent = "提交留言"; }
      });
    });
  }

  renderLegend();
  renderShareChart();
  initProgress();
  initCopy();
  initFeedback();

  window.addEventListener("resize", scheduleRender);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { renderShareChart(); });
  }
})();