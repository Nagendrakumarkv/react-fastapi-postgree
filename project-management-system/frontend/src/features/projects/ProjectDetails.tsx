import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { projectService } from '../../services/api/project.service';
import { getApiErrorMessage } from '../../services/api/api-error';

import type { Project } from './types/project.types';

function ProjectDetails() {
  const { projectId } = useParams<{ projectId: string }>();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!projectId) {
      setError('Project ID is missing.');
      setLoading(false);
      return;
    }

    async function fetchProject() {
      try {
        setLoading(true);
        setError('');

        const data = await projectService.getById(projectId);
        setProject(data);
      } catch (err: unknown) {
        setError(getApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }

    void fetchProject();
  }, [projectId]);

  if (loading) {
    return <p>Loading project details...</p>;
  }

  if (error) {
    return <p className="api-error" role="alert">{error}</p>;
  }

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