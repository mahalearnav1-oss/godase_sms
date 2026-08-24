import { useState, useEffect, useCallback } from 'react';
import { healthService } from '../services/api';
import { ApiResponse, HealthCheckData } from '../types/api';

export interface UseHealthCheckReturn {
  data: ApiResponse<HealthCheckData> | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useHealthCheck = (): UseHealthCheckReturn => {
  const [data, setData] = useState<ApiResponse<HealthCheckData> | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await healthService.getHealth();
      setData(response);
    } catch (err: any) {
      setError(err?.message || 'Failed to connect to backend server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth();
  }, [fetchHealth]);

  return { data, loading, error, refetch: fetchHealth };
};
