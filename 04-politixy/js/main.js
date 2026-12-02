(() => {
  "use strict";

  const HEADER = document.getElementById("header");
  const NAV_TOGGLE = document.getElementById("navToggle");
  const PRIMARY_NAV = document.getElementById("primaryNav");
  const HERO_SLIDES = Array.from(document.querySelectorAll(".hero-slide"));
  const HERO_DOTS = Array.from(document.querySelectorAll(".hero-dot"));
  const HERO_PREV = document.getElementById("heroPrev");
  const HERO_NEXT = document.getElementById("heroNext");
  const HERO_PROGRESS = document.getElementById("heroProgress");
  const FORM = document.getElementById("adhesionForm");
  const FORM_STATUS = document.getElementById("formStatus");
  const REDUCE_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const SLIDE_MS = 6000;
  let current = 0;
  let timer = null;
  let paused = false;

  /* —— Sticky header shadow —— */
  const onScroll = () => {
    if (!HEADER) return;
    HEADER.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* —— Mobile nav —— */
  const closeNav = () => {
    if (!NAV_TOGGLE || !PRIMARY_NAV) return;
    NAV_TOGGLE.setAttribute("aria-expanded", "false");
    PRIMARY_NAV.classList.remove("is-open");
    document.body.style.overflow = "";
  };

  const openNav = () => {
    NAV_TOGGLE.setAttribute("aria-expanded", "true");
    PRIMARY_NAV.classList.add("is-open");
    document.body.style.overflow = "hidden";
  };

  if (NAV_TOGGLE && PRIMARY_NAV) {
    NAV_TOGGLE.addEventListener("click", () => {
      const open = NAV_TOGGLE.getAttribute("aria-expanded") === "true";
      if (open) closeNav();
      else openNav();
    });

    PRIMARY_NAV.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeNav();
    });
  }

  /* —— Hero slider —— */
  const setSlide = (index) => {
    if (!HERO_SLIDES.length) return;
    current = (index + HERO_SLIDES.length) % HERO_SLIDES.length;

    HERO_SLIDES.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", active ? "false" : "true");
    });

    HERO_DOTS.forEach((dot, i) => {
      const active = i === current;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", active ? "true" : "false");
    });

    restartProgress();
  };

  const restartProgress = () => {
    if (!HERO_PROGRESS || REDUCE_MOTION) return;
    HERO_PROGRESS.classList.remove("is-running");
    void HERO_PROGRESS.offsetWidth;
    if (!paused) HERO_PROGRESS.classList.add("is-running");
  };

  const stopAuto = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

  const startAuto = () => {
    if (REDUCE_MOTION || HERO_SLIDES.length < 2) return;
    stopAuto();
    timer = setInterval(() => {
      if (!paused) setSlide(current + 1);
    }, SLIDE_MS);
    restartProgress();
  };

  const go = (index) => {
    setSlide(index);
    startAuto();
  };

  if (HERO_PREV) HERO_PREV.addEventListener("click", () => go(current - 1));
  if (HERO_NEXT) HERO_NEXT.addEventListener("click", () => go(current + 1));

  HERO_DOTS.forEach((dot) => {
    dot.addEventListener("click", () => {
      const i = Number(dot.dataset.slide);
      if (!Number.isNaN(i)) go(i);
    });
  });

  const heroEl = document.querySelector(".hero");
  if (heroEl) {
    heroEl.addEventListener("mouseenter", () => {
      paused = true;
      if (HERO_PROGRESS) HERO_PROGRESS.classList.remove("is-running");
    });
    heroEl.addEventListener("mouseleave", () => {
      paused = false;
      startAuto();
    });

    let touchX = null;
    heroEl.addEventListener(
      "touchstart",
      (e) => {
        touchX = e.changedTouches[0].screenX;
      },
      { passive: true }
    );
    heroEl.addEventListener(
      "touchend",
      (e) => {
        if (touchX === null) return;
        const dx = e.changedTouches[0].screenX - touchX;
        touchX = null;
        if (Math.abs(dx) < 50) return;
        if (dx > 0) go(current - 1);
        else go(current + 1);
      },
      { passive: true }
    );
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopAuto();
      if (HERO_PROGRESS) HERO_PROGRESS.classList.remove("is-running");
    } else {
      startAuto();
    }
  });

  setSlide(0);
  startAuto();

  /* —— Countdown —— */
  const target = new Date("2026-03-14T15:00:00+01:00").getTime();
  const units = {
    days: document.querySelector('[data-unit="days"]'),
    hours: document.querySelector('[data-unit="hours"]'),
    mins: document.querySelector('[data-unit="mins"]'),
    secs: document.querySelector('[data-unit="secs"]'),
  };

  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

  const tickCountdown = () => {
    const now = Date.now();
    let diff = Math.max(0, target - now);

    const days = Math.floor(diff / 86400000);
    diff -= days * 86400000;
    const hours = Math.floor(diff / 3600000);
    diff -= hours * 3600000;
    const mins = Math.floor(diff / 60000);
    diff -= mins * 60000;
    const secs = Math.floor(diff / 1000);

    if (units.days) units.days.textContent = pad(days);
    if (units.hours) units.hours.textContent = pad(hours);
    if (units.mins) units.mins.textContent = pad(mins);
    if (units.secs) units.secs.textContent = pad(secs);
  };

  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* —— Scroll reveals —— */
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length) {
    if (REDUCE_MOTION || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-visible"));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      reveals.forEach((el) => io.observe(el));
    }
  }

  /* —— Adhesion form —— */
  if (FORM) {
    FORM.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!FORM_STATUS) return;

      FORM_STATUS.classList.remove("is-ok", "is-error");

      if (!FORM.checkValidity()) {
        FORM.reportValidity();
        FORM_STATUS.textContent = "Veuillez remplir les champs obligatoires.";
        FORM_STATUS.classList.add("is-error");
        return;
      }

      FORM_STATUS.textContent = "Merci ! Votre demande a bien été enregistrée. Force Grise vous recontacte sous 48 h.";
      FORM_STATUS.classList.add("is-ok");
      FORM.reset();
    });
  }
})();
