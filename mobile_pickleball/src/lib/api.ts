import { create, isAxiosError, type InternalAxiosRequestConfig } from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { authStorage } from './auth-storage';

const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
const metroHost = Constants.expoConfig?.hostUri?.split(':')[0];
const localFallback = Platform.OS === 'android' ? 'http://10.0.2.2:3001' : 'http://localhost:3001';

export const API_BASE_URL = configuredUrl || (metroHost ? `http://${metroHost}:3001` : localFallback);

export const api = create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'x-client-platform': 'mobile',
  },
});

const refreshClient = create({ timeout: 12000 });

api.interceptors.request.use(async (config) => {
  const token = await authStorage.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

interface RetryableRequest extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config as RetryableRequest | undefined;
    const isAuthEndpoint = request?.url?.includes('/api/users/login') || request?.url?.includes('/api/users/refresh-token');

    if (error.response?.status === 401 && request && !request._retry && !isAuthEndpoint) {
      request._retry = true;
      const refreshToken = await authStorage.getRefreshToken();

      if (refreshToken) {
        try {
          const response = await refreshClient.post<{ accessToken: string; refreshToken?: string }>(
            `${API_BASE_URL}/api/users/refresh-token`,
            { refreshToken },
            { headers: { 'x-client-platform': 'mobile' }, timeout: 12000 },
          );
          await authStorage.saveTokens(response.data.accessToken, response.data.refreshToken);
          request.headers.Authorization = `Bearer ${response.data.accessToken}`;
          return api(request);
        } catch {
          await authStorage.clear();
        }
      }
    }

    return Promise.reject(error);
  },
);

export const getApiError = (error: unknown, fallback: string) => {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === 'string' && message.trim()) return message;
    if (error.code === 'ECONNABORTED') return 'Máy chủ phản hồi quá chậm. Vui lòng thử lại.';
    if (!error.response) return `Không thể kết nối máy chủ tại ${API_BASE_URL}`;
    return error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
};
