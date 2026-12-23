import { apiClient } from './client';
import type {
  CommissionBreakdown,
  CreateDiscountRequestPayload,
  DiscountRequest,
  PagedResponse,
} from '../types';

export const requestsApi = {
  previewBreakdown: (originalPrice: number, bankDiscount: number) =>
    apiClient.post<CommissionBreakdown>('/requests/preview', { originalPrice, bankDiscount }),

  createRequest: (data: CreateDiscountRequestPayload) =>
    apiClient.post<DiscountRequest>('/requests', data),

  getMyRequests: (page = 0, size = 20) =>
    apiClient.get<PagedResponse<DiscountRequest>>('/requests/my', { params: { page, size } }),

  getIncomingRequests: (page = 0, size = 20) =>
    apiClient.get<PagedResponse<DiscountRequest>>('/requests/incoming', { params: { page, size } }),

  getRequestById: (id: string) =>
    apiClient.get<DiscountRequest>(`/requests/${id}`),

  acceptRequest: (id: string) =>
    apiClient.post<DiscountRequest>(`/requests/${id}/accept`),

  declineRequest: (id: string) =>
    apiClient.post<DiscountRequest>(`/requests/${id}/decline`),

  cancelRequest: (id: string) =>
    apiClient.post<DiscountRequest>(`/requests/${id}/cancel`),
};
