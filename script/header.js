// Shared on every page: session helpers, header menu, account chip, theme toggle.
// Accounts live in this browser's localStorage only: there is no server yet.
(function () {
    const SESSION_KEY = "nexiSession"
    const THEME_KEY = "nexiTheme"

    // ---------------- Session ----------------
    function readJSON(storage, key) {
        try {
            const raw = storage.getItem(key)
            return raw ? JSON.parse(raw) : null
        } catch (error) {
            return null
        }
    }

    function getSession() {
        return readJSON(sessionStorage, SESSION_KEY) || readJSON(localStorage, SESSION_KEY)
    }

    function clearSession() {
        try {
            sessionStorage.removeItem(SESSION_KEY)
            localStorage.removeItem(SESSION_KEY)
        } catch (error) { /* ignore */ }
    }

    function setSession(user, remember) {
        const session = { studentNo: user.studentNo, firstName: user.firstName, lastName: user.lastName || "" }
        try {
            clearSession()
            ;(remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(session))
            localStorage.setItem("userRole", "member")
        } catch (error) { /* storage blocked */ }
        return session
    }

    function logout() {
        clearSession()
        try { localStorage.removeItem("userRole") } catch (error) { /* ignore */ }
        window.location.reload()
    }

    function isMember() {
        return Boolean(getSession())
    }

    window.NexiAuth = { getSession, setSession, clearSession, logout, isMember }

    // ---------------- Theme ----------------
    function currentTheme() {
        const explicit = document.documentElement.dataset.theme
        if (explicit) return explicit
        return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light"
    }

    function updateThemeButtons() {
        const dark = currentTheme() === "dark"
        document.querySelectorAll("[data-theme-toggle]").forEach(button => {
            button.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode")
            button.innerHTML = `<i class="fa-solid ${dark ? "fa-sun" : "fa-moon"}" aria-hidden="true"></i>`
        })
    }

    function toggleTheme() {
        const next = currentTheme() === "dark" ? "light" : "dark"
        document.documentElement.dataset.theme = next
        try { localStorage.setItem(THEME_KEY, next) } catch (error) { /* ignore */ }
        updateThemeButtons()
    }

    // ---------------- Header ----------------
    function initHeader() {
        const header = document.querySelector(".site-header")
        const menuToggle = document.getElementById("menuToggle")

        if (header && menuToggle) {
            const setOpen = open => {
                header.classList.toggle("nav-open", open)
                menuToggle.setAttribute("aria-expanded", String(open))
                menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu")
            }
            menuToggle.addEventListener("click", () => setOpen(!header.classList.contains("nav-open")))
            header.querySelectorAll(".site-nav a").forEach(link => link.addEventListener("click", () => setOpen(false)))
            document.addEventListener("keydown", event => {
                if (event.key === "Escape") setOpen(false)
            })
        }

        document.querySelectorAll("[data-theme-toggle]").forEach(button => button.addEventListener("click", toggleTheme))
        updateThemeButtons()

        // Signed in: replace the "Sign in" button with the member's chip + log out.
        const session = getSession()
        document.querySelectorAll("[data-account]").forEach(link => {
            if (!session) return
            const chip = document.createElement("div")
            chip.className = "account-chip"
            const name = document.createElement("span")
            name.textContent = session.firstName
            const logoutButton = document.createElement("button")
            logoutButton.type = "button"
            logoutButton.className = "icon-btn"
            logoutButton.style.width = logoutButton.style.height = "30px"
            logoutButton.setAttribute("aria-label", "Log out")
            logoutButton.title = "Log out"
            logoutButton.innerHTML = `<i class="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i>`
            logoutButton.addEventListener("click", logout)
            chip.append(name, logoutButton)
            link.replaceWith(chip)
        })

        document.querySelectorAll("[data-year]").forEach(el => { el.textContent = new Date().getFullYear() })
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initHeader)
    } else {
        initHeader()
    }
})()
