'use client';
import { useState, useCallback } from 'react';
import { api, type Ticket } from '@/lib/services/api';

export function useTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTickets = useCallback(async (filters?: Record<string, string>) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getTickets(filters);
      setTickets(data.tickets);
    } catch {
      setError('Failed to load tickets');
    }
    setLoading(false);
  }, []);

  return { tickets, loading, error, fetchTickets, setTickets, setError };
}
