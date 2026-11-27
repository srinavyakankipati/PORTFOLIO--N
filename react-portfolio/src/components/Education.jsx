import styles from "./Section.module.css";

function Education({ education }) {
  return (
    <section id="education" className={styles.section} data-reveal aria-labelledby="education-heading">
      <h2 id="education-heading" className={styles.sectionTitle}>Education</h2>
      <div className={styles.educationList}>
        {education.map((item) => (
          <article className={styles.educationCard} key={item.qualification}>
            <p className={styles.educationQualification}>{item.qualification}</p>
            <h3>{item.institution}</h3>
            <p>{item.location}</p>
            {item.detail && <p className={styles.educationDetail}>{item.detail}</p>}
          </article>
        ))}
      </div>
    </section>
  );
}

export default Education;
