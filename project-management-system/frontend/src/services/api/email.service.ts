import { apiClient } from './http';

export interface EmailJobResponse {
  message: string;
  taskId: string;
}

export const emailService = {
  async sendTestEmail(): Promise<EmailJobResponse> {
    const response = await apiClient.post<EmailJobResponse>(
      '/email/test'
    );

    return response.data;
  },
};