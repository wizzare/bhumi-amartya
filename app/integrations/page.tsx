'use client';

import { useEffect, useState } from 'react';
import { auth } from '@/lib/firebase';
import { useCreativeOverview } from '@/hooks/useCreativeOverview';

type ProviderModelRow = {
  id: number;
  providerId: string;
  modelId: string;
  capability: string;
  operationalStatus: string;
  commercialEligibility: string;
  successCount: number;
  failureCount: number;
  failoverCount: number;
  avgLatencyMs: number;
  lastError?: string | null;
  metadata?: Record<string, any>;
};

const ENV_VAR_HINT: Record<string, string> = {
  google_gemini: 'GEMINI_API_KEY',
  cloudflare_workers_ai: 'CREATIVE_WORKER_SECRET',
  groq: 'GROQ_API_KEY',
  cerebras: 'CEREBRAS_API_KEY',
  openrouter: 'OPENROUTER_API_KEY',
  huggingface: 'HUGGINGFACE_API_KEY / HF_TOKEN',
  tavily: 'TAVILY_API_KEY',
  brave_search: 'BRAVE_SEARCH_API_KEY',
  openai: 'OPENAI_API_KEY (Paid Approval Required)',
};

export default function IntegrationsPage() {
  const { data, loading, refresh } = useCreativeOverview();
  const matrix = (data?.corporate?.accessMatrix || []) as Array<Record<string, any>>;
  const [providers, setProviders] = useState<ProviderModelRow[]>([]);
  const [testingProvider, setTestingProvider] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<string | null>(null);

  const loadProviders = async (fresh = false) => {
    try {
      const user = auth.currentUser;
      if (!user) return;
      const token = await user.getIdToken();
      const res = await fetch(`/api/creative/assets${fresh ? '?fresh=1' : ''}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const json = await res.json();
      if (Array.isArray(json.providerRegistry)) {
        setProviders(json.providerRegistry);
      }
    } catch {
      // ignore transient error
    }
  };

  useEffect(() => {
    if (data?.connected) {
      void loadProviders(false);
    }
  }, [data?.connected]);

  const handleTestProvider = async (providerId: string) => {
    setTestingProvider(providerId);
    setTestResult(null);
    try {
      const user = auth.currentUser;
      if (!user) return;
      const token = await user.getIdToken();
      const res = await fetch('/api/integrations/test-ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ providerId }),
      });
      const json = await res.json();
      if (Array.isArray(json.providers)) {
        setProviders(json.providers);
      }
      setTestResult(
        json.ok
          ? `Connection Test OK: ${providerId} -> ${json.status}${json.latencyMs ? ` (${json.latencyMs}ms)` : ''}`
          : `Connection Test (${providerId}): ${json.status || 'ERROR'} — ${json.error || json.reason || 'Key belum disetel'}`,
      );
    } catch (err) {
      setTestResult(`Error testing ${providerId}: ${err instanceof Error ? err.message : 'Network error'}`);
    } finally {
      setTestingProvider(null);
    }
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h1>Access &amp; Authorization Center</h1>
          <p>Daftar tunggal seluruh kebutuhan akses resmi (OAuth/API) &amp; AI Providers lintas ekosistem — tanpa menyimpan token mentah di browser.</p>
        </div>
        <button className="btn" onClick={() => { void refresh(); void loadProviders(true); }}>
          Refresh
        </button>
      </div>

      {loading && <div className="notice">Memuat matriks akses…</div>}

      {!loading && !data?.connected && (
        <div className="notice">
          Menunggu koneksi BFF ke Bhumi Amartya Creative ({data?.reason || 'FOUNDER_SERVICE_SECRET belum dikonfigurasi'}).
        </div>
      )}

      {!loading && data?.connected && (
        <div style={{ display: 'grid', gap: 16 }}>
          <section className="panel" id="ai-providers">
            <div className="panel-head">
              <div>
                <div className="panel-title">AI Providers &amp; Intelligence Services (Multi-Provider Registry)</div>
                <span className="panel-subtitle">
                  Free-Tier First (allowPaidFallback: false). Status hanya berubah menjadi HEALTHY setelah Connection Test aktual berhasil.
                </span>
              </div>
              <span className="source-badge">{providers.length} MODELS</span>
            </div>
            <div className="panel-body" style={{ display: 'grid', gap: 10 }}>
              {testResult && (
                <div style={{ padding: '8px 12px', borderRadius: 6, background: '#EAF0EB', color: '#1A2F20', fontSize: 12, fontWeight: 600 }}>
                  {testResult}
                </div>
              )}
              {providers.map((p) => (
                <div
                  key={`${p.providerId}-${p.modelId}-${p.capability}`}
                  style={{ padding: '12px 14px', border: '1px solid var(--line)', borderRadius: 8, fontSize: 12, display: 'grid', gap: 4 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <b>{p.providerId} · {p.modelId} ({p.capability})</b>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span className="source-badge">{p.operationalStatus}</span>
                      <button
                        type="button"
                        className="btn"
                        disabled={testingProvider === p.providerId}
                        onClick={() => void handleTestProvider(p.providerId)}
                        style={{ fontSize: 11, padding: '4px 10px' }}
                      >
                        {testingProvider === p.providerId ? 'Testing...' : 'Test Connection'}
                      </button>
                    </div>
                  </div>
                  <div style={{ color: 'var(--muted)' }}>
                    <b>Env Var Server:</b> <code>{ENV_VAR_HINT[p.providerId] || 'SERVER_SECRET'}</code> · <b>Kelayakan Komersial:</b> {p.commercialEligibility}
                  </div>
                  {p.metadata?.freeTier && (
                    <div style={{ color: 'var(--muted)' }}>
                      <b>Free Tier &amp; Reset:</b> {p.metadata.freeTier}{p.metadata.resetSchedule ? ` · Reset: ${p.metadata.resetSchedule}` : ''}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span>Sukses: {p.successCount} · Gagal: {p.failureCount} · Failover: {p.failoverCount} · Latency: {p.avgLatencyMs}ms</span>
                    {p.metadata?.officialSignupUrl && (
                      <a href={String(p.metadata.officialSignupUrl)} target="_blank" rel="noreferrer">
                        Buka API Key Console →
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <div className="panel-title">Platform, Social Media &amp; Publishing Authorizations</div>
                <span className="panel-subtitle">Tautan konsol resmi dan status integrasi OAuth/API masing-masing kanal.</span>
              </div>
            </div>
            <div className="panel-body" style={{ display: 'grid', gap: 10 }}>
              {matrix.map((row) => (
                <div
                  key={row.platform}
                  style={{ padding: '12px 14px', border: '1px solid var(--line)', borderRadius: 8, fontSize: 12, display: 'grid', gap: 4 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <b>{row.platform} ({row.account})</b>
                    <span className="source-badge">{row.connectionStatus}</span>
                  </div>
                  <div><b>Tujuan:</b> {row.purpose}</div>
                  <div style={{ color: 'var(--muted)' }}><b>Scope:</b> {row.permissionScope}</div>
                  <div style={{ color: 'var(--muted)' }}><b>Langkah:</b> {row.connectionSteps}</div>
                  {row.officialAuthUrl && (
                    <div>
                      <a href={row.officialAuthUrl} target="_blank" rel="noreferrer">
                        Buka Halaman Otorisasi Resmi →
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
