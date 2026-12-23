import { apiClient } from './client';
import type { Notification, PagedResponse } from '../types';

export const notificationsApi = {
  list: (page = 0, size = 20) =>
    apiClient.get<PagedResponse<Notification>>('/notifications', { params: { page, size } }),

  getUnreadCount: () =>
    apiClient.get<{ unreadCount: number }>('/notifications/unread-count'),

  markRead: (id: string) =>
    apiClient.patch<Notification>(`/notifications/${id}/read`),

  markAllRead: () =>
    apiClient.patch<{ updated: number }>('/notifications/read-all'),
};
