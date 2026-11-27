import styles from "./Section.module.css";

function Skills({ groups }) {
  return (
    <section id="skills" className={styles.section} data-reveal aria-labelledby="skills-heading">
      <h2 id="skills-heading" className={styles.sectionTitle}>Skills</h2>
      <ul className={styles.skillGroups}>
        {groups.map((group) => (
          <li className={styles.skillGroup} key={group.category}>
            <strong className={styles.skillCategory}>{group.category}:</strong>
            <span>{group.items.join(", ")}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Skills;
