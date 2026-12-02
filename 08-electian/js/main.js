(function () {
  "use strict";

  /* ——— Year ——— */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ——— Mobile nav ——— */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
      toggle.setAttribute("aria-label", open ? "Ouvrir le menu" : "Fermer le menu");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Ouvrir le menu");
        nav.classList.remove("is-open");
      });
    });
  }

  /* ——— Hero slider ——— */
  var slider = document.querySelector("[data-slider]");
  if (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll("[data-slide]"));
    var dotsWrap = document.querySelector("[data-dots]");
    var prevBtn = document.querySelector("[data-prev]");
    var nextBtn = document.querySelector("[data-next]");
    var index = 0;
    var timer = null;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var INTERVAL = 5500;

    function goTo(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (slide, n) {
        slide.classList.toggle("is-active", n === index);
      });
      if (dotsWrap) {
        dotsWrap.querySelectorAll(".hero-dot").forEach(function (dot, n) {
          dot.classList.toggle("is-active", n === index);
          dot.setAttribute("aria-selected", String(n === index));
        });
      }
    }

    function next() { goTo(index + 1); }
    function prev() { goTo(index - 1); }

    function startAuto() {
      if (reduceMotion || slides.length < 2) return;
      stopAuto();
      timer = window.setInterval(next, INTERVAL);
    }

    function stopAuto() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    if (dotsWrap) {
      slides.forEach(function (_, n) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "hero-dot" + (n === 0 ? " is-active" : "");
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-label", "Diapositive " + (n + 1));
        btn.setAttribute("aria-selected", String(n === 0));
        btn.addEventListener("click", function () {
          goTo(n);
          startAuto();
        });
        dotsWrap.appendChild(btn);
      });
    }

    if (prevBtn) prevBtn.addEventListener("click", function () { prev(); startAuto(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { next(); startAuto(); });

    var hero = document.querySelector(".hero");
    if (hero) {
      hero.addEventListener("mouseenter", stopAuto);
      hero.addEventListener("mouseleave", startAuto);
      hero.addEventListener("focusin", stopAuto);
      hero.addEventListener("focusout", startAuto);
    }

    goTo(0);
    startAuto();
  }

  /* ——— Scroll reveal ——— */
  var reveals = document.querySelectorAll(".reveal");
  if (reveals.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ——— Soft parallax on donate banner ——— */
  var donateBg = document.querySelector(".donate-bg");
  if (donateBg && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var ticking = false;
    window.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          var rect = donateBg.parentElement.getBoundingClientRect();
          var viewH = window.innerHeight || 1;
          if (rect.bottom > 0 && rect.top < viewH) {
            var progress = (viewH - rect.top) / (viewH + rect.height);
            var y = (progress - 0.5) * 60;
            donateBg.style.setProperty("--parallax-y", y.toFixed(1) + "px");
          }
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  /* ——— Active nav link ——— */
  var sections = document.querySelectorAll("main section[id]");
  var navLinks = document.querySelectorAll(".nav-list a[href^='#']");

  if (sections.length && navLinks.length && "IntersectionObserver" in window) {
    var sectionMap = {};
    navLinks.forEach(function (link) {
      var id = link.getAttribute("href").slice(1);
      if (id) sectionMap[id] = link;
    });

    var navIo = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var link = sectionMap[entry.target.id];
          if (!link) return;
          if (entry.isIntersecting) {
            navLinks.forEach(function (l) { l.classList.remove("is-active"); });
            link.classList.add("is-active");
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach(function (sec) {
      if (sectionMap[sec.id]) navIo.observe(sec);
    });
  }

  /* ——— Form tabs ——— */
  var tabs = document.querySelectorAll(".form-tab");
  var panels = document.querySelectorAll(".form-panel");

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var target = tab.getAttribute("data-tab");
      tabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      panels.forEach(function (panel) {
        var match = panel.getAttribute("data-panel") === target;
        panel.classList.toggle("is-active", match);
        panel.hidden = !match;
      });
    });
  });

  /* ——— Forms (demo) ——— */
  document.querySelectorAll(".form-panel").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var status = form.querySelector("[data-status]");
      if (status) {
        status.hidden = false;
        status.classList.add("is-ok");
        status.textContent =
          form.id === "form-join"
            ? "Demande reçue. Notre secrétariat vous contactera sous 48 h."
            : "Message envoyé. Merci de votre intérêt pour Force Grise.";
      }
      form.reset();
    });
  });
})();
