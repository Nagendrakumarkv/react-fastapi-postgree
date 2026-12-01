import { useState } from "react";
import { Link } from "react-router-dom";

import ProjectForm from "./components/ProjectForm";

import type { Project } from "./types/project.types";
import type { ProjectFormValues } from "./schemas/project.schema";

function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);

  function handleCreateProject(data: ProjectFormValues) {
    const newProject: Project = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };

    setProjects((previousProjects) => [newProject, ...previousProjects]);
  }

  return (
    <main className="projects-page">
      <div className="projects-heading">
        <h1>Project Management</h1>
        <p>Create and manage your organization projects.</p>
      </div>

      <section className="project-form-container">
        <h2>Create New Project</h2>

        <ProjectForm onCreateProject={handleCreateProject} />
      </section>

      {/* Project List */}

      <section className="created-projects">
        <div className="projects-list-heading">
          <h2>Created Projects</h2>
          <span>{projects.length} Projects</span>
        </div>

        {projects.length === 0 ? (
          <div className="empty-state">
            <h3>No projects created yet</h3>
            <p>Create your first project using the form above.</p>
          </div>
        ) : (
          <div className="projects-grid">
            {projects.map((project) => (
              <div className="project-card" key={project.id}>
                <h3>{project.projectName}</h3>

                <p>{project.description}</p>

                <p>Priority: {project.priority}</p>

                <Link to={`/projects/${project.id}`}>View Details</Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Projects;
