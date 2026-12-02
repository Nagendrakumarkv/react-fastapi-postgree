import apiClient from './http';

import type { Task, TaskStatus } from '../../types/task';

export interface CreateTaskRequest {
  title: string;
  status: TaskStatus;
}

export interface TaskFilters {
  page: number;
  pageSize: number;
  search: string;
  status: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export const taskService = {
  async getAll(filters: TaskFilters): Promise<PaginatedResponse<Task>> {
    const response = await apiClient.get<PaginatedResponse<Task>>(
      '/tasks',
      {
        params: {
          page: filters.page,
          page_size: filters.pageSize,
          search: filters.search || undefined,
          status: filters.status === 'All' ? undefined : filters.status
        }
      }
    );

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