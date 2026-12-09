import apiClient from './http';

import type {
  PaginatedTaskResponse,
  Task,
  TaskCreateRequest,
  TaskFilters,
  TaskStatusUpdateRequest,
} from '../../types/task';

export const taskService = {
  async getTasks(
    filters: TaskFilters
  ): Promise<PaginatedTaskResponse> {
    const response = await apiClient.get<PaginatedTaskResponse>(
      '/tasks',
      {
        params: {
          page: filters.page,
          page_size: filters.pageSize,
          search: filters.search || undefined,
          status: filters.status === 'All'
            ? undefined
            : filters.status,
          sort_by: filters.sortBy,
          sort_order: filters.sortOrder,
        },
      }
    );

    return response.data;
  },

  async createTask(data: TaskCreateRequest): Promise<Task> {
    const response = await apiClient.post<Task>(
      '/tasks',
      data
    );

    return response.data;
  },

  async updateTaskStatus(
    taskId: string,
    data: TaskStatusUpdateRequest
  ): Promise<Task> {
    const response = await apiClient.patch<Task>(
      `/tasks/${taskId}`,
      data
    );

    return response.data;
  },

  async deleteTask(taskId: string): Promise<void> {
    await apiClient.delete(`/tasks/${taskId}`);
  },
};