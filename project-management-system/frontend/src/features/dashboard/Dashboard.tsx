import { useMemo } from 'react';

import { useProjects } from '../../hooks/queries/useProjects';
import { useTasks } from '../../hooks/queries/useTasks';

import type { TaskFilters } from '../../services/api/task.service';

function Dashboard() {
  const taskFilters: TaskFilters = {
    page: 1,
    pageSize: 100,
    search: '',
    status: 'All'
  };

  const {
    data: projects = [],
    isLoading: projectsLoading,
    isError: projectsError
  } = useProjects();

  const {
    data: taskResponse,
    isLoading: tasksLoading,
    isError: tasksError
  } = useTasks(taskFilters);

  const tasks = taskResponse?.items ?? [];

  const stats = useMemo(() => {
    return {
      totalProjects: projects.length,
      totalTasks: taskResponse?.total ?? 0,
      pendingTasks: tasks.filter(
        (task) => task.status === 'Pending'
      ).length,
      inProgressTasks: tasks.filter(
        (task) => task.status === 'In Progress'
      ).length,
      completedTasks: tasks.filter(
        (task) => task.status === 'Completed'
      ).length
    };
  }, [projects, tasks, taskResponse?.total]);

  if (projectsLoading || tasksLoading) {
    return <p>Loading dashboard...</p>;
  }

  if (projectsError || tasksError) {
    return (
      <p className="api-error" role="alert">
        Unable to load dashboard data. Please try again.
      </p>
    );
  }

  return (
    <section className="dashboard">
      <div className="dashboard-heading">
        <h2>Dashboard</h2>
        <p>Welcome to your Project Management Workspace.</p>
      </div>

      <div className="stats-grid">
        <article className="stat-card">
          <h3>Total Projects</h3>
          <p>{stats.totalProjects}</p>
        </article>

        <article className="stat-card">
          <h3>Total Tasks</h3>
          <p>{stats.totalTasks}</p>
        </article>

        <article className="stat-card">
          <h3>Pending Tasks</h3>
          <p>{stats.pendingTasks}</p>
        </article>

        <article className="stat-card">
          <h3>In Progress</h3>
          <p>{stats.inProgressTasks}</p>
        </article>

        <article className="stat-card">
          <h3>Completed Tasks</h3>
          <p>{stats.completedTasks}</p>
        </article>
      </div>

      <div className="dashboard-section">
        <h3>Recent Projects</h3>

        {projects.length === 0 ? (
          <p>No projects available.</p>
        ) : (
          projects.slice(0, 5).map((project) => (
            <article className="dashboard-item" key={project.id}>
              <strong>{project.projectName}</strong>
              <span>{project.priority}</span>
            </article>
          ))
        )}
      </div>

      <div className="dashboard-section">
        <h3>Recent Tasks</h3>

        {tasks.length === 0 ? (
          <p>No tasks available.</p>
        ) : (
          tasks.slice(0, 5).map((task) => (
            <article className="dashboard-item" key={task.id}>
              <strong>{task.title}</strong>
              <span>{task.status}</span>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default Dashboard;