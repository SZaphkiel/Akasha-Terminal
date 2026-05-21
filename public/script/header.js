import { initAuth } from "./auth.js";

const menuToggle = document.getElementById("menuToggle");
const headerWrapper = document.querySelector(".headerWrapper");
const headerLinks = document.querySelectorAll(".headerList a");

if (menuToggle && headerWrapper) {
  menuToggle.addEventListener("click", () => {
    const isOpen = headerWrapper.classList.toggle("menu-open");
    menuToggle.setAttribute("aria-expanded", isOpen);
  });
}

headerLinks.forEach((link) => {
  link.addEventListener("click", () => {
    headerWrapper.classList.remove("menu-open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && headerWrapper?.classList.contains("menu-open")) {
    headerWrapper.classList.remove("menu-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.focus();
  }
});

initAuth(); // shared auth for header across all pages
