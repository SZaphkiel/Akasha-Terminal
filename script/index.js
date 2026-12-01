// Home page: bulletin board, ticker, hero, calendar, gallery showcase, contact.
// Content comes from script/data.js (window.NEXI_DATA).
const DATA = window.NEXI_DATA || { announcements: [], events: [], gallery: [], contact: {} }
const READ_KEY = "nexiReadPosts"
const NEW_DAYS = 7

// ================= Helpers =================
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"]
const MONTHS_SHORT = MONTHS.map(m => m.slice(0, 3))

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch])
}

function parseDate(iso) {
    const [y, m, d] = iso.split("-").map(Number)
    return new Date(y, m - 1, d)
}

function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

function daysBetween(a, b) {
    return Math.round((startOfDay(b) - startOfDay(a)) / 86400000)
}

function formatDate(date) {
    return `${MONTHS_SHORT[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
}

function relativeDay(date) {
    const diff = daysBetween(date, today)
    if (diff === 0) return "today"
    if (diff === 1) return "yesterday"
    if (diff > 1 && diff < 7) return `${diff} days ago`
    return formatDate(date)
}

function storageGet(key, fallback) {
    try {
        const raw = localStorage.getItem(key)
        return raw ? JSON.parse(raw) : fallback
    } catch (error) {
        return fallback
    }
}

function storageSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch (error) { /* ignore */ }
}

const today = startOfDay(new Date())
const CATEGORY_LABELS = { general: "General", school: "School", it: "IT Exclusive", event: "Event" }

const posts = DATA.announcements
    .map(post => ({ ...post, dateObj: parseDate(post.date) }))
    .sort((a, b) => (Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))) || (b.dateObj - a.dateObj))

const events = DATA.events
    .map(event => ({ ...event, dateObj: parseDate(event.date) }))
    .sort((a, b) => a.dateObj - b.dateObj || (a.start || "").localeCompare(b.start || ""))

const isMember = () => Boolean(window.NexiAuth?.isMember())

// ================= Entry dialog =================
const entryModal = document.getElementById("entryModal")

function setGuestRole() {
    document.body.dataset.userRole = "regular"
    try { localStorage.setItem("userRole", "regular") } catch (error) { /* ignore */ }
}

document.getElementById("guestEntryButton").addEventListener("click", () => {
    setGuestRole()
    entryModal.close()
})

document.getElementById("signInToggleButton").addEventListener("click", () => {
    window.location.href = "./indexes/login.html#signin"
})

entryModal.addEventListener("cancel", setGuestRole) // Esc = continue as guest

;(function initRole() {
    let stored = null
    try { stored = localStorage.getItem("userRole") } catch (error) { /* ignore */ }
    if (isMember()) {
        document.body.dataset.userRole = "member"
    } else {
        document.body.dataset.userRole = "regular"
        // Ask once; a member whose session expired is asked again.
        if (stored !== "regular" && typeof entryModal.showModal === "function") entryModal.showModal()
    }
})()

// ================= Hero =================
function renderHero() {
    const upcoming = events.filter(event => event.dateObj >= today)
    const next = upcoming.find(event => event.featured && daysBetween(today, event.dateObj) <= 30) || upcoming[0]

    document.getElementById("statPosts").textContent = posts.length
    document.getElementById("statEvents").textContent = upcoming.length
    document.getElementById("statAlbums").textContent = DATA.gallery.length

    if (!next) return
    const days = daysBetween(today, next.dateObj)
    const countdown = days === 0 ? "Happening today" : days === 1 ? "Tomorrow" : `In ${days} days`
    const nextUp = document.getElementById("nextUp")
    const link = document.createElement("a")
    link.className = "next-up"
    link.id = "nextUp"
    link.href = "#events"
    link.innerHTML = `
        <p class="next-up-label">Next up</p>
        <div class="next-up-date"><small>${MONTHS_SHORT[next.dateObj.getMonth()]}</small><b>${next.dateObj.getDate()}</b></div>
        <div>
            <h3>${escapeHTML(next.title)}</h3>
            <p>${escapeHTML(next.time)} · ${escapeHTML(next.location)}</p>
            <span class="countdown">${countdown}</span>
        </div>`
    link.addEventListener("click", () => selectDate(next.dateObj, "day"))
    nextUp.replaceWith(link)
}

// ================= Ticker =================
function renderTicker() {
    const track = document.getElementById("tickerTrack")
    const visible = posts.filter(post => post.category !== "it" || isMember()).slice(0, 8)
    if (!visible.length) {
        track.closest(".ticker").hidden = true
        return
    }
    const items = visible.map(post => `<a href="#post-${encodeURIComponent(post.id)}">${escapeHTML(post.title)}</a>`).join("")
    // Duplicate once so the loop is seamless; the copy is hidden from screen readers.
    track.innerHTML = `<div class="ticker-set">${items}</div><div class="ticker-set" aria-hidden="true">${items.replace(/<a /g, '<a tabindex="-1" ')}</div>`
    track.querySelectorAll(".ticker-set").forEach(set => { set.style.display = "flex" })
}

// ================= Bulletin board =================
const boardGrid = document.getElementById("boardGrid")
const boardSearch = document.getElementById("boardSearch")
const boardCount = document.getElementById("boardCount")
const filterButtons = document.querySelectorAll("#boardFilters .filter")
let boardFilter = "all"
let readPosts = new Set(storageGet(READ_KEY, []))

function highlight(text, query) {
    const safe = escapeHTML(text)
    if (!query) return safe
    const pattern = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi")
    return safe.replace(pattern, "<mark>$1</mark>")
}

function matchesFilter(post) {
    if (boardFilter === "all") return true
    if (boardFilter === "pinned") return Boolean(post.pinned)
    return post.category === boardFilter
}

function renderBoard() {
    const query = boardSearch.value.trim()
    const lower = query.toLowerCase()
    const member = isMember()

    const visible = posts.filter(post => {
        if (!matchesFilter(post)) return false
        if (!lower) return true
        const locked = post.category === "it" && !member
        const haystack = [post.title, post.author, CATEGORY_LABELS[post.category], locked ? "" : post.summary, locked ? "" : post.body].join(" ").toLowerCase()
        return haystack.includes(lower)
    })

    boardCount.textContent = `${visible.length} post${visible.length === 1 ? "" : "s"}`

    if (!visible.length) {
        boardGrid.innerHTML = `
            <div class="board-empty">
                <i class="fa-regular fa-note-sticky" aria-hidden="true"></i>
                Nothing on the board matches${query ? ` “${escapeHTML(query)}”` : " this filter"}.
            </div>`
        return
    }

    boardGrid.innerHTML = visible.map(post => {
        const locked = post.category === "it" && !member
        const isNew = daysBetween(post.dateObj, today) < NEW_DAYS && post.dateObj <= today
        const unread = !locked && !readPosts.has(post.id)
        return `
        <article class="note${post.pinned ? " pinned" : ""}${locked ? " locked" : ""}" data-cat="${post.category}">
            ${post.pinned ? `<span class="note-pin" title="Pinned"><i class="fa-solid fa-thumbtack" aria-hidden="true"></i><span class="sr-only">Pinned</span></span>` : ""}
            <div class="note-top">
                <span class="chip" data-cat="${post.category}">${CATEGORY_LABELS[post.category]}</span>
                ${isNew ? `<span class="badge-new">NEW</span>` : ""}
                ${unread ? `<span class="note-unread" title="Unread"><span class="sr-only">Unread</span></span>` : ""}
            </div>
            <h3>${highlight(post.title, query)}</h3>
            ${locked
                ? `<p class="note-summary" aria-hidden="true">This post is only visible to signed-in members of the IT club.</p>
                   <p class="note-lock"><i class="fa-solid fa-lock" aria-hidden="true"></i> Members only</p>`
                : `<p class="note-summary">${highlight(post.summary, query)}</p>`}
            <div class="note-foot">
                <span>${escapeHTML(post.author || "NEXI")} · <time datetime="${post.date}">${relativeDay(post.dateObj)}</time></span>
                <button type="button" class="note-open" data-post="${escapeHTML(post.id)}">${locked ? "Sign in to read" : "Read"} <span aria-hidden="true">→</span></button>
            </div>
        </article>`
    }).join("")
}

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        boardFilter = button.dataset.filter
        filterButtons.forEach(b => b.setAttribute("aria-pressed", String(b === button)))
        renderBoard()
    })
})

boardSearch.addEventListener("input", renderBoard)

boardGrid.addEventListener("click", event => {
    const button = event.target.closest(".note-open")
    if (!button) return
    const post = posts.find(p => p.id === button.dataset.post)
    if (!post) return
    if (post.category === "it" && !isMember()) {
        window.location.href = "./indexes/login.html#signin"
        return
    }
    openPost(post)
})

document.getElementById("markAllRead").addEventListener("click", () => {
    posts.forEach(post => { if (post.category !== "it" || isMember()) readPosts.add(post.id) })
    storageSet(READ_KEY, [...readPosts])
    renderBoard()
})

// ---------- Post dialog ----------
const postModal = document.getElementById("postModal")
let openPostId = null

function openPost(post) {
    openPostId = post.id
    document.getElementById("postTags").innerHTML = `
        <span class="chip" data-cat="${post.category}">${CATEGORY_LABELS[post.category]}</span>
        ${post.pinned ? `<span class="chip"><i class="fa-solid fa-thumbtack" aria-hidden="true"></i> Pinned</span>` : ""}`
    document.getElementById("postTitle").textContent = post.title
    document.getElementById("postMeta").textContent = `Posted by ${post.author || "NEXI"} · ${formatDate(post.dateObj)}`
    document.getElementById("postBody").innerHTML = String(post.body || post.summary)
        .split(/\n{2,}/)
        .map(paragraph => `<p>${escapeHTML(paragraph).replace(/\n/g, "<br>")}</p>`)
        .join("")

    readPosts.add(post.id)
    storageSet(READ_KEY, [...readPosts])
    try { history.replaceState(null, "", `#post-${encodeURIComponent(post.id)}`) } catch (error) { /* ignore */ }

    if (!postModal.open) postModal.showModal()
    renderBoard()
}

