const monthYear = document.getElementById("monthYear")
const calendarDays = document.getElementById("calendarDays")
const eventList = document.getElementById("eventList")

let currentDate = new Date()
let selectedDay = null
let currentView = "month" // month, week, day
const today = new Date()

const events = {
    "2026-4-9": [
        {
            title: "Valor Day",
            subtitle: "All day",
            details: "A national observance in the Philippines commemorating the fall of Bataan and the Battle of Corregidor.",
            location: "Local",
            category: "holiday"
        }
    ],
    "2026-5-1": [
        {
            title: "Innovation Day",
            subtitle: "All day",
            details: "Celebrate new ideas, collaboration, and future-forward thinking.",
            location: "Global",
            category: "holiday"
        }
    ]
}

// View selector
const viewSelector = document.getElementById("eventViewSelect")
if (viewSelector) {
    // Sync select with currentView
    viewSelector.value = currentView
    viewSelector.addEventListener('change', (e) => {
        currentView = e.target.value || 'month'
        selectedDay = null
        renderCalendar()
    })
}

function renderCalendar(){
    selectedDay = null;
    const year = currentDate.getFullYear();
    calendarDays.innerHTML = `<div class="calendar-loading" style="grid-column:1/-1;display:flex;justify-content:center;align-items:center;min-height:200px;color:rgba(255,255,255,0.6);font-size:1.4rem;">Loading...</div>`;
    eventList.innerHTML = `<div class="calendar-loading" style="display:flex;justify-content:center;align-items:center;min-height:120px;color:rgba(255,255,255,0.6);font-size:1.4rem;">Loading...</div>`;
    const month = currentDate.getMonth();

    const firstDay = (new Date(year, month, 1).getDay() + 6) % 7
    const lastDate = new Date(year, month + 1, 0).getDate()

    const monthNames = [
        "January","February","March","April","May","June",
        "July","August","September","October","November","December"
    ]

    monthYear.textContent = `${monthNames[month]} ${year}`

    calendarDays.innerHTML = ""

    for(let i = 0; i < firstDay; i++){
        calendarDays.innerHTML += `<div></div>`
    }

    renderCalendarDays(year, month)

    if (selectedDay) {
        renderEventsForDay(selectedDay)
    } else if (currentView === "week") {
        renderEventsForWeek(year, month)
    } else if (currentView === "day") {
        renderEventsForToday()
    } else {
        renderEvents(year, month)
    }
}

function renderCalendarDays(year, month){
    const firstDay = (new Date(year, month, 1).getDay() + 6) % 7
    const lastDate = new Date(year, month + 1, 0).getDate()
    const dayElements = calendarDays.querySelectorAll(".day")
    dayElements.forEach(el => el.remove())

    const emptyCount = firstDay - calendarDays.querySelectorAll("div:empty").length
    for(let i = 0; i < emptyCount; i++){
        const empty = document.createElement("div")
        calendarDays.appendChild(empty)
    }

    const monthNames = [
        "January","February","March","April","May","June",
        "July","August","September","October","November","December"
    ]

    for(let day = 1; day <= lastDate; day++){
        const dateKey = `${year}-${month+1}-${day}`
        const hasEvent = !!events[dateKey]
        const eventDot = hasEvent ? `<span class="eventDot" aria-hidden="true"></span>` : ""
        const isSelected = selectedDay === dateKey
        const isToday = dateKey === `${today.getFullYear()}-${today.getMonth()+1}-${today.getDate()}`

        const dayEl = document.createElement("div")
        dayEl.className = `day${isSelected ? " active" : ""}${hasEvent ? " hasEvent" : ""}${isToday ? " today" : ""}`
        dayEl.textContent = day
        if (eventDot) dayEl.innerHTML += eventDot
        dayEl.dataset.date = dateKey

        // ARIA label for screen readers
        let ariaLabel = `${day} ${monthNames[month]} ${year}`
        if (isToday) ariaLabel += ", today"
        if (hasEvent) ariaLabel += ", has events"
        dayEl.setAttribute("aria-label", ariaLabel)
        dayEl.setAttribute("role", "gridcell")
        dayEl.setAttribute("tabindex", "0")

        // Keyboard navigation
        dayEl.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                dayEl.click()
            }
        })

        dayEl.addEventListener("click", () => {
            if (selectedDay === dateKey) {
                selectedDay = null
                if (currentView === "week") {
                    renderEventsForWeek(year, month)
                } else if (currentView === "day") {
                    renderEventsForToday()
                } else {
                    renderEvents(year, month)
                }
            } else {
                selectedDay = dateKey
                renderEventsForDay(dateKey)
            }
            renderCalendarDays(year, month)
        })

        calendarDays.appendChild(dayEl)
    }
}

