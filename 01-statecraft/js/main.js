/* Force Grise — Statecraft frontend interactions */

(function () {
  "use strict";

  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const siteNav = document.getElementById("site-nav");
  const joinForm = document.getElementById("join-form");
  const formStatus = document.getElementById("form-status");
  const navLinks = document.querySelectorAll('.nav-list a[href^="#"]');
  const sections = document.querySelectorAll("main section[id]");

  /* ---------- Sticky header shadow ---------- */
  function updateHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }

  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  /* ---------- Mobile menu ---------- */
  function closeNav() {
    if (!siteNav || !navToggle) return;
    siteNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Ouvrir le menu");
    document.body.style.overflow = "";
  }

  function openNav() {
    if (!siteNav || !navToggle) return;
    siteNav.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "Fermer le menu");
    document.body.style.overflow = "hidden";
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      if (expanded) closeNav();
      else openNav();
    });

    siteNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });

    window.addEventListener(
      "resize",
      function () {
        if (window.innerWidth > 960) closeNav();
      },
      { passive: true }
    );
  }

  /* ---------- Active nav on scroll ---------- */
  function setActiveNav() {
    const offset = (header ? header.offsetHeight : 80) + 40;
    let current = "";

    sections.forEach(function (section) {
      if (window.scrollY + offset >= section.offsetTop) {
        current = section.getAttribute("id") || "";
      }
    });

    navLinks.forEach(function (link) {
      const href = link.getAttribute("href") || "";
      link.classList.toggle("is-active", href === "#" + current);
    });
  }

  window.addEventListener("scroll", setActiveNav, { passive: true });
  setActiveNav();

  /* ---------- Scroll reveals ---------- */
  const revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Stats counter ---------- */
  const statNums = document.querySelectorAll(".stat-num[data-count]");
  let statsAnimated = false;

  function animateCount(el, target, duration) {
    const start = performance.now();
    const from = 0;

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(from + (target - from) * eased).toLocaleString("fr-FR");
      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  function runStats() {
    if (statsAnimated) return;
    statsAnimated = true;
    statNums.forEach(function (el) {
      const target = parseInt(el.getAttribute("data-count"), 10) || 0;
      animateCount(el, target, 1600);
    });
  }

  const statsSection = document.querySelector(".stats");
  if (statsSection && "IntersectionObserver" in window) {
    const statsObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runStats();
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    statsObserver.observe(statsSection);
  } else if (statNums.length) {
    runStats();
  }

  /* ---------- Adhésion form ---------- */
  if (joinForm) {
    joinForm.addEventListener("submit", function (e) {
      e.preventDefault();

      if (!joinForm.checkValidity()) {
        joinForm.reportValidity();
        return;
      }

      if (formStatus) {
        formStatus.hidden = false;
        formStatus.textContent =
          "Merci ! Votre demande d'adhésion a bien été enregistrée. L'équipe Force Grise vous contactera bientôt.";
      }

      joinForm.reset();
    });
  }
})();
