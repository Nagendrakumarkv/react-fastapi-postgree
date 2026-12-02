import axios from 'axios';

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail;

    if (typeof detail === 'string') {
      return detail;
    }

    if (Array.isArray(detail) && detail.length > 0) {
      return detail
        .map((item: { msg?: string }) => item.msg ?? 'Invalid input')
        .join(', ');
    }

    if (error.code === 'ECONNABORTED') {
      return 'The request timed out. Please try again.';
    }

    if (!error.response) {
      return 'Unable to connect to the server. Check your connection.';
    }

    return error.response.status >= 500
      ? 'A server error occurred. Please try again later.'
      : 'The request could not be completed.';
  }

  return 'An unexpected error occurred.';
}