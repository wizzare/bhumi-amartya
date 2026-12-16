import { NextResponse } from 'next/server';
import { verifyFounderRequest } from '@/lib/server/founderRequest';
import { fetchCreativeEngineJson } from '@/lib/server/creativeClient';

export async function GET(request: Request) {
  const auth = await verifyFounderRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const fresh = searchParams.get('fresh') === '1';
  const res = await fetchCreativeEngineJson<Record<string, unknown>>(
    '/api/creative-assets',
    fresh ? undefined : 'creative:assets',
  );

  return NextResponse.json(
    {
      connected: res.ok,
      connectionStatus: res.ok ? 'CONNECTED' : 'NOT_CONNECTED',
      lastSyncedAt: res.lastSyncedAt,
      cached: res.cached,
      reason: res.reason || null,
      ...(res.data || { assets: [], modelRouter: [], referenceLibrary: [], pipelineStages: [] }),
    },
    { status: res.ok ? 200 : res.status >= 400 ? res.status : 502 },
  );
}
