import { Link } from 'react-router-dom';

import ProjectForm from './components/ProjectForm';

import {
  useCreateProject,
  useDeleteProject,
  useProjects
} from '../../hooks/queries/useProjects';

import { getApiErrorMessage } from '../../services/api/api-error';
import type { ProjectFormValues } from './schemas/project.schema';

function Projects() {
  const projectsQuery = useProjects();
  const createMutation = useCreateProject();
  const deleteMutation = useDeleteProject();

  async function handleCreateProject(data: ProjectFormValues) {
    try {
      await createMutation.mutateAsync(data);
    } catch {
      // The form can display the submission error.
      throw new Error('Unable to create project. Please try again.');
    }
  }

  async function handleDeleteProject(id: string) {
    try {
      await deleteMutation.mutateAsync(id);
    } catch {
      // Keep the page usable and report the failure.
      window.alert('Unable to delete project. Please try again.');
    }
  }

  if (projectsQuery.isLoading) {
    return <p>Loading projects...</p>;
  }

  if (projectsQuery.isError) {
    return (
      <p className="api-error" role="alert">
        {getApiErrorMessage(projectsQuery.error)}
      </p>
    );
  }

  const projects = projectsQuery.data ?? [];

  return (
    <section>
      <h2>Projects</h2>

      {createMutation.isError && (
        <p className="api-error" role="alert">
          {getApiErrorMessage(createMutation.error)}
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
                  disabled={deleteMutation.isPending}
                  onClick={() => void handleDeleteProject(project.id)}
                >
                  {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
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