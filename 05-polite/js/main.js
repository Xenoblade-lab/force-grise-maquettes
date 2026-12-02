(() => {
  "use strict";

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ----- Mobile nav ----- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
      toggle.setAttribute("aria-label", open ? "Ouvrir le menu" : "Fermer le menu");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-label", "Ouvrir le menu");
      });
    });
  }

  /* ----- Active nav on scroll ----- */
  const sections = [...document.querySelectorAll("main section[id]")];
  const navLinks = [...document.querySelectorAll(".nav-list a")];

  const setActiveNav = () => {
    const y = window.scrollY + 120;
    let current = "";
    for (const section of sections) {
      if (section.offsetTop <= y) current = section.id;
    }
    navLinks.forEach((link) => {
      const href = link.getAttribute("href") || "";
      link.classList.toggle("is-active", href === `#${current}`);
    });
  };

  window.addEventListener("scroll", setActiveNav, { passive: true });
  setActiveNav();

  /* ----- Reveal on scroll ----- */
  const reveals = document.querySelectorAll(".reveal");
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
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* ----- Gallery lightbox ----- */
  const items = [...document.querySelectorAll(".gallery-item")];
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const btnClose = lightbox?.querySelector(".lightbox-close");
  const btnPrev = lightbox?.querySelector(".lightbox-prev");
  const btnNext = lightbox?.querySelector(".lightbox-next");
  let currentIndex = 0;

  const openLightbox = (index) => {
    if (!lightbox || !lightboxImg || !items.length) return;
    currentIndex = (index + items.length) % items.length;
    const item = items[currentIndex];
    const src = item.getAttribute("data-full") || item.querySelector("img")?.src || "";
    const alt = item.querySelector("img")?.alt || "";
    lightboxImg.src = src;
    lightboxImg.alt = alt;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    btnClose?.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || !lightboxImg) return;
    lightbox.hidden = true;
    lightboxImg.src = "";
    document.body.style.overflow = "";
  };

  items.forEach((item, index) => {
    item.addEventListener("click", () => openLightbox(index));
  });

  btnClose?.addEventListener("click", closeLightbox);
  btnPrev?.addEventListener("click", () => openLightbox(currentIndex - 1));
  btnNext?.addEventListener("click", () => openLightbox(currentIndex + 1));

  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (lightbox?.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") openLightbox(currentIndex - 1);
    if (e.key === "ArrowRight") openLightbox(currentIndex + 1);
  });

  /* ----- Forms ----- */
  const handleForm = (form, successMsg) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const status = form.querySelector(".form-status");
      if (!form.checkValidity()) {
        form.reportValidity();
        if (status) {
          status.hidden = false;
          status.classList.add("is-error");
          status.textContent = "Veuillez remplir correctement tous les champs obligatoires.";
        }
        return;
      }
      if (status) {
        status.hidden = false;
        status.classList.remove("is-error");
        status.textContent = successMsg;
      }
      form.reset();
    });
  };

  const contactForm = document.getElementById("contact-form");
  const memberForm = document.getElementById("adherer");

  if (contactForm) {
    handleForm(contactForm, "Merci. Votre message a bien été reçu. Nous vous répondrons depuis Kinshasa.");
  }
  if (memberForm) {
    handleForm(memberForm, "Bienvenue dans Force Grise. Votre demande d’adhésion a été enregistrée.");
  }
})();
