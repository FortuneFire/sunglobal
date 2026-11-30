/* =========================
   Navigation Setup
========================= */

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");

const navOverlay =
  document.querySelector(".nav-overlay") ||
  document.createElement("div");

const MOBILE_NAV_BREAKPOINT = 980;

const desktopNav = window.matchMedia(
  `(min-width: ${MOBILE_NAV_BREAKPOINT + 1}px)`
);

const dropdowns = [
  ...document.querySelectorAll(".nav-dropdown")
];

if (!navOverlay.classList.contains("nav-overlay")) {
  navOverlay.className = "nav-overlay";
  document.body.appendChild(navOverlay);
}

const isMobileNav = () =>
  window.innerWidth <= MOBILE_NAV_BREAKPOINT;

const closeDropdown = (dropdown) => {
  if (!dropdown) return;

  dropdown.classList.remove("open");

  dropdown
    .querySelector(".dropdown-toggle")
    ?.setAttribute("aria-expanded", "false");
};

const closeAllDropdowns = () => {
  dropdowns.forEach(closeDropdown);
};

const closeMobileMenu = () => {
  nav?.classList.remove("open");

  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "Open navigation");

  document.body.classList.remove("menu-open");

  closeAllDropdowns();
};

const openMobileMenu = () => {
  nav?.classList.add("open");

  menuToggle?.setAttribute("aria-expanded", "true");
  menuToggle?.setAttribute("aria-label", "Close navigation");

  document.body.classList.add("menu-open");
};


/* =========================
   Mobile Navigation
========================= */

menuToggle?.addEventListener("click", (event) => {
  event.stopPropagation();

  if (nav?.classList.contains("open")) {
    closeMobileMenu();
  } else {
    openMobileMenu();
  }
});

navOverlay.addEventListener("click", closeMobileMenu);

document.querySelectorAll(".main-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    if (isMobileNav()) {
      closeMobileMenu();
    }
  });
});


/* =========================
   Solutions Dropdown
========================= */

dropdowns.forEach((dropdown) => {
  const toggle = dropdown.querySelector(".dropdown-toggle");

  if (!toggle) return;

  // Desktop: open when the pointer enters Solutions.
  dropdown.addEventListener("mouseenter", () => {
    if (!desktopNav.matches) return;

    dropdown.classList.add("open");
    toggle.setAttribute("aria-expanded", "true");
  });

  // Desktop: close when the pointer leaves the dropdown.
  dropdown.addEventListener("mouseleave", () => {
    if (!desktopNav.matches) return;

    closeDropdown(dropdown);
  });

  // Toggle the submenu on click or tap.
  toggle.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();

    const isOpen = dropdown.classList.contains("open");

    // Close any other open dropdown.
    dropdowns.forEach((otherDropdown) => {
      if (otherDropdown !== dropdown) {
        closeDropdown(otherDropdown);
      }
    });

    if (isMobileNav()) {
      const shouldOpen = !isOpen;

      dropdown.classList.toggle("open", shouldOpen);

      toggle.setAttribute(
        "aria-expanded",
        String(shouldOpen)
      );
    } else {
      dropdown.classList.add("open");
      toggle.setAttribute("aria-expanded", "true");
    }
  });
});


/* =========================
   Close Dropdowns on Outside Click
========================= */

document.addEventListener("click", (event) => {
  if (!nav?.contains(event.target)) {
    closeAllDropdowns();
  }
});


/* =========================
   Keyboard & Resize Handling
========================= */

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeAllDropdowns();

    if (isMobileNav()) {
      closeMobileMenu();
    }
  }
});

window.addEventListener("resize", () => {
  if (!isMobileNav()) {
    closeMobileMenu();
  } else {
    closeAllDropdowns();
  }
});


/* =========================
   Hero Slider
========================= */

const heroSlides = [
  ...document.querySelectorAll(".hero-slide")
];

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

if (heroSlides.length > 1 && !reducedMotion) {
  let activeHeroSlide = Math.max(
    0,
    heroSlides.findIndex((slide) =>
      slide.classList.contains("is-active")
    )
  );

  window.setInterval(() => {
    heroSlides[activeHeroSlide].classList.remove("is-active");

    activeHeroSlide =
      (activeHeroSlide + 1) % heroSlides.length;

    heroSlides[activeHeroSlide].classList.add("is-active");
  }, 7000);
}


/* =========================
   Active Navigation
========================= */

const normalisePath = (path) =>
  path.replace(/\/+$/, "") || "/";

const currentPath = normalisePath(
  window.location.pathname
);

const solutionPages = [
  "/solutions/protection/",
  "/solutions/investments/",
  "/solutions/retirement/",
  "/solutions/structured-investments/"
].map(normalisePath);

document
  .querySelectorAll(".main-nav [data-page]")
  .forEach((link) => {
    const page = normalisePath(link.dataset.page || "/");

    const isSolutionPage =
      currentPath === "/solutions" ||
      solutionPages.includes(currentPath);

    const shouldHighlight =
      page === currentPath ||
      (
        isSolutionPage &&
        link.classList.contains("dropdown-toggle")
      );

    link.classList.toggle("active", shouldHighlight);
  });

