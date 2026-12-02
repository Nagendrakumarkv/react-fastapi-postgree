import { Link, useParams } from 'react-router-dom';

import { useProject } from '../../hooks/queries/useProjects';
import { getApiErrorMessage } from '../../services/api/api-error';

function ProjectDetails() {
  const { projectId = '' } = useParams();

  const projectQuery = useProject(projectId);

  if (projectQuery.isLoading) {
    return <p>Loading project details...</p>;
  }

  if (projectQuery.isError) {
    return (
      <p className="api-error" role="alert">
        {getApiErrorMessage(projectQuery.error)}
      </p>
    );
  }

  const project = projectQuery.data;

  if (!project) {
    return <p>Project not found.</p>;
  }

  return (
    <section>
      <Link to="/projects">← Back to Projects</Link>

      <h2>{project.projectName}</h2>
      <p>{project.description}</p>
      <p>Priority: {project.priority}</p>
      <p>Manager: {project.managerId}</p>
      <p>Start date: {project.startDate}</p>
      <p>End date: {project.endDate}</p>
    </section>
  );
}

export default ProjectDetails;