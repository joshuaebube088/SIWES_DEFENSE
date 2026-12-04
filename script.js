/* =====================================
   NEXORA INSTITUTE - MAIN JAVASCRIPT
===================================== */

/* =====================================
   1. MOBILE NAVIGATION
===================================== */

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation" : "Open navigation",
    );
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
    });
  });
}

/* =====================================
   2. PROGRAMME CATEGORY FILTER
===================================== */

const filterButtons = document.querySelectorAll(".filter-btn");
const courseCards = document.querySelectorAll(".course-card");

if (filterButtons.length && courseCards.length) {
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((item) => {
        item.classList.remove("active");
      });

      button.classList.add("active");

      const selected = button.dataset.filter;

      courseCards.forEach((card) => {
        const shouldShow =
          selected === "all" || card.dataset.category === selected;

        card.classList.toggle("hidden", !shouldShow);
      });
    });
  });
}

/* =====================================
   3. REGISTRATION FORM
   Safe even when the section is removed
===================================== */

const registrationForm = document.getElementById("registrationForm");
const formMessage = document.getElementById("formMessage");

if (registrationForm && formMessage) {
  registrationForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!registrationForm.checkValidity()) {
      registrationForm.reportValidity();
      return;
    }

    const formData = new FormData(registrationForm);

    const studentName = formData.get("fullName").trim().split(" ")[0];

    const programme = formData.get("programme");

    formMessage.textContent = `Thanks, ${studentName}! Your interest in ${programme} has been recorded in this demo.`;

    registrationForm.reset();
  });
}

/* =====================================
   4. AUTOMATIC FOOTER YEAR
===================================== */

const yearElement = document.getElementById("year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

/* =====================================
   5. DYNAMIC SCROLLING SYSTEM
===================================== */

function setupDynamicScroll({ viewport, previous, next, axis, stepSelector }) {
  // Stop safely if any required element is missing
  if (!viewport || !previous || !next) return;

  const isHorizontal = axis === "horizontal";

  const position = () =>
    isHorizontal ? viewport.scrollLeft : viewport.scrollTop;

  const visibleSize = () =>
    isHorizontal ? viewport.clientWidth : viewport.clientHeight;

  const fullSize = () =>
    isHorizontal ? viewport.scrollWidth : viewport.scrollHeight;

  const maxPosition = () => Math.max(0, fullSize() - visibleSize());

  const tolerance = 3;

  // Show or hide arrows depending on scroll position
  const updateButtons = () => {
    const current = position();
    const max = maxPosition();

    const atStart = current <= tolerance;
    const atEnd = max <= tolerance || current >= max - tolerance;

    previous.classList.toggle("is-hidden", atStart);
    next.classList.toggle("is-hidden", atEnd);

    previous.disabled = atStart;
    next.disabled = atEnd;
  };

  // Scroll one item at a time
  const scrollByStep = (direction) => {
    let distance = visibleSize() * 0.85;

    if (stepSelector) {
      const firstItem = viewport.querySelector(stepSelector);

      if (firstItem) {
        const styles = getComputedStyle(viewport);

        const gap =
          parseFloat(isHorizontal ? styles.columnGap : styles.rowGap) || 0;

        const itemSize = isHorizontal
          ? firstItem.getBoundingClientRect().width
          : firstItem.getBoundingClientRect().height;

        distance = itemSize + gap;
      }
    }

    viewport.scrollBy({
      [isHorizontal ? "left" : "top"]: direction * distance,
      behavior: "smooth",
    });
  };

  // Arrow click events
  previous.addEventListener("click", () => {
    scrollByStep(-1);
  });

  next.addEventListener("click", () => {
    scrollByStep(1);
  });

  // Update arrows while scrolling
  viewport.addEventListener("scroll", updateButtons, {
    passive: true,
  });

  window.addEventListener("resize", updateButtons);

  // Recalculate when content or viewport dimensions change
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(() => {
      updateButtons();
    });

    observer.observe(viewport);

    if (viewport.firstElementChild) {
      observer.observe(viewport.firstElementChild);
    }
  }

  // Initial arrow state
  updateButtons();
}

/* =====================================
   6. PROGRAMME HORIZONTAL SCROLLING
===================================== */

const programmeGrid = document.getElementById("programmeGrid");

const programmePrev = document.querySelector(".programme-scroll-prev");

const programmeNext = document.querySelector(".programme-scroll-next");

setupDynamicScroll({
  viewport: programmeGrid,
  previous: programmePrev,
  next: programmeNext,
  axis: "horizontal",
  stepSelector: ".programme-card",
});

/* =====================================
   7. SCHEDULE VERTICAL SCROLLING
   Maximum of 3 visible schedule items
===================================== */

const scheduleList = document.getElementById("scheduleList");

const schedulePrev = document.querySelector(".schedule-scroll-prev");

const scheduleNext = document.querySelector(".schedule-scroll-next");

function fitThreeScheduleRows() {
  if (!scheduleList) return;

  const rows = Array.from(scheduleList.querySelectorAll(".schedule-item"));

  if (!rows.length) return;

  const styles = getComputedStyle(scheduleList);

  const gap = parseFloat(styles.rowGap) || parseFloat(styles.gap) || 0;

  const visibleRows = rows.slice(0, 3);

  const rowsHeight = visibleRows.reduce(
    (total, row) => total + row.getBoundingClientRect().height,
    0,
  );

  const visibleHeight = rowsHeight + gap * Math.max(0, visibleRows.length - 1);

  scheduleList.style.maxHeight = `${Math.ceil(visibleHeight + 2)}px`;
}

if (scheduleList) {
  // Set the height before initializing scrolling
  fitThreeScheduleRows();

  setupDynamicScroll({
    viewport: scheduleList,
    previous: schedulePrev,
    next: scheduleNext,
    axis: "vertical",
    stepSelector: ".schedule-item",
  });

  // Recalculate schedule height when window changes
  window.addEventListener("resize", fitThreeScheduleRows);

  // Watch schedule items for size changes
  if ("ResizeObserver" in window) {
    const scheduleObserver = new ResizeObserver(() => {
      fitThreeScheduleRows();

      scheduleList.dispatchEvent(new Event("scroll"));
    });

    scheduleObserver.observe(scheduleList);

    scheduleList.querySelectorAll(".schedule-item").forEach((row) => {
      scheduleObserver.observe(row);
    });
  }
}

/* =====================================
   8. LIGHT / DARK MODE
===================================== */

const themeToggle = document.getElementById("themeToggle");

const themeIcon = themeToggle?.querySelector(".theme-icon");
const themeLabel = themeToggle?.querySelector(".theme-label");

function applyTheme(theme) {
  const isDark = theme === "dark";

  document.body.dataset.theme = isDark ? "dark" : "light";

  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(isDark));

    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode",
    );
  }

  if (themeIcon) {
    themeIcon.textContent = isDark ? "☀" : "☾";
  }

  if (themeLabel) {
    themeLabel.textContent = isDark ? "Light mode" : "Dark mode";
  }
}

// Restore saved theme safely
let savedTheme = "light";

try {
  savedTheme = localStorage.getItem("nexora-theme") || "light";
} catch (error) {
  console.warn("Theme preference could not be loaded.");
}

applyTheme(savedTheme === "dark" ? "dark" : "light");

// Theme toggle click
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.body.dataset.theme === "dark" ? "light" : "dark";

    try {
      localStorage.setItem("nexora-theme", nextTheme);
    } catch (error) {
      console.warn("Theme preference could not be saved.");
    }

    applyTheme(nextTheme);
  });
}
