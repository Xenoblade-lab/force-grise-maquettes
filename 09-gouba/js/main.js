/**
 * Force Grise — Gouba campaign frontend
 * Counters · accordion · menu · reveal · countdown · form
 */
(function () {
  "use strict";

  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const siteNav = document.getElementById("site-nav");
  const joinForm = document.getElementById("join-form");
  const formNote = document.getElementById("form-note");
  const countdownEl = document.getElementById("countdown-clock");

  /* ---------- Sticky header shadow ---------- */
  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }

  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- Mobile menu ---------- */
  function closeNav() {
    if (!siteNav || !navToggle) return;
    siteNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  function openNav() {
    if (!siteNav || !navToggle) return;
    siteNav.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      const open = navToggle.getAttribute("aria-expanded") === "true";
      if (open) closeNav();
      else openNav();
    });

    siteNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });
  }

  /* ---------- Active nav link ---------- */
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-list a");

  function updateActiveNav() {
    const y = window.scrollY + 100;
    let current = "";
    sections.forEach(function (sec) {
      if (sec.offsetTop <= y) current = sec.id;
    });
    navLinks.forEach(function (link) {
      const href = link.getAttribute("href") || "";
      link.classList.toggle("is-active", href === "#" + current);
    });
  }

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  updateActiveNav();

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) {
      revealObs.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Stat counters ---------- */
  function animateCount(el, target, suffix, duration) {
    const start = performance.now();
    const from = 0;

    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = Math.round(from + (target - from) * eased);
      el.textContent = value.toLocaleString("fr-FR") + suffix;
      if (t < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  const statsRoot = document.getElementById("hero-stats");
  if (statsRoot) {
    const counters = statsRoot.querySelectorAll("[data-count]");
    let started = false;

    function startCounters() {
      if (started) return;
      started = true;
      counters.forEach(function (el) {
        const target = parseInt(el.getAttribute("data-count"), 10) || 0;
        const suffix = el.getAttribute("data-suffix") || "";
        animateCount(el, target, suffix, 1800);
      });
    }

    if ("IntersectionObserver" in window) {
      const statsObs = new IntersectionObserver(
        function (entries) {
          if (entries.some(function (e) { return e.isIntersecting; })) {
            startCounters();
            statsObs.disconnect();
          }
        },
        { threshold: 0.35 }
      );
      statsObs.observe(statsRoot);
    } else {
      startCounters();
    }
  }

  /* ---------- Countdown ---------- */
  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function tickCountdown() {
    if (!countdownEl) return;
    const targetStr = countdownEl.getAttribute("data-target");
    const target = new Date(targetStr).getTime();
    if (Number.isNaN(target)) return;

    const now = Date.now();
    let diff = Math.max(0, target - now);

    const days = Math.floor(diff / 86400000);
    diff -= days * 86400000;
    const hours = Math.floor(diff / 3600000);
    diff -= hours * 3600000;
    const minutes = Math.floor(diff / 60000);
    diff -= minutes * 60000;
    const seconds = Math.floor(diff / 1000);

    const map = { days: days, hours: hours, minutes: minutes, seconds: seconds };
    Object.keys(map).forEach(function (unit) {
      const node = countdownEl.querySelector('[data-unit="' + unit + '"]');
      if (node) node.textContent = unit === "days" ? String(map[unit]) : pad(map[unit]);
    });
  }

  if (countdownEl) {
    tickCountdown();
    setInterval(tickCountdown, 1000);
  }

  /* ---------- FAQ accordion ---------- */
  const faqList = document.getElementById("faq-list");
  if (faqList) {
    faqList.querySelectorAll(".faq-item").forEach(function (item) {
      const btn = item.querySelector(".faq-q");
      const panel = item.querySelector(".faq-a");
      if (!btn || !panel) return;

      btn.addEventListener("click", function () {
        const isOpen = item.classList.contains("is-open");

        faqList.querySelectorAll(".faq-item.is-open").forEach(function (openItem) {
          if (openItem === item) return;
          openItem.classList.remove("is-open");
          const openBtn = openItem.querySelector(".faq-q");
          const openPanel = openItem.querySelector(".faq-a");
          if (openBtn) openBtn.setAttribute("aria-expanded", "false");
          if (openPanel) openPanel.hidden = true;
        });

        if (isOpen) {
          item.classList.remove("is-open");
          btn.setAttribute("aria-expanded", "false");
          panel.hidden = true;
        } else {
          item.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
          panel.hidden = false;
        }
      });
    });
  }

  /* ---------- Join form ---------- */
  if (joinForm) {
    joinForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!formNote) return;

      formNote.classList.remove("is-success", "is-error");

      if (!joinForm.checkValidity()) {
        formNote.textContent = "Merci de remplir les champs obligatoires.";
        formNote.classList.add("is-error");
        joinForm.reportValidity();
        return;
      }

      formNote.textContent = "Merci ! Votre demande a bien été enregistrée. Notre équipe vous recontacte sous 48 h.";
      formNote.classList.add("is-success");
      joinForm.reset();
    });
  }
})();
