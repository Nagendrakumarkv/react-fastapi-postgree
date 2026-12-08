import axios from 'axios';

import type { AuthResponse } from './auth.service';

const baseURL = import.meta.env.VITE_API_BASE_URL;

let refreshPromise: Promise<AuthResponse> | null = null;

export function refreshAccessToken(): Promise<AuthResponse> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post<AuthResponse>(
        `${baseURL}/auth/refresh`,
        {},
        { withCredentials: true }
      )
      .then((response) => response.data)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}