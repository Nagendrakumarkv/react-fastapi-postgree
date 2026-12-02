import apiClient from './http';

import type { Task, TaskStatus } from '../../types/task';

export interface CreateTaskRequest {
  title: string;
  status: TaskStatus;
}

export const taskService = {
  async getAll(): Promise<Task[]> {
    const response = await apiClient.get<Task[]>('/tasks');
    return response.data;
  },

  async create(data: CreateTaskRequest): Promise<Task> {
    const response = await apiClient.post<Task>('/tasks', data);
    return response.data;
  },

  async updateStatus(
    id: string,
    status: TaskStatus
  ): Promise<Task> {
    const response = await apiClient.patch<Task>(
      `/tasks/${id}`,
      { status }
    );

    return response.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/tasks/${id}`);
  }
};