function renderEvents(year, month){
    const monthPrefix = `${year}-${month+1}-`
    const eventKeys = Object.keys(events)
        .filter(key => key.startsWith(monthPrefix))
        .sort((a, b) => new Date(a) - new Date(b))

    if(!eventKeys.length){
        eventList.innerHTML = `<div class="noEvents" role="status">No events scheduled for this month.</div>`
        return
    }

    eventList.innerHTML = eventKeys
      .map((key) => {
        const day = key.split("-")[2];
        return events[key].map(
          (event) => `
            <div class="eventItem" role="article" aria-label="${event.title}">
                <div class="eventDate" aria-hidden="true">${day}</div>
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
        );
      })
      .join("");
}

// Week view — shows events for the current week
function renderEventsForWeek(year, month) {
    const now = new Date(year, month, today.getDate())
    const dayOfWeek = (now.getDay() + 6) % 7 // Monday = 0
    const weekStart = new Date(year, month, today.getDate() - dayOfWeek)
    const weekEnd = new Date(year, month, today.getDate() + (6 - dayOfWeek))

    const weekEvents = []
    for (let d = new Date(weekStart); d <= weekEnd; d.setDate(d.getDate() + 1)) {
        const key = `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`
        if (events[key]) {
            events[key].forEach(evt => {
                weekEvents.push({ date: new Date(d), key, ...evt })
            })
        }
    }

    if (!weekEvents.length) {
        eventList.innerHTML = `<div class="noEvents" role="status">No events scheduled for this week.</div>`
        return
    }

    eventList.innerHTML = weekEvents.map(evt => `
        <div class="eventItem" role="article" aria-label="${evt.title}">
            <div class="eventDate" aria-hidden="true">${evt.date.getDate()}</div>
            <div class="eventInfo">
                <h3>${evt.title}</h3>
                <p>${evt.details}</p>
            </div>
            <div class="eventTime">
                <span>${evt.subtitle}</span>
                <span>${evt.location}</span>
            </div>
        </div>
    `).join("")
}

// Day view — shows events for today (or selected day)
function renderEventsForToday() {
    const dateKey = `${today.getFullYear()}-${today.getMonth()+1}-${today.getDate()}`
    const dayEvents = events[dateKey]

    if (!dayEvents) {
        eventList.innerHTML = `<div class="noEvents" role="status">No events scheduled for today.</div>`
        return
    }

    eventList.innerHTML = dayEvents.map(event => `
        <div class="eventItem" role="article" aria-label="${event.title}">
            <div class="eventDate" aria-hidden="true">${today.getDate()}</div>
            <div class="eventInfo">
                <h3>${event.title}</h3>
                <p>${event.details}</p>
            </div>
            <div class="eventTime">
                <span>${event.subtitle}</span>
                <span>${event.location}</span>
            </div>
        </div>
    `).join("")
}

function renderEventsForDay(dateKey) {
    const dayEvents = events[dateKey];
    if (!dayEvents) {
        eventList.innerHTML = `<div class="noEvents" role="status">No events on this day.</div>`;
        return;
    }
    eventList.innerHTML = dayEvents.map(event => {
        return `
        <div class="eventItem" role="article" aria-label="${event.title}">
            <div class="eventDate" aria-hidden="true">${new Date(dateKey).getDate()}</div>
            <div class="eventInfo">
                <h3>${event.title}</h3>
                <p>${event.details}</p>
            </div>
            <div class="eventTime">
            <span>${event.subtitle}</span>
            <span>${event.location}</span>
        </div>
    </div>
`;}).join("")
}
renderCalendar()

document.getElementById("prevMonth").onclick = ()=>{
    currentDate.setMonth(currentDate.getMonth()-1)
    renderCalendar()
}

document.getElementById("nextMonth").onclick = ()=>{
    currentDate.setMonth(currentDate.getMonth()+1)
    renderCalendar()
}

const entryModal = document.getElementById("entryModal")
const guestEntryButton = document.getElementById("guestEntryButton")
const signInToggleButton = document.getElementById("signInToggleButton")
const announcementCards = document.querySelectorAll("[data-visibility]")

function showEntryModal() {
    entryModal.hidden = false
    entryModal.style.display = "grid"
    document.body.classList.add("modalOpen")
    // Trap focus in modal
    trapFocus(entryModal)
}

function hideEntryModal() {
    entryModal.hidden = true
    entryModal.style.display = "none"
    document.body.classList.remove("modalOpen")
    // Remove focus trapping
    document.removeEventListener('keydown', trapFocusKeydownHandler);
}

// Store the keydown handler for removal
let trapFocusKeydownHandler = null;

function trapFocus(element) {
    const focusableElements = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const firstFocusableElement = element.querySelectorAll(focusableElements)[0];
    const focusableContent = element.querySelectorAll(focusableElements);
    const lastFocusableElement = focusableContent[focusableContent.length - 1];

    trapFocusKeydownHandler = function(event) {
        let isTabPressed = event.key === 'Tab' || event.keyCode === 9;
        let isEscapePressed = event.key === 'Escape' || event.keyCode === 27;

        if (isEscapePressed) {
            hideEntryModal();
            return;
        }

        if (!isTabPressed) {
            return;
        }

        if (event.shiftKey) { // shift + tab
            if (document.activeElement === firstFocusableElement) {
                lastFocusableElement.focus();
                event.preventDefault();
            }
        } else { // tab
            if (document.activeElement === lastFocusableElement) {
                firstFocusableElement.focus();
                event.preventDefault();
            }
        }
    };

    document.addEventListener('keydown', trapFocusKeydownHandler);

    // Set initial focus
    firstFocusableElement.focus();
}

function setUserRole(role, accountType = "regular") {
    document.body.dataset.userRole = role
    document.body.dataset.accountType = accountType

    announcementCards.forEach(card => {
        const visibility = card.dataset.visibility
        if (role === "regular" && visibility === "it") {
            card.hidden = true
        } else {
            card.hidden = false
        }
    })

    try {
        localStorage.setItem("userRole", role)
        localStorage.setItem("accountType", accountType)
    } catch (error) {
        console.warn("localStorage unavailable — role not persisted:", error.message)
    }
}

function closeEntryModalAndApplyRole(role, accountType = "regular") {
    setUserRole(role, accountType)
    hideEntryModal()
}

guestEntryButton?.addEventListener("click", event => {
    event.preventDefault()
    closeEntryModalAndApplyRole("regular", "guest")
})

signInToggleButton.addEventListener("click", () => {
    window.location.href = "./indexes/login.html"
})

let storedUserRole = null;
try { storedUserRole = localStorage.getItem("userRole"); } catch (e) { console.warn("localStorage unavailable:", e.message); }
let storedAccountType = null;
try { storedAccountType = localStorage.getItem("accountType"); } catch (e) { console.warn("localStorage unavailable:", e.message); }

if (storedUserRole) {
    setUserRole(storedUserRole, storedAccountType || storedUserRole)
    hideEntryModal()
} else {
    showEntryModal()
}

// Performance optimizations
let resizeTimeout;

// Gallery Section
const gallerySlides = Array.from(document.querySelectorAll(".gallerySlide"));
const galleryDotsContainer = document.getElementById("galleryDots");
const galleryToggle = document.querySelector(".galleryToggle");
const galleryProgressFill = document.getElementById("galleryProgressFill");
const GALLERY_DURATION = 4500;
const RING_CIRCUMFERENCE = 144.51;
let currentGalleryIndex = 0;
let galleryInterval = null;
let galleryIsPlaying = true;
let galleryStartTime = Date.now();
let galleryElapsed = 0;
let progressFrameId = null;

function createGalleryDots() {
    if (!galleryDotsContainer) return;
    galleryDotsContainer.innerHTML = gallerySlides
        .map((_, index) => `<button type="button" class="galleryDot${index === 0 ? ' active' : ''}" data-index="${index}" aria-label="Show slide ${index + 1}"></button>`)
        .join("");
    galleryDotsContainer.querySelectorAll(".galleryDot").forEach(dot => {
        dot.addEventListener("click", () => {
            const index = Number(dot.dataset.index);
            if (index === currentGalleryIndex) return;
            currentGalleryIndex = index;
            updateGalleryState(index);
            updateProgressRing();
            if (galleryIsPlaying) {
                resetGalleryInterval();
            }
        });
    });
}

function updateGalleryState(index) {
    gallerySlides.forEach((slide, slideIndex) => {
        slide.classList.toggle("gallerySlideActive", slideIndex === index);
    });
    const dots = galleryDotsContainer?.querySelectorAll(".galleryDot") ?? [];
    dots.forEach((dot, dotIndex) => {
        dot.classList.toggle("active", dotIndex === index);
    });
    galleryStartTime = Date.now();
    galleryElapsed = 0;
}

function updateProgressRing() {
    if (!galleryProgressFill) return;
    if (!galleryIsPlaying) return;
    const elapsed = galleryElapsed + (Date.now() - galleryStartTime);
    const progress = Math.min(elapsed / GALLERY_DURATION, 1);
    const offset = RING_CIRCUMFERENCE * (1 - progress);
    galleryProgressFill.style.strokeDashoffset = offset;
}

function setGalleryIcon(playing) {
    const icon = document.querySelector(".galleryToggleIcon");
    if (!icon) return;
    if (playing) {
        icon.innerHTML = `<rect x="4" y="4" width="4" height="16" rx="1"></rect><rect x="16" y="4" width="4" height="16" rx="1"></rect>`;
    } else {
        icon.innerHTML = `<path d="M8 5v14l11-7z" />`;
    }
}

function startGalleryAutoScroll() {
    stopGalleryAutoScroll();
    galleryIsPlaying = true;
    galleryToggle?.classList.remove("paused");
    galleryStartTime = Date.now();
    setGalleryIcon(true);

    const remaining = Math.max(0, GALLERY_DURATION - galleryElapsed);

    function advanceSlide() {
        if (!galleryIsPlaying) return;
        currentGalleryIndex = (currentGalleryIndex + 1) % gallerySlides.length;
        updateGalleryState(currentGalleryIndex);
        galleryInterval = setTimeout(advanceSlide, GALLERY_DURATION);
    }

    galleryInterval = setTimeout(advanceSlide, remaining);
    scheduleProgressFrame();
}

function stopGalleryAutoScroll() {
    if (galleryInterval) {
        clearTimeout(galleryInterval);
        galleryInterval = null;
    }
    if (galleryIsPlaying) {
        galleryElapsed += Date.now() - galleryStartTime;
    }
    galleryIsPlaying = false;
    galleryToggle?.classList.add("paused");
    setGalleryIcon(false);
    cancelAnimationFrame(progressFrameId);
    progressFrameId = null;
}

function resetGalleryInterval() {
    if (galleryIsPlaying) {
        startGalleryAutoScroll();
    }
}

function untrapFocus() {
    if (trapFocusKeydownHandler) {
        document.removeEventListener('keydown', trapFocusKeydownHandler);
        trapFocusKeydownHandler = null;
    }
}

// Initialize gallery
if (gallerySlides.length) {
    createGalleryDots();
    updateGalleryState(currentGalleryIndex);
    startGalleryAutoScroll();

    const gallerySlidesContainer = document.querySelector(".gallerySlides");
    if (gallerySlidesContainer) {
        gallerySlidesContainer.setAttribute("tabindex", "0");
        gallerySlidesContainer.setAttribute("role", "region");
        gallerySlidesContainer.setAttribute("aria-label", "Image gallery");
        gallerySlidesContainer.setAttribute("aria-live", "polite");
        gallerySlidesContainer.addEventListener("keydown", (e) => {
            if (e.key === "ArrowLeft") {
                currentGalleryIndex = (currentGalleryIndex - 1 + gallerySlides.length) % gallerySlides.length;
                updateGalleryState(currentGalleryIndex);
                if (galleryIsPlaying) resetGalleryInterval();
                e.preventDefault();
            } else if (e.key === "ArrowRight") {
                currentGalleryIndex = (currentGalleryIndex + 1) % gallerySlides.length;
                updateGalleryState(currentGalleryIndex);
                if (galleryIsPlaying) resetGalleryInterval();
                e.preventDefault();
            }
        });
    }
}

if (galleryToggle) {
    galleryToggle.addEventListener("click", () => {
        if (galleryIsPlaying) {
            stopGalleryAutoScroll()
            galleryToggle.setAttribute("aria-pressed", "true")
            galleryToggle.setAttribute("aria-label", "Play slideshow")
        } else {
            startGalleryAutoScroll()
            galleryToggle.setAttribute("aria-pressed", "false")
            galleryToggle.setAttribute("aria-label", "Pause slideshow")
        }
    });
}

// Optimized resize handler
function handleResize() {
    // Debounce resize events
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        // Handle responsive adjustments here if needed
    }, 250);
}

window.addEventListener('resize', handleResize);

// Optimize animation frame usage for smooth transitions
function scheduleProgressFrame() {
    cancelAnimationFrame(progressFrameId);
    progressFrameId = requestAnimationFrame(animateProgress);
}

function animateProgress() {
    if (!galleryIsPlaying) return;
    updateProgressRing();
    progressFrameId = requestAnimationFrame(animateProgress);
}

// Contact Form
const contactForm = document.querySelector("#footer form");
const fullname = document.getElementById("fullname");
const email = document.getElementById("email");
const subject = document.getElementById("subject");
const message = document.getElementById("message");

const feedbackErrors = document.createElement("div");
feedbackErrors.className = "feedbackErrors";
contactForm.querySelector(".submitButton").before(feedbackErrors);

function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function getFieldErrors() {
    const errors = [];
    if (!fullname.value.trim() || fullname.value.trim().length < 2) {
        errors.push({ input: fullname, message: "Please enter your full name (at least 2 characters)." });
    }
    if (!email.value.trim()) {
        errors.push({ input: email, message: "Please enter your email address." });
    } else if (!validateEmail(email.value.trim())) {
        errors.push({ input: email, message: "Please enter a valid email address." });
    }
    if (!subject.value.trim()) {
        errors.push({ input: subject, message: "Please enter a subject." });
    }
    if (!message.value.trim() || message.value.trim().length < 10) {
        errors.push({ input: message, message: "Please enter a message (at least 10 characters)." });
    }
    return errors;
}

function showFeedback(errors) {
    [fullname, email, subject, message].forEach(i => i.classList.remove("hasError"));
    const list = feedbackErrors.querySelector("ul") || document.createElement("ul");
    list.innerHTML = "";
    if (!errors.length) {
        feedbackErrors.innerHTML = "";
        feedbackErrors.classList.remove("show");
        return;
    }
    errors.forEach(e => {
        e.input.classList.add("hasError");
        const li = document.createElement("li");
        li.textContent = e.message;
        list.appendChild(li);
    });
    feedbackErrors.innerHTML = "";
    feedbackErrors.appendChild(list);
    feedbackErrors.classList.add("show");
}

function showFormMessage(type, text) {
    const existing = contactForm.querySelector(".form-message");
    if (existing) existing.remove();
    const msg = document.createElement("div");
    msg.className = "form-message";
    msg.textContent = text;
    msg.style.cssText = `padding:12px 16px;border-radius:10px;font-size:1.4rem;text-align:center;background:${
        type === "success" ? "rgba(60,219,192,0.2)" : "rgba(255,107,107,0.2)"
    };color:${type === "success" ? "#3CDBC0" : "#ff6b6b"};`;
    contactForm.insertBefore(msg, contactForm.querySelector(".submitButton"));
}

[fullname, email, subject, message].forEach(input => {
    input.addEventListener("blur", () => showFeedback(getFieldErrors().filter(e => e.input === input)));
    input.addEventListener("input", () => {
        if (feedbackErrors.style.display !== "none") showFeedback(getFieldErrors());
    });
});

contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const existingMsg = contactForm.querySelector(".form-message");
    if (existingMsg) existingMsg.remove();

    const errors = getFieldErrors();
    if (errors.length) {
        showFeedback(errors);
        return;
    }

    showFeedback([]);

    const submitBtn = document.getElementById("submitBtn");
    submitBtn.value = "Sending...";
    submitBtn.disabled = true;

    setTimeout(() => {
        showFormMessage("success", "Thank you! Your message has been sent. We'll be in touch soon.");
        contactForm.reset();
        submitBtn.value = "Submit";
        submitBtn.disabled = false;
    }, 800);
});