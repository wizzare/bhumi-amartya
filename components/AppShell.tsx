'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Bot,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  Cpu,
  Crown,
  FolderOpen,
  Globe,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Layers,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  Package,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { founderLogout } from './AuthGate';

interface NavItem {
  href: string;
  text: string;
  icon: any;
  keywords?: string;
}

interface NavGroup {
  label: string;
  defaultOpen?: boolean;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    label: 'EXECUTIVE',
    defaultOpen: true,
    items: [
      { href: '/', text: 'Corporate Overview', icon: LayoutDashboard, keywords: 'overview home summary' },
      { href: '/#briefing', text: 'Founder Briefing', icon: Sparkles, keywords: 'briefing ringkasan eksekutif' },
    ],
  },
  {
    label: 'APPLICATIONS',
    defaultOpen: true,
    items: [
      { href: '/platform/applications', text: 'App Workspace Hub', icon: Layers, keywords: 'applications bhumi app aso' },
      { href: '/users', text: 'Users & Access', icon: Users, keywords: 'users demographics' },
      { href: '/login-activity', text: 'Login Activity', icon: Activity, keywords: 'login activity dau mau' },
      { href: '/geography', text: 'Profile & Birth Geo', icon: MapPin, keywords: 'geography map location' },
      { href: '/analytics', text: 'Engagement & Funnel', icon: BarChart3, keywords: 'analytics funnel engagement' },
      { href: '/retention', text: 'Retention & Cohorts', icon: TrendingUp, keywords: 'retention cohort churn' },
      { href: '/premium', text: 'Premium & Subscription', icon: Crown, keywords: 'premium paid subscription' },
      { href: '/google-play', text: 'Google Play Overview', icon: Store, keywords: 'google play store installs' },
      { href: '/google-play/acquisition', text: 'Play Acquisition', icon: BarChart3, keywords: 'play acquisition conversion' },
      { href: '/broadcast', text: 'Broadcast', icon: Megaphone, keywords: 'broadcast announcements' },
      { href: '/inbox', text: 'User Inbox', icon: Inbox, keywords: 'inbox support messages' },
    ],
  },
  {
    label: 'SOCIAL MEDIA',
    defaultOpen: false,
    items: [
      { href: '/platform/facebook', text: 'Facebook (NU Garis Cinta)', icon: Share2, keywords: 'facebook nu garis cinta' },
      { href: '/platform/instagram', text: 'Instagram', icon: Share2, keywords: 'instagram wedhaswara' },
      { href: '/platform/threads', text: 'Threads', icon: Share2, keywords: 'threads' },
      { href: '/platform/tiktok', text: 'TikTok', icon: Share2, keywords: 'tiktok' },
      { href: '/platform/youtube', text: 'YouTube', icon: Share2, keywords: 'youtube bhumiamartya' },
      { href: '/platform/pinterest', text: 'Pinterest', icon: Share2, keywords: 'pinterest' },
      { href: '/platform/x', text: 'X (Twitter)', icon: Share2, keywords: 'x twitter' },
      { href: '/platform/linkedin', text: 'LinkedIn', icon: Share2, keywords: 'linkedin widhi' },
    ],
  },
  {
    label: 'DIGITAL ASSETS',
    defaultOpen: false,
    items: [
      { href: '/platform/website', text: 'Websites & Domains', icon: Globe, keywords: 'website bhumiamartya wedhaswara dns' },
      { href: '/platform/play-books', text: 'Google Play Books', icon: BookOpen, keywords: 'books play books publishing' },
      { href: '/platform/digital-products', text: 'Digital Products', icon: Package, keywords: 'digital products blueprint sobat mistis' },
    ],
  },
  {
    label: 'CREATIVE AGENCY',
    defaultOpen: true,
    items: [
      { href: '/creative-center', text: 'Creative Center (13 Teams)', icon: Bot, keywords: 'creative agency teams research editorial' },
    ],
  },
  {
    label: 'BUSINESS INTELLIGENCE & FINANCE',
    defaultOpen: true,
    items: [
      { href: '/monetization', text: 'Monetization & Finance', icon: CircleDollarSign, keywords: 'monetization finance revenue profit cost' },
    ],
  },
  {
    label: 'WORKSPACE & TECH',
    defaultOpen: false,
    items: [
      { href: '/creative-center#workspace', text: 'Google Drive (00–25) & KB', icon: FolderOpen, keywords: 'drive knowledge base ssot' },
      { href: '/creative-center#infra', text: 'AI Agents & Infra', icon: Cpu, keywords: 'ai agents infrastructure cron' },
    ],
  },
  {
    label: 'MANAGEMENT',
    defaultOpen: true,
    items: [
      { href: '/ecosystem', text: 'Asset Registry & Brands', icon: ShieldCheck, keywords: 'assets brands registry' },
      { href: '/integrations', text: 'Access & Authorization', icon: KeyRound, keywords: 'integrations oauth access' },
    ],
  },
];

