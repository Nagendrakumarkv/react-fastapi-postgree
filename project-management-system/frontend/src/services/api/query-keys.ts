export const queryKeys = {
  projects: {
    all: ['projects'] as const,
    lists: () => [...queryKeys.projects.all, 'list'] as const,
    detail: (id: string) =>
      [...queryKeys.projects.all, 'detail', id] as const
  },

  tasks: {
    all: ['tasks'] as const,
    lists: () => [...queryKeys.tasks.all, 'list'] as const,
    list: (filters: {
      page: number;
      pageSize: number;
      search: string;
      status: string;
    }) => [...queryKeys.tasks.lists(), filters] as const
  }
};