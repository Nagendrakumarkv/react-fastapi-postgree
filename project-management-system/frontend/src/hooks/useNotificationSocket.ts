import { useEffect, useState } from 'react';

import { useQueryClient } from '@tanstack/react-query';

import {
  notificationKeys,
} from './queries/useNotifications';

import type {
  Notification,
  WebSocketNotificationMessage,
} from '../types/notification';

type ConnectionStatus =
  | 'connecting'
  | 'connected'
  | 'disconnected';

const SOCKET_URL =
  import.meta.env.VITE_WS_BASE_URL ||
  'ws://localhost:8000';

export function useNotificationSocket(
  accessToken: string | null
) {
  const queryClient = useQueryClient();

  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>('disconnected');

  useEffect(() => {
    if (!accessToken) {
      setConnectionStatus('disconnected');
      return;
    }

    let socket: WebSocket | null = null;
    let reconnectTimer: number | undefined;
    let retryCount = 0;
    let disposed = false;

    function connect() {
      if (disposed) return;

      setConnectionStatus('connecting');

      socket = new WebSocket(
        `${SOCKET_URL}/ws/notifications`
      );

      socket.onopen = () => {
        retryCount = 0;

        socket?.send(
          JSON.stringify({
            type: 'authenticate',
            token: accessToken,
          })
        );
      };

      socket.onmessage = (event: MessageEvent<string>) => {
        try {
          const message = JSON.parse(event.data);

          if (message.type === 'connected') {
            setConnectionStatus('connected');
            return;
          }

          if (message.type === 'notification') {
            const notificationMessage =
              message as WebSocketNotificationMessage;

            const notification: Notification =
              notificationMessage.data;

            queryClient.setQueryData<Notification[]>(
              notificationKeys.list(),
              (oldData = []) => {
                const alreadyExists = oldData.some(
                  (item) => item.id === notification.id
                );

                if (alreadyExists) return oldData;

                return [
                  notification,
                  ...oldData,
                ].slice(0, 50);
              }
            );

            queryClient.setQueryData<number>(
              notificationKeys.unreadCount(),
              (oldCount = 0) => oldCount + 1
            );
          }
        } catch {
          // Ignore invalid WebSocket messages.
        }
      };

      socket.onerror = () => {
        socket?.close();
      };

      socket.onclose = () => {
        setConnectionStatus('disconnected');

        if (disposed) return;

        const delay = Math.min(
          1000 * 2 ** retryCount,
          30_000
        );

        retryCount += 1;

        reconnectTimer = window.setTimeout(
          connect,
          delay
        );
      };
    }

    connect();

    return () => {
      disposed = true;

      if (reconnectTimer !== undefined) {
        window.clearTimeout(reconnectTimer);
      }

      socket?.close();
    };
  }, [accessToken, queryClient]);

  return {
    connectionStatus,
  };
}