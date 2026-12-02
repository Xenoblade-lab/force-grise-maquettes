(() => {
  "use strict";

  const header = document.getElementById("header");
  const nav = document.getElementById("nav");
  const navToggle = document.getElementById("navToggle");
  const yearEl = document.getElementById("year");
  const joinForm = document.getElementById("joinForm");
  const formNote = document.getElementById("formNote");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Sticky header shadow */
  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  /* Mobile nav */
  const closeNav = () => {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Ouvrir le menu");
  };

  const openNav = () => {
    if (!nav || !navToggle) return;
    nav.classList.add("is-open");
    navToggle.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "Fermer le menu");
  };

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      if (nav.classList.contains("is-open")) closeNav();
      else openNav();
    });

    nav.querySelectorAll(".nav__link").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeNav();
    });

    window.addEventListener(
      "resize",
      () => {
        if (window.innerWidth > 860) closeNav();
      },
      { passive: true }
    );
  }

  /* Active nav on scroll */
  const sections = [...document.querySelectorAll("main section[id]")];
  const navLinks = [...document.querySelectorAll(".nav__link")];

  const setActiveNav = () => {
    const offset = window.scrollY + 120;
    let current = sections[0]?.id || "";

    for (const section of sections) {
      if (section.offsetTop <= offset) current = section.id;
    }

    navLinks.forEach((link) => {
      const href = link.getAttribute("href") || "";
      link.classList.toggle("is-active", href === `#${current}`);
    });
  };

  window.addEventListener("scroll", setActiveNav, { passive: true });
  setActiveNav();

  /* Scroll reveal */
  const revealEls = document.querySelectorAll(".reveal");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* Stats counters */
  const animateCount = (el) => {
    const target = Number(el.dataset.count) || 0;
    const duration = 1400;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  const statNums = document.querySelectorAll(".stat__num[data-count]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const statsObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCount(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );
    statNums.forEach((el) => statsObserver.observe(el));
  } else {
    statNums.forEach((el) => {
      el.textContent = el.dataset.count || "0";
    });
  }

  /* Adhésion form */
  if (joinForm) {
    joinForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fields = ["nom", "prenom", "email"].map((id) =>
        joinForm.querySelector(`#${id}`)
      );
      let valid = true;

      fields.forEach((field) => {
        if (!field) return;
        const empty = !field.value.trim();
        const badEmail =
          field.type === "email" &&
          field.value.trim() &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
        const invalid = empty || badEmail;
        field.classList.toggle("is-invalid", invalid);
        if (invalid) valid = false;
      });

      if (!formNote) return;

      if (!valid) {
        formNote.textContent = "Merci de renseigner correctement les champs obligatoires.";
        formNote.classList.add("is-error");
        return;
      }

      formNote.classList.remove("is-error");
      formNote.textContent = "Merci ! Votre demande d'adhésion a bien été enregistrée.";
      joinForm.reset();
      fields.forEach((field) => field?.classList.remove("is-invalid"));
    });

    joinForm.querySelectorAll("input, textarea").forEach((field) => {
      field.addEventListener("input", () => field.classList.remove("is-invalid"));
    });
  }
})();
