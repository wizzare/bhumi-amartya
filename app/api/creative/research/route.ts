import { NextResponse } from 'next/server';
import { verifyFounderRequest } from '@/lib/server/founderRequest';
import { fetchCreativeEngineJson } from '@/lib/server/creativeClient';

export async function GET(request: Request) {
  const auth = await verifyFounderRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const [intelRes, contentRes, calendarRes] = await Promise.all([
    fetchCreativeEngineJson<Record<string, unknown>>('/api/market-intelligence', 'creative:intel'),
    fetchCreativeEngineJson<Record<string, unknown>>('/api/content', 'creative:content'),
    fetchCreativeEngineJson<Record<string, unknown>>('/api/calendar', 'creative:calendar'),
  ]);

  const connected = intelRes.ok || contentRes.ok || calendarRes.ok;
  return NextResponse.json({
    connected,
    connectionStatus: connected ? 'CONNECTED' : 'NOT CONNECTED',
    lastSyncedAt: intelRes.lastSyncedAt,
    intelligence: intelRes.data,
    content: contentRes.data,
    calendar: calendarRes.data,
  });
}
