"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector("#nav-menu");

if (menuToggle && navMenu) {
  const setMenuOpen = (isOpen) => {
    navMenu.classList.toggle("is-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  };

  menuToggle.addEventListener("click", () => {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 600) {
      setMenuOpen(false);
    }
  });
}

const navLinks = document.querySelectorAll("nav a[href^='#']");
const pageSections = document.querySelectorAll("main > section");
const header = document.querySelector("header");

function updateActiveNavLink() {
  if (!pageSections.length) {
    return;
  }

  const scrollPosition = window.scrollY + (header ? header.offsetHeight : 0) + 24;
  let activeSection = pageSections[0];

  pageSections.forEach((section) => {
    if (section.getBoundingClientRect().top + window.scrollY <= scrollPosition) {
      activeSection = section;
    }
  });

  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${activeSection.id}`;
    link.classList.toggle("is-active", isActive);

    if (isActive) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

window.addEventListener("scroll", updateActiveNavLink, { passive: true });
window.addEventListener("resize", updateActiveNavLink);
updateActiveNavLink();

const fadeElements = document.querySelectorAll(
  "main > section:not(#hero), #projects article, #education article"
);

if ("IntersectionObserver" in window) {
  const fadeObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  fadeElements.forEach((element) => {
    element.classList.add("fade-in");
    fadeObserver.observe(element);
  });
} else {
  fadeElements.forEach((element) => element.classList.add("is-visible"));
}

const typingText = document.querySelector("#typing-text");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (typingText && !reducedMotion) {
  const roles = ["Full Stack Developer", "MERN Developer", "Problem Solver"];
  let roleIndex = 0;
  let characterIndex = roles[0].length;
  let isDeleting = false;

  function typeNextCharacter() {
    const currentRole = roles[roleIndex];
    characterIndex += isDeleting ? -1 : 1;
    typingText.textContent = currentRole.slice(0, characterIndex);

    let delay = isDeleting ? 55 : 95;

    if (!isDeleting && characterIndex === currentRole.length) {
      isDeleting = true;
      delay = 1200;
    } else if (isDeleting && characterIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 300;
    }

    window.setTimeout(typeNextCharacter, delay);
  }

  window.setTimeout(typeNextCharacter, 1200);
}

const themeToggle = document.querySelector(".theme-toggle");

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;

  if (themeToggle) {
    const isDark = theme === "dark";
    themeToggle.textContent = isDark ? "Light mode" : "Dark mode";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
  }
}

let savedTheme;

try {
  savedTheme = window.localStorage.getItem("portfolio-theme");
} catch (error) {
  console.error("Unable to read the saved theme from local storage.", error);
}

applyTheme(savedTheme === "dark" ? "dark" : "light");

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);

    try {
      window.localStorage.setItem("portfolio-theme", nextTheme);
    } catch (error) {
      console.error("Unable to save the selected theme to local storage.", error);
    }
  });
}

const contactForm = document.querySelector("#contact-form");

if (contactForm) {
  const nameField = contactForm.elements.namedItem("name");
  const emailField = contactForm.elements.namedItem("email");
  const messageField = contactForm.elements.namedItem("message");
  const formStatus = document.querySelector("#form-status");
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const fields = [nameField, emailField, messageField];

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    nameField.setCustomValidity(nameField.value.trim() ? "" : "Please enter your name.");
    emailField.setCustomValidity(
      !emailField.value.trim()
        ? "Please enter your email address."
        : emailField.validity.typeMismatch
          ? "Please enter a valid email address."
          : ""
    );
    messageField.setCustomValidity(messageField.value.trim() ? "" : "Please enter a message.");

    if (!contactForm.reportValidity()) {
      return;
    }

    if (contactForm.action.includes("YOUR_FORM_ID")) {
      formStatus.dataset.state = "error";
      formStatus.textContent = "Formspree is not configured yet. Replace YOUR_FORM_ID in the form action with your Formspree form ID.";
      return;
    }

    submitButton.disabled = true;
    formStatus.dataset.state = "info";
    formStatus.textContent = "Sending your message...";

    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
        headers: {
          Accept: "application/json"
        }
      });

      if (!response.ok) {
        throw new Error(`Formspree returned HTTP ${response.status}.`);
      }

      formStatus.dataset.state = "success";
      formStatus.textContent = `Thanks, ${nameField.value.trim()}! Your message has been sent.`;
      contactForm.reset();
    } catch (error) {
      console.error("Unable to submit the contact form to Formspree.", error);
      formStatus.dataset.state = "error";
      formStatus.textContent = `Unable to send your message. ${error.message} Please try again later.`;
    } finally {
      submitButton.disabled = false;
    }
  });

  fields.forEach((field) => {
    field.addEventListener("input", () => {
      field.setCustomValidity("");
      formStatus.textContent = "";
      delete formStatus.dataset.state;
    });
  });
}
