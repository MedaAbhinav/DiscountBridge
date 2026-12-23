import { apiClient } from './client';
import type { AuthTokens, User, LoginRequest, RegisterRequest, GoogleAuthRequest } from '../types';

interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

export const authApi = {
  register: (data: RegisterRequest) =>
    apiClient.post<AuthResponse>('/auth/register', data),

  login: (data: LoginRequest) =>
    apiClient.post<AuthResponse>('/auth/login', data),

  googleAuth: (data: GoogleAuthRequest) =>
    apiClient.post<AuthResponse>('/auth/google', data),

  refresh: (refreshToken: string) =>
    apiClient.post<{ accessToken: string }>('/auth/refresh', { refreshToken }),

  logout: (refreshToken: string) =>
    apiClient.post('/auth/logout', { refreshToken }),

  forgotPassword: (email: string) =>
    apiClient.post('/auth/forgot-password', { email }),

  resetPassword: (token: string, newPassword: string) =>
    apiClient.post('/auth/reset-password', { token, newPassword }),

  verifyEmail: (token: string) =>
    apiClient.get(`/auth/verify-email?token=${token}`),

  me: () =>
    apiClient.get<User>('/auth/me'),

  completeOnboarding: (data: { hasCard: boolean }) =>
    apiClient.post<User>('/auth/complete-onboarding', data),

  updateProfile: (data: { fullName: string; mobileNumber: string }) =>
    apiClient.put<User>('/auth/profile', data),
};
