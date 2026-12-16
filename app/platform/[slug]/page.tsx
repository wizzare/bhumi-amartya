'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useCreativeOverview } from '@/hooks/useCreativeOverview';
import { useCreativeResearch } from '@/hooks/useCreativeResearch';

const PLATFORM_LABELS: Record<string, { title: string; matchPlatforms: string[]; matchTypes: string[] }> = {
  applications: { title: 'Applications Portfolio', matchPlatforms: ['Google Play Store'], matchTypes: ['APP'] },
  facebook: { title: 'Facebook Portfolio', matchPlatforms: ['Facebook'], matchTypes: ['SOCIAL'] },
  instagram: { title: 'Instagram Portfolio', matchPlatforms: ['Instagram'], matchTypes: ['SOCIAL'] },
  threads: { title: 'Threads Portfolio', matchPlatforms: ['Threads'], matchTypes: ['SOCIAL'] },
  tiktok: { title: 'TikTok Portfolio', matchPlatforms: ['TikTok'], matchTypes: ['SOCIAL'] },
  youtube: { title: 'YouTube Portfolio', matchPlatforms: ['YouTube'], matchTypes: ['SOCIAL'] },
  pinterest: { title: 'Pinterest Portfolio', matchPlatforms: ['Pinterest'], matchTypes: ['SOCIAL'] },
  x: { title: 'X (Twitter) Portfolio', matchPlatforms: ['X'], matchTypes: ['SOCIAL'] },
  linkedin: { title: 'LinkedIn Portfolio', matchPlatforms: ['LinkedIn'], matchTypes: ['SOCIAL'] },
  website: { title: 'Websites & Domains', matchPlatforms: ['Website'], matchTypes: ['WEBSITE'] },
  'play-books': { title: 'Google Play Books', matchPlatforms: ['Google Play Books'], matchTypes: ['BOOK_PUBLISHER'] },
  'digital-products': { title: 'Digital Products & Portfolio', matchPlatforms: ['Web / Digital', 'Spotify'], matchTypes: ['DRIVE_IP', 'STUDIO', 'CLOUD_AUTOMATION', 'SOCIAL'] },
};

