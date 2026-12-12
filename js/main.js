window.addEventListener("load", () => {
  document.body.classList.add("page-loaded");
  let currentLanguage = document.documentElement.lang === "en" ? "en" : "fr";

  document.addEventListener("contextmenu", (event) => {
    if (event.target instanceof HTMLImageElement) event.preventDefault();
  });

  document.addEventListener("dragstart", (event) => {
    if (event.target instanceof HTMLImageElement) event.preventDefault();
  });

  const currentYear = document.querySelector("#current-year");
  if (currentYear) currentYear.textContent = new Date().getFullYear();

  const translatableElements = document.querySelectorAll("[data-en]");
  const frenchMarkup = new WeakMap();
  translatableElements.forEach((element) => frenchMarkup.set(element, element.innerHTML));

  const localizedAttributes = [
    ["[data-en-content]", "content", "enContent"],
    ["[data-en-placeholder]", "placeholder", "enPlaceholder"],
    ["[data-en-alt]", "alt", "enAlt"],
    ["[data-en-aria-label]", "aria-label", "enAriaLabel"]
  ].flatMap(([selector, attribute, dataKey]) => {
    const originals = new WeakMap();
    const elements = document.querySelectorAll(selector);
    elements.forEach((element) => originals.set(element, element.getAttribute(attribute)));
    return Array.from(elements, (element) => ({ element, attribute, dataKey, originals }));
  });

  const languageButtons = document.querySelectorAll(".language-switch [data-language]");
  const languageSwitch = document.querySelector(".language-switch");
  const setLanguage = (language) => {
    currentLanguage = language;
    document.documentElement.lang = language;
    translatableElements.forEach((element) => {
      element.innerHTML = language === "en" ? element.dataset.en : frenchMarkup.get(element);
    });
    localizedAttributes.forEach(({ element, attribute, dataKey, originals }) => {
      element.setAttribute(
        attribute,
        language === "en" ? element.dataset[dataKey] : originals.get(element)
      );
    });
    const menuButton = document.querySelector(".mobile-menu-toggle");
    if (menuButton) {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute(
        "aria-label",
        language === "en"
          ? (isOpen ? "Close menu" : "Open menu")
          : (isOpen ? "Fermer le menu" : "Ouvrir le menu")
      );
    }
    document.querySelectorAll("title[data-en]").forEach((element) => {
      element.textContent = language === "en" ? element.dataset.en : frenchMarkup.get(element);
    });
    languageButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.language === language));
    });
    if (languageSwitch) languageSwitch.setAttribute("lang", language);
    document.querySelectorAll(".carousel-slide img[data-alt-en]").forEach((image) => {
      image.alt = language === "en" ? image.dataset.altEn : image.dataset.altFr;
    });
    document.querySelectorAll(".carousel-control-previous").forEach((button) => {
      button.setAttribute("aria-label", language === "en" ? "Show previous image" : "Afficher l’image précédente");
    });
    document.querySelectorAll(".carousel-control-next").forEach((button) => {
      button.setAttribute("aria-label", language === "en" ? "Show next image" : "Afficher l’image suivante");
    });
  };

  languageButtons.forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.language));
  });
  setLanguage(currentLanguage);

  const revealTargets = document.querySelectorAll(
    ".section-heading, .feature-card, .expertise-card, .project-card, .journey-card"
  );
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });

    revealTargets.forEach((target) => {
      target.classList.add("scroll-reveal");
      revealObserver.observe(target);
    });
  }

  const menuButton = document.querySelector(".mobile-menu-toggle");
  const primaryNavigation = document.querySelector("#primary-navigation");
  if (menuButton instanceof HTMLButtonElement && primaryNavigation instanceof HTMLElement) {
    const setMenuOpen = (isOpen) => {
      menuButton.classList.toggle("is-open", isOpen);
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute(
        "aria-label",
        currentLanguage === "en"
          ? (isOpen ? "Close menu" : "Open menu")
          : (isOpen ? "Fermer le menu" : "Ouvrir le menu")
      );
      primaryNavigation.classList.toggle("is-open", isOpen);
    };

    menuButton.addEventListener("click", () => {
      setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
    });

    primaryNavigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
      if (
        menuButton.getAttribute("aria-expanded") === "true" &&
        event.target instanceof Node &&
        !menuButton.contains(event.target) &&
        !primaryNavigation.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuButton.focus();
      }
    });

    window.matchMedia("(min-width: 641px)").addEventListener("change", () => setMenuOpen(false));
    document.body.classList.add("menu-ready");
  }

  const whatsappButton = document.querySelector(".whatsapp-float");
  const contactSections = document.querySelectorAll(".cta, .site-footer");
  if (whatsappButton) {
    let themeUpdateScheduled = false;
    const updateWhatsAppTheme = () => {
      themeUpdateScheduled = false;
      const bounds = whatsappButton.getBoundingClientRect();
      const elements = document.elementsFromPoint(
        bounds.left + bounds.width / 2,
        bounds.top + bounds.height / 2
      );
      const elementUnderButton = elements.find(
        (element) => element !== whatsappButton && !whatsappButton.contains(element)
      );
      const darkSection = elementUnderButton?.closest(
        ".hero, .expertises, .cta, .site-footer, .portfolio-cta"
      );
      whatsappButton.classList.toggle("is-on-dark", Boolean(darkSection));
    };
    const scheduleWhatsAppThemeUpdate = () => {
      if (themeUpdateScheduled) return;
      themeUpdateScheduled = true;
      window.requestAnimationFrame(updateWhatsAppTheme);
    };

    window.addEventListener("scroll", scheduleWhatsAppThemeUpdate, { passive: true });
    window.addEventListener("resize", scheduleWhatsAppThemeUpdate);
    scheduleWhatsAppThemeUpdate();
  }

  if (whatsappButton && contactSections.length) {
    const visibleContactSections = new Set();
    const contactVisibilityThreshold = 0.25;
    const contactObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.intersectionRatio >= contactVisibilityThreshold) {
          visibleContactSections.add(entry.target);
        } else visibleContactSections.delete(entry.target);
      });
      whatsappButton.classList.toggle("is-hidden", visibleContactSections.size > 0);
    }, { threshold: contactVisibilityThreshold });

    contactSections.forEach((section) => contactObserver.observe(section));
  }

  const quoteForm = document.querySelector("#quote-form");
  if (quoteForm instanceof HTMLFormElement) {
    quoteForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const status = document.querySelector("#form-status");
      const data = new FormData(quoteForm);
      const required = ["nom", "tel", "type", "ville"];
      if (required.some((key) => !String(data.get(key) || "").trim())) {
        if (status) {
          status.textContent = currentLanguage === "en"
            ? "Please enter your name, phone number, project type and city."
            : "Merci de renseigner votre nom, téléphone, type de projet et ville.";
        }
        return;
      }

      const text = currentLanguage === "en"
        ? [
            "Hello, I would like to request a quote.",
            `Name: ${data.get("nom")}`,
            `Phone: ${data.get("tel")}`,
            `Project: ${data.get("type")} in ${data.get("ville")}`,
            data.get("message") ? `Details: ${data.get("message")}` : ""
          ].filter(Boolean).join("\n")
        : [
            "Bonjour, je souhaite un devis.",
            `Nom : ${data.get("nom")}`,
            `Téléphone : ${data.get("tel")}`,
            `Projet : ${data.get("type")} à ${data.get("ville")}`,
            data.get("message") ? `Détails : ${data.get("message")}` : ""
          ].filter(Boolean).join("\n");

      if (status) {
        status.textContent = currentLanguage === "en" ? "Opening WhatsApp…" : "Ouverture de WhatsApp…";
      }
      window.open(`https://wa.me/212606487213?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    });
  }

  const carouselSettings = {
    guineePortraits: {
      directory: "guinee",
      images: [
        "Guinee03", "Guinee05", "Guinee17", "Guinee18", "Guinee24",
        "Guinee26", "Guinee27", "Guinee28", "Guinee29", "Guinee30",
        "Guinee31", "Guinee32", "Guinee33"
      ],
      description: {
        fr: "Grande mosquée et dépendances à Conakry, en Guinée",
        en: "Grand mosque and ancillary buildings in Conakry, Guinea"
      }
    },
    turkmenistan: {
      directory: "turkmenistan-academy",
      images: [
        "DSC02132", "DSC02134", "DSC02143", "DSC02145", "DSC02147",
        "DSC02148", "DSC02153", "DSC02154", "DSC02156", "DSC02157"
      ],
      description: {
        fr: "Chantier de l’Académie des beaux-arts au Turkménistan",
        en: "Construction of the Academy of Arts in Turkmenistan"
      }
    },
    tradi: {
      directory: "tradi",
      images: [
        "Platre01.jpeg", "Platre02.jpeg", "Platr03.jpeg", "Zelije01.jpeg", "Bois01.jpeg",
        "Bois02.jpeg", "Bois03.jpeg", "Tadelakt01.jpeg", "Tadelakt02.jpeg", "Tadelakt03.jpeg",
        "BPT01.png", "BPT02.png", "BPT03.png", "BPT04.png", "BPT05.png"
      ],
      description: {
        fr: "Plâtre sculpté et finitions artisanales traditionnelles",
        en: "Carved plaster and traditional artisanal finishes"
      }
    },
    grosOeuvre: {
      directory: "gros-oeuvre",
      images: [
        "2014-02-12 09.45.12.jpg", "2014-02-19 09.30.47.jpg", "Asie01.jpeg", "Asie02.jpeg",
        "Chantier de construction sous ciel bleu.png", "DSC02134.JPG", "Excavation01.jpeg",
        "Fondations.jpeg", "IMG-20171213-WA0015.jpg", "IMG-20171214-WA0010.jpg"
      ],
      description: {
        fr: "Chantiers de gros œuvre et de construction",
        en: "Structural work and construction projects"
      }
    },
    lotTechnique: {
      directory: "lot-technique",
      images: [
        "image.jpeg", "image02.jpeg", "image03.jpeg", "image04.jpeg", "image05.jpeg",
        "image06.jpeg", "image07.jpeg", "image08.jpeg", "image09.jpeg", "image10.jpeg",
        "image11.jpeg", "image12.jpeg", "image13.jpeg", "image14.jpeg", "image15.jpeg",
        "image16.jpeg", "image17.jpeg", "image18.jpeg"
      ],
      description: {
        fr: "Travaux de plomberie, d’électricité et de climatisation",
        en: "Plumbing, electrical and air-conditioning works"
      }
    },
    locauxTechniqueServices: {
      directory: "locaux-technique-services",
      images: [
        "Building Foundations Under Construction-5.png", "Building Foundations Under Construction-6.png",
        "Concrete Foundation Construction Site-2.png", "Concrete Foundation Grid with Rebar Columns-7.png",
        "Early-Stage Foundation Construction-1.png", "Foundations and Rebar in Progress-9.png",
        "Rebar Foundations Under Construction-10.png", "Rebar Grid Foundation Construction Site-3.png",
        "Reinforced Concrete Foundation Site-11.png", "Urban Building Foundation Excavation-4.png",
        "image001.jpeg", "image002.jpeg", "image003.jpeg", "image004.jpeg",
        "image03.jpeg", "image2.jpeg", "image4.jpeg", "image5.jpeg", "image6.jpeg", "image7.jpeg"
      ],
      description: {
        fr: "Travaux de construction des locaux techniques et de service",
        en: "Construction of technical and service facilities"
      }
    },
    assazag: {
      directory: "zag",
      images: [
        "20161225_165203", "20161225_165314", "20161225_165543",
        "20161225_165712", "20161225_165716", "20161225_165718",
        "20161225_165853", "Trad01.jpeg"
      ],
      description: {
        fr: "Construction traditionnelle en briques d’argile et de paille à Assa Zag",
        en: "Traditional clay-and-straw brick construction in Assa Zag"
      }
    }
  };

  document.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch" || !(event.target instanceof Element)) return;

    const touchedCarousel = event.target.closest(".project-carousel, .project-card-carousel");
    document
      .querySelectorAll(".project-carousel.controls-visible, .project-card-carousel.controls-visible")
      .forEach((carousel) => {
        if (carousel !== touchedCarousel) carousel.classList.remove("controls-visible");
      });

    if (touchedCarousel && !event.target.closest(".carousel-control")) {
      touchedCarousel.classList.toggle("controls-visible", Boolean(event.target.closest("img")));
    }
  });

  document.querySelectorAll("[data-carousel]").forEach((carousel) => {
    const settings = carouselSettings[carousel.dataset.carousel];
    if (!settings) return;

    const track = carousel.querySelector(".carousel-track");
    let currentIndex = 0;
    let intervalId;

    settings.images.forEach((name, index) => {
      const slide = document.createElement("figure");
      slide.className = "carousel-slide";

      const image = document.createElement("img");
      const fileName = name.includes(".") ? name : `${name}.jpg`;
      image.src = `images/${settings.directory}/${fileName}`;
      image.dataset.altFr = name.startsWith("3Ds/")
        ? "Vue 3D du projet de villa à Nouakchott"
        : `${settings.description.fr} — image ${index + 1}`;
      image.dataset.altEn = name.startsWith("3Ds/")
        ? "3D view of the villa project in Nouakchott"
        : `${settings.description.en} — image ${index + 1}`;
      image.alt = currentLanguage === "en" ? image.dataset.altEn : image.dataset.altFr;
      image.loading = index < 3 ? "eager" : "lazy";

      slide.appendChild(image);
      track.appendChild(slide);
    });

    const slides = Array.from(track.children);
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pointerOver = false;
    let focusWithin = false;

    function showSlide(index) {
      currentIndex = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${currentIndex * 100}%)`;
    }

    function startAutoPlay() {
      window.clearInterval(intervalId);
      if (!prefersReducedMotion && !pointerOver && !focusWithin) {
        intervalId = window.setInterval(() => showSlide(currentIndex + 1), 5000);
      }
    }

    function moveSlide(direction) {
      showSlide(currentIndex + direction);
      startAutoPlay();
    }

    const previousButton = document.createElement("button");
    previousButton.className = "carousel-control carousel-control-previous";
    previousButton.type = "button";
    previousButton.setAttribute(
      "aria-label",
      currentLanguage === "en" ? "Show previous image" : "Afficher l’image précédente"
    );
    previousButton.textContent = "‹";
    previousButton.addEventListener("click", () => moveSlide(-1));

    const nextButton = document.createElement("button");
    nextButton.className = "carousel-control carousel-control-next";
    nextButton.type = "button";
    nextButton.setAttribute(
      "aria-label",
      currentLanguage === "en" ? "Show next image" : "Afficher l’image suivante"
    );
    nextButton.textContent = "›";
    nextButton.addEventListener("click", () => moveSlide(1));

    carousel.append(previousButton, nextButton);
    carousel.addEventListener("mouseenter", () => {
      pointerOver = true;
      window.clearInterval(intervalId);
    });
    carousel.addEventListener("mouseleave", () => {
      pointerOver = false;
      startAutoPlay();
    });
    carousel.addEventListener("focusin", () => {
      focusWithin = true;
      window.clearInterval(intervalId);
    });
    carousel.addEventListener("focusout", (event) => {
      if (!carousel.contains(event.relatedTarget)) {
        focusWithin = false;
        startAutoPlay();
      }
    });
    carousel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        moveSlide(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        moveSlide(1);
      }
    });

    showSlide(0);
    startAutoPlay();
  });
});
