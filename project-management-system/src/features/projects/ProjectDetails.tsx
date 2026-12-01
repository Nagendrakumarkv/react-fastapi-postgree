import { Link, useParams } from 'react-router-dom';

function ProjectDetails() {
  const { projectId } = useParams<{ projectId: string }>();

  return (
    <section>
      <Link to="/projects">← Back to Projects</Link>

      <h2>Project Details</h2>

      <p>
        Project ID: <strong>{projectId}</strong>
      </p>

      <p>
        Detailed project information will be loaded here.
      </p>
    </section>
  );
}

export default ProjectDetails;