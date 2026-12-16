const DEFAULT_CREATIVE_ENGINE_URL = 'https://nu-garis-cinta-media-agent.vercel.app';
const CACHE_TTL_MS = 60_000;

type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

const bffCache = new Map<string, CacheEntry<unknown>>();

export function getCreativeEngineUrl(): string {
  const raw = process.env.CREATIVE_ENGINE_URL || DEFAULT_CREATIVE_ENGINE_URL;
  return raw.replace(/\/+$/, '');
}

export async function fetchCreativeEngineJson<T>(path: string, cacheKey?: string): Promise<{
  ok: boolean;
  status: number;
  data: T | null;
  lastSyncedAt: string;
  cached: boolean;
  reason?: string;
}> {
  const secret = process.env.FOUNDER_SERVICE_SECRET;
  const now = Date.now();
  const nowIso = new Date(now).toISOString();

  if (!secret || secret.length < 24) {
    return {
      ok: false,
      status: 503,
      data: null,
      lastSyncedAt: nowIso,
      cached: false,
      reason: 'FOUNDER_SERVICE_SECRET_NOT_CONFIGURED',
    };
  }

  if (cacheKey) {
    const hit = bffCache.get(cacheKey);
    if (hit && hit.expiresAt > now) {
      return {
        ok: true,
        status: 200,
        data: hit.value as T,
        lastSyncedAt: nowIso,
        cached: true,
      };
    }
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    const url = `${getCreativeEngineUrl()}${path.startsWith('/') ? path : `/${path}`}`;
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'x-founder-service-token': secret,
        accept: 'application/json',
      },
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        data: null,
        lastSyncedAt: nowIso,
        cached: false,
        reason: `UPSTREAM_HTTP_${res.status}`,
      };
    }

    const json = (await res.json()) as T;
    if (cacheKey) {
      bffCache.set(cacheKey, { value: json, expiresAt: now + CACHE_TTL_MS });
    }
    return {
      ok: true,
      status: 200,
      data: json,
      lastSyncedAt: nowIso,
      cached: false,
    };
  } catch (err) {
    return {
      ok: false,
      status: 502,
      data: null,
      lastSyncedAt: nowIso,
      cached: false,
      reason: err instanceof Error ? err.message : 'UPSTREAM_UNREACHABLE',
    };
  }
}

export function invalidateCreativeEngineCache(cacheKey: string): void {
  bffCache.delete(cacheKey);
}

export async function postCreativeEngineJson<T>(
  path: string,
  payload: unknown,
  extraHeaders?: Record<string, string>,
): Promise<{
  ok: boolean;
  status: number;
  data: T | null;
  lastSyncedAt: string;
  reason?: string;
}> {
  const secret = process.env.FOUNDER_SERVICE_SECRET;
  const nowIso = new Date().toISOString();
  if (!secret) {
    return {
      ok: false,
      status: 503,
      data: null,
      lastSyncedAt: nowIso,
      reason: 'FOUNDER_SERVICE_SECRET_NOT_CONFIGURED',
    };
  }

  try {
    const res = await fetch(`${getCreativeEngineUrl()}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-founder-service-token': secret,
        ...(extraHeaders || {}),
      },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });

    const json = (await res.json().catch(() => null)) as T | null;
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        data: json,
        lastSyncedAt: nowIso,
        reason: `UPSTREAM_${res.status}`,
      };
    }

    return {
      ok: true,
      status: res.status,
      data: json,
      lastSyncedAt: nowIso,
    };
  } catch (err) {
    return {
      ok: false,
      status: 502,
      data: null,
      lastSyncedAt: nowIso,
      reason: err instanceof Error ? err.message : 'UPSTREAM_UNREACHABLE',
    };
  }
}
