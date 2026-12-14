import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { attachmentService } from '../../services/api/attachment.service';

const ATTACHMENTS_KEY = ['attachments'];

export function useAttachments(taskId: string | null) {
  return useQuery({
    queryKey: [...ATTACHMENTS_KEY, taskId],
    queryFn: () => attachmentService.getAttachments(taskId!),
    enabled: Boolean(taskId),
  });
}

export function useUploadAttachment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      file,
    }: {
      taskId: string;
      file: File;
    }) => attachmentService.uploadAttachment(taskId, file),

    onSuccess: (_attachment, variables) => {
      queryClient.invalidateQueries({
        queryKey: [...ATTACHMENTS_KEY, variables.taskId],
      });
    },
  });
}

export function useDeleteAttachment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      attachmentId,
    }: {
      taskId: string;
      attachmentId: string;
    }) =>
      attachmentService.deleteAttachment(
        taskId,
        attachmentId
      ),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [...ATTACHMENTS_KEY, variables.taskId],
      });
    },
  });
}