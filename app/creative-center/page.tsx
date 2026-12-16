'use client';

import { useEffect, useState } from 'react';
import { auth } from '@/lib/firebase';
import { useCreativeOverview } from '@/hooks/useCreativeOverview';
import { useCreativeResearch } from '@/hooks/useCreativeResearch';

type CreativeAssetRecord = {
  id: number;
  assetCode: string;
  brandSlug: string;
  productName?: string | null;
  platform: string;
  campaign: string;
  language: string;
  version: string;
  fileType: string;
  title: string;
  briefSummary: string;
  modelUsed: string;
  provider: string;
  executionMode: string;
  durationMs: number;
  driveUrl?: string | null;
  previewDataUrl?: string | null;
  qcStatus: string;
  approvalStatus: string;
  revisionNotes?: string | null;
  approvedAt?: string | null;
  updatedAt?: string | null;
};

export default function CreativeCenterPage() {
  const { data, loading, refresh } = useCreativeOverview();
  const research = useCreativeResearch();
  const [assets, setAssets] = useState<CreativeAssetRecord[]>([]);
  const [assetsLoading, setAssetsLoading] = useState(true);
  const [selectedAssetCode, setSelectedAssetCode] = useState('PULANG-COVER-V3');
  const [revisionNote, setRevisionNote] = useState('');
  const [savingDecision, setSavingDecision] = useState(false);
  const [decisionMessage, setDecisionMessage] = useState<string | null>(null);
  const [providerRegistry, setProviderRegistry] = useState<Array<Record<string, any>>>([]);
  const [divisionAllocations, setDivisionAllocations] = useState<Array<Record<string, any>>>([]);
  const [queuedAiTasks, setQueuedAiTasks] = useState(0);
  const [januaryCalendar, setJanuaryCalendar] = useState<Array<Record<string, any>>>([]);
  const [productCatalog, setProductCatalog] = useState<Array<Record<string, any>>>([]);
  const [commerceMatrix, setCommerceMatrix] = useState<Array<Record<string, any>>>([]);
  const [knowledgeGaps, setKnowledgeGaps] = useState<Array<Record<string, any>>>([]);
  const [campaignV2Audit, setCampaignV2Audit] = useState<Record<string, any> | null>(null);
  const [commerceUnitEconomics, setCommerceUnitEconomics] = useState<Array<Record<string, any>>>([]);
  const [commercialInfraAudit, setCommercialInfraAudit] = useState<Array<Record<string, any>>>([]);
  const [revenueStreams, setRevenueStreams] = useState<Array<Record<string, any>>>([]);
  const [marketPricingBenchmarks, setMarketPricingBenchmarks] = useState<Array<Record<string, any>>>([]);
  const [concreteCompetitorBenchmarks, setConcreteCompetitorBenchmarks] = useState<Array<Record<string, any>>>([]);
  const [regionalPricingMatrix, setRegionalPricingMatrix] = useState<Array<Record<string, any>>>([]);
  const [dynamicPricingStrategy, setDynamicPricingStrategy] = useState<Record<string, any> | null>(null);
  const [bookPublishing, setBookPublishing] = useState<{
    workflowStages: string[];
    projects: Array<Record<string, any>>;
    chapters: Array<Record<string, any>>;
  } | null>(null);

  const loadAssets = async (fresh = false) => {
    setAssetsLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        setAssetsLoading(false);
        return;
      }
      const token = await user.getIdToken();
      const res = await fetch(`/api/creative/assets${fresh ? '?fresh=1' : ''}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const json = await res.json();
      if (Array.isArray(json.assets)) {
        setAssets(json.assets);
        if (json.assets.length > 0 && !json.assets.some((a: CreativeAssetRecord) => a.assetCode === selectedAssetCode)) {
          setSelectedAssetCode(json.assets[0].assetCode);
        }
      }
      if (Array.isArray(json.providerRegistry)) setProviderRegistry(json.providerRegistry);
      if (Array.isArray(json.divisionAllocations)) setDivisionAllocations(json.divisionAllocations);
      if (typeof json.queuedAiTasks === 'number') setQueuedAiTasks(json.queuedAiTasks);
      if (Array.isArray(json.januaryCalendar)) setJanuaryCalendar(json.januaryCalendar);
      if (Array.isArray(json.productCatalog)) setProductCatalog(json.productCatalog);
      if (Array.isArray(json.commerceMatrix)) setCommerceMatrix(json.commerceMatrix);
      if (Array.isArray(json.knowledgeGaps)) setKnowledgeGaps(json.knowledgeGaps);
      if (json.campaignV2Audit) setCampaignV2Audit(json.campaignV2Audit);
      if (Array.isArray(json.commerceUnitEconomics)) setCommerceUnitEconomics(json.commerceUnitEconomics);
      if (Array.isArray(json.commercialInfraAudit)) setCommercialInfraAudit(json.commercialInfraAudit);
      if (Array.isArray(json.revenueStreams)) setRevenueStreams(json.revenueStreams);
      if (Array.isArray(json.marketPricingBenchmarks)) setMarketPricingBenchmarks(json.marketPricingBenchmarks);
      if (Array.isArray(json.concreteCompetitorBenchmarks)) setConcreteCompetitorBenchmarks(json.concreteCompetitorBenchmarks);
      if (Array.isArray(json.regionalPricingMatrix)) setRegionalPricingMatrix(json.regionalPricingMatrix);
      if (json.dynamicPricingStrategy) setDynamicPricingStrategy(json.dynamicPricingStrategy);
      if (json.bookPublishing) setBookPublishing(json.bookPublishing);
    } catch {
      // Keep existing assets on transient error
    } finally {
      setAssetsLoading(false);
    }
  };

  useEffect(() => {
    if (data?.connected) {
      void loadAssets(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.connected]);

  const selectedAsset = assets.find((a) => a.assetCode === selectedAssetCode) || null;

  const handleSaveDecision = async (
    decision: 'CREATIVE_DIRECTION_APPROVED' | 'PUBLICATION_APPROVED' | 'COMMERCIAL_APPROVED' | 'REVISION_REQUESTED',
  ) => {
    if (!selectedAssetCode) return;
    setSavingDecision(true);
    setDecisionMessage(null);
    try {
      const user = auth.currentUser;
      if (!user) {
        setDecisionMessage('Sesi Firebase tidak ditemukan. Silakan muat ulang halaman.');
        setSavingDecision(false);
        return;
      }
      const token = await user.getIdToken();
      const res = await fetch('/api/creative/decision', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          assetCode: selectedAssetCode,
          decision,
          revisionNotes:
            revisionNote ||
            (decision === 'REVISION_REQUESTED'
              ? 'Perlu revisi kreatif.'
              : `Disetujui Founder (${decision}) via Unified Command Center.`),
        }),
      });
      const json = await res.json();
      if (res.ok && json.asset) {
        setAssets((prev) => prev.map((a) => (a.assetCode === json.asset.assetCode ? json.asset : a)));
        setDecisionMessage(`Tersimpan di PostgreSQL: ${json.asset.assetCode} -> ${json.asset.approvalStatus}`);
        setRevisionNote('');
      } else {
        setDecisionMessage(`Gagal menyimpan keputusan: ${json.error || json.reason || res.status}`);
      }
    } catch (err) {
      setDecisionMessage(`Error: ${err instanceof Error ? err.message : 'Network error'}`);
    } finally {
      setSavingDecision(false);
    }
  };
  const findings = research.data?.intelligence?.findings || [];
  const corporate = data?.corporate;
  const dashboard = data?.dashboard;
  const teams = (corporate?.teamsCharter || []) as Array<Record<string, any>>;
  const audit = (corporate?.auditMatrix || []) as Array<Record<string, any>>;
  const plans = (corporate?.plans || []) as Array<Record<string, any>>;

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h1>Creative Agency Center</h1>
          <p>Monitoring 13 AI Teams, Audit Operasional, Editorial Plans 2027, &amp; Google Drive Workspace (00–25)</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <span className="source-badge">{data?.connectionStatus || 'NOT CONNECTED'}</span>
          <button className="btn" onClick={() => { void refresh(); void loadAssets(true); }}>
            Refresh
          </button>
        </div>
      </div>

      {loading && <div className="notice">Memuat data Creative Center…</div>}

      {!loading && !data?.connected && (
        <div className="notice">
          Bhumi Amartya Creative BFF belum terhubung ({data?.reason || 'FOUNDER_SERVICE_SECRET belum disetel'}).
        </div>
      )}

      {!loading && data?.connected && (
        <div style={{ display: 'grid', gap: 16 }}>
          <section className="panel" id="creative-review">
            <div className="panel-head">
              <div>
                <div className="panel-title">Founder Creative Review Gallery — V1 vs V2 Redesign</div>
                <span className="panel-subtitle">
                  3 Konsep Cover Berbeda (Tanpa Harga di Cover) + 5 Slide Carousel Warkop Jiwa V2 (Palet #FDFBF7 / #2D4B34 / #D4AF37)
                </span>
              </div>
              <span className="source-badge">UNDER REVIEW</span>
            </div>
            <div className="panel-body" style={{ display: 'grid', gap: 16 }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>V4 Cloud Autonomous Test (Cloudflare Workers AI · @cf/black-forest-labs/flux-1-schnell)</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 10 }}>
                  {[
                    ['/creative-review/Pulang_Cover_V4_Cloud.png', 'V4 Cloud Cover (1.59s)'],
                    ['/creative-review/Pulang_Interior_Sample_V4_Cloud.png', 'V4 Interior Bab 3 (2.77s)'],
                    ['/creative-review/Carousel_V4_Cloud_Slide1.png', 'V4 Carousel 01/03 (3.97s)'],
                    ['/creative-review/Carousel_V4_Cloud_Slide2.png', 'V4 Carousel 02/03'],
                    ['/creative-review/Carousel_V4_Cloud_Slide3.png', 'V4 Carousel 03/03'],
                  ].map(([src, label]) => (
                    <div key={src} style={{ border: '2px solid #AA8310', borderRadius: 8, padding: 8, background: '#FDFBF7', fontSize: 11 }}>
                      <img src={src} alt={label} style={{ width: '100%', height: 'auto', borderRadius: 4, marginBottom: 6 }} />
                      <div style={{ fontWeight: 700, color: '#1A2F20' }}>{label}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ fontSize: 12, fontWeight: 700 }}>
                    Dynamic Cloud &amp; Production Asset Registry (Neon PostgreSQL · {assetsLoading ? 'Memuat...' : `${assets.length} Aset`})
                  </div>
                  <button type="button" className="btn" onClick={() => void loadAssets(true)} style={{ fontSize: 11, padding: '4px 10px' }}>
                    Sync Registry
                  </button>
                </div>
                {assets.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 10 }}>
                    {assets.map((asset) => {
                      const imgSrc = asset.previewDataUrl && (asset.previewDataUrl.startsWith('data:') || asset.previewDataUrl.startsWith('http') || asset.previewDataUrl.startsWith('/creative-assets/'))
                        ? asset.previewDataUrl.startsWith('/creative-assets/')
                          ? asset.previewDataUrl.replace('/creative-assets/v3/', '/creative-review/').replace('/creative-assets/v4/', '/creative-review/').replace('pulang_cover_flux_v4.png', 'Pulang_Cover_V4_Cloud.png').replace('pulang_interior_bab3_flux_v4.png', 'Pulang_Interior_Sample_V4_Cloud.png')
                          : asset.previewDataUrl
                        : null;
                      return (
                        <div
                          key={asset.assetCode}
                          style={{
                            border: asset.approvalStatus === 'APPROVED' ? '2px solid #2D4B34' : asset.approvalStatus === 'REVISION_REQUESTED' ? '2px solid #B45309' : '1px solid var(--line)',
                            borderRadius: 8,
                            padding: 8,
                            background: '#FDFBF7',
                            fontSize: 11,
                            display: 'grid',
                            gap: 6,
                          }}
                        >
                          {imgSrc && (
                            <img src={imgSrc} alt={asset.title} style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 4 }} />
                          )}
                          <div style={{ fontWeight: 700, color: '#1A2F20' }}>{asset.title}</div>
                          <div style={{ color: '#4B5563', fontSize: 10 }}>
                            {asset.assetCode} · {asset.executionMode} · {asset.modelUsed} ({asset.durationMs}ms)
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                            <span className="source-badge">{asset.approvalStatus}</span>
                            {asset.driveUrl && (
                              <a href={asset.driveUrl} target="_blank" rel="noreferrer" style={{ color: '#2D4B34', fontWeight: 600 }}>
                                Drive
                              </a>
                            )}
                          </div>
                          {asset.revisionNotes && (
                            <div style={{ fontSize: 10, color: '#374151', fontStyle: 'italic' }}>
                              &ldquo;{asset.revisionNotes}&rdquo;
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              <div style={{ border: '1px solid var(--line)', borderRadius: 8, padding: 12, background: 'var(--surface-soft)', display: 'grid', gap: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 700 }}>Founder Creative Decision &amp; Revision Notes (Persisted in Neon DB)</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                  <select value={selectedAssetCode} onChange={(e) => setSelectedAssetCode(e.target.value)} className="btn">
                    {assets.length > 0 ? (
                      assets.map((a) => (
                        <option key={a.assetCode} value={a.assetCode}>
                          {a.assetCode} — {a.title} ({a.approvalStatus})
                        </option>
                      ))
                    ) : (
                      <option value="PULANG-COVER-V3">PULANG-COVER-V3 — Pulang Ke Diri V3</option>
                    )}
                  </select>
                  <input
                    type="text"
                    value={revisionNote}
                    onChange={(e) => setRevisionNote(e.target.value)}
                    placeholder="Catatan revisi atau arahan kreatif..."
                    style={{ flex: '1 1 240px', padding: '6px 10px', border: '1px solid var(--line)', borderRadius: 6, fontSize: 12 }}
                  />
                  <button type="button" className="btn" disabled={savingDecision} onClick={() => void handleSaveDecision('CREATIVE_DIRECTION_APPROVED')}>
                    {savingDecision ? 'Menyimpan...' : 'Approve Creative Direction'}
                  </button>
                  <button type="button" className="btn" disabled={savingDecision} onClick={() => void handleSaveDecision('PUBLICATION_APPROVED')}>
                    Approve Publication
                  </button>
                  <button type="button" className="btn" disabled={savingDecision} onClick={() => void handleSaveDecision('COMMERCIAL_APPROVED')}>
                    Approve Commercial
                  </button>
                  <button type="button" className="btn" disabled={savingDecision} onClick={() => void handleSaveDecision('REVISION_REQUESTED')}>
                    Request Revision
                  </button>
                </div>
                {decisionMessage && (
                  <div style={{ fontSize: 11, color: '#2D4B34', fontWeight: 600 }}>{decisionMessage}</div>
                )}
                {selectedAsset && (
                  <div style={{ fontSize: 11, color: '#2D4B34' }}>
                    <b>Status DB Aktif:</b> {selectedAsset.assetCode} [{selectedAsset.approvalStatus}]
                    {selectedAsset.revisionNotes ? ` — "${selectedAsset.revisionNotes}"` : ''}
                    {selectedAsset.approvedAt ? ` (Approved: ${new Date(selectedAsset.approvedAt).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })})` : ''}
                  </div>
                )}
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>V3 Hybrid AI Illustration + Typography Comparison (Terbaru)</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 10 }}>
                  {[
                    ['/creative-review/Pulang_Cover_V3_Hybrid.png', 'V3 Hybrid: Pulang ke Diri'],
                    ['/creative-review/Workbook_Cover_V3_Hybrid.png', 'V3 Hybrid: Workbook 3D Chibi'],
                    ['/creative-review/Carousel_V3_Hybrid_Slide1.png', 'V3 Carousel Slide 01/03'],
                    ['/creative-review/Carousel_V3_Hybrid_Slide2.png', 'V3 Carousel Slide 02/03'],
                    ['/creative-review/Carousel_V3_Hybrid_Slide3.png', 'V3 Carousel Slide 03/03'],
                  ].map(([src, label]) => (
                    <div key={src} style={{ border: '2px solid #2D4B34', borderRadius: 8, padding: 8, background: '#FDFBF7', fontSize: 11 }}>
                      <img src={src} alt={label} style={{ width: '100%', height: 'auto', borderRadius: 4, marginBottom: 6 }} />
                      <div style={{ fontWeight: 700, color: '#2D4B34' }}>{label}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Pulang ke Diri — Perbandingan V1 vs 3 Konsep Cover V2</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 10 }}>
                  {[
                    ['/creative-review/Pulang_Cover_V1.png', 'V1 (Arsip Lama)'],
                    ['/creative-review/Pulang_Cover_C1_Doorway_V2.png', 'V2 Konsep A: Doorway'],
                    ['/creative-review/Pulang_Cover_C2_Horizon_V2.png', 'V2 Konsep B: Horizon'],
                    ['/creative-review/Pulang_Cover_C3_Roots_V2.png', 'V2 Konsep C: Roots'],
                  ].map(([src, label]) => (
                    <div key={src} style={{ border: '1px solid var(--line)', borderRadius: 8, padding: 8, background: 'var(--surface-soft)', fontSize: 11 }}>
                      <img src={src} alt={label} style={{ width: '100%', height: 'auto', borderRadius: 4, marginBottom: 6 }} />
                      <div style={{ fontWeight: 600 }}>{label}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>7-Day Self-Discovery Workbook — V1 vs 3 Konsep Cover V2</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 10 }}>
                  {[
                    ['/creative-review/Workbook_Cover_V1.png', 'V1 (Arsip Lama)'],
                    ['/creative-review/Workbook_Cover_C1_WarmSafe_V2.png', 'V2 Konsep A: Two Selves'],
                    ['/creative-review/Workbook_Cover_C2_SageBotanical_V2.png', 'V2 Konsep B: Sage Botanical'],
                    ['/creative-review/Workbook_Cover_C3_MinimalEditorial_V2.png', 'V2 Konsep C: Minimal Editorial'],
                  ].map(([src, label]) => (
                    <div key={src} style={{ border: '1px solid var(--line)', borderRadius: 8, padding: 8, background: 'var(--surface-soft)', fontSize: 11 }}>
                      <img src={src} alt={label} style={{ width: '100%', height: 'auto', borderRadius: 4, marginBottom: 6 }} />
                      <div style={{ fontWeight: 600 }}>{label}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Carousel Warkop Jiwa V2 (5 Slide Terpisah 1080×1350)</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 10 }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <div key={n} style={{ border: '1px solid var(--line)', borderRadius: 8, padding: 6, background: 'var(--surface-soft)', fontSize: 11 }}>
                      <img src={`/creative-review/WarkopJiwa_Slide${n}_V2.png`} alt={`Slide ${n}`} style={{ width: '100%', height: 'auto', borderRadius: 4, marginBottom: 4 }} />
                      <div style={{ fontWeight: 600 }}>Slide 0{n} / 05</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="panel" id="business-activation">
            <div className="panel-head">
              <div>
                <div className="panel-title">Business Activation — Product Catalog, Commerce Matrix &amp; January 2027 Calendar</div>
                <span className="panel-subtitle">
                  Katalog terpadu (zero cover price), riset payment gateway resmi, kalender Januari 2027, serta status Knowledge Gaps.
                </span>
              </div>
              <span className="source-badge">{productCatalog.length} PRODUK · {januaryCalendar.length} SLOT JAN 2027</span>
            </div>
            <div className="panel-body" style={{ display: 'grid', gap: 14 }}>
              {knowledgeGaps.length > 0 && (
                <div style={{ padding: '10px 12px', border: '1px solid #B45309', borderRadius: 8, background: '#FFFBEB', fontSize: 12 }}>
                  <b>Knowledge Gaps (KNOWLEDGE_REQUIRED):</b>
                  {knowledgeGaps.map((g) => (
                    <div key={g.recordKey} style={{ marginTop: 4 }}>
                      <b>{g.title}:</b> {g.content}
                    </div>
                  ))}
                </div>
              )}

              {campaignV2Audit && (
                <div style={{ padding: '10px 12px', border: '1px solid var(--line)', borderRadius: 8, fontSize: 12 }}>
                  <b>Editorial Audit ({campaignV2Audit.assetCode}):</b> Rekomendasi judul: &ldquo;{campaignV2Audit.recommendedRevisionHeadline}&rdquo;
                  <ul style={{ margin: '6px 0 0 18px' }}>
                    {(campaignV2Audit.findings || []).map((f: string) => <li key={f}>{f}</li>)}
                  </ul>
                </div>
              )}

              {bookPublishing && (
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                    Professional Book Publishing Factory ({bookPublishing.projects.length} Proyek · {bookPublishing.workflowStages.length} Tahap Workflow)
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 8 }}>
                    {bookPublishing.projects.map((bp) => {
                      const projChapters = (bookPublishing.chapters || []).filter((c) => c.projectSku === bp.sku);
                      return (
                        <div key={bp.sku} style={{ padding: '10px 12px', border: '1px solid var(--line)', borderRadius: 6, fontSize: 11 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                            <span>{bp.title}</span>
                            <span className="source-badge">{bp.productionStatus}</span>
                          </div>
                          <div style={{ color: 'var(--muted)', marginTop: 2 }}>{bp.subtitle}</div>
                          <div style={{ marginTop: 4 }}><b>Target Pembaca:</b> {bp.targetAudience}</div>
                          <div style={{ marginTop: 2 }}>
                            <b>Kata:</b> {bp.actualWordCount} / {bp.targetWordCount} ·{' '}
                            {bp.targetFunctionalPages > 0 && <><b>Halaman Fungsional:</b> {bp.actualFunctionalPages} / {bp.targetFunctionalPages} · </>}
                            <b>Section:</b> {bp.sectionsCompleted ?? 0} / {bp.totalSections ?? 49} ·{' '}
                            <b>Bab:</b> {bp.chaptersCompleted} selesai / {bp.chaptersInProgress} berjalan / {bp.totalChapters} total
                          </div>
                          <div style={{ marginTop: 2, color: 'var(--muted)' }}>
                            Research: {bp.researchStatus} · Editorial: {bp.editorialStatus} · Ilustrasi: {bp.illustrationStatus} · Translasi: {bp.translationStatus}
                          </div>
                          <div style={{ marginTop: 2 }}>
                            <b>Quality Status:</b> {bp.qualityStatus} · <b>Founder:</b> {bp.founderApproved ? 'APPROVED' : 'PENDING'} · <b>Publish:</b> {bp.publicationApproved ? 'APPROVED' : 'PENDING'} · <b>Readiness:</b> {bp.estimatedCommercialReadiness}
                          </div>
                          <div style={{ marginTop: 2, color: 'var(--muted)' }}>
                            <b>Model AI:</b> {Array.isArray(bp.modelsUsed) && bp.modelsUsed.length > 0 ? bp.modelsUsed.join(', ') : 'Belum ada eksekusi AI'}
                          </div>
                          {bp.blocker && (
                            <div style={{ marginTop: 4, color: '#b45309' }}><b>Blocker:</b> {bp.blocker}</div>
                          )}
                          {projChapters.length > 0 && (
                            <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                              {projChapters.map((ch) => (
                                <span key={ch.id} style={{ padding: '2px 6px', borderRadius: 4, border: '1px solid var(--line)', fontSize: 10 }}>
                                  B{ch.chapterNumber}: {ch.completionStatus} ({ch.actualWords}w)
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Product Value Ladder &amp; Catalog ({productCatalog.length} SKU — 8 Level)</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(250px,1fr))', gap: 8 }}>
                  {productCatalog.map((prod) => (
                    <div key={prod.sku} style={{ padding: '8px 10px', border: '1px solid var(--line)', borderRadius: 6, fontSize: 11 }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--muted)' }}>{prod.valueLadderLabel || prod.category}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginTop: 2 }}>
                        <span>{prod.name}</span>
                        <span className="source-badge">{prod.readiness}</span>
                      </div>
                      <div style={{ color: 'var(--muted)', marginTop: 2 }}>{prod.distributionChannel}</div>
                      {prod.targetAudience && <div style={{ marginTop: 2 }}><b>Audiens:</b> {prod.targetAudience}</div>}
                      {prod.valueProposition && <div style={{ marginTop: 2 }}>{prod.valueProposition}</div>}
                      {prod.launchPrice && (
                        <div style={{ marginTop: 2 }}>
                          <b>Launch (30h):</b> {prod.launchPrice} · <b>Normal:</b> {prod.regularPrice}
                        </div>
                      )}
                      {prod.estimatedNetProceeds && <div style={{ color: 'var(--muted)', marginTop: 2 }}><b>Est. Net:</b> {prod.estimatedNetProceeds}</div>}
                      {prod.ecosystemLink && <div style={{ color: 'var(--muted)', marginTop: 2 }}><b>Ekosistem:</b> {prod.ecosystemLink}</div>}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Payment Gateway &amp; MoR Comparison Matrix ({commerceMatrix.length})</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 8 }}>
                  {commerceMatrix.map((gw) => (
                    <div key={gw.provider} style={{ padding: '8px 10px', border: '1px solid var(--line)', borderRadius: 6, fontSize: 11 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                        <span>{gw.provider} ({gw.region})</span>
                        <span className="source-badge">{gw.status}</span>
                      </div>
                      <div style={{ color: 'var(--muted)', marginTop: 2 }}>
                        QRIS: {gw.qrisFee} · VA: {gw.vaFee} · MoR: {gw.merchantOfRecord ? 'Ya' : 'Tidak'}
                      </div>
                      <div style={{ marginTop: 2 }}>{gw.recommendation}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Unit Economics &amp; Margin Estimasi ({commerceUnitEconomics.length})</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))', gap: 8 }}>
                  {commerceUnitEconomics.map((u) => (
                    <div key={`${u.sku}-${u.channel}`} style={{ padding: '8px 10px', border: '1px solid var(--line)', borderRadius: 6, fontSize: 11 }}>
                      <b>{u.sku}</b> · {u.channel}
                      <div style={{ marginTop: 2 }}>Harga: {u.grossPrice} · Fee: {u.estimatedFees} · <b>Net: {u.estimatedNetPayout}</b></div>
                      <div style={{ color: 'var(--muted)', marginTop: 2 }}>KYC: {u.kycRequirement}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Commercial Infrastructure Compliance Audit ({commercialInfraAudit.length})</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))', gap: 8 }}>
                  {commercialInfraAudit.map((inf) => (
                    <div key={inf.service} style={{ padding: '8px 10px', border: '1px solid var(--line)', borderRadius: 6, fontSize: 11 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                        <span>{inf.service} (${inf.currentCostUsd}/mo)</span>
                        <span className="source-badge">{inf.status}</span>
                      </div>
                      <div style={{ color: 'var(--muted)', marginTop: 2 }}>{inf.actionRequired}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Regional Pricing &amp; Concrete Competitor Benchmarks ({concreteCompetitorBenchmarks.length} Produk Aktual)</div>
                {regionalPricingMatrix.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 8, marginBottom: 8 }}>
                    {regionalPricingMatrix.map((reg) => (
                      <div key={reg.region} style={{ padding: '8px 10px', border: '1px solid var(--line)', borderRadius: 6, fontSize: 11 }}>
                        <b>{reg.region}</b>
                        <div style={{ color: 'var(--muted)', marginTop: 2 }}>{reg.purchasingPowerNote} · Split Play Books: {reg.playBooksSplit}</div>
                        <div style={{ marginTop: 2 }}>Book: {reg.bookLaunch} / {reg.bookRegular} · Workbook: {reg.workbookLaunch} / {reg.workbookRegular} · Bundle: {reg.bundleLaunch} / {reg.bundleRegular}</div>
                      </div>
                    ))}
                  </div>
                )}
                {concreteCompetitorBenchmarks.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(250px,1fr))', gap: 8, marginBottom: 8 }}>
                    {concreteCompetitorBenchmarks.map((c) => (
                      <div key={c.url} style={{ padding: '8px 10px', border: '1px solid var(--line)', borderRadius: 6, fontSize: 11 }}>
                        <div style={{ fontWeight: 700 }}>{c.productTitle}</div>
                        <div style={{ color: 'var(--muted)', marginTop: 2 }}>{c.authorOrCreator} · {c.marketplace} · {c.researchDate}</div>
                        <div style={{ marginTop: 2 }}>Format: {c.format} · {c.pageCount} · Rating: {c.rating}</div>
                        <div style={{ marginTop: 2 }}><b>Normal:</b> {c.regularPrice} · <b>Promo:</b> {c.promoPrice}</div>
                        <div style={{ color: 'var(--muted)', marginTop: 2 }}>{c.bhumiDifferentiator}</div>
                        <a href={c.url} target="_blank" rel="noreferrer" style={{ fontSize: 10, color: '#2563eb' }}>{c.url}</a>
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 8 }}>
                  {marketPricingBenchmarks.map((b) => (
                    <div key={b.marketplace} style={{ padding: '8px 10px', border: '1px solid var(--line)', borderRadius: 6, fontSize: 11 }}>
                      <b>{b.marketplace}</b>
                      <div style={{ color: 'var(--muted)', marginTop: 2 }}>Kisaran: {b.priceRange}</div>
                      <div style={{ color: 'var(--muted)', marginTop: 2 }}>Split/Fee: {b.revenueSplit}</div>
                      <div style={{ marginTop: 2 }}>{b.bhumiFit}</div>
                    </div>
                  ))}
                </div>
                {dynamicPricingStrategy && (
                  <div style={{ marginTop: 8, padding: '8px 10px', border: '1px solid var(--line)', borderRadius: 6, fontSize: 11, background: 'var(--surface-soft)' }}>
                    <b>Dynamic Pricing Guardrails:</b> Auto-change: {dynamicPricingStrategy.autoPriceChangeAllowed ? 'ON' : 'OFF (Butuh Approval Founder)'} · Launch Period: {dynamicPricingStrategy.launchPeriodDays || 30} hari · Harga di Cover: DILARANG · {dynamicPricingStrategy.evaluationCadence}
                  </div>
                )}
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Revenue Stream Readiness ({revenueStreams.length} Kanal — Belum Ada Transaksi Aktif)</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 6 }}>
                  {revenueStreams.map((rev) => (
                    <div key={rev.stream} style={{ padding: '6px 10px', border: '1px solid var(--line)', borderRadius: 6, fontSize: 11 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                        <span>{rev.stream}</span>
                        <span className="source-badge">{rev.status}</span>
                      </div>
                      <div style={{ color: 'var(--muted)', marginTop: 2 }}>{rev.note}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>January 2027 Editorial Calendar ({januaryCalendar.length} Slots)</div>
                <div style={{ display: 'grid', gap: 6 }}>
                  {januaryCalendar.map((slot) => (
                    <div key={`${slot.date}-${slot.program}`} style={{ padding: '8px 10px', border: '1px solid var(--line)', borderRadius: 6, fontSize: 11 }}>
                      <b>{slot.date} {slot.timeWib} WIB</b> · {slot.program} ({slot.platform}) — {slot.topic} [{slot.sourceRef} · {slot.status}]
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="panel" id="ai-resources">
            <div className="panel-head">
              <div>
                <div className="panel-title">AI Resource Center — Multi-Provider Pool &amp; 13-Division Allocation</div>
                <span className="panel-subtitle">
                  Free-Tier First (allowPaidFallback: false) · Queued AI Tasks: {queuedAiTasks} · Kuota &amp; kesehatan dipantau langsung dari Neon DB.
                </span>
              </div>
              <span className="source-badge">{providerRegistry.length} PROVIDERS/MODELS</span>
            </div>
            <div className="panel-body" style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 8 }}>
                {providerRegistry.map((p) => (
                  <div key={`${p.providerId}-${p.modelId}-${p.capability}`} style={{ padding: '10px 12px', border: '1px solid var(--line)', borderRadius: 8, fontSize: 11 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, fontWeight: 700 }}>
                      <span>{p.providerId}</span>
                      <span className="source-badge">{p.operationalStatus}</span>
                    </div>
                    <div style={{ color: 'var(--muted)', marginTop: 2 }}>{p.modelId} ({p.capability})</div>
                    <div style={{ marginTop: 4 }}>
                      Sukses: {p.successCount} · Gagal: {p.failureCount} · Failover: {p.failoverCount} · Latency: {p.avgLatencyMs}ms · Quality: {p.qualityScore}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'grid', gap: 6 }}>
                <div style={{ fontSize: 12, fontWeight: 700 }}>Chipi AI Director — Alokasi Model 13 Divisi</div>
                {divisionAllocations.map((d) => (
                  <div key={d.division} style={{ padding: '8px 10px', border: '1px solid var(--line)', borderRadius: 6, fontSize: 11 }}>
                    <b>{d.label}</b> · Primary: <code>{d.primaryModel}</code> · Secondary: <code>{d.secondaryModel}</code> · Fallback: <code>{d.fallbackModel}</code> · Cap: ${d.costAllocationUsdLimit} ({d.quotaAllocationShare})
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="panel" id="infra">
            <div className="panel-head">
              <div>
                <div className="panel-title">Operational Maturity Audit</div>
                <span className="panel-subtitle">Pembedaan jujur antara modul LIVE, OPERATIONAL, CONFIGURED, dan BLOCKED.</span>
              </div>
            </div>
            <div className="panel-body" style={{ display: 'grid', gap: 8 }}>
              {audit.map((item) => (
                <div
                  key={item.subsystem}
                  style={{ padding: '10px 12px', border: '1px solid var(--line)', borderRadius: 8, fontSize: 12 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontWeight: 700 }}>
                    <span>{item.subsystem}</span>
                    <span className="source-badge">{item.classification}</span>
                  </div>
                  <div style={{ color: 'var(--muted)', marginTop: 4 }}>{item.evidence}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <div className="panel-title">13 Professional AI Teams</div>
                <span className="panel-subtitle">Orkestrasi lintas divisi + lokasi penyimpanan Google Drive.</span>
              </div>
            </div>
            <div className="panel-body" style={{ display: 'grid', gap: 8 }}>
              {teams.map((team) => (
                <div
                  key={team.teamName}
                  style={{ padding: '10px 12px', border: '1px solid var(--line)', borderRadius: 8, fontSize: 12 }}
                >
                  <div style={{ fontWeight: 700 }}>
                    {team.teamName} <span style={{ color: 'var(--muted)', fontWeight: 400 }}>({team.division} · {team.schedule})</span>
                  </div>
                  <div style={{ marginTop: 3 }}>{team.tasks}</div>
                  <div style={{ color: 'var(--muted)', marginTop: 3, fontSize: 11 }}>
                    KPI: {team.kpi} · Drive: {team.driveFolder}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="panel" id="workspace">
            <div className="panel-head">
              <div>
                <div className="panel-title">Google Drive Corporate Workspace &amp; Editorial Plans 2027 ({plans.length})</div>
                <span className="panel-subtitle">Terhubung dengan hasil riset harian &amp; Digital Asset Registry.</span>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <a href="https://drive.google.com/drive/folders/1wXaz9SFgsaY1v4gIgs0SQXidZewg0Ctv" target="_blank" rel="noreferrer" className="btn">Root Drive (00–25)</a>
                <a href="https://drive.google.com/drive/folders/1SLFzSik-O2gR3qa5tXUh_hLaUJyOie0X" target="_blank" rel="noreferrer" className="btn">04 Daily Research</a>
                <a href="https://drive.google.com/drive/folders/1UF4NkzWtweZ03uN0D17NKGTTyiJqYY2-" target="_blank" rel="noreferrer" className="btn">01 SSOT</a>
              </div>
            </div>
            <div className="panel-body" style={{ display: 'grid', gap: 8 }}>
              {plans.map((p) => (
                <div key={p.id} style={{ padding: '10px 12px', border: '1px solid var(--line)', borderRadius: 8, fontSize: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                    <span>{p.title}</span>
                    <span className="source-badge">{p.status}</span>
                  </div>
                  <div style={{ color: 'var(--muted)', marginTop: 4 }}>
                    Brand: {p.brandSlug} · Horizon: {p.planHorizon} ({p.periodKey}) · Target: {p.targetMarket}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <div className="panel-title">Daily Research Intelligence Reports ({findings.length})</div>
                <span className="panel-subtitle">Laporan riset aktual lintas platform &amp; peluang pasar.</span>
              </div>
            </div>
            <div className="panel-body" style={{ display: 'grid', gap: 8 }}>
              {findings.slice(0, 15).map((f) => (
                <div key={f.id} style={{ padding: '10px 12px', border: '1px solid var(--line)', borderRadius: 8, fontSize: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, gap: 8 }}>
                    <span>{f.title}</span>
                    <span className="source-badge">{f.findingType} · {f.confidenceScore}/100</span>
                  </div>
                  <div style={{ color: 'var(--muted)', marginTop: 4 }}>{f.evidenceSummary}</div>
                </div>
              ))}
            </div>
          </section>

          {dashboard?.recentPosts && (
            <section className="panel">
              <div className="panel-head">
                <div>
                  <div className="panel-title">Recent Content &amp; Inventory Queue</div>
                  <span className="panel-subtitle">Read-only preview dari operational backend.</span>
                </div>
              </div>
              <div className="panel-body" style={{ display: 'grid', gap: 8 }}>
                {(dashboard.recentPosts as Array<Record<string, any>>).slice(0, 8).map((post) => (
                  <div key={post.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '8px 10px', border: '1px solid var(--line)', borderRadius: 8 }}>
                    <div>
                      <b>{post.headline}</b>
                      <div style={{ color: 'var(--muted)', fontSize: 11 }}>{post.rubrik} · QC {post.qualityScore} · {post.factCheckStatus}</div>
                    </div>
                    <span className="source-badge">{post.status}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
