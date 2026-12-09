export type TaskStatus =
  | 'Pending'
  | 'In Progress'
  | 'Completed';

export type TaskSortField =
  | 'title'
  | 'status'
  | 'created_at';

export type SortOrder = 'asc' | 'desc';

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  createdAt: string;
}

export interface TaskFilters {
  page: number;
  pageSize: number;
  search: string;
  status: TaskStatus | 'All';
  sortBy: TaskSortField;
  sortOrder: SortOrder;
}

export interface PaginatedTaskResponse {
  items: Task[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface TaskCreateRequest {
  title: string;
}

export interface TaskStatusUpdateRequest {
  status: TaskStatus;
}