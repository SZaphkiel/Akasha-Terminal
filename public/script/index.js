import { initAuth } from "./auth.js";

// CALENDAR LOGIC
const monthYear = document.getElementById("monthYear");
const calendarDays = document.getElementById("calendarDays");
const eventList = document.getElementById("eventList");

// Initialize current date today
let currentDate = new Date();
let selectedDateKey = null;

// Event data mapped by date keys (Format: "YYYY-M-D")
const events = {
  "2026-4-9": [
    {
      title: "Valor Day",
      subtitle: "All day",
      details:
        "A national observance in the Philippines that commemorates the fall of Bataan and the Battle of Corregidor against Japanese troops during World War II.",
      location: "Local",
    },
  ],
  "2026-5-1": [
    {
      title: "Holiday: Innovation Day",
      subtitle: "All day",
      details:
        "Celebrate new ideas, collaboration, and future-forward thinking.",
      location: "Global",
    },
  ],
};

/**
 * Renders the calendar grid and events for the current month/year
 */
function renderCalendar() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;

  // Get the total days in the current month
  const lastDate = new Date(year, month + 1, 0).getDate();

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  // Update header
  monthYear.textContent = `${monthNames[month]} ${year}`;

  let calendarHtml = "";
  for (let i = 0; i < firstDay; i++) {
    calendarHtml += `<div role="presentation" aria-hidden="true"></div>`;
  }

  for (let day = 1; day <= lastDate; day++) {
    const dateKey = `${year}-${month + 1}-${day}`;
    const eventDot = events[dateKey]
      ? `<div class="event-dot" aria-hidden="true"></div>`
      : "";

    const dateObj = new Date(year, month, day);
    const ariaLabel = dateObj.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const isSelected =
      selectedDateKey === dateKey ? ` aria-selected="true"` : "";
    calendarHtml += `
      <div class="day" role="gridcell" tabindex="0" aria-label="${ariaLabel}" data-date="${dateKey}"${isSelected}>
        ${day}
        ${eventDot}
      </div>
    `;
  }

  calendarDays.innerHTML = calendarHtml;
  renderEvents(year, month, selectedDateKey);
}

/**
 * Renders the event list based on the current calendar view
 */
function renderEvents(year, month, filterDate) {
  const monthPrefix = `${year}-${month + 1}-`;

  // Filter and sort event keys that belong to the current month
  const eventKeys = Object.keys(events)
    .filter((key) => key.startsWith(filterDate || monthPrefix))
    .sort((a, b) => new Date(a) - new Date(b)); // Sort chronologically

  if (!eventKeys.length) {
    eventList.innerHTML = `<div class="noEvents">No events scheduled for ${filterDate ? "this day" : "this month"}.</div>`;
    return;
  }

  // Map through keys and generate event HTML
  eventList.innerHTML = eventKeys
    .map((key) => {
      const day = key.split("-")[2]; // Extract the day portion
      return events[key]
        .map(
          (event) => `
        <div class="eventItem">
          <div class="eventDate">${day}</div>
          <div class="eventInfo">
            <h3>${event.title}</h3>
            <p>${event.details}</p>
          </div>
          <div class="eventTime">
            <span>${event.subtitle}</span>
            <span>${event.location}</span>
          </div>
        </div>
      `,
        )
        .join("");
    })
    .join("");
}

// Initial render
renderCalendar();

document.getElementById("prevMonth")?.addEventListener("click", () => {
  currentDate = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() - 1,
    1,
  );
  selectedDateKey = null;
  renderCalendar();
});

document.getElementById("nextMonth")?.addEventListener("click", () => {
  currentDate = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    1,
  );
  selectedDateKey = null;
  renderCalendar();
});

calendarDays?.addEventListener("click", (e) => {
  const dayEl = e.target.closest(".day[tabindex='0']");
  if (dayEl) {
    selectedDateKey = dayEl.dataset.date;
    renderCalendar();
  }
});

calendarDays?.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    const dayEl = e.target.closest(".day[tabindex='0']");
    if (dayEl) dayEl.click();
  }
});

// HEADER / MOBILE MENU LOGIC
const menuToggle = document.getElementById("menuToggle");
const headerWrapper = document.querySelector(".headerWrapper");
const headerLinks = document.querySelectorAll(".headerList a");

if (menuToggle && headerWrapper) {
  menuToggle.addEventListener("click", () => {
    const isOpen = headerWrapper.classList.toggle("menu-open");
    menuToggle.setAttribute("aria-expanded", isOpen);
  });
}

