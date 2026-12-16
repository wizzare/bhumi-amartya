'use client';

import { useCreativeOverview } from '@/hooks/useCreativeOverview';

export default function MonetizationPage() {
  const { data, loading, refresh } = useCreativeOverview();
  const assets = (data?.corporate?.assets || []) as Array<Record<string, any>>;
  const finance = data?.dashboard?.agencyMetrics?.finance;

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h1>Monetization War Room &amp; Finance</h1>
          <p>Kelayakan monetisasi per aset &amp; pelacakan biaya aktual vs kuota Free Tier.</p>
        </div>
        <button className="btn" onClick={() => void refresh()}>
          Refresh
        </button>
      </div>

      {loading && <div className="notice">Memuat data monetisasi &amp; keuangan…</div>}

      {!loading && data?.connected && (
        <div style={{ display: 'grid', gap: 16 }}>
          {finance && (
            <section className="panel" id="finance">
              <div className="panel-head">
                <div className="panel-title">Finance Snapshot (Actual vs Free Quota)</div>
                <span className="source-badge">ACTUAL</span>
              </div>
              <div className="panel-body" style={{ fontSize: 12, display: 'grid', gap: 6 }}>
                <div><b>Actual Billed Cost:</b> US${Number(finance.actualBilledCostUsd ?? 0).toFixed(2)}</div>
                <div><b>Free Quota Equivalent Used:</b> US${Number(finance.freeQuotaTheoreticalUsd ?? 0).toFixed(6)}</div>
                <div><b>Revenue Tracked:</b> US${Number(finance.revenueUsd ?? 0).toFixed(2)}</div>
                <div><b>Infrastructure:</b> {finance.infrastructureCapacity}</div>
                <div style={{ color: 'var(--muted)' }}>{finance.costNote}</div>
              </div>
            </section>
          )}

          <section className="panel">
            <div className="panel-head">
              <div className="panel-title">Monetization Roadmap per Digital Asset</div>
            </div>
            <div className="panel-body" style={{ display: 'grid', gap: 8 }}>
              {assets.map((a) => (
                <div key={a.assetCode} style={{ padding: '10px 12px', border: '1px solid var(--line)', borderRadius: 8, fontSize: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                    <span>{a.name} ({a.platform})</span>
                    <span className="source-badge">{a.monetizationStatus}</span>
                  </div>
                  <div style={{ color: 'var(--muted)', marginTop: 4 }}>{a.monetizationRoadmap}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
