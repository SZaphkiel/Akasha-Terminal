const menuToggle = document.getElementById("menuToggle")
const headerWrapper = document.querySelector(".headerWrapper")
const headerLinks = document.querySelectorAll(".headerList a")
const headerList = document.getElementById("headerList")
const header = document.getElementById("header")

// ── Header opacity on scroll ──
function handleHeaderScroll() {
    if (!header) return
    if (window.scrollY > 40) {
        header.classList.add("scrolled")
    } else {
        header.classList.remove("scrolled")
    }
}
window.addEventListener("scroll", handleHeaderScroll, { passive: true })
handleHeaderScroll()

// ── Menu overlay for tap-outside-to-close ──
let menuOverlay = document.querySelector(".menuOverlay")
if (!menuOverlay) {
    menuOverlay = document.createElement("div")
    menuOverlay.className = "menuOverlay"
    menuOverlay.setAttribute("aria-hidden", "true")
    document.body.appendChild(menuOverlay)
}

function openMenu() {
    headerWrapper.classList.add("menuOpen")
    menuToggle.setAttribute("aria-expanded", "true")
    document.body.classList.add("menuOpen")
    // Focus first link in menu for accessibility
    const firstLink = headerList.querySelector("a")
    if (firstLink) firstLink.focus()
    else headerList.focus()
}

function closeMenu() {
    headerWrapper.classList.remove("menuOpen")
    menuToggle.setAttribute("aria-expanded", "false")
    document.body.classList.remove("menuOpen")
    menuToggle.focus()
}

if (menuToggle && headerWrapper) {
    menuToggle.addEventListener("click", () => {
        const isOpen = headerWrapper.classList.contains("menuOpen")
        if (isOpen) {
            closeMenu()
        } else {
            openMenu()
        }
    })

    // Close menu with Escape key
    menuToggle.addEventListener("keydown", (event) => {
        if (event.key === "Escape" || event.keyCode === 27) {
            closeMenu()
        }
    })
}

// Close menu when clicking overlay (tap outside)
menuOverlay.addEventListener("click", () => {
    closeMenu()
})

// Close menu on link click
headerLinks.forEach(link => {
    link.addEventListener("click", () => {
        closeMenu()
    })

    link.addEventListener("keydown", (event) => {
        if (event.key === "Escape" || event.keyCode === 27) {
            closeMenu()
        }
    })
})

// ── Improved mobile menu gestures ──
let touchStartX = 0
let touchStartY = 0
let touchStartTime = 0
let isSwiping = false
let swipeHandled = false

// Swipe LEFT on menu to close
headerList.addEventListener("touchstart", (e) => {
    touchStartX = e.touches[0].clientX
    touchStartY = e.touches[0].clientY
    touchStartTime = Date.now()
    isSwiping = true
    swipeHandled = false
}, { passive: true })

headerList.addEventListener("touchmove", (e) => {
    if (!isSwiping || swipeHandled) return
    const touchCurrentX = e.touches[0].clientX
    const touchCurrentY = e.touches[0].clientY
    const deltaX = touchCurrentX - touchStartX
    const deltaY = Math.abs(touchCurrentY - touchStartY)

    // Swipe left (closing gesture) — more horizontal than vertical
    if (deltaX < -40 && deltaY < Math.abs(deltaX) * 0.8) {
        closeMenu()
        isSwiping = false
        swipeHandled = true
    }
}, { passive: true })

headerList.addEventListener("touchend", () => {
    isSwiping = false
}, { passive: true })

// Swipe RIGHT from left edge to OPEN menu (when closed)
// Swipe LEFT anywhere to close menu (when open)
document.addEventListener("touchstart", (e) => {
    if (document.body.classList.contains("menuOpen")) {
        touchStartX = e.touches[0].clientX
        touchStartY = e.touches[0].clientY
        touchStartTime = Date.now()
        isSwiping = true
        swipeHandled = false
    } else {
        // Only detect edge swipes to open
        if (e.touches[0].clientX < 20) {
            touchStartX = e.touches[0].clientX
            touchStartY = e.touches[0].clientY
            touchStartTime = Date.now()
            isSwiping = true
            swipeHandled = false
        }
    }
}, { passive: true })

document.addEventListener("touchmove", (e) => {
    if (!isSwiping || swipeHandled) return
    const touchCurrentX = e.touches[0].clientX
    const touchCurrentY = e.touches[0].clientY
    const deltaX = touchCurrentX - touchStartX
    const deltaY = Math.abs(touchCurrentY - touchStartY)
    const elapsed = Date.now() - touchStartTime

    if (document.body.classList.contains("menuOpen")) {
        // Swipe left to close (anywhere on page)
        if (deltaX < -50 && deltaY < Math.abs(deltaX) * 0.8 && elapsed < 400) {
            closeMenu()
            isSwiping = false
            swipeHandled = true
        }
    } else {
        // Swipe right from left edge to open
        if (deltaX > 50 && deltaY < Math.abs(deltaX) * 0.8 && touchStartX < 20 && elapsed < 400) {
            openMenu()
            isSwiping = false
            swipeHandled = true
        }
    }
}, { passive: true })

document.addEventListener("touchend", () => {
    isSwiping = false
}, { passive: true })

// ── Initialize aria attributes ──
if (menuToggle) {
    menuToggle.setAttribute("aria-controls", "headerList")
    menuToggle.setAttribute("aria-expanded", false)
    menuToggle.setAttribute("aria-label", "Toggle main menu")
}

// ── Smooth scroll-to-section for Contact link ──
headerLinks.forEach(link => {
    const href = link.getAttribute("href")
    if (href === "" || href === "#contact") {
        link.addEventListener("click", (e) => {
            e.preventDefault()
            const footer = document.getElementById("footer")
            if (footer) {
                footer.scrollIntoView({ behavior: "smooth", block: "start" })
            }
        })
    }
})

// ── Account toggle (Guest / Sign In / Sign Out) ──
function updateAccountToggle() {
    const accountItem = document.querySelector(".headerList ul li:last-child a")
    if (!accountItem) return

    let userRole = null
    try { userRole = localStorage.getItem("userRole") } catch (e) { /* ignore */ }

    if (userRole) {
        // User is signed in — show Sign Out
        accountItem.href = "#"
        accountItem.innerHTML = '<i class="fa-regular fa-circle-user"></i> Sign Out'
        accountItem.style.gap = "4px"
        accountItem.style.display = "inline-flex"
        accountItem.style.alignItems = "center"
        accountItem.classList.add("signOutBtn")
        accountItem.classList.remove("signInBtn")

        // Remove old listener by cloning
        const newAccountItem = accountItem.cloneNode(true)
        accountItem.parentNode.replaceChild(newAccountItem, accountItem)

        newAccountItem.addEventListener("click", event => {
            event.preventDefault()
            try {
                localStorage.removeItem("userRole")
                localStorage.removeItem("accountType")
                localStorage.removeItem("signinAttempts")
            } catch (e) { /* ignore */ }
            document.body.dataset.userRole = ""
            document.body.dataset.accountType = ""
            window.location.reload()
        })
    } else {
        // Guest state — show Sign In
        accountItem.href = "./indexes/login.html"
        accountItem.innerHTML = '<i class="fa-regular fa-user"></i> Sign In'
        accountItem.style.gap = "4px"
        accountItem.style.display = "inline-flex"
        accountItem.style.alignItems = "center"
        accountItem.classList.add("signInBtn")
        accountItem.classList.remove("signOutBtn")
    }
}

updateAccountToggle()
