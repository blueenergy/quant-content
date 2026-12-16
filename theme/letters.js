(function () {
  "use strict";

  var LANG_KEY = "buffett:lang";
  var FONT_KEY = "buffett:font";
  var LAST_KEY = "buffett:last";
  var FONT_SIZES = ["17px", "18.5px", "20px", "21.5px"];

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      /* Private mode may reject storage; reading still works. */
    }
  }

  function removeStorage(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      /* Ignore. */
    }
  }

  function normalize(value) {
    return String(value || "").toLowerCase().replace(/\s+/g, " ").trim();
  }

  function currentLang() {
    return document.documentElement.getAttribute("data-lang") === "en" ? "en" : "zh";
  }

  function initIndex() {
    var input = document.getElementById("letterSearch");
    var clear = document.getElementById("clearSearch");
    var result = document.getElementById("resultCount");
    var empty = document.getElementById("empty");
    var filters = Array.prototype.slice.call(document.querySelectorAll(".filter"));
    var rows = Array.prototype.slice.call(document.querySelectorAll(".letter-row"));
    var groups = Array.prototype.slice.call(document.querySelectorAll(".letter-group"));
    var state = { query: "", filter: "all" };

    if (!input || !result) return;

    function apply() {
      var query = normalize(state.query);
      var visible = 0;

      rows.forEach(function (row) {
        var matchQuery = !query || normalize(row.getAttribute("data-search")).indexOf(query) !== -1;
        var matchFilter = state.filter === "all" || row.getAttribute("data-group") === state.filter;
        var show = matchQuery && matchFilter;
        row.hidden = !show;
        if (show) visible += 1;
      });

      groups.forEach(function (group) {
        var all = group.querySelectorAll(".letter-row").length;
        var shown = group.querySelectorAll(".letter-row:not([hidden])").length;
        group.hidden = shown === 0;
        var count = group.querySelector(".group-count");
        if (count) {
          count.textContent = shown === all ? shown + " 封" : shown + " / " + all + " 封";
        }
      });

      result.textContent =
        visible === rows.length ? "显示 " + visible + " 封" : "显示 " + visible + " / " + rows.length + " 封";
      empty.hidden = visible !== 0;
      clear.hidden = !state.query;

      filters.forEach(function (button) {
        var on = button.getAttribute("data-filter") === state.filter;
        button.classList.toggle("is-on", on);
        button.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    input.addEventListener("input", function () {
      state.query = input.value;
      apply();
    });

    if (clear) {
      clear.addEventListener("click", function () {
        input.value = "";
        state.query = "";
        input.focus();
        apply();
      });
    }

    filters.forEach(function (button) {
      button.addEventListener("click", function () {
        state.filter = button.getAttribute("data-filter") || "all";
        apply();
      });
    });

    renderContinue();
    apply();
  }

  function renderContinue() {
    var banner = document.getElementById("continue");
    var link = document.getElementById("continueLink");
    var title = document.getElementById("continueTitle");
    var meta = document.getElementById("continueMeta");
    var clear = document.getElementById("continueClear");
    if (!banner || !link || !title || !meta) return;

    var raw = null;
    try {
      raw = readStorage(LAST_KEY);
    } catch (error) {
      raw = null;
    }
    if (!raw) return;

    var data = null;
    try {
      data = JSON.parse(raw);
    } catch (error) {
      removeStorage(LAST_KEY);
      return;
    }

    var maxAge = 1000 * 60 * 60 * 24 * 180;
    if (!data || !data.id || !data.title || !data.ts || Date.now() - data.ts > maxAge) {
      removeStorage(LAST_KEY);
      return;
    }

    link.href = "/articles/buffett/" + encodeURIComponent(data.id) + "/";
    title.textContent = data.title;
    meta.textContent = [data.year, data.lang === "en" ? "English" : "中文"].filter(Boolean).join(" · ");
    banner.hidden = false;

    if (clear) {
      clear.addEventListener("click", function () {
        removeStorage(LAST_KEY);
        banner.hidden = true;
      });
    }
  }

  function initLetter() {
    var root = document.documentElement;
    var hasEnglish = root.getAttribute("data-has-en") === "true";
    var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-set-lang]"));
    var fontDown = document.getElementById("fontDown");
    var fontUp = document.getElementById("fontUp");
    var progress = document.getElementById("readProgress");
    var scrolling = false;

    function saveLast() {
      var lang = currentLang();
      var title = document.body.getAttribute(lang === "en" ? "data-title-en" : "data-title-zh");
      var year = document.body.getAttribute("data-year") || "";
      writeStorage(
        LAST_KEY,
        JSON.stringify({
          id: document.body.getAttribute("data-id") || "",
          title: title || document.title,
          year: year,
          lang: lang,
          ts: Date.now(),
        }),
      );
    }

    function updateButtons() {
      var lang = currentLang();
      buttons.forEach(function (button) {
        var on = button.getAttribute("data-set-lang") === lang;
        button.classList.toggle("is-on", on);
        button.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    function setLang(lang, persist) {
      if (lang === "en" && !hasEnglish) lang = "zh";
      var next = lang === "en" ? "en" : "zh";
      if (next === currentLang()) {
        updateButtons();
        return;
      }

      var oldMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var ratio = Math.max(0, Math.min(1, window.scrollY / oldMax));

      root.setAttribute("data-lang", next);
      root.lang = next === "en" ? "en" : "zh-CN";
      if (persist !== false) writeStorage(LANG_KEY, next);

      try {
        var url = new URL(window.location.href);
        if (next === "en") url.searchParams.set("lang", "en");
        else url.searchParams.delete("lang");
        window.history.replaceState(null, "", url);
      } catch (error) {
        /* File previews and old browsers may not support URL. */
      }

      updateButtons();
      saveLast();
      updateToc();

      if (persist !== false) {
        window.requestAnimationFrame(function () {
          var newMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          window.scrollTo(0, Math.round(ratio * newMax));
        });
      }
    }

    function setFont(size) {
      root.style.setProperty("--reader-size", size);
      writeStorage(FONT_KEY, size);
    }

    function moveFont(direction) {
      var current = root.style.getPropertyValue("--reader-size").trim();
      var index = FONT_SIZES.indexOf(current);
      if (index < 0) index = 1;
      index = Math.max(0, Math.min(FONT_SIZES.length - 1, index + direction));
      setFont(FONT_SIZES[index]);
    }

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        setLang(button.getAttribute("data-set-lang"), true);
      });
    });
    if (fontDown) fontDown.addEventListener("click", function () { moveFont(-1); });
    if (fontUp) fontUp.addEventListener("click", function () { moveFont(1); });

    function updateToc() {
      var lang = currentLang();
      var nav = document.querySelector(".toc.lang-" + lang);
      var body = document.querySelector(".letter-body.lang-" + lang);
      if (!nav || !body) return;

      var links = Array.prototype.slice.call(nav.querySelectorAll("a"));
      var headings = Array.prototype.slice.call(body.querySelectorAll("h2[id], h3[id], h4[id]"));
      if (!links.length || !headings.length) return;

      var active = null;
      headings.forEach(function (heading) {
        if (heading.getBoundingClientRect().top <= 128) active = heading.getAttribute("id");
      });
      if (!active) active = headings[0].getAttribute("id");

      links.forEach(function (link) {
        link.classList.toggle("is-active", link.getAttribute("href") === "#" + active);
      });
    }

    function onScroll() {
      if (scrolling) return;
      scrolling = true;
      window.requestAnimationFrame(function () {
        scrolling = false;
        if (progress) {
          var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          var ratio = Math.max(0, Math.min(1, window.scrollY / max));
          progress.style.transform = "scaleX(" + ratio + ")";
        }
        updateToc();
      });
    }

    if (root.style.getPropertyValue("--reader-size")) {
      // The inline head script restored the saved size before first paint.
      updateButtons();
    } else {
      setFont(FONT_SIZES[1]);
    }

    updateButtons();
    saveLast();
    updateToc();
    onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("pagehide", saveLast);
  }

  if (document.body.getAttribute("data-page") === "index") initIndex();
  else if (document.body.getAttribute("data-page") === "letter") initLetter();
})();
