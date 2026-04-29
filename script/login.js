const signupForm = document.getElementById("signupForm")
const signinForm = document.getElementById("signinForm")
const tabToggles = document.querySelectorAll(".tab-toggle")

function switchTab(tab) {
    if (tab === "signup") {
        signupForm.classList.remove("hidden")
        signinForm.classList.add("hidden")
    } else if (tab === "signin") {
        signupForm.classList.add("hidden")
        signinForm.classList.remove("hidden")
    }
}

tabToggles.forEach(button => {
    button.addEventListener("click", event => {
        event.preventDefault()
        const tab = button.dataset.tab
        switchTab(tab)
    })
})
