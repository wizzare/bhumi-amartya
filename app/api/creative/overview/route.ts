import { NextResponse } from 'next/server';
import { verifyFounderRequest } from '@/lib/server/founderRequest';
import { fetchCreativeEngineJson } from '@/lib/server/creativeClient';

export async function GET(request: Request) {
  const auth = await verifyFounderRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const [dashboardRes, corporateRes] = await Promise.all([
    fetchCreativeEngineJson<Record<string, unknown>>('/api/dashboard', 'creative:dashboard'),
    fetchCreativeEngineJson<Record<string, unknown>>('/api/corporate', 'creative:corporate'),
  ]);

  const connected = dashboardRes.ok && corporateRes.ok;
  return NextResponse.json({
    connected,
    connectionStatus: connected ? 'CONNECTED' : 'NOT CONNECTED',
    lastSyncedAt: dashboardRes.lastSyncedAt,
    cached: dashboardRes.cached || corporateRes.cached,
    reason: connected ? null : dashboardRes.reason || corporateRes.reason || 'UPSTREAM_ERROR',
    dashboard: dashboardRes.data,
    corporate: corporateRes.data,
  });
}
