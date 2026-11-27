import styles from "./Section.module.css";

function About({ text }) {
  return (
    <section id="about" className={styles.section} data-reveal aria-labelledby="about-heading">
      <h2 id="about-heading" className={styles.sectionTitle}>About Me</h2>
      <p className={styles.aboutCopy}>{text}</p>
    </section>
  );
}

export default About;
