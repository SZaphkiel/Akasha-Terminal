// About page: executive board showcase.
// Officers come from script/data.js (NEXI_DATA.officers).
;(function () {
    const officers = (window.NEXI_DATA && window.NEXI_DATA.officers) || []
    const IMG_ROOT = "../Assets/imgs/"
    const PLACEHOLDER = "../Assets/imgs/wip pic.png"
    if (!officers.length) return

    const list = document.getElementById("positionList")
    const stage = document.getElementById("officerPanel")
    const photo = document.getElementById("officerPhoto")
    const els = {
        watermark: document.getElementById("officerWatermark"),
        count: document.getElementById("officerCount"),
        position: document.getElementById("officerPosition"),
        name: document.getElementById("officerName"),
        bio: document.getElementById("officerBio"),
        quote: document.getElementById("officerQuote"),
        email: document.getElementById("officerEmail")
    }
    let current = -1

    photo.addEventListener("error", () => {
        if (!photo.dataset.fallback) {
            photo.dataset.fallback = "1"
            photo.src = PLACEHOLDER
        }
    })

    // Left rail of positions.
    officers.forEach((officer, index) => {
        const item = document.createElement("li")
        const button = document.createElement("button")
        button.type = "button"
        button.className = "position-tab"
        button.id = `tab-${officer.id}`
        button.setAttribute("role", "tab")
        button.setAttribute("aria-controls", "officerPanel")
        button.innerHTML = `<span class="position-num">${String(index + 1).padStart(2, "0")}</span><span class="position-label"></span>`
        button.querySelector(".position-label").textContent = officer.short || officer.position
        button.title = officer.position
        button.addEventListener("click", () => show(index))
        item.appendChild(button)
        list.appendChild(item)
    })
    const tabs = [...list.querySelectorAll(".position-tab")]

    // Arrow keys move between positions (standard tab pattern).
    list.addEventListener("keydown", event => {
        const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }
        if (event.key in keys) {
            event.preventDefault()
            show(current + keys[event.key], true)
        } else if (event.key === "Home" || event.key === "End") {
            event.preventDefault()
            show(event.key === "Home" ? 0 : officers.length - 1, true)
        }
    })

    function show(index, focusTab = false) {
        index = (index + officers.length) % officers.length
        if (index === current) return
        const officer = officers[index]
        current = index

        tabs.forEach((tab, i) => {
            const active = i === index
            tab.setAttribute("aria-selected", String(active))
            tab.tabIndex = active ? 0 : -1
        })
        stage.setAttribute("aria-labelledby", tabs[index].id)
        if (focusTab) {
            tabs[index].focus()
            tabs[index].scrollIntoView({ block: "nearest", inline: "center" })
        }

        // Replay the entrance animation.
        stage.classList.remove("is-entering")
        void stage.offsetWidth
        stage.classList.add("is-entering")

        els.watermark.textContent = officer.short || officer.position
        els.count.textContent = `${String(index + 1).padStart(2, "0")} / ${String(officers.length).padStart(2, "0")}`
        els.position.textContent = officer.position
        els.name.textContent = officer.name
        els.bio.textContent = officer.bio
        els.quote.textContent = officer.quote
        els.email.href = `mailto:${officer.email}`
        els.email.setAttribute("aria-label", `Email the ${officer.position}`)

        delete photo.dataset.fallback
        photo.src = officer.photo ? IMG_ROOT + officer.photo : PLACEHOLDER
        photo.alt = `${officer.name}, ${officer.position}`

        try { history.replaceState(null, "", `#officer-${officer.id}`) } catch (error) { /* file:// */ }
    }

    document.getElementById("prevOfficer").addEventListener("click", () => show(current - 1))
    document.getElementById("nextOfficer").addEventListener("click", () => show(current + 1))

    // Open a specific officer from a link like about.html#officer-ceo.
    const fromHash = officers.findIndex(o => `#officer-${o.id}` === location.hash)
    show(fromHash >= 0 ? fromHash : 0)
    if (fromHash >= 0) document.getElementById("teamSection").scrollIntoView()
})()