function closePost() {
    if (postModal.open) postModal.close()
}

postModal.addEventListener("close", () => {
    openPostId = null
    if (location.hash.startsWith("#post-")) {
        try { history.replaceState(null, "", location.pathname + location.search) } catch (error) { /* ignore */ }
    }
})
postModal.addEventListener("click", event => {
    if (event.target === postModal || event.target.closest("[data-close]")) closePost()
})

document.getElementById("copyPostLink").addEventListener("click", async event => {
    const button = event.currentTarget
    const url = `${location.origin}${location.pathname}#post-${encodeURIComponent(openPostId)}`
    try {
        await navigator.clipboard.writeText(url)
        button.innerHTML = `<i class="fa-solid fa-check" aria-hidden="true"></i> Copied`
    } catch (error) {
        window.prompt("Copy this link:", url)
    }
    setTimeout(() => { button.innerHTML = `<i class="fa-solid fa-link" aria-hidden="true"></i> Copy link` }, 1800)
})

function openPostFromHash() {
    if (!location.hash.startsWith("#post-")) return
    const id = decodeURIComponent(location.hash.slice(6))
    const post = posts.find(p => p.id === id)
    if (!post) return
    if (post.category === "it" && !isMember()) {
        document.getElementById("board").scrollIntoView()
        return
    }
    if (entryModal.open) entryModal.close()
    openPost(post)
}

