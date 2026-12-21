import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get(
    'http://localhost:8000/api/v1/tasks',
    () => {
      return HttpResponse.json({
        items: [
          {
            id: 'task-1',
            title: 'Complete dashboard',
            status: 'In Progress',
            createdAt: '2026-12-21T09:00:00Z',
          },
        ],
        total: 1,
        page: 1,
        pageSize: 10,
        totalPages: 1,
      });
    }
  ),
];