const menuToggle = document.getElementById("menuToggle")
const headerWrapper = document.querySelector(".headerWrapper")
const headerLinks = document.querySelectorAll(".headerList a")

if (menuToggle && headerWrapper) {
    menuToggle.addEventListener("click", () => {
        headerWrapper.classList.toggle("menu-open")
    })
}

headerLinks.forEach(link => {
    link.addEventListener("click", () => {
        headerWrapper.classList.remove("menu-open")
    })
})