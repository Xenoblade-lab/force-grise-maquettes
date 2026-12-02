(() => {
  "use strict";

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Mobile nav */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");

  const closeNav = () => {
    if (!toggle || !nav) return;
    toggle.classList.remove("is-open");
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Ouvrir le menu");
  };

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = !nav.classList.contains("is-open");
      toggle.classList.toggle("is-open", open);
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeNav();
    });
  }

  /* Active nav on scroll */
  const sections = [...document.querySelectorAll("main section[id]")];
  const navLinks = [...document.querySelectorAll(".nav-list a")];

  const setActiveNav = () => {
    const y = window.scrollY + 120;
    let current = "";
    sections.forEach((section) => {
      if (section.offsetTop <= y) current = section.id;
    });
    navLinks.forEach((link) => {
      const href = link.getAttribute("href") || "";
      link.classList.toggle("is-active", href === `#${current}`);
    });
  };

  window.addEventListener("scroll", setActiveNav, { passive: true });
  setActiveNav();

  /* Reveal on scroll */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* Donation pills */
  const pills = document.querySelectorAll(".amount-pills .pill");
  const selectedAmount = document.getElementById("selected-amount");
  const customWrap = document.querySelector(".custom-amount");
  const customInput = document.getElementById("custom-amount");

  const formatFc = (n) =>
    `${Number(n).toLocaleString("fr-CD")} FC`;

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("is-active"));
      pill.classList.add("is-active");
      const amount = pill.dataset.amount;

      if (amount === "custom") {
        customWrap?.classList.remove("is-hidden");
        customInput?.focus();
        const val = customInput?.value;
        if (selectedAmount) {
          selectedAmount.textContent = val ? formatFc(val) : "Montant libre";
        }
      } else {
        customWrap?.classList.add("is-hidden");
        if (selectedAmount) selectedAmount.textContent = formatFc(amount);
      }
    });
  });

  customInput?.addEventListener("input", () => {
    if (!selectedAmount) return;
    selectedAmount.textContent = customInput.value
      ? formatFc(customInput.value)
      : "Montant libre";
  });

  /* Event day tabs */
  const tabs = document.querySelectorAll(".event-tabs .tab");
  const panels = document.querySelectorAll(".event-panel");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const day = tab.dataset.day;
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      panels.forEach((panel) => {
        const match = panel.dataset.day === day;
        panel.classList.toggle("is-active", match);
        panel.hidden = !match;
      });
    });
  });

  /* Achievement counters */
  const counters = document.querySelectorAll("[data-count]");

  const animateCount = (el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || "";
    const duration = 1400;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(target * eased);
      el.textContent = `${value.toLocaleString("fr-CD")}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  if ("IntersectionObserver" in window && counters.length) {
    const countObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((el) => countObserver.observe(el));
  } else {
    counters.forEach(animateCount);
  }

  /* Forms (demo feedback) */
  const bindForm = (formId, msgId, successText) => {
    const form = document.getElementById(formId);
    const msg = document.getElementById(msgId);
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        if (msg) {
          msg.textContent = "Veuillez remplir les champs obligatoires.";
          msg.classList.add("is-error");
        }
        form.reportValidity();
        return;
      }
      if (msg) {
        msg.classList.remove("is-error");
        msg.textContent = successText;
      }
      form.reset();
    });
  };

  bindForm(
    "newsletter-form",
    "newsletter-msg",
    "Merci — vous êtes inscrit(e) à la newsletter Force Grise."
  );
  bindForm(
    "contact-form",
    "contact-msg",
    "Message envoyé. L’équipe vous répondra sous peu."
  );
  bindForm(
    "join-form",
    "join-msg",
    "Bienvenue — votre demande d’adhésion a bien été enregistrée."
  );
})();
