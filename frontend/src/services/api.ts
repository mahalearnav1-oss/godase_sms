import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { ApiResponse, HealthCheckData } from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: Attach JWT token if available in localStorage
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('sms_auth_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Standardize errors and handle 401 unauthenticated
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // If token expired or invalid, notify and clean up stored credentials
      const hadToken = Boolean(localStorage.getItem('sms_auth_token'));
      if (hadToken) {
        localStorage.removeItem('sms_auth_token');
        localStorage.removeItem('sms_auth_user');
        window.dispatchEvent(new Event('auth:unauthorized'));
      }
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred';
    return Promise.reject(new Error(message));
  }
);

export const healthService = {
  getHealth: async (): Promise<ApiResponse<HealthCheckData>> => {
    const response = await apiClient.get<ApiResponse<HealthCheckData>>('/health');
    return response.data;
  },
};

export default apiClient;
