import {
  useMutation,
  useQuery,
  useQueryClient
} from '@tanstack/react-query';

import {
  taskService,
  type TaskFilters
} from '../../services/api/task.service';

import { queryKeys } from '../../services/api/query-keys';

import type { Task, TaskStatus } from '../../types/task';

export function useTasks(filters: TaskFilters) {
  return useQuery({
    queryKey: queryKeys.tasks.list(filters),
    queryFn: () => taskService.getAll(filters),
    placeholderData: (previousData) => previousData
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: taskService.create,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.all
      });
    }
  });
}

export function useUpdateTaskStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status
    }: {
      id: string;
      status: TaskStatus;
    }) => taskService.updateStatus(id, status),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.all
      });
    }
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => taskService.delete(id),

    onMutate: async (id) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.tasks.all
      });

      const previousQueries = queryClient.getQueriesData({
        queryKey: queryKeys.tasks.lists()
      });

      queryClient.setQueriesData(
        { queryKey: queryKeys.tasks.lists() },
        (oldData) => {
          if (!oldData || typeof oldData !== 'object') {
            return oldData;
          }

          const data = oldData as {
            items: Task[];
            total: number;
            page: number;
            pageSize: number;
            totalPages: number;
          };

          return {
            ...data,
            items: data.items.filter((task) => task.id !== id),
            total: Math.max(0, data.total - 1)
          };
        }
      );

      return { previousQueries };
    },

    onError: (_error, _id, context) => {
      context?.previousQueries.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.all
      });
    }
  });
}