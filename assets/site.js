(function () {
  var root = document.documentElement;
  var DE = window.ZEUS_DE || {};

  function norm(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function tr(en) {
    return Object.prototype.hasOwnProperty.call(DE, en) ? DE[en] : en;
  }

  function applyLanguage(lang) {
    var de = lang === "de";
    root.lang = de ? "de" : "en";
    root.setAttribute("data-lang", de ? "de" : "en");

    document.querySelectorAll("[data-t]").forEach(function (el) {
      if (!el.hasAttribute("data-en")) el.setAttribute("data-en", norm(el.textContent));
      var en = el.getAttribute("data-en");
      el.textContent = de ? tr(en) : en;
    });

    document.querySelectorAll("[data-t-alt]").forEach(function (el) {
      if (!el.hasAttribute("data-en-alt")) el.setAttribute("data-en-alt", el.getAttribute("alt") || "");
      var en = el.getAttribute("data-en-alt");
      el.setAttribute("alt", de ? tr(en) : en);
    });

    document.querySelectorAll("[data-t-aria]").forEach(function (el) {
      if (!el.hasAttribute("data-en-aria")) el.setAttribute("data-en-aria", el.getAttribute("aria-label") || "");
      var en = el.getAttribute("data-en-aria");
      el.setAttribute("aria-label", de ? tr(en) : en);
    });

    document.querySelectorAll("[data-t-content]").forEach(function (el) {
      if (!el.hasAttribute("data-en-content")) el.setAttribute("data-en-content", el.getAttribute("content") || "");
      var en = el.getAttribute("data-en-content");
      el.setAttribute("content", de ? tr(en) : en);
    });

    var title = document.querySelector("title");
    if (title) document.title = norm(title.textContent);

    var locale = document.querySelector('meta[property="og:locale"]');
    if (locale) locale.setAttribute("content", de ? "de_AT" : "en_US");

    document.querySelectorAll(".lang-switch [data-lang]").forEach(function (btn) {
      var on = btn.getAttribute("data-lang") === (de ? "de" : "en");
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });

    try {
      localStorage.setItem("zeus-lang", de ? "de" : "en");
    } catch (err) {}

    root.classList.add("i18n-ready");
  }

  function initialLanguage() {
    try {
      var q = new URLSearchParams(location.search).get("lang");
      if (q === "de" || q === "en") return q;
    } catch (err) {}
    var attr = root.getAttribute("data-lang");
    return attr === "de" ? "de" : "en";
  }

  applyLanguage(initialLanguage());

  document.querySelectorAll(".lang-switch [data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLanguage(btn.getAttribute("data-lang"));
    });
  });

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav = document.querySelector(".nav");

  function showAll(nodes) {
    nodes.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  function onScroll() {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 4);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  var reveals = document.querySelectorAll(".reveal");

  document.querySelectorAll("[data-stagger]").forEach(function (group) {
    var kids = group.querySelectorAll(":scope > .reveal");
    kids.forEach(function (el, i) {
      el.style.setProperty("--d", Math.min(i, 7) * 55 + "ms");
    });
  });

  if (reduce || !("IntersectionObserver" in window)) {
    showAll(reveals);
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  }

  var counters = document.querySelectorAll("[data-count]");
  function paintCount(el) {
    el.textContent = el.getAttribute("data-count");
  }
  if (reduce || !("IntersectionObserver" in window)) {
    counters.forEach(paintCount);
  } else {
    var cio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          cio.unobserve(el);
          var to = parseInt(el.getAttribute("data-count"), 10);
          var start = performance.now();
          var dur = 880;
          function tick(now) {
            var t = Math.min(1, (now - start) / dur);
            var eased = 1 - Math.pow(1 - t, 3);
            el.textContent = String(Math.round(to * eased));
            if (t < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach(function (el) {
      cio.observe(el);
    });
  }

  var rotator = document.querySelector(".rotator");
  if (rotator) {
    var lines = rotator.querySelectorAll(".line");
    if (!reduce && lines.length > 1) {
      var index = 0;
      lines[0].classList.add("is-on");
      root.classList.add("rotator-on");
      window.setInterval(function () {
        lines[index].classList.remove("is-on");
        index = (index + 1) % lines.length;
        lines[index].classList.add("is-on");
      }, 3400);
    }
  }

  var shots = document.querySelectorAll(".shot");
  var allowParallax =
    !reduce &&
    window.matchMedia("(min-width: 900px)").matches &&
    window.matchMedia("(pointer: fine)").matches;

  if (allowParallax && shots.length) {
    var ticking = false;
    function parallax() {
      ticking = false;
      var mid = window.innerHeight * 0.5;
      shots.forEach(function (fig) {
        var rect = fig.getBoundingClientRect();
        if (rect.bottom < -80 || rect.top > window.innerHeight + 80) return;
        var delta = (rect.top + rect.height * 0.5 - mid) / window.innerHeight;
        var y = Math.max(-12, Math.min(12, delta * -14));
        fig.style.transform = "translate3d(0," + y.toFixed(2) + "px,0)";
      });
    }
    function requestParallax() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(parallax);
    }
    window.addEventListener("scroll", requestParallax, { passive: true });
    requestParallax();
  }
})();