// Close mobile menu when a navigation link is clicked
headerLinks.forEach((link) => {
  link.addEventListener("click", () => {
    headerWrapper.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && headerWrapper.classList.contains("menu-open")) {
    headerWrapper.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.focus();
  }
});

// GALLERY CAROUSEL LOGIC
const SLIDE_DURATION = 4500; // Time per slide in milliseconds
const RADIUS = 23;

// Calculate SVG circle circumference for the progress ring
const GALLERY_CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const gallerySlides = [...document.querySelectorAll(".gallerySlide")];
const galleryDotsContainer = document.getElementById("galleryDots");
const galleryToggle = document.querySelector(".galleryToggle");
const iconPlay = document.getElementById("galleryIconPlay");
const iconPause = document.getElementById("galleryIconPause");
const galleryProgressFill = document.getElementById("galleryProgressFill");

let currentGalleryIndex = 0;
let galleryInterval = null;
let isGalleryPlaying = true;
let galleryElapsedTime = 0;
let galleryStartTime = Date.now();
let progressInterval = null;
let lastCompletedCycle = 0;

/** Initializes the SVG progress ring stroke properties */
function initProgressRing() {
  if (!galleryProgressFill) return;
  galleryProgressFill.style.strokeDasharray = GALLERY_CIRCUMFERENCE;
  galleryProgressFill.style.strokeDashoffset = GALLERY_CIRCUMFERENCE;
}

/** Calculates progress, advances slides when a cycle completes, and updates the ring offset */
function updateProgressRing() {
  if (!galleryProgressFill) return;

  const sessionTime = Date.now() - galleryStartTime;
  const totalElapsed = sessionTime + galleryElapsedTime;
  const currentCycle = Math.floor(totalElapsed / SLIDE_DURATION);

  if (currentCycle > lastCompletedCycle) {
    lastCompletedCycle = currentCycle;
    currentGalleryIndex = (currentGalleryIndex + 1) % gallerySlides.length;
    updateGalleryState(currentGalleryIndex);
  }

  const progress = (totalElapsed % SLIDE_DURATION) / SLIDE_DURATION;
  const offset = GALLERY_CIRCUMFERENCE * (1 - progress);
  galleryProgressFill.style.strokeDashoffset = offset;
}

/** Generates navigation dots and attaches a delegated click event listener */
function createGalleryDots() {
  if (!galleryDotsContainer) return;

  // Build dots HTML string
  galleryDotsContainer.innerHTML = gallerySlides
    .map(
      (_, index) =>
        `<button type="button" class="galleryDot${index === 0 ? " active" : ""}" data-index="${index}" aria-label="Show slide ${index + 1}"></button>`,
    )
    .join("");

  galleryDotsContainer.addEventListener("click", (e) => {
    const clickedDot = e.target.closest(".galleryDot");
    if (!clickedDot) return;

    const index = Number(clickedDot.dataset.index);
    if (index === currentGalleryIndex) return;

    currentGalleryIndex = index;
    updateGalleryState(index);
    resetTimer();

    if (isGalleryPlaying) resetGalleryInterval();
  });
}

/** Toggles active classes on slides and dots based on the provided index */
function updateGalleryState(index) {
  gallerySlides.forEach((slide, slideIndex) => {
    slide.classList.toggle("gallerySlide--active", slideIndex === index);
  });

  const dots = galleryDotsContainer?.querySelectorAll(".galleryDot") ?? [];
  dots.forEach((dot, dotIndex) => {
    dot.classList.toggle("active", dotIndex === index);
  });
}

/**
 * Resets the internal time trackers to zero
 */
function resetTimer() {
  galleryStartTime = Date.now();
  galleryElapsedTime = 0;
  lastCompletedCycle = 0;
}

/** Cleans up the interval tracking the progress ring */
function clearGalleryTimer() {
  if (progressInterval) clearInterval(progressInterval);
  progressInterval = null;
}

/**
 * Starts the slideshow and progress ring animation
 */
function startGalleryAutoScroll() {
  clearGalleryTimer();
  isGalleryPlaying = true;
  galleryToggle?.classList.remove("paused");
  galleryToggle?.setAttribute("aria-label", "Pause slideshow");

  if (iconPlay && iconPause) {
    iconPlay.style.display = "none";
    iconPause.style.display = "block";
  }

  galleryStartTime = Date.now();
  lastCompletedCycle = Math.floor(galleryElapsedTime / SLIDE_DURATION);

  // Use a short interval (30ms) for a smooth progress ring animation
  progressInterval = setInterval(updateProgressRing, 30);
}

/**
 * Pauses the slideshow, saving the elapsed time so it can seamlessly resume
 */
function stopGalleryAutoScroll() {
  clearGalleryTimer();
  isGalleryPlaying = false;
  galleryToggle?.classList.add("paused");
  galleryToggle?.setAttribute("aria-label", "Play slideshow");

  // Toggle play/pause icons
  if (iconPlay && iconPause) {
    iconPlay.style.display = "block";
    iconPause.style.display = "none";
  }

  // Save how much time passed before pausing so the progress ring doesn't jump on resume
  galleryElapsedTime += Date.now() - galleryStartTime;
}

/** Resets the auto scroll interval if the gallery is currently playing */
function resetGalleryInterval() {
  if (isGalleryPlaying) startGalleryAutoScroll();
}

if (gallerySlides.length) {
  initProgressRing();
  createGalleryDots();
  updateGalleryState(currentGalleryIndex);
  resetTimer();
  startGalleryAutoScroll();
}

// Set up Play/Pause toggle button
if (galleryToggle) {
  galleryToggle.addEventListener("click", () => {
    isGalleryPlaying ? stopGalleryAutoScroll() : startGalleryAutoScroll();
  });
}

// CONTACT FORM LOGIC (ASYNC/AWAIT)
const contactForm = document.querySelector("form");
const fullname = document.getElementById("fullname");
const email = document.getElementById("email");
const subject = document.getElementById("subject");
const message = document.getElementById("message");

contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const submitBtn = document.getElementById("submitBtn");
  submitBtn.disabled = true;
  submitBtn.value = "Sending...";

  const formData = {
    fullname: fullname.value,
    email: email.value,
    subject: subject.value,
    message: message.value,
  };

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    const result = await response.json();

    if (result.success) {
      alert("Message sent successfully!");
      contactForm.reset();
    } else {
      alert(
        "Failed to send message: " + (result.message ?? "Please try again."),
      );
    }
  } catch (error) {
    console.error("Contact form error:", error);
    alert("Network error. Please check your connection and try again.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.value = "Send";
  }
});