window.addEventListener("hashchange", openPostFromHash)

// ================= Calendar =================
const monthYear = document.getElementById("monthYear")
const calendarDays = document.getElementById("calendarDays")
const eventList = document.getElementById("eventList")
const eventsView = document.getElementById("eventsView")
const agendaTitle = document.getElementById("agendaTitle")

const eventsByDay = events.reduce((map, event) => {
    const key = event.date
    ;(map[key] ||= []).push(event)
    return map
}, {})

function isoKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

let viewDate = new Date(today.getFullYear(), today.getMonth(), 1)
let selectedDate = new Date(today)

function getRange() {
    const view = eventsView.value
    if (view === "day") return { start: selectedDate, end: selectedDate, title: formatDate(selectedDate) }
    if (view === "week") {
        const start = new Date(selectedDate)
        start.setDate(start.getDate() - ((start.getDay() + 6) % 7))
        const end = new Date(start)
        end.setDate(end.getDate() + 6)
        return { start, end, title: `Week of ${MONTHS_SHORT[start.getMonth()]} ${start.getDate()}` }
    }
    if (view === "upcoming") return { start: today, end: null, title: "Upcoming" }
    return {
        start: new Date(viewDate.getFullYear(), viewDate.getMonth(), 1),
        end: new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0),
        title: `${MONTHS[viewDate.getMonth()]} ${viewDate.getFullYear()}`
    }
}

