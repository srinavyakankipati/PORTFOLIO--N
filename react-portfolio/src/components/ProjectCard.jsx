import styles from "./ProjectCard.module.css";

function ProjectCard({ project }) {
  return (
    <article className={styles.card}>
      <h3>{project.title}</h3>
      <p>
        <time dateTime={project.dateTime}>{project.dateLabel}</time> · {project.role}
      </p>
      <p>{project.description}</p>
      <p>
        <strong>Tech:</strong> {project.technologies.join(", ")}
      </p>
      <div className={styles.actions}>
        {project.demoUrl ? (
          <a href={project.demoUrl} target="_blank" rel="noreferrer">
            Live Demo
          </a>
        ) : (
          <button type="button" disabled>
            Live Demo coming soon
          </button>
        )}
        <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
          View on GitHub
        </a>
      </div>
    </article>
  );
}

export default ProjectCard;
