import { apiClient } from './http';

import type { Notification } from '../../types/notification';

interface UnreadCountResponse {
  unreadCount: number;
}

export const notificationService = {
  async getNotifications(): Promise<Notification[]> {
    const response = await apiClient.get<Notification[]>(
      '/notifications'
    );

    return response.data;
  },

  async getUnreadCount(): Promise<number> {
    const response = await apiClient.get<UnreadCountResponse>(
      '/notifications/unread-count'
    );

    return response.data.unreadCount;
  },

  async markAsRead(notificationId: string): Promise<void> {
    await apiClient.patch(
      `/notifications/${notificationId}/read`
    );
  },

  async markAllAsRead(): Promise<void> {
    await apiClient.patch('/notifications/read-all');
  },
};