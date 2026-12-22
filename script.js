
// =========================================
// JEREMY FORGE — INTERACTIONS
// =========================================


// Lets the CSS hide .reveal elements only when this script is running
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
}


// FOOTER YEAR

const yearElement = document.getElementById("year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}


// MOBILE NAVIGATION

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const navItems = document.querySelectorAll(".nav-links a");

function closeMenu() {
  if (!menuToggle || !navLinks) return;

  navLinks.classList.remove("open");
  menuToggle.classList.remove("active");
  menuToggle.setAttribute("aria-expanded", "false");
}

if (menuToggle && navLinks) {

  menuToggle.addEventListener("click", (event) => {
    event.stopPropagation();

    const isOpen = navLinks.classList.toggle("open");

    menuToggle.classList.toggle("active", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navItems.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    const insideMenu = navLinks.contains(event.target);
    const insideButton = menuToggle.contains(event.target);

    if (!insideMenu && !insideButton) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navLinks.classList.contains("open")) {
      closeMenu();
      menuToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 620) {
      closeMenu();
    }
  });
}


// SCROLL REVEAL

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {

      entries.forEach((entry) => {

        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }

      });

    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -35px 0px"
    }
  );

  revealElements.forEach((element) => {
    revealObserver.observe(element);
  });

}


// INTERACTIVE HERO LOGO

const heroArt = document.querySelector("#hero-art");
const logoStage = document.querySelector(".hero-logo-stage");

const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (heroArt && logoStage && supportsHover.matches && !reducedMotion.matches) {

  heroArt.addEventListener("mousemove", (event) => {

    const bounds = heroArt.getBoundingClientRect();

    const mouseX = event.clientX - bounds.left;
    const mouseY = event.clientY - bounds.top;

    const centerX = bounds.width / 2;
    const centerY = bounds.height / 2;

    const rotateY = ((mouseX - centerX) / centerX) * 10;
    const rotateX = ((centerY - mouseY) / centerY) * 10;

    logoStage.style.transform =
      `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.04)`;

  });

  heroArt.addEventListener("mouseleave", () => {

    logoStage.style.transform =
      "rotateX(0deg) rotateY(0deg) scale(1)";

  });

}


// CLOSE MENU IF PAGE IS NAVIGATED

window.addEventListener("pageshow", closeMenu);
