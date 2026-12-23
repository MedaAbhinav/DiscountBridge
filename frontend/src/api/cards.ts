import { apiClient } from './client';
import type {
  Bank,
  Card,
  CardPayload,
  CardSearchItem,
  CardSearchParams,
  PagedResponse,
} from '../types';

export const cardsApi = {
  getBanks: () =>
    apiClient.get<Bank[]>('/banks'),

  getMyCards: (page = 0, size = 20) =>
    apiClient.get<PagedResponse<Card>>('/cards/my', { params: { page, size } }),

  createCard: (data: CardPayload) =>
    apiClient.post<Card>('/cards', data),

  updateCard: (id: string, data: CardPayload) =>
    apiClient.put<Card>(`/cards/${id}`, data),

  deleteCard: (id: string) =>
    apiClient.delete(`/cards/${id}`),

  toggleAvailability: (id: string, isAvailable: boolean) =>
    apiClient.patch<Card>(`/cards/${id}/availability`, { isAvailable }),

  searchCards: (params: CardSearchParams) => {
    const cleanParams: Record<string, string | number | boolean> = {};
    if (params.bank) cleanParams.bank = params.bank;
    if (params.variant) cleanParams.variant = params.variant;
    if (params.platform) cleanParams.platform = params.platform;
    if (params.category) cleanParams.category = params.category;
    if (params.available !== undefined) cleanParams.available = params.available;
    if (params.minLimit !== undefined) cleanParams.minLimit = params.minLimit;
    if (params.maxLimit !== undefined) cleanParams.maxLimit = params.maxLimit;
    cleanParams.page = params.page ?? 0;
    cleanParams.size = params.size ?? 12;
    return apiClient.get<PagedResponse<CardSearchItem>>('/cards/search', { params: cleanParams });
  },
};
