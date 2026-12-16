import { NextResponse } from 'next/server';
import { verifyFounderRequest } from '@/lib/server/founderRequest';
import { invalidateCreativeEngineCache, postCreativeEngineJson } from '@/lib/server/creativeClient';

export async function POST(request: Request) {
  const auth = await verifyFounderRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const body = (await request.json().catch(() => null)) as {
    assetCode?: string;
    decision?: string;
    revisionNotes?: string;
  } | null;

  const allowedDecisions = [
    'CREATIVE_DIRECTION_APPROVED',
    'PUBLICATION_APPROVED',
    'COMMERCIAL_APPROVED',
    'APPROVED',
    'REVISION_REQUESTED',
  ];
  if (!body?.assetCode || !allowedDecisions.includes(String(body.decision || ''))) {
    return NextResponse.json(
      { error: 'assetCode and valid decision are required' },
      { status: 400 },
    );
  }

  const res = await postCreativeEngineJson<Record<string, unknown>>(
    '/api/creative-assets',
    {
      assetCode: body.assetCode,
      decision: body.decision,
      revisionNotes: body.revisionNotes || '',
    },
    { 'x-founder-action': 'CREATIVE_DECISION' },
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
