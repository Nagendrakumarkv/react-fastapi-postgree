import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { taskService } from '../../services/api/task.service';

import type {
  PaginatedTaskResponse,
  Task,
  TaskFilters,
  TaskStatus,
} from '../../types/task';

const TASKS_KEY = ['tasks'];

export function useTasks(filters: TaskFilters) {
  return useQuery({
    queryKey: [...TASKS_KEY, 'list', filters],
    queryFn: () => taskService.getTasks(filters),
    placeholderData: (previousData) => previousData,
  });
}

export function useUpdateTaskStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      status,
    }: {
      taskId: string;
      status: TaskStatus;
    }) =>
      taskService.updateTaskStatus(taskId, { status }),

    onMutate: async ({ taskId, status }) => {
      await queryClient.cancelQueries({
        queryKey: [...TASKS_KEY, 'list'],
      });

      const previousQueries = queryClient.getQueriesData<
        PaginatedTaskResponse
      >({
        queryKey: [...TASKS_KEY, 'list'],
      });

      queryClient.setQueriesData<PaginatedTaskResponse>(
        {
          queryKey: [...TASKS_KEY, 'list'],
        },
        (oldData) => {
          if (!oldData) return oldData;

          return {
            ...oldData,
            items: oldData.items.map((task: Task) =>
              task.id === taskId
                ? { ...task, status }
                : task
            ),
          };
        }
      );

      return { previousQueries };
    },

    onError: (_error, _variables, context) => {
      context?.previousQueries.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: [...TASKS_KEY, 'list'],
      });
    },
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: taskService.createTask,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...TASKS_KEY, 'list'],
      });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: taskService.deleteTask,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...TASKS_KEY, 'list'],
      });
    },
  });
}