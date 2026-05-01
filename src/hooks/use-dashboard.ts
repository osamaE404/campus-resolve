'use client';
import { useState, useCallback } from 'react';
import { api, type DashboardStats } from '@/lib/services/api';

export function useDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getDashboardStats();
      setStats(data);
    } catch {
      setError('Failed to load dashboard');
    }
    setLoading(false);
  }, []);

  return { stats, loading, error, fetchStats, setStats, setError };
}