document.querySelectorAll(".dropdown-link").forEach((link) => {
  const href = normalisePath(
    link.getAttribute("href") || "/"
  );

  link.classList.toggle("active", href === currentPath);
});


/* =========================
   Mobile Consultation CTA
========================= */

// Target only the standalone CTA outside the header.
const mobileCta = document.querySelector(
  "body > .nav-cta-mobile"
);

const isContactPage =
  currentPath === "/contact" ||
  document.body.classList.contains("contact-page");

if (mobileCta && !isContactPage) {
  // These selectors cover the hero classes used across the site.
  const hero = document.querySelector(
    "main > .hero, main > .page-hero, main > .hero-section"
  );

  const updateMobileCta = () => {
    // The CTA is controlled by CSS on mobile screens.
    // Keep its visibility in sync with the hero position.
    const shouldShow = hero
      ? hero.getBoundingClientRect().bottom <= 0
      : window.scrollY > 150;

    mobileCta.classList.toggle("is-visible", shouldShow);
  };

  window.addEventListener("scroll", updateMobileCta, {
    passive: true
  });

  window.addEventListener("resize", updateMobileCta);

  // Set the correct state on initial page load.
  updateMobileCta();
}


/* =========================
   Solutions Carousel Dots (mobile)
   Builds position dots under the swipeable solution cards.
   Styled in mobile.css and hidden on larger screens.
   Wrapped in a function so its variables stay private.
========================= */

(function initSolutionDots() {
  const grid = document.querySelector(".solution-grid");
  if (!grid) return;

  const cards = [...grid.querySelectorAll(".solution-card")];
  if (cards.length < 2) return;

  const dotsNav = document.createElement("div");
  dotsNav.className = "solution-dots";
  dotsNav.setAttribute("role", "group");
  dotsNav.setAttribute("aria-label", "Choose a solution");

  // Distance from the grid's left edge (plus padding) to a card's left edge.
  const offsetOf = (card) => {
    const padLeft =
      parseFloat(getComputedStyle(grid).paddingLeft) || 0;

    return (
      card.getBoundingClientRect().left -
      grid.getBoundingClientRect().left -
      padLeft
    );
  };

  const scrollToCard = (index) => {
    grid.scrollTo({
      left: grid.scrollLeft + offsetOf(cards[index]),
      behavior: reducedMotion ? "auto" : "smooth"
    });
  };

  const dots = cards.map((card, index) => {
    const title = card.querySelector("h3");
    const label = title
      ? title.textContent.trim()
      : `Card ${index + 1}`;

    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "solution-dot";

    dot.setAttribute(
      "aria-label",
      `Show ${label} (${index + 1} of ${cards.length})`
    );

    dot.addEventListener("click", () => scrollToCard(index));

    dotsNav.appendChild(dot);

    return dot;
  });

  grid.insertAdjacentElement("afterend", dotsNav);

  const currentIndex = () => {
    // At the far right the last card can never reach the start edge.
    if (grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 2) {
      return cards.length - 1;
    }

    let bestIndex = 0;
    let bestDistance = Infinity;

    cards.forEach((card, index) => {
      const distance = Math.abs(offsetOf(card));

      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = index;
      }
    });

    return bestIndex;
  };

  let dotsTicking = false;

  const updateDots = () => {
    dotsTicking = false;

    const active = currentIndex();

    dots.forEach((dot, index) => {
      if (index === active) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  };

  const requestDotsUpdate = () => {
    if (dotsTicking) return;

    dotsTicking = true;
    window.requestAnimationFrame(updateDots);
  };

  grid.addEventListener("scroll", requestDotsUpdate, {
    passive: true
  });

  window.addEventListener("resize", requestDotsUpdate);

  updateDots();
})();


/* =========================
   Consultation Form
========================= */

const form = document.getElementById("consultationForm");
const message = document.querySelector(".form-message");

form?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const submitButton = form.querySelector(
    'button[type="submit"]'
  );

  if (!message || !submitButton) return;

  // Use browser validation.
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const formData = new FormData(form);

  const name =
    formData.get("name")?.toString().trim() || "there";

  // Prevent duplicate submissions.
  if (submitButton.disabled) return;

  submitButton.disabled = true;

  const originalButtonText = submitButton.textContent;

  submitButton.textContent = "Sending...";

  message.textContent =
    "Sending your consultation request...";

  message.classList.remove("error", "success");

  try {
    const response = await fetch("/api/submit-form.php", {
      method: "POST",
      body: formData,
      headers: {
        Accept: "application/json"
      }
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message ||
        "We couldn't submit your request."
      );
    }

    message.textContent =
      `Thank you, ${name}. Your consultation request has been received.`;

    message.classList.add("success");
    message.classList.remove("error");

    form.reset();
  } catch (error) {
    console.error("Consultation form error:", error);

    message.textContent =
      "Sorry, we couldn't send your request. Please try again or contact Sun Global directly.";

    message.classList.add("error");
    message.classList.remove("success");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = originalButtonText;
  }
});


/* =========================
   Footer Year
========================= */

const yearElement = document.getElementById("year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}