import useTypingEffect from "../hooks/useTypingEffect.js";
import styles from "./Hero.module.css";

function Hero({ profile, resumeUrl }) {
  const typedRole = useTypingEffect(profile.roles);

  return (
    <section id="hero" className={styles.hero} aria-labelledby="hero-heading">
      <p className={styles.greeting}>{profile.greeting}</p>
      <div className={styles.heroLayout}>
        <div className={styles.content}>
          <h1 id="hero-heading">{profile.name}</h1>
          <p className={styles.typing}>
            <span aria-hidden="true">{typedRole}</span>
            <span className={styles.cursor} aria-hidden="true">
              |
            </span>
            <span className={styles.visuallyHidden}>{profile.roles.join(", ")}</span>
          </p>
          <p className={styles.meta}>
            {profile.title} | {profile.fellowship} | {profile.location}
          </p>
          <p className={styles.status}>{profile.status}</p>
          <div className={styles.actions}>
            <a href="#projects">View My Work</a>
            <a href={resumeUrl} download>
              Download Resume
            </a>
            <a href={profile.linkedInUrl} target="_blank" rel="noopener noreferrer">
              Connect on LinkedIn
            </a>
          </div>
        </div>
        <div className={styles.portraitFrame}>
          {profile.portraitUrl ? (
            <img className={styles.portrait} src={profile.portraitUrl} alt={profile.name} />
          ) : (
            <div className={styles.portraitPlaceholder} role="img" aria-label="Profile photo placeholder">
              NS
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Hero;
