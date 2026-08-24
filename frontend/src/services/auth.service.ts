import apiClient from './api';
import { ApiResponse } from '../types/api';
import { User, LoginCredentials, AuthData } from '../types/auth';

export const authService = {
  /**
   * Log in user with email & password
   */
  login: async (credentials: LoginCredentials): Promise<AuthData> => {
    const response = await apiClient.post<ApiResponse<AuthData>>(
      '/auth/login',
      credentials
    );
    if (!response.data.data) {
      throw new Error(response.data.message || 'Login failed');
    }
    return response.data.data;
  },

  /**
   * Retrieve current authenticated user profile
   */
  getCurrentUser: async (): Promise<User> => {
    const response = await apiClient.get<ApiResponse<{ user: User }>>(
      '/auth/me'
    );
    if (!response.data.data?.user) {
      throw new Error('Failed to retrieve user profile');
    }
    return response.data.data.user;
  },
};

export default authService;
