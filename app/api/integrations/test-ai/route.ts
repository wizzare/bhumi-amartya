import { NextResponse } from 'next/server';
import { verifyFounderRequest } from '@/lib/server/founderRequest';
import { invalidateCreativeEngineCache, postCreativeEngineJson } from '@/lib/server/creativeClient';

export async function POST(request: Request) {
  const auth = await verifyFounderRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const body = (await request.json().catch(() => ({}))) as { providerId?: string };
  if (!body?.providerId) {
    return NextResponse.json({ error: 'providerId is required' }, { status: 400 });
  }

  const res = await postCreativeEngineJson<Record<string, unknown>>(
    '/api/ai-router/test',
    { providerId: body.providerId },
    { 'x-founder-action': 'AI_PROVIDER_TEST' },
  );

  if (res.ok) {
    invalidateCreativeEngineCache('creative:assets');
  }

  return NextResponse.json(
    {
      ok: res.ok,
      lastSyncedAt: res.lastSyncedAt,
      reason: res.reason || null,
      ...(res.data || {}),
    },
    { status: res.ok ? 200 : res.status >= 400 ? res.status : 502 },
  );
}
