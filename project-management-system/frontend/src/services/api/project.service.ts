import apiClient from './http';

import type { Project } from '../../features/projects/types/project.types';
import type { ProjectFormValues } from '../../features/projects/schemas/project.schema';

const PROJECTS_URL = '/projects';

export const projectService = {
  async getAll(): Promise<Project[]> {
    const response = await apiClient.get<Project[]>(PROJECTS_URL);
    return response.data;
  },

  async getById(id: string): Promise<Project> {
    const response = await apiClient.get<Project>(
      `${PROJECTS_URL}/${id}`
    );

    return response.data;
  },

  async create(data: ProjectFormValues): Promise<Project> {
    const response = await apiClient.post<Project>(
      PROJECTS_URL,
      data
    );

    return response.data;
  },

  async update(
    id: string,
    data: ProjectFormValues
  ): Promise<Project> {
    const response = await apiClient.put<Project>(
      `${PROJECTS_URL}/${id}`,
      data
    );

    return response.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`${PROJECTS_URL}/${id}`);
  }
};