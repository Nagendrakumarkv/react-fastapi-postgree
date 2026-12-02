import {
  useMutation,
  useQuery,
  useQueryClient
} from '@tanstack/react-query';

import { projectService } from '../../services/api/project.service';
import { queryKeys } from '../../services/api/query-keys';

import type { Project } from '../../features/projects/types/project.types';
import type { ProjectFormValues } from '../../features/projects/schemas/project.schema';

export function useProjects() {
  return useQuery({
    queryKey: queryKeys.projects.lists(),
    queryFn: projectService.getAll
  });
}

export function useProject(id: string) {
  return useQuery({
    queryKey: queryKeys.projects.detail(id),
    queryFn: () => projectService.getById(id),
    enabled: Boolean(id)
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ProjectFormValues) =>
      projectService.create(data),

    onSuccess: (createdProject) => {
      queryClient.setQueryData<Project[]>(
        queryKeys.projects.lists(),
        (previous = []) => [createdProject, ...previous]
      );

      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.all
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.all
      });
    }
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => projectService.delete(id),

    onSuccess: (_, id) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.all
      });

      queryClient.removeQueries({
        queryKey: queryKeys.projects.detail(id)
      });
    }
  });
}