(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* Year */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Theme toggle */
  const root = document.documentElement;
  const themeToggle = $("#theme-toggle");
  const storedTheme = localStorage.getItem("fg-pily-theme");
  if (storedTheme === "dark" || storedTheme === "light") {
    root.setAttribute("data-theme", storedTheme);
  }

  themeToggle?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("fg-pily-theme", next);
  });

  /* Mobile nav */
  const menuToggle = $("#menu-toggle");
  const nav = $("#primary-nav");

  const closeNav = () => {
    nav?.classList.remove("is-open");
    menuToggle?.setAttribute("aria-expanded", "false");
  };

  menuToggle?.addEventListener("click", () => {
    const open = nav?.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  nav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNav);
  });

  /* Reveal on scroll */
  const revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* Animated counters */
  const counters = $$(".counter-value[data-target]");
  const animateCounter = (el) => {
    const target = Number(el.getAttribute("data-target")) || 0;
    const duration = 1600;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      el.textContent = value.toLocaleString("fr-FR");
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  if (counters.length && "IntersectionObserver" in window) {
    const cio = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            cio.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((el) => cio.observe(el));
  } else {
    counters.forEach(animateCounter);
  }

  /* Donation amount pills */
  const pills = $$(".amount-pill");
  const customWrap = $("#custom-amount");
  const customInput = $("#custom-input");
  const donateCta = $("#donate-cta");

  const formatAmount = (n) => `${Number(n).toLocaleString("fr-FR")} FC`;

  const updateDonateLabel = (amount) => {
    if (!donateCta) return;
    donateCta.textContent = `Faire un don — ${formatAmount(amount)}`;
  };

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("is-active"));
      pill.classList.add("is-active");
      const amount = pill.getAttribute("data-amount");

      if (amount === "custom") {
        customWrap?.removeAttribute("hidden");
        customInput?.focus();
        const val = customInput?.value || "15000";
        updateDonateLabel(val);
      } else {
        customWrap?.setAttribute("hidden", "");
        updateDonateLabel(amount);
      }
    });
  });

  customInput?.addEventListener("input", () => {
    const val = customInput.value || "0";
    updateDonateLabel(val);
  });

  /* Subscribe form */
  const subscribeForm = $("#subscribe-form");
  const subscribeStatus = $("#subscribe-status");

  subscribeForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("#subscribe-email")?.value?.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (subscribeStatus) subscribeStatus.textContent = "Veuillez entrer une adresse e-mail valide.";
      return;
    }
    if (subscribeStatus) {
      subscribeStatus.textContent = "Merci ! Vous êtes abonné·e aux nouvelles de Force Grise.";
    }
    subscribeForm.reset();
  });

  /* Join form */
  const joinForm = $("#join-form");
  const formStatus = $("#form-status");

  joinForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const nom = $("#nom")?.value?.trim();
    const email = $("#email")?.value?.trim();
    const commune = $("#commune")?.value;

    if (!nom || !email || !commune) {
      if (formStatus) formStatus.textContent = "Merci de remplir tous les champs obligatoires.";
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (formStatus) formStatus.textContent = "Adresse e-mail invalide.";
      return;
    }
    if (formStatus) {
      formStatus.textContent = `Bienvenue, ${nom} ! Votre demande d’adhésion a bien été enregistrée.`;
    }
    joinForm.reset();
  });

  /* Video modal */
  const playBtn = $("#play-btn");
  const modal = $("#video-modal");

  const openModal = () => {
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  };

  playBtn?.addEventListener("click", openModal);
  modal?.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeNav();
    }
  });
})();
