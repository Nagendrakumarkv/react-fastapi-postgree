import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import ProjectForm from './components/ProjectForm';
import { projectService } from '../../services/api/project.service';
import { getApiErrorMessage } from '../../services/api/api-error';

import type { Project } from './types/project.types';
import type { ProjectFormValues } from './schemas/project.schema';

function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const data = await projectService.getAll();

      setProjects(data);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  async function handleCreateProject(data: ProjectFormValues) {
    setError('');

    try {
      const createdProject = await projectService.create(data);

      setProjects((previous) => [createdProject, ...previous]);
    } catch (err: unknown) {
      const message = getApiErrorMessage(err);
      setError(message);

      // Let the form know that submission failed.
      throw err;
    }
  }

  async function handleDeleteProject(id: string) {
    try {
      setError('');

      await projectService.delete(id);

      setProjects((previous) =>
        previous.filter((project) => project.id !== id)
      );
    } catch (err: unknown) {
      setError(getApiErrorMessage(err));
    }
  }

  if (loading) {
    return <p>Loading projects...</p>;
  }

  return (
    <section>
      <h2>Projects</h2>

      {error && (
        <p className="api-error" role="alert">
          {error}
        </p>
      )}

      <ProjectForm onCreateProject={handleCreateProject} />

      <div className="projects-list">
        <h3>All Projects ({projects.length})</h3>

        {projects.length === 0 ? (
          <p>No projects found. Create your first project.</p>
        ) : (
          projects.map((project) => (
            <article className="project-card" key={project.id}>
              <h3>{project.projectName}</h3>

              <p>{project.description}</p>

              <p>Priority: {project.priority}</p>

              <p>Manager: {project.managerId}</p>

              <div className="project-actions">
                <Link to={`/projects/${project.id}`}>
                  View Details
                </Link>

                <button
                  type="button"
                  onClick={() => void handleDeleteProject(project.id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default Projects;