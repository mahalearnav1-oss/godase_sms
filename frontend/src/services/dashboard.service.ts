import apiClient from './api';
import { ApiResponse } from '../types/api';
import { AdminDashboardStats } from '../types/dashboard';

export const dashboardService = {
  /**
   * Fetch admin summary statistics
   */
  getAdminStats: async (): Promise<AdminDashboardStats> => {
    const response = await apiClient.get<ApiResponse<AdminDashboardStats>>(
      '/dashboard/admin'
    );
    if (!response.data.data) {
      throw new Error(response.data.message || 'Failed to fetch dashboard statistics');
    }
    return response.data.data;
  },
};

export default dashboardService;
