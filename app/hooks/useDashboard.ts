'use client';

import { useState, useEffect, useCallback } from 'react';
import { DashboardData } from '@/app/types/api/dashboard';
import { ApiResponse } from '@/app/types/api/response';

interface UseDashboardReturn {
  data: DashboardData | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

const REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes

/**
 * Custom hook for fetching and managing dashboard data
 * Features:
 * - Auto-refresh every 5 minutes
 * - Loading and error states
 * - Automatic redirect on 401 (unauthorized)
 * - Manual refetch capability
 */
export function useDashboard(): UseDashboardReturn {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/backoffice';
      const response = await fetch(`${basePath}/api/analytics/dashboard`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Redirect to login on unauthorized
          const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/backoffice';
          window.location.href = `${basePath}/login`;
          return;
        }
        if (response.status === 403) {
          throw new Error('ไม่มีสิทธิ์เข้าถึงข้อมูลนี้');
        }
        throw new Error('ไม่สามารถโหลดข้อมูล Dashboard ได้');
      }

      const result: ApiResponse<DashboardData> = await response.json();
      setData(result.data);
    } catch (err) {
      console.error('Error fetching dashboard:', err);
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการโหลดข้อมูล');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial fetch
    fetchDashboard();

    // Setup auto-refresh interval
    const intervalId = setInterval(() => {
      fetchDashboard();
    }, REFRESH_INTERVAL);

    // Cleanup on unmount
    return () => {
      clearInterval(intervalId);
    };
  }, [fetchDashboard]);

  return {
    data,
    loading,
    error,
    refetch: fetchDashboard,
  };
}

export default useDashboard;
