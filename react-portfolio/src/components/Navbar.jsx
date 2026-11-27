import { useEffect, useRef, useState } from "react";
import { navigation, profile } from "../data/portfolioData.js";
import styles from "./Navbar.module.css";

function getSavedTheme() {
  try {
    return window.localStorage.getItem("portfolio-theme") === "dark" ? "dark" : "light";
  } catch (error) {
    console.error("Unable to read the saved theme from local storage.", error);
    return "light";
  }
}

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [theme, setTheme] = useState(getSavedTheme);
  const [activeSection, setActiveSection] = useState("hero");
  const menuButtonRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    try {
      window.localStorage.setItem("portfolio-theme", theme);
    } catch (error) {
      console.error("Unable to save the selected theme to local storage.", error);
    }
  }, [theme]);

  useEffect(() => {
    let frameId = 0;

    const updateActiveSection = () => {
      const sections = document.querySelectorAll("main > section[id]");
      const headerHeight = document.querySelector("header")?.offsetHeight ?? 0;
      const scrollPosition = window.scrollY + headerHeight + 24;
      let currentSection = sections[0]?.id ?? "hero";

      sections.forEach((section) => {
        if (section.getBoundingClientRect().top + window.scrollY <= scrollPosition) {
          currentSection = section.id;
        }
      });

      setActiveSection(currentSection);
    };

    const handleScroll = () => {
      window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const handleResize = () => {
      if (window.innerWidth > 600) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [isMenuOpen]);

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"));
  };

  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Main navigation">
        <a
          className={styles.brand}
          href="#hero"
          aria-label={`${profile.name}, home`}
          aria-current={activeSection === "hero" ? "location" : undefined}
        >
          {profile.name}
        </a>
        <div className={styles.navActions}>
          <button
            className={styles.themeToggle}
            type="button"
            aria-pressed={theme === "dark"}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            onClick={toggleTheme}
          >
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
          <button
            ref={menuButtonRef}
            className={styles.menuToggle}
            type="button"
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-controls="nav-menu"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>
        <ul
          id="nav-menu"
          className={`${styles.navList}${isMenuOpen ? ` ${styles.isOpen}` : ""}`}
        >
          {navigation.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className={
                  activeSection === item.href.slice(1) ? styles.isActive : undefined
                }
                aria-current={activeSection === item.href.slice(1) ? "location" : undefined}
                onClick={() => setIsMenuOpen(false)}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export default Navbar;