function renderCalendar() {
    const year = viewDate.getFullYear()
    const month = viewDate.getMonth()
    const blanks = (new Date(year, month, 1).getDay() + 6) % 7 // Monday-first
    const lastDate = new Date(year, month + 1, 0).getDate()
    const { start, end } = getRange()
    const showRange = eventsView.value === "week"

    monthYear.textContent = `${MONTHS[month]} ${year}`

    let html = ""
    for (let i = 0; i < blanks; i++) html += `<span aria-hidden="true"></span>`
    for (let day = 1; day <= lastDate; day++) {
        const date = new Date(year, month, day)
        const dayEvents = eventsByDay[isoKey(date)] || []
        const classes = ["day"]
        if (sameDay(date, today)) classes.push("today")
        if (sameDay(date, selectedDate)) classes.push("active")
        if (showRange && date >= start && date <= end) classes.push("in-range")
        const label = `${MONTHS[month]} ${day}${dayEvents.length ? `, ${dayEvents.length} event${dayEvents.length > 1 ? "s" : ""}` : ""}`
        html += `<button type="button" class="${classes.join(" ")}" data-day="${day}" aria-label="${label}" aria-pressed="${sameDay(date, selectedDate)}">${day}${dayEvents.length ? `<span class="event-dot"></span>` : ""}</button>`
    }
    // Always draw 6 weeks (42 cells) so the calendar keeps the same height every month.
    for (let i = blanks + lastDate; i < 42; i++) html += `<span aria-hidden="true"></span>`
    calendarDays.innerHTML = html
    renderAgenda()
}

function renderAgenda() {
    const { start, end, title } = getRange()
    agendaTitle.textContent = title
    const list = events.filter(event => event.dateObj >= start && (!end || event.dateObj <= end))
    const shown = eventsView.value === "upcoming" ? list.slice(0, 6) : list

    if (!shown.length) {
        eventList.innerHTML = `<div class="agenda-empty">No events scheduled for ${eventsView.value === "day" ? "this day" : eventsView.value === "upcoming" ? "the coming weeks" : `this ${eventsView.value}`}.</div>`
        return
    }

    eventList.innerHTML = shown.map(event => {
        const index = events.indexOf(event)
        const past = event.dateObj < today
        return `
        <article class="agenda-item${past ? " past" : ""}">
            <div class="agenda-date"><small>${MONTHS_SHORT[event.dateObj.getMonth()]}</small><b>${event.dateObj.getDate()}</b></div>
            <div>
                <h4>${escapeHTML(event.title)}</h4>
                <div class="agenda-when">
                    <span><i class="fa-regular fa-clock" aria-hidden="true"></i>${escapeHTML(event.time)}</span>
                    <span><i class="fa-solid fa-location-dot" aria-hidden="true"></i>${escapeHTML(event.location)}</span>
                </div>
                <p>${escapeHTML(event.details)}</p>
                ${past ? "" : `<button type="button" class="ics-btn" data-ics="${index}"><i class="fa-regular fa-calendar-plus" aria-hidden="true"></i> Add to calendar</button>`}
            </div>
        </article>`
    }).join("")
}