// ENTRY MODAL & USER ROLE LOGIC
const entryModal = document.getElementById("entryModal");
const guestEntryButton = document.getElementById("guestEntryButton");
const signInToggleButton = document.getElementById("signInToggleButton");
const announcementCards = document.querySelectorAll("[data-visibility]");

function showEntryModal() {
  entryModal.hidden = false;
  entryModal.style.display = "grid";
  document.body.classList.add("modal-open");
}

function hideEntryModal() {
  entryModal.hidden = true;
  entryModal.style.display = "none";
  document.body.classList.remove("modal-open");
}

/**
 * Sets the user role and updates visibility of announcement cards
 */
function setUserRole(role, accountType = "regular") {
  document.body.dataset.userRole = role;
  document.body.dataset.accountType = accountType;

  // Show/hide cards based on user role
  announcementCards.forEach((card) => {
    const visibility = card.dataset.visibility;
    // Hide card if user is "regular" and card is restricted to "it"
    card.hidden = role === "regular" && visibility === "it";
  });

  // Persist to localStorage inside a try/catch (Storage might be full or disabled in private browsing)
  try {
    localStorage.setItem("userRole", role);
    localStorage.setItem("accountType", accountType);
  } catch (error) {
    console.error("localStorage unavailable:", error);
  }
}

/**
 * Applies user role and hides the entry modal
 */
function closeEntryModalAndApplyRole(role, accountType = "regular") {
  setUserRole(role, accountType);
  hideEntryModal();
}

guestEntryButton?.addEventListener("click", (event) => {
  event.preventDefault();
  closeEntryModalAndApplyRole("regular", "guest");
});

signInToggleButton?.addEventListener("click", () => {
  window.location.href = "./indexes/login.html";
});

initAuth().then((user) => {
  if (user) {
    const role = user.accountType === "admin" ? "admin" : "regular";
    setUserRole(role, user.accountType);
    hideEntryModal();
  } else {
    const storedRole = localStorage.getItem("userRole");
    if (storedRole) {
      setUserRole(storedRole, localStorage.getItem("accountType") ?? "regular");
      hideEntryModal();
    } else {
      showEntryModal();
    }
  }
});
