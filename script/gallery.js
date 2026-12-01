// ================= Gallery data =================
// Albums are defined in script/data.js (NEXI_DATA.gallery).
const GALLERY_ROOT = "../Assets/imgs/gallery"
const PLACEHOLDER = "../Assets/imgs/wip pic.png"
const galleryEvents = (window.NEXI_DATA && window.NEXI_DATA.gallery) || []

// ================= Rendering =================
const eventGrid = document.getElementById("eventGrid")
const eventViewer = document.getElementById("eventViewer")
const eventTitle = document.getElementById("eventTitle")
const eventDesc = document.getElementById("eventDesc")
const eventCount = document.getElementById("eventCount")
const mainImage = document.getElementById("mainImage")
const mainCaption = document.getElementById("mainCaption")
const thumbnailContainer = document.getElementById("thumbnailContainer")
const prevPhoto = document.getElementById("prevPhoto")
const nextPhoto = document.getElementById("nextPhoto")

let activeEvent = null
let activePhoto = 0

function photoUrl(event, file) {
    return `${GALLERY_ROOT}/${encodeURIComponent(event.folder)}/${encodeURIComponent(file)}`
}

function withFallback(img) {
    img.addEventListener("error", () => {
        if (!img.dataset.fallback) {
            img.dataset.fallback = "1"
            img.src = PLACEHOLDER
        }
    })
    return img
}

function renderGrid() {
    eventGrid.innerHTML = ""
    galleryEvents.forEach((event, index) => {
        const card = document.createElement("button")
        card.type = "button"
        card.className = "eventCard"
        card.dataset.index = index
        card.setAttribute("aria-controls", "eventViewer")

        let img
        if (event.photos.length) {
            img = withFallback(document.createElement("img"))
            img.src = photoUrl(event, event.photos[0])
            img.alt = ""
            img.loading = "lazy"
        } else {
            img = document.createElement("span")
            img.className = "cover-placeholder"
            img.innerHTML = `<i class="fa-regular fa-images" aria-hidden="true"></i>`
        }

        const info = document.createElement("span")
        info.className = "eventCardInfo"
        const title = document.createElement("span")
        title.className = "eventCardTitle"
        title.textContent = event.title
        const count = document.createElement("span")
        count.className = "eventCardCount"
        count.textContent = event.photos.length
            ? `${event.photos.length} photo${event.photos.length === 1 ? "" : "s"}`
            : "Photos coming soon"
        info.append(title, count)

        card.append(img, info)
        card.addEventListener("click", () => showEvent(index, true))
        eventGrid.appendChild(card)
    })
}

function showEvent(index, scroll = false) {
    activeEvent = galleryEvents[index]
    activePhoto = 0
    if (!activeEvent) return

    eventGrid.querySelectorAll(".eventCard").forEach(card => {
        card.classList.toggle("active", Number(card.dataset.index) === index)
    })

    eventTitle.textContent = activeEvent.title
    eventDesc.textContent = activeEvent.description
    eventCount.textContent = activeEvent.photos.length
        ? `${activeEvent.photos.length} photo${activeEvent.photos.length === 1 ? "" : "s"}`
        : "No photos yet"

    thumbnailContainer.innerHTML = ""
    activeEvent.photos.forEach((file, photoIndex) => {
        const thumb = document.createElement("button")
        thumb.type = "button"
        thumb.className = "thumb"
        thumb.setAttribute("aria-label", `Show photo ${photoIndex + 1}`)
        const img = withFallback(document.createElement("img"))
        img.src = photoUrl(activeEvent, file)
        img.alt = ""
        img.loading = "lazy"
        thumb.appendChild(img)
        thumb.addEventListener("click", () => showPhoto(photoIndex))
        thumbnailContainer.appendChild(thumb)
    })

    eventViewer.hidden = false
    showPhoto(0)

    try {
        history.replaceState(null, "", `#${activeEvent.folder}`)
    } catch (error) {
        // ignore (file://)
    }
    if (scroll) eventViewer.scrollIntoView({ behavior: "smooth", block: "start" })
}

function showPhoto(photoIndex) {
    const photos = activeEvent.photos
    const hasPhotos = photos.length > 0
    mainImage.closest(".viewer-stage").classList.toggle("empty", !hasPhotos)
    if (hasPhotos) {
        activePhoto = (photoIndex + photos.length) % photos.length
        delete mainImage.dataset.fallback
        mainImage.src = photoUrl(activeEvent, photos[activePhoto])
        mainImage.alt = `${activeEvent.title} — photo ${activePhoto + 1}`
        mainCaption.textContent = `Photo ${activePhoto + 1} of ${photos.length}`
    } else {
        mainImage.src = PLACEHOLDER
        mainImage.alt = "Photos coming soon"
        mainCaption.textContent = ""
    }

    prevPhoto.disabled = nextPhoto.disabled = photos.length < 2
    thumbnailContainer.querySelectorAll(".thumb").forEach((thumb, i) => {
        thumb.classList.toggle("active", i === activePhoto)
        thumb.setAttribute("aria-pressed", String(i === activePhoto))
    })
}

withFallback(mainImage)
prevPhoto.addEventListener("click", () => showPhoto(activePhoto - 1))
nextPhoto.addEventListener("click", () => showPhoto(activePhoto + 1))

document.addEventListener("keydown", event => {
    if (!activeEvent || eventViewer.hidden) return
    if (event.target.closest("input, textarea, select")) return
    if (event.key === "ArrowLeft") showPhoto(activePhoto - 1)
    if (event.key === "ArrowRight") showPhoto(activePhoto + 1)
})

renderGrid()

// Open an event straight from a link like gallery.html#07_nexus_cup.
function eventIndexFromHash() {
    return galleryEvents.findIndex(event => `#${event.folder}` === decodeURIComponent(location.hash))
}

const linkedIndex = eventIndexFromHash()
showEvent(linkedIndex >= 0 ? linkedIndex : 0, linkedIndex >= 0)

window.addEventListener("hashchange", () => {
    const index = eventIndexFromHash()
    if (index >= 0 && galleryEvents[index] !== activeEvent) showEvent(index, true)
})
