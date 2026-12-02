import type { Project } from '../../features/projects/types/project.types';
import type { Task } from '../../types/task';

export type ProjectListResponse = Project[];

export type TaskListResponse = Task[];

export interface ApiErrorResponse {
  detail?: string | {
    msg?: string;
    message?: string;
  }[];
}