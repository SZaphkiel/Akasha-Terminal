// Client-side sign up / sign in.
// NOTE: accounts are stored in this browser's localStorage (passwords hashed with SHA-256).
// This is fine for a demo, but real accounts need a server/database.
const ACCOUNTS_KEY = "nexiAccounts"

const signupForm = document.getElementById("signupForm")
const signinForm = document.getElementById("signinForm")
const tabToggles = document.querySelectorAll(".tab-toggle")

function switchTab(tab) {
    signupForm.classList.toggle("hidden", tab !== "signup")
    signinForm.classList.toggle("hidden", tab !== "signin")
    document.querySelectorAll(".seg .tab-toggle").forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.tab === tab))
    })
    clearMessages()
    try { history.replaceState(null, "", `#${tab}`) } catch (error) { /* file:// */ }
}

tabToggles.forEach(button => {
    button.addEventListener("click", event => {
        event.preventDefault()
        switchTab(button.dataset.tab)
    })
})

// Open the requested tab (index.html "Sign In" button links to #signin).
switchTab(location.hash === "#signup" ? "signup" : "signin")

function getAccounts() {
    try {
        return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || {}
    } catch (error) {
        return {}
    }
}

function saveAccounts(accounts) {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
}

async function hashPassword(studentNo, password) {
    const data = new TextEncoder().encode(`${studentNo}:${password}`)
    if (window.crypto?.subtle) {
        const digest = await crypto.subtle.digest("SHA-256", data)
        return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, "0")).join("")
    }
    // Fallback for insecure contexts: simple non-cryptographic hash.
    let hash = 0
    for (const byte of data) hash = (hash * 31 + byte) | 0
    return `fallback-${hash}`
}

function showMessage(form, text, type = "error") {
    const box = form.querySelector(".form-message")
    box.textContent = text
    box.className = `form-message ${type}`
    box.hidden = false
}

function clearMessages() {
    document.querySelectorAll(".form-message").forEach(box => {
        box.hidden = true
        box.textContent = ""
    })
}

function normalizeStudentNo(value) {
    return value.trim().toUpperCase()
}

function goHome() {
    window.location.href = "../index.html"
}

signupForm.querySelector("form").addEventListener("submit", async event => {
    event.preventDefault()
    const form = event.target
    const studentNo = normalizeStudentNo(form.studentNo.value)
    const password = form.password.value

    if (!/^[A-Z0-9-]{4,}$/.test(studentNo)) {
        return showMessage(form, "Enter a valid student number (letters, digits or dashes).")
    }
    if (password.length < 8) {
        return showMessage(form, "Password must be at least 8 characters.")
    }

    let accounts
    try {
        accounts = getAccounts()
    } catch (error) {
        return showMessage(form, "This browser is blocking storage, so accounts can't be saved.")
    }
    if (accounts[studentNo]) {
        return showMessage(form, "An account with that student number already exists. Sign in instead.")
    }

    const user = {
        studentNo,
        firstName: form.firstName.value.trim(),
        lastName: form.lastName.value.trim(),
        middleInitial: form.middleInitial.value.trim(),
        suffix: form.suffix.value.trim(),
        passwordHash: await hashPassword(studentNo, password),
        createdAt: new Date().toISOString()
    }
    accounts[studentNo] = user
    try {
        saveAccounts(accounts)
    } catch (error) {
        return showMessage(form, "Couldn't save your account (storage is full or blocked).")
    }

    window.NexiAuth.setSession(user, form.rememberMe.checked)
    showMessage(form, `Welcome, ${user.firstName}! Redirecting…`, "success")
    setTimeout(goHome, 800)
})

signinForm.querySelector("form").addEventListener("submit", async event => {
    event.preventDefault()
    const form = event.target
    const studentNo = normalizeStudentNo(form.studentNo.value)
    const user = getAccounts()[studentNo]
    const hash = await hashPassword(studentNo, form.password.value)

    if (!user || user.passwordHash !== hash) {
        return showMessage(form, "Incorrect student number or password.")
    }

    window.NexiAuth.setSession(user, form.rememberMe.checked)
    showMessage(form, `Welcome back, ${user.firstName}! Redirecting…`, "success")
    setTimeout(goHome, 600)
})

document.querySelector(".forgot-link")?.addEventListener("click", event => {
    event.preventDefault()
    showMessage(
        signinForm.querySelector("form"),
        "Please contact an officer at nexinetwork@outlook.com to reset your password.",
        "info"
    )
})

// Show / hide password.
document.querySelectorAll("[data-reveal]").forEach(button => {
    button.addEventListener("click", () => {
        const input = document.getElementById(button.dataset.reveal)
        const show = input.type === "password"
        input.type = show ? "text" : "password"
        button.setAttribute("aria-label", show ? "Hide password" : "Show password")
        button.innerHTML = `<i class="fa-regular ${show ? "fa-eye-slash" : "fa-eye"}" aria-hidden="true"></i>`
    })
})

// Already signed in? Offer a way back.
const existing = window.NexiAuth.getSession()
if (existing) {
    showMessage(
        signinForm.querySelector("form"),
        `You're already signed in as ${existing.firstName}.`,
        "info"
    )
}
