'use client';

import { useCallback, useEffect, useState } from 'react';
import { auth } from '@/lib/firebase';

export interface CreativeResearchPayload {
  connected: boolean;
  connectionStatus: string;
  lastSyncedAt: string;
  intelligence: { findings?: Array<Record<string, any>> } | null;
  content: { posts?: Array<Record<string, any>> } | null;
  calendar: { slots?: Array<Record<string, any>> } | null;
}

export function useCreativeResearch() {
  const [data, setData] = useState<CreativeResearchPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        setLoading(false);
        return;
      }
      const token = await user.getIdToken();
      const res = await fetch('/api/creative/research', {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      if (res.ok) {
        setData((await res.json()) as CreativeResearchPayload);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, refresh: load };
}