function selectDate(date, view) {
    selectedDate = startOfDay(date)
    viewDate = new Date(date.getFullYear(), date.getMonth(), 1)
    if (view) eventsView.value = view
    renderCalendar()
}

calendarDays.addEventListener("click", event => {
    const button = event.target.closest(".day")
    if (!button) return
    const date = new Date(viewDate.getFullYear(), viewDate.getMonth(), Number(button.dataset.day))
    selectDate(date, eventsView.value === "month" || eventsView.value === "upcoming" ? "day" : null)
})

eventsView.addEventListener("change", renderCalendar)

function changeMonth(offset) {
    viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + offset, 1)
    const lastDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate()
    selectedDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), Math.min(selectedDate.getDate(), lastDate))
    if (eventsView.value === "upcoming") eventsView.value = "month"
    renderCalendar()
}

document.getElementById("prevMonth").addEventListener("click", () => changeMonth(-1))
document.getElementById("nextMonth").addEventListener("click", () => changeMonth(1))
document.getElementById("todayBtn").addEventListener("click", () => selectDate(today, null))

// ---------- Add to calendar (.ics) ----------
function icsEscape(text) {
    return String(text || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n")
}

function icsDate(date, time) {
    const ymd = isoKey(date).replace(/-/g, "")
    return time ? `${ymd}T${time.replace(":", "")}00` : ymd
}

function downloadICS(event) {
    const allDay = !event.start
    const endDate = new Date(event.dateObj)
    if (allDay) endDate.setDate(endDate.getDate() + 1)
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "")
    const lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//NEXI Network//Bulletin Board//EN",
        "BEGIN:VEVENT",
        `UID:${isoKey(event.dateObj)}-${event.title.replace(/\W+/g, "-").toLowerCase()}@nexi-network`,
        `DTSTAMP:${stamp}`,
        allDay ? `DTSTART;VALUE=DATE:${icsDate(event.dateObj)}` : `DTSTART:${icsDate(event.dateObj, event.start)}`,
        allDay ? `DTEND;VALUE=DATE:${icsDate(endDate)}` : `DTEND:${icsDate(event.dateObj, event.end || event.start)}`,
        `SUMMARY:${icsEscape(event.title)}`,
        `DESCRIPTION:${icsEscape(event.details)}`,
        `LOCATION:${icsEscape(event.location)}`,
        "END:VEVENT",
        "END:VCALENDAR"
    ]
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `${event.title.replace(/[^\w-]+/g, "_")}.ics`
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}

eventList.addEventListener("click", event => {
    const button = event.target.closest("[data-ics]")
    if (button) downloadICS(events[Number(button.dataset.ics)])
})

// ================= Gallery showcase =================
const SLIDE_MS = 5000
const RING = 144.51
const slidesEl = document.getElementById("gallerySlides")
const dotsEl = document.getElementById("galleryDots")
const toggleEl = document.getElementById("galleryToggle")
const progressEl = document.getElementById("galleryProgressFill")
const PLACEHOLDER = "./Assets/imgs/wip pic.png"
const albums = DATA.gallery.slice(0, 5)
let slideIndex = 0
let slideStart = performance.now()
let playing = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
let rafId = null

function coverUrl(album) {
    return album.photos.length
        ? `./Assets/imgs/gallery/${encodeURIComponent(album.folder)}/${encodeURIComponent(album.photos[0])}`
        : PLACEHOLDER
}

