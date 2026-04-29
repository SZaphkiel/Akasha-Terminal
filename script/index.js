const monthYear = document.getElementById("monthYear")
const calendarDays = document.getElementById("calendarDays")
const eventList = document.getElementById("eventList")

let currentDate = new Date()

const events = {
    "2026-4-9": [
        {
            title: "Valor Day",
            subtitle: "All day",
            details: "a national observance in the Philippines that commemorates the fall of Bataan and the Battle of Corregidor against Japanese troops during World War II.",
            location: "Local"
        }
    ],
    "2026-5-1": [
        {
            title: "Holiday: Innovation Day",
            subtitle: "All day",
            details: "Celebrate new ideas, collaboration, and future-forward thinking.",
            location: "Global"
        }
    ]
}

function renderCalendar(){
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay()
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

    for(let day = 1; day <= lastDate; day++){
        const dateKey = `${year}-${month+1}-${day}`
        const eventDot = events[dateKey] ? `<div class="event-dot"></div>` : ""

        calendarDays.innerHTML += `
            <div class="day">
                ${day}
                ${eventDot}
            </div>
        `
    }

    renderEvents(year, month)
}

function renderEvents(year, month){
    const monthPrefix = `${year}-${month+1}-`
    const eventKeys = Object.keys(events)
        .filter(key => key.startsWith(monthPrefix))
        .sort((a, b) => new Date(a) - new Date(b))

    if(!eventKeys.length){
        eventList.innerHTML = `<div class="noEvents">No events scheduled for this month.</div>`
        return
    }

    eventList.innerHTML = eventKeys.map(key => {
        const day = key.split("-")[2]
        return events[key].map(event => `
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
        `).join("")
    }).join("")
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

const menuToggle = document.getElementById("menuToggle")
const headerWrapper = document.querySelector(".headerWrapper")
const headerLinks = document.querySelectorAll(".headerList a")

if(menuToggle && headerWrapper){
    menuToggle.addEventListener("click", () => {
        headerWrapper.classList.toggle("menu-open")
    })
}

headerLinks.forEach(link => {
    link.addEventListener("click", () => {
        headerWrapper.classList.remove("menu-open")
    })
})

const entryModal = document.getElementById("entryModal")
const guestEntryButton = document.getElementById("guestEntryButton")
const signInToggleButton = document.getElementById("signInToggleButton")
const announcementCards = document.querySelectorAll("[data-visibility]")

function showEntryModal() {
    entryModal.hidden = false
    entryModal.style.display = "grid"
    document.body.classList.add("modal-open")
}

function hideEntryModal() {
    entryModal.hidden = true
    entryModal.style.display = "none"
    document.body.classList.remove("modal-open")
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
        // ignore storage errors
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

const storedUserRole = localStorage.getItem("userRole")
const storedAccountType = localStorage.getItem("accountType")

if (storedUserRole) {
    setUserRole(storedUserRole, storedAccountType || storedUserRole)
    hideEntryModal()
} else {
    showEntryModal()
}

// Gallery Section
const gallerySlides = Array.from(document.querySelectorAll(".gallerySlide"));
const galleryDotsContainer = document.getElementById("galleryDots")
const galleryToggle = document.querySelector(".galleryToggle")
const galleryProgressFill = document.getElementById("galleryProgressFill")
let currentGalleryIndex = 0
let galleryInterval = null
let galleryIsPlaying = true
let galleryStartTime = Date.now()
let progressInterval = null

function createGalleryDots() {
    if (!galleryDotsContainer) return
    galleryDotsContainer.innerHTML = gallerySlides
        .map((_, index) => `<button type="button" class="galleryDot${index === 0 ? ' active' : ''}" data-index="${index}" aria-label="Show slide ${index + 1}"></button>`)
        .join("")
    galleryDotsContainer.querySelectorAll(".galleryDot").forEach(dot => {
        dot.addEventListener("click", () => {
            const index = Number(dot.dataset.index)
            currentGalleryIndex = index
            updateGalleryState(index)
            if (galleryIsPlaying) {
                resetGalleryInterval()
            }
        })
    })
}

function updateGalleryState(index) {
    gallerySlides.forEach((slide, slideIndex) => {
        slide.classList.toggle("gallerySlide--active", slideIndex === index)
    })
    const dots = galleryDotsContainer?.querySelectorAll(".galleryDot") ?? []
    dots.forEach((dot, dotIndex) => {
        dot.classList.toggle("active", dotIndex === index)
    })
    galleryStartTime = Date.now()
}

function updateProgressRing() {
    if (!galleryProgressFill) return
    const elapsed = Date.now() - galleryStartTime
    const progress = (elapsed % 4500) / 4500
    const circumference = 144.51
    const offset = circumference * (1 - progress)
    galleryProgressFill.style.strokeDashoffset = offset
}

function startGalleryAutoScroll() {
    stopGalleryAutoScroll()
    galleryIsPlaying = true
    galleryToggle?.classList.remove("paused")
    
    galleryInterval = setInterval(() => {
        currentGalleryIndex = (currentGalleryIndex + 1) % gallerySlides.length
        updateGalleryState(currentGalleryIndex)
    }, 4500)
    
    progressInterval = setInterval(() => {
        updateProgressRing()
    }, 30)
}

function stopGalleryAutoScroll() {
    if (galleryInterval) {
        clearInterval(galleryInterval)
        galleryInterval = null
    }
    if (progressInterval) {
        clearInterval(progressInterval)
        progressInterval = null
    }
    galleryIsPlaying = false
    galleryToggle?.classList.add("paused")
    if (galleryProgressFill) galleryProgressFill.style.strokeDashoffset = "144.51"
}

function resetGalleryInterval() {
    if (galleryIsPlaying) {
        startGalleryAutoScroll()
    }
}

if (gallerySlides.length) {
    createGalleryDots()
    updateGalleryState(currentGalleryIndex)
    startGalleryAutoScroll()
}

if (galleryToggle) {
    galleryToggle.addEventListener("click", () => {
        if (galleryIsPlaying) {
            stopGalleryAutoScroll()
        } else {
            startGalleryAutoScroll()
        }
    })
}

// Contact Form
const contactForm = document.querySelector("form");
const fullname = document.getElementById("fullname");
const email = document.getElementById("email");
const subject = document.getElementById("subject");
const message = document.getElementById("message");

contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = {
        fullname: fullname.value,
        email: email.value,
        subject: subject.value,
        message: message.value
    };
    
    console.log(formData);
});