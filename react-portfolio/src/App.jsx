import { useEffect } from "react";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import About from "./components/About.jsx";
import Skills from "./components/Skills.jsx";
import Projects from "./components/Projects.jsx";
import Education from "./components/Education.jsx";
import Contact from "./components/Contact.jsx";
import Footer from "./components/Footer.jsx";
import {
  emailJsConfig,
  education,
  profile,
  projects,
  resumeUrl,
  skills,
  socialLinks,
} from "./data/portfolioData.js";

function App() {
  useEffect(() => {
    const revealElements = document.querySelectorAll("main > section[data-reveal]");

    if (!("IntersectionObserver" in window)) {
      revealElements.forEach((element) => element.setAttribute("data-visible", "true"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-visible", "true");
            currentObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    revealElements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Navbar />
      <main>
        <Hero
          profile={profile}
          resumeUrl={resumeUrl}
        />
        <About text={profile.about} />
        <Skills groups={skills} />
        <Projects projects={projects} />
        <Education education={education} />
        <Contact
          socialLinks={socialLinks}
          emailJsConfig={emailJsConfig}
        />
      </main>
      <Footer name={profile.name} />
    </>
  );
}

export default App;