export default function DynamicPlatformPage() {
  const params = useParams<{ slug: string }>();
  const slug = String(params?.slug || 'facebook').toLowerCase();
  const cfg = PLATFORM_LABELS[slug] || { title: `Platform: ${slug}`, matchPlatforms: [], matchTypes: [] };
  const { data, loading, refresh } = useCreativeOverview();
  const research = useCreativeResearch();
  const [selectedAssetCode, setSelectedAssetCode] = useState<string>('PORTFOLIO');

  const platformFindings = useMemo(() => {
    const all = research.data?.intelligence?.findings || [];
    const keyHint = slug.replace('-', '_').toUpperCase();
    return all
      .filter((f) => {
        const ft = String(f.findingType || '').toUpperCase();
        const title = String(f.title || '').toLowerCase();
        return ft.includes(keyHint) || title.includes(slug.replace('-', ' '));
      })
      .slice(0, 4);
  }, [research.data, slug]);

  const assets = useMemo(() => {
    const all = (data?.corporate?.assets || []) as Array<Record<string, any>>;
    if (!cfg.matchPlatforms.length && !cfg.matchTypes.length) return all;
    return all.filter(
      (a) =>
        cfg.matchPlatforms.some((p) => String(a.platform || '').toLowerCase().includes(p.toLowerCase())) ||
        (slug === 'digital-products' && cfg.matchTypes.includes(String(a.assetType || ''))),
    );
  }, [data, cfg, slug]);

  const activeAsset = useMemo(
    () => assets.find((a) => a.assetCode === selectedAssetCode) || null,
    [assets, selectedAssetCode],
  );

  const dashboard = data?.dashboard;

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h1>{cfg.title}</h1>
          <p>Dynamic Asset-Based Workspace · Status koneksi: {data?.connectionStatus || 'NOT CONNECTED'}</p>
        </div>
        <button className="btn" onClick={() => void refresh()}>
          Refresh
        </button>
      </div>

      {/* Sub-tabs: Portfolio Overview + Each Asset from Digital Asset Registry */}
      {slug === 'applications' && (
        <section className="panel" style={{ marginBottom: 16 }}>
          <div className="panel-head">
            <div>
              <div className="panel-title">Bhumi Amartya App — Live Telemetry Workspace</div>
              <span className="panel-subtitle">Akses langsung ke seluruh modul aplikasi yang sudah terhubung Firestore &amp; Google Play.</span>
            </div>
            <span className="source-badge">LIVE TELEMETRY</span>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: 12 }}>
            <Link href="/users" className="btn">Users &amp; Demographics</Link>
            <Link href="/login-activity" className="btn">Login Activity</Link>
            <Link href="/geography" className="btn">Profile &amp; Birth Geo</Link>
            <Link href="/analytics" className="btn">Engagement &amp; Funnel</Link>
            <Link href="/retention" className="btn">Retention &amp; Cohorts</Link>
            <Link href="/premium" className="btn">Premium &amp; Subscription</Link>
            <Link href="/google-play" className="btn">Google Play Overview</Link>
            <Link href="/google-play/acquisition" className="btn">Play Acquisition</Link>
            <Link href="/broadcast" className="btn">Broadcast</Link>
            <Link href="/inbox" className="btn">User Inbox</Link>
          </div>
        </section>
      )}

      <div className="range-tabs" style={{ marginBottom: 16, flexWrap: 'wrap' }}>
        <button
          type="button"
          className={selectedAssetCode === 'PORTFOLIO' ? 'active' : ''}
          onClick={() => setSelectedAssetCode('PORTFOLIO')}
        >
          Portfolio Overview ({assets.length})
        </button>
        {assets.map((asset) => (
          <button
            key={asset.assetCode}
            type="button"
            className={selectedAssetCode === asset.assetCode ? 'active' : ''}
            onClick={() => setSelectedAssetCode(asset.assetCode)}
          >
            {asset.name}
          </button>
        ))}
      </div>

      {loading && <div className="notice">Memuat data platform dari Bhumi Amartya Creative BFF…</div>}

      {!loading && selectedAssetCode === 'PORTFOLIO' && (
        <div style={{ display: 'grid', gap: 12 }}>
          {assets.length === 0 ? (
            <div className="notice">
              Belum ada aset terhubung pada kategori ini, atau koneksi BFF belum aktif. Periksa{' '}
              <Link href="/ecosystem">Asset Registry</Link> dan <Link href="/integrations">Access Center</Link>.
            </div>
          ) : (
            assets.map((asset) => (
              <section key={asset.assetCode} className="panel">
                <div className="panel-head">
                  <div>
                    <div className="panel-title">
                      {asset.name} ({asset.assetCode})
                    </div>
                    <span className="panel-subtitle">
                      Brand: {asset.brandSlug} · Platform: {asset.platform} · Klasifikasi: {asset.legacyClassification}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <span className="source-badge">{asset.accessStatus}</span>
                    <span className="source-badge">{asset.operationalStatus}</span>
                  </div>
                </div>
                <div className="panel-body" style={{ fontSize: 12, display: 'grid', gap: 6 }}>
                  <div>
                    <b>Roadmap Monetisasi:</b> {asset.monetizationRoadmap || '—'}
                  </div>
                  <div>
                    <b>Kebutuhan Akses:</b> {asset.accessRequirements || '—'}
                  </div>
                  {asset.notes && <div style={{ color: 'var(--muted)' }}>{asset.notes}</div>}
                </div>
              </section>
            ))
          )}
        </div>
      )}

      {!loading && activeAsset && (
        <section className="panel">
          <div className="panel-head">
            <div>
              <div className="panel-title">{activeAsset.name} — Account Detail Workspace</div>
              <span className="panel-subtitle">
                ID: {activeAsset.externalId || activeAsset.assetCode} · Status Akses: {activeAsset.accessStatus}
              </span>
            </div>
            <span className="source-badge">{activeAsset.operationalStatus}</span>
          </div>
          <div className="panel-body" style={{ display: 'grid', gap: 12 }}>
            {activeAsset.assetCode === 'SOC-FB-NGC' && dashboard ? (
              <div style={{ display: 'grid', gap: 10 }}>
                <div className="notice">
                  <b>FULL_AUTO NU Garis Cinta Aktif</b> — Mode: {dashboard.automation?.operatingMode} · Terbit:{' '}
                  {dashboard.metrics?.publishedCount ?? 0} · Antrean: {dashboard.metrics?.queuedCount ?? 0} · Pending Approval:{' '}
                  {dashboard.metrics?.pendingApprovalCount ?? 0} · Pengikut: {dashboard.metrics?.followersCount ?? '—'}
                </div>
                <div style={{ fontSize: 12 }}>
                  <b>Strategi Harian Aktif:</b>{' '}
                  {dashboard.todayStrategy
                    ? `${dashboard.todayStrategy.strategyDateWib} — ${dashboard.todayStrategy.priorityNiche} (${dashboard.todayStrategy.recommendedPublishCount} slot: ${(dashboard.todayStrategy.recommendedPublishTimesWib || []).join(', ')})`
                    : 'Menunggu jadwal strategi berikutnya'}
                </div>
              </div>
            ) : activeAsset.assetCode === 'APP-GP-BA' ? (
              <div className="notice">
                Telemetri internal <b>Bhumi Amartya App</b> sudah live di{' '}
                <Link href="/users">Users</Link>, <Link href="/login-activity">Login Activity</Link>, dan{' '}
                <Link href="/geography">Geography</Link>. Metrik Google Play Console live menunggu otorisasi Service Account di{' '}
                <Link href="/integrations">Access Center</Link>.
              </div>
            ) : (
              <div className="notice">
                Status fitur platform ini: <b>{activeAsset.accessStatus}</b>. Metrik privat tidak ditampilkan sebagai angka nol sebelum OAuth/API resmi terhubung.
              </div>
            )}
          </div>
        </section>
      )}

      <section className="panel" style={{ marginTop: 16 }}>
        <div className="panel-head">
          <div>
            <div className="panel-title">Research Intelligence — {cfg.title} ({platformFindings.length})</div>
            <span className="panel-subtitle">Riset harian terverifikasi sumber &amp; arsip Google Drive.</span>
          </div>
          <a
            href="https://drive.google.com/drive/folders/1SLFzSik-O2gR3qa5tXUh_hLaUJyOie0X"
            target="_blank"
            rel="noreferrer"
            className="btn"
          >
            Buka Google Drive Riset →
          </a>
        </div>
        <div className="panel-body" style={{ display: 'grid', gap: 10 }}>
          {platformFindings.length === 0 ? (
            <div className="notice">Belum ada laporan spesifik pada filter ini; periksa tab Creative Center untuk seluruh 14+ laporan.</div>
          ) : (
            platformFindings.map((f) => (
              <div key={f.id} style={{ padding: '10px 12px', border: '1px solid var(--line)', borderRadius: 8, fontSize: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, gap: 8 }}>
                  <span>{f.title}</span>
                  <span className="source-badge">Conf {f.confidenceScore}/100</span>
                </div>
                <div style={{ color: 'var(--muted)', marginTop: 4 }}>{f.evidenceSummary}</div>
                {f.recommendedAction && <div style={{ marginTop: 4 }}><b>Next:</b> {f.recommendedAction}</div>}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