function activeFor(pathname: string, href: string) {
  const cleanHref = href.split('#')[0];
  if (cleanHref === '/') return pathname === '/';
  return pathname === cleanHref || pathname.startsWith(cleanHref + '/');
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    navGroups.forEach((g) => {
      initial[g.label] = Boolean(g.defaultOpen);
    });
    return initial;
  });

  const allNavItems = useMemo(() => navGroups.flatMap((g) => g.items), []);
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allNavItems
      .filter((item) => item.text.toLowerCase().includes(q) || (item.keywords || '').includes(q))
      .slice(0, 6);
  }, [allNavItems, searchQuery]);

  const breadcrumb = useMemo(() => {
    if (pathname === '/') return 'Executive / Corporate Overview';
    const parts = pathname.split('/').filter(Boolean);
    return `Executive / ${parts.map((p) => p.replace(/-/g, ' ')).join(' / ')}`;
  }, [pathname]);

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <div className="shell">
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="brand-mark">BA</div>
            <div className="brand-copy">
              <b>Bhumi Amartya</b>
              <span>Founder Intelligence</span>
            </div>
          </div>
          <button
            className="btn mobile-only"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu"
            style={{ background: 'transparent', color: '#eaf2ed', border: '1px solid rgba(255,255,255,0.2)', padding: '4px 6px', borderRadius: 6 }}
          >
            <X size={14} />
          </button>
        </div>
        {navGroups.map((group) => {
          const isOpen = openGroups[group.label] ?? true;
          return (
            <div key={group.label}>
              <button
                type="button"
                onClick={() => toggleGroup(group.label)}
                className="nav-label"
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'transparent',
                  border: 0,
                  textAlign: 'left',
                }}
              >
                <span>{group.label}</span>
                {isOpen ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
              </button>
              {isOpen &&
                group.items.map(({ href, text, icon: Icon }) => (
                  <Link
                    key={`${group.label}-${href}-${text}`}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={`nav-link ${activeFor(pathname, href) ? 'active' : ''}`}
                  >
                    <Icon />
                    <span>{text}</span>
                  </Link>
                ))}
            </div>
          );
        })}
      </aside>
      <div className="main-wrap">
        <header className="topbar" style={{ gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <button
              className="btn mobile-only"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Buka menu"
              style={{ padding: '5px 8px', borderRadius: 6 }}
            >
              <Menu size={15} />
            </button>
            <div style={{ minWidth: 0 }}>
              <div className="topbar-title">Bhumi Founder Intelligence</div>
              <div style={{ fontSize: 10, color: 'var(--muted)', textTransform: 'capitalize' }}>{breadcrumb}</div>
            </div>
          </div>

          <div style={{ position: 'relative', flex: '0 1 240px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, border: '1px solid var(--line)', borderRadius: 8, padding: '4px 8px', background: '#f8faf9' }}>
              <Search size={13} color="#718078" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari modul, aset, kanal…"
                style={{ border: 0, background: 'transparent', outline: 'none', width: '100%', fontSize: 11 }}
              />
            </div>
            {searchResults.length > 0 && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4, background: 'white', border: '1px solid var(--line)', borderRadius: 8, boxShadow: 'var(--shadow)', zIndex: 50, overflow: 'hidden' }}>
                {searchResults.map((item) => (
                  <button
                    key={item.href + item.text}
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      router.push(item.href);
                    }}
                    style={{ display: 'block', width: '100%', textAlign: 'left', padding: '7px 10px', border: 0, borderBottom: '1px solid var(--line)', background: 'white', fontSize: 11 }}
                  >
                    <b>{item.text}</b> <span style={{ color: 'var(--muted)' }}>({item.href})</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="topbar-meta">
            <span>Asia/Jakarta</span>
            <div className="founder-chip">
              <div className="founder-avatar">W</div>
              <span>wizzare@gmail.com</span>
            </div>
            <button className="btn" onClick={() => founderLogout()} aria-label="Keluar">
              <LogOut size={13} />
            </button>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
