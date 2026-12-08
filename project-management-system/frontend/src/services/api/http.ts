import axios, {
  type InternalAxiosRequestConfig
} from 'axios';

import { tokenManager } from './token-manager';
import { refreshAccessToken } from './refresh-client';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Attach the access token to outgoing requests.
apiClient.interceptors.request.use((config) => {
  const token = tokenManager.getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Handle expired access tokens.
apiClient.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config as RetryConfig | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes('/auth/')
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const authResponse = await refreshAccessToken();

      tokenManager.setAccessToken(authResponse.access_token);

      originalRequest.headers.Authorization =
        `Bearer ${authResponse.access_token}`;

      return apiClient(originalRequest);
    } catch (refreshError) {
      tokenManager.clearAccessToken();

      window.dispatchEvent(
        new Event('auth:session-expired')
      );

      return Promise.reject(refreshError);
    }
  }
);

export default apiClient;