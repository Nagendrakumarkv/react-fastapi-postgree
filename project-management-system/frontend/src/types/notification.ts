export type NotificationType =
  | 'task_status_changed'
  | 'attachment_uploaded'
  | 'task_assigned';

export interface Notification {
  id: string;
  userId: string;
  actorId: string | null;
  taskId: string | null;
  notificationType: NotificationType | string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface WebSocketNotificationMessage {
  type: 'notification';
  data: Notification;
}

export interface WebSocketConnectionMessage {
  type: 'connected' | 'pong';
  message?: string;
}