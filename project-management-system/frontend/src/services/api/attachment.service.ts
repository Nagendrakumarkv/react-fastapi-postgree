import apiClient from './http';

import type { Attachment } from '../../types/attachment';

export const attachmentService = {
  async getAttachments(taskId: string): Promise<Attachment[]> {
    const response = await apiClient.get<Attachment[]>(
      `/tasks/${taskId}/attachments`
    );

    return response.data;
  },

  async uploadAttachment(
    taskId: string,
    file: File
  ): Promise<Attachment> {
    const formData = new FormData();

    formData.append('file', file);

    const response = await apiClient.post<Attachment>(
      `/tasks/${taskId}/attachments`,
      formData
    );

    return response.data;
  },

  async downloadAttachment(
    taskId: string,
    attachmentId: string
  ): Promise<Blob> {
    const response = await apiClient.get(
      `/tasks/${taskId}/attachments/${attachmentId}/download`,
      {
        responseType: 'blob',
      }
    );

    return response.data;
  },

  async deleteAttachment(
    taskId: string,
    attachmentId: string
  ): Promise<void> {
    await apiClient.delete(
      `/tasks/${taskId}/attachments/${attachmentId}`
    );
  },
};