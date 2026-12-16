'use client';

import { useMemo, useState } from 'react';
import { useCreativeOverview } from '@/hooks/useCreativeOverview';

export default function EcosystemPage() {
  const { data, loading, refresh } = useCreativeOverview();
  const [brandFilter, setBrandFilter] = useState('ALL');
  const [platformFilter, setPlatformFilter] = useState('ALL');

  const brands = (data?.corporate?.brands || []) as Array<Record<string, any>>;
  const assets = (data?.corporate?.assets || []) as Array<Record<string, any>>;

  const platforms = useMemo(
    () => Array.from(new Set(assets.map((a) => String(a.platform || '')))).filter(Boolean),
    [assets],
  );

  const filteredAssets = useMemo(
    () =>
      assets.filter((a) => {
        if (brandFilter !== 'ALL' && a.brandSlug !== brandFilter) return false;
        if (platformFilter !== 'ALL' && a.platform !== platformFilter) return false;
        return true;
      }),
    [assets, brandFilter, platformFilter],
  );

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h1>Digital Asset Registry &amp; Brand Hierarchy</h1>
          <p>Single Source of Truth dari Bhumi Amartya Creative · Bhumi Amartya Trading tetap DEFERRED — OUT OF SCOPE.</p>
        </div>
        <button className="btn" onClick={() => void refresh()}>
          Refresh
        </button>
      </div>

      {loading && <div className="notice">Memuat Digital Asset Registry…</div>}

      {!loading && data?.connected && (
        <div style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 12 }}>
            {brands.map((b) => (
              <section key={b.slug} className="panel">
                <div className="panel-head">
                  <div className="panel-title">{b.name}</div>
                  <span className="source-badge">{b.brandType}</span>
                </div>
                <div className="panel-body" style={{ fontSize: 12 }}>
                  <div>{b.positioning}</div>
                  {b.tagline && <div style={{ color: 'var(--muted)', marginTop: 6 }}>Tagline: {b.tagline}</div>}
                </div>
              </section>
            ))}
          </div>

          <section className="panel">
            <div className="panel-head">
              <div>
                <div className="panel-title">Digital Assets ({filteredAssets.length}/{assets.length})</div>
                <span className="panel-subtitle">Filter berdasarkan Brand &amp; Platform.</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <select value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)} className="btn">
                  <option value="ALL">Semua Brand</option>
                  {brands.map((b) => (
                    <option key={b.slug} value={b.slug}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <select value={platformFilter} onChange={(e) => setPlatformFilter(e.target.value)} className="btn">
                  <option value="ALL">Semua Platform</option>
                  {platforms.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="panel-body" style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--line)' }}>
                    <th style={{ padding: '8px 6px' }}>Kode</th>
                    <th style={{ padding: '8px 6px' }}>Nama Aset</th>
                    <th style={{ padding: '8px 6px' }}>Brand</th>
                    <th style={{ padding: '8px 6px' }}>Platform</th>
                    <th style={{ padding: '8px 6px' }}>Akses</th>
                    <th style={{ padding: '8px 6px' }}>Klasifikasi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAssets.map((a) => (
                    <tr key={a.assetCode} style={{ borderBottom: '1px solid var(--line)' }}>
                      <td style={{ padding: '8px 6px', fontFamily: 'monospace' }}>{a.assetCode}</td>
                      <td style={{ padding: '8px 6px', fontWeight: 600 }}>{a.name}</td>
                      <td style={{ padding: '8px 6px' }}>{a.brandSlug}</td>
                      <td style={{ padding: '8px 6px' }}>{a.platform}</td>
                      <td style={{ padding: '8px 6px' }}><span className="source-badge">{a.accessStatus}</span></td>
                      <td style={{ padding: '8px 6px' }}>{a.legacyClassification}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
