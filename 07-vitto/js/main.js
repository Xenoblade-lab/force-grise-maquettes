(() => {
  "use strict";

  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const siteNav = document.getElementById("site-nav");
  const yearEl = document.getElementById("year");
  const form = document.getElementById("adhesion-form");
  const formStatus = document.getElementById("form-status");
  const countdownStrip = document.getElementById("prochain-evenement");

  /* Year */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Sticky header shadow */
  const onScroll = () => {
    if (!header) return;
    const y = window.scrollY || document.documentElement.scrollTop;
    header.classList.toggle("is-scrolled", y > 20);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  const setNavOpen = (open) => {
    if (!navToggle || !siteNav) return;
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    siteNav.classList.toggle("is-open", open);
  };

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", () => {
      const open = navToggle.getAttribute("aria-expanded") !== "true";
      setNavOpen(open);
    });

    siteNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setNavOpen(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setNavOpen(false);
    });

    window.addEventListener(
      "resize",
      () => {
        if (window.matchMedia("(min-width: 981px)").matches) {
          setNavOpen(false);
        }
      },
      { passive: true }
    );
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
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* Countdown */
  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

  const updateCountdown = () => {
    if (!countdownStrip) return;

    const dateAttr = countdownStrip.getAttribute("data-event-date");
    const target = dateAttr ? new Date(dateAttr) : null;
    const daysEl = countdownStrip.querySelector("[data-days]");
    const hoursEl = countdownStrip.querySelector("[data-hours]");
    const minutesEl = countdownStrip.querySelector("[data-minutes]");
    const secondsEl = countdownStrip.querySelector("[data-seconds]");

    if (!target || Number.isNaN(target.getTime()) || !daysEl || !hoursEl || !minutesEl || !secondsEl) {
      return;
    }

    const now = Date.now();
    let diff = target.getTime() - now;

    if (diff <= 0) {
      daysEl.textContent = "00";
      hoursEl.textContent = "00";
      minutesEl.textContent = "00";
      secondsEl.textContent = "00";
      countdownStrip.setAttribute("data-event-passed", "true");
      return;
    }

    const days = Math.floor(diff / 86400000);
    diff -= days * 86400000;
    const hours = Math.floor(diff / 3600000);
    diff -= hours * 3600000;
    const minutes = Math.floor(diff / 60000);
    diff -= minutes * 60000;
    const seconds = Math.floor(diff / 1000);

    daysEl.textContent = pad(days);
    hoursEl.textContent = pad(hours);
    minutesEl.textContent = pad(minutes);
    secondsEl.textContent = pad(seconds);
  };

  if (countdownStrip) {
    updateCountdown();
    if (!reduceMotion) {
      window.setInterval(updateCountdown, 1000);
    }
  }

  /* Active nav section */
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-list a[href^='#']");

  if ("IntersectionObserver" in window && sections.length && navLinks.length) {
    const linkById = new Map();
    navLinks.forEach((link) => {
      const id = link.getAttribute("href")?.slice(1);
      if (id) linkById.set(id, link);
    });

    const sectionIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => link.removeAttribute("aria-current"));
          const active = linkById.get(id);
          if (active) active.setAttribute("aria-current", "page");
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach((section) => sectionIo.observe(section));
  }

  /* Adhésion form (UI only) */
  if (form) {
    const requiredFields = form.querySelectorAll("[required]");

    const showStatus = (message, isError) => {
      if (!formStatus) return;
      formStatus.hidden = false;
      formStatus.textContent = message;
      formStatus.classList.toggle("is-error", Boolean(isError));
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      let valid = true;
      requiredFields.forEach((field) => {
        const ok =
          field.type === "checkbox"
            ? field.checked
            : String(field.value || "").trim().length > 0 && field.checkValidity();

        field.classList.toggle("is-invalid", !ok);
        if (!ok) valid = false;
      });

      if (!valid) {
        showStatus("Veuillez compléter les champs obligatoires.", true);
        const firstInvalid = form.querySelector(".is-invalid");
        if (firstInvalid && typeof firstInvalid.focus === "function") {
          firstInvalid.focus();
        }
        return;
      }

      showStatus(
        "Merci — votre demande d’adhésion a été enregistrée (démonstration front-end).",
        false
      );
      form.reset();
      requiredFields.forEach((field) => field.classList.remove("is-invalid"));
    });

    requiredFields.forEach((field) => {
      field.addEventListener("input", () => field.classList.remove("is-invalid"));
      field.addEventListener("change", () => field.classList.remove("is-invalid"));
    });
  }
})();
