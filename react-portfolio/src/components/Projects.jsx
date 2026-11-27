import ProjectCard from "./ProjectCard.jsx";
import styles from "./Section.module.css";

function Projects({ projects }) {
  return (
    <section id="projects" className={styles.section} data-reveal aria-labelledby="projects-heading">
      <h2 id="projects-heading" className={styles.sectionTitle}>Projects</h2>
      <div className={styles.projectList}>
        {projects.map((project) => (
          <ProjectCard project={project} key={project.title} />
        ))}
      </div>
    </section>
  );
}

export default Projects;
