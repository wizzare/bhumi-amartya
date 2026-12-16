'use client';

import { useCallback, useEffect, useState } from 'react';
import { auth } from '@/lib/firebase';

export interface CreativeOverviewPayload {
  connected: boolean;
  connectionStatus: string;
  lastSyncedAt: string;
  cached?: boolean;
  reason?: string | null;
  dashboard: Record<string, any> | null;
  corporate: Record<string, any> | null;
}

export function useCreativeOverview() {
  const [data, setData] = useState<CreativeOverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const user = auth.currentUser;
      if (!user) {
        setLoading(false);
        return;
      }
      const token = await user.getIdToken();
      const res = await fetch('/api/creative/overview', {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      if (!res.ok) {
        setError(`HTTP ${res.status}`);
        setLoading(false);
        return;
      }
      const json = (await res.json()) as CreativeOverviewPayload;
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal memuat data Creative Engine');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refresh: load };
}
