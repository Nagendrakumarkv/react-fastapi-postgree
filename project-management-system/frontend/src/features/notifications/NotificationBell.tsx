import { useState } from 'react';

import { useAuth } from '../auth/context/AuthContext';

import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotificationCount,
} from '../../hooks/queries/useNotifications';

import { useNotificationSocket } from '../../hooks/useNotificationSocket';

import type { Notification } from '../../types/notification';

import './notifications.css';

function formatNotificationDate(date: string): string {
  return new Date(date).toLocaleString();
}

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);

  const { accessToken } = useAuth();

  const { connectionStatus } =
    useNotificationSocket(accessToken);

  const {
    data: notifications = [],
    isLoading,
  } = useNotifications();

  const { data: unreadCount = 0 } =
    useUnreadNotificationCount();

  const markReadMutation = useMarkNotificationRead();
  const markAllMutation = useMarkAllNotificationsRead();

  function handleNotificationClick(
    notification: Notification
  ) {
    if (!notification.isRead) {
      markReadMutation.mutate(notification.id);
    }
  }

  function handleMarkAllRead() {
    markAllMutation.mutate();
  }

  return (
    <div className="notification-container">
      <button
        type="button"
        className="notification-bell"
        aria-label="Open notifications"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span className="notification-bell-icon">
          🔔
        </span>

        {unreadCount > 0 && (
          <span className="notification-badge">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-dropdown-header">
            <div>
              <h3>Notifications</h3>

              <span
                className={`connection-status ${connectionStatus}`}
              >
                <span className="connection-dot" />
                {connectionStatus}
              </span>
            </div>

            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={
                unreadCount === 0 ||
                markAllMutation.isPending
              }
            >
              Mark all read
            </button>
          </div>

          <div className="notification-list">
            {isLoading && (
              <p className="notification-empty">
                Loading notifications...
              </p>
            )}

            {!isLoading && notifications.length === 0 && (
              <p className="notification-empty">
                No notifications yet.
              </p>
            )}

            {notifications.map((notification) => (
              <button
                type="button"
                key={notification.id}
                className={`notification-item ${
                  notification.isRead ? 'read' : 'unread'
                }`}
                onClick={() =>
                  handleNotificationClick(notification)
                }
              >
                <span className="notification-item-icon">
                  {notification.notificationType ===
                  'task_status_changed'
                    ? '✓'
                    : '🔔'}
                </span>

                <span className="notification-item-content">
                  <strong>{notification.title}</strong>

                  <span>{notification.message}</span>

                  <small>
                    {formatNotificationDate(
                      notification.createdAt
                    )}
                  </small>
                </span>

                {!notification.isRead && (
                  <span className="notification-unread-dot" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}