(function () {
  var root = document.documentElement;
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
