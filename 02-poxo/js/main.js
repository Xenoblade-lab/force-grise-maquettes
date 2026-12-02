(() => {
  "use strict";

  const header = document.getElementById("siteHeader");
  const navToggle = document.getElementById("navToggle");
  const navMobile = document.getElementById("navMobile");
  const progress = document.getElementById("scrollProgress");
  const yearEl = document.getElementById("year");
  const form = document.getElementById("joinForm");
  const formStatus = document.getElementById("formStatus");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Header shadow on scroll + progress bar */
  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (header) {
      header.classList.toggle("is-scrolled", y > 24);
    }
    if (progress) {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const pct = max > 0 ? (y / max) * 100 : 0;
      progress.style.width = `${pct}%`;
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile nav */
  const setNavOpen = (open) => {
    if (!navToggle || !navMobile) return;
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    if (open) {
      navMobile.hidden = false;
    } else {
      navMobile.hidden = true;
    }
  };

  if (navToggle && navMobile) {
    navToggle.addEventListener("click", () => {
      const open = navToggle.getAttribute("aria-expanded") !== "true";
      setNavOpen(open);
    });

    navMobile.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setNavOpen(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setNavOpen(false);
    });
  }

  /* Reveal on scroll */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = document.querySelectorAll("[data-reveal]");

  if (reduceMotion) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* Stagger mission / action / news children slightly */
  const staggerGroups = [
    ".mission-grid .mission-tile",
    ".actions-grid .action-panel",
    ".news-grid .news-card",
    ".timeline .timeline-item",
  ];

  staggerGroups.forEach((selector) => {
    document.querySelectorAll(selector).forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i * 0.08, 0.32)}s`;
    });
  });

  /* Join form */
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const fields = ["nom", "email", "commune"];
      let valid = true;

      fields.forEach((id) => {
        const input = form.querySelector(`#${id}`);
        if (!input) return;
        const ok = input.value.trim().length > 0 && input.checkValidity();
        input.classList.toggle("is-invalid", !ok);
        if (!ok) valid = false;
      });

      const email = form.querySelector("#email");
      if (email && email.value && !email.checkValidity()) {
        email.classList.add("is-invalid");
        valid = false;
      }

      if (!formStatus) return;

      formStatus.hidden = false;

      if (!valid) {
        formStatus.classList.add("is-error");
        formStatus.textContent = "Merci de remplir correctement les champs obligatoires.";
        return;
      }

      formStatus.classList.remove("is-error");
      formStatus.textContent =
        "Merci ! Votre demande d’adhésion a bien été enregistrée. Force Grise vous contacte bientôt.";
      form.reset();
      form.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
    });

    form.querySelectorAll("input, textarea").forEach((input) => {
      input.addEventListener("input", () => input.classList.remove("is-invalid"));
    });
  }
})();