function renderShowcase() {
    if (!albums.length) {
        slidesEl.closest("#gallery").hidden = true
        return
    }
    slidesEl.innerHTML = albums.map((album, i) => `
        <a class="slide${i === 0 ? " active" : ""}${album.photos.length ? "" : " no-photo"}" href="./indexes/gallery.html#${encodeURIComponent(album.folder)}"
           ${album.photos.length ? `style="background-image:url('${coverUrl(album).replace(/'/g, "%27")}')"` : ""} ${i === 0 ? "" : 'tabindex="-1"'} aria-hidden="${i !== 0}">
            <div class="slide-info">
                <small>Album ${i + 1} of ${albums.length}</small>
                <h3>${escapeHTML(album.title)}</h3>
                <p>${escapeHTML(album.description)}${album.photos.length ? "" : " · Photos coming soon"}</p>
            </div>
        </a>`).join("")
    dotsEl.innerHTML = albums.map((album, i) => `<button type="button" class="showcase-dot${i === 0 ? " active" : ""}" data-index="${i}" aria-label="Show ${escapeHTML(album.title)}"></button>`).join("")
}

function showSlide(index) {
    slideIndex = (index + albums.length) % albums.length
    slidesEl.querySelectorAll(".slide").forEach((slide, i) => {
        const active = i === slideIndex
        slide.classList.toggle("active", active)
        slide.setAttribute("aria-hidden", String(!active))
        slide.tabIndex = active ? 0 : -1
    })
    dotsEl.querySelectorAll(".showcase-dot").forEach((dot, i) => dot.classList.toggle("active", i === slideIndex))
    slideStart = performance.now()
}

function tick(now) {
    const progress = Math.min((now - slideStart) / SLIDE_MS, 1)
    progressEl.style.strokeDashoffset = RING * (1 - progress)
    if (progress >= 1) showSlide(slideIndex + 1)
    rafId = requestAnimationFrame(tick)
}

function setPlaying(value) {
    playing = value
    cancelAnimationFrame(rafId)
    toggleEl.setAttribute("aria-label", playing ? "Pause slideshow" : "Play slideshow")
    toggleEl.querySelector("i").className = `fa-solid ${playing ? "fa-pause" : "fa-play"}`
    if (playing) {
        slideStart = performance.now()
        rafId = requestAnimationFrame(tick)
    } else {
        progressEl.style.strokeDashoffset = RING
    }
}

dotsEl.addEventListener("click", event => {
    const dot = event.target.closest(".showcase-dot")
    if (dot) showSlide(Number(dot.dataset.index))
})
toggleEl.addEventListener("click", () => setPlaying(!playing))
document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(rafId)
    else if (playing) setPlaying(true)
})

// ================= Contact =================
function renderContact() {
    const c = DATA.contact || {}
    const items = [
        c.email && { icon: "fa-regular fa-envelope", label: "Email", text: c.email, href: `mailto:${c.email}` },
        c.facebook && { icon: "fa-brands fa-facebook-f", label: "Facebook", text: "NEXI Network", href: c.facebook, external: true },
        c.phone && { icon: "fa-solid fa-phone", label: "Phone", text: c.phone, href: `tel:${c.phone.replace(/\s+/g, "")}` },
        c.address && { icon: "fa-solid fa-location-dot", label: "Visit", text: c.address, href: c.map, external: true }
    ].filter(Boolean)
    document.getElementById("contactList").innerHTML = items.map(item => `
        <li><a href="${escapeHTML(item.href)}"${item.external ? ' target="_blank" rel="noopener"' : ""}>
            <i class="${item.icon}" aria-hidden="true"></i>
            <span><small>${item.label}</small>${escapeHTML(item.text)}</span>
        </a></li>`).join("")
}

const contactForm = document.getElementById("contactForm")
const contactStatus = document.getElementById("contactStatus")

contactForm.addEventListener("submit", event => {
    event.preventDefault()
    if (!contactForm.checkValidity()) {
        contactForm.reportValidity()
        return
    }
    const to = DATA.contact?.email || "nexinetwork@outlook.com"
    const data = Object.fromEntries(new FormData(contactForm))
    const body = `${data.message}\n\n— ${data.fullname} (${data.email})`
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(body)}`
    contactStatus.textContent = `Your email app should open with the message ready to send. If it doesn't, email us at ${to}.`
    contactStatus.hidden = false
    contactForm.reset()
})

// ================= Init =================
renderHero()
renderTicker()
renderBoard()
renderCalendar()
renderShowcase()
setPlaying(playing)
renderContact()
openPostFromHash()
