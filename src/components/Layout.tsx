import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Crown, LogIn, LogOut, Menu, Moon, Search, ShieldCheck, Sun, TrendingUp, User, UserPlus, X } from 'lucide-react';
import { TOPICS, byId } from '../data/topics';
import { useAuth } from '../lib/auth';
import CommandSearch from './CommandSearch';
import { OfflineIndicator } from './OfflineIndicator';
import PageTransition from './PageTransition';
import { PWAInstallButton } from './PWAInstallButton';
import VisitorTracker from './VisitorTracker';
import BrandLogo from './BrandLogo';
import founderPhotoFallback from '../assets/founder-ahmad-rifai.jpg';

const NAV_LINKS = [
  { to: '/materi', label: 'Materi' },
  { to: '/plotter', label: 'Plotter' },
  { to: '/kalkulator', label: 'Kalkulator' },
  { to: '/latihan', label: 'Latihan' },
  { to: '/rumus', label: 'Rumus' },
];

const PREF_KEY = 'mathripay_preferences';

function ThemeToggle({
  dark,
  onToggle,
  className = 'inline-flex',
}: {
  dark: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      data-testid="theme-toggle"
      aria-label={dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
      title={dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
      onClick={onToggle}
      className={`touch-target h-7.5 w-7.5 min-[390px]:h-8 min-[390px]:w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${className}`}
    >
      {dark ? <Sun size={14} className="sm:w-[15px] sm:h-[15px]" /> : <Moon size={14} className="sm:w-[15px] sm:h-[15px]" />}
    </button>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, isOwner, logout } = useAuth();
  const [dark, setDark] = useState<boolean>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREF_KEY) || '{}');
      return (saved.theme || 'dark') === 'dark';
    } catch {
      return true;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', dark ? '#070b14' : '#f8fafc');
    }
    const metaIosBar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (metaIosBar) {
      metaIosBar.setAttribute('content', dark ? 'black-translucent' : 'default');
    }
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify({ theme: dark ? 'dark' : 'light' }));
    } catch {
      // ignore
    }
  }, [dark]);

  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setMobileOpen(false);
    setAccountOpen(false);
    setSearchOpen(false);
    if (pathname !== '/') {
      navigate('/');
    }
    window.scrollTo({ top: 0, left: 0, behavior: pathname === '/' ? 'smooth' : 'auto' });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);

    const routeTitles: Record<string, string> = {
      '/': 'mathripay.grafika — Simulasi Matematika, Fisika & Teknik',
      '/materi': `Kurikulum ${TOPICS.length} Lab Fisika, Mekanika Teknik, Industri, Kimia & Kalkulus — mathripay.grafika`,
      '/plotter': 'Plotter Multi-Fungsi & Kalkulus — mathripay.grafika',
      '/kalkulator': 'Kalkulator Ilmiah, Solver & Konverter Teknik — mathripay.grafika',
      '/latihan': 'Latihan Soal & Pembahasan Sains & Teknik — mathripay.grafika',
      '/rumus': 'Kompendium Persamaan Fisika, Mekanika & Teknik — mathripay.grafika',
      '/metodologi': 'Metodologi Numerik, Standar Rekayasa & Disclaimer — mathripay.grafika',
      '/layanan': 'Layanan Pro, Template Excel & Gerbang Pembayaran — mathripay.grafika',
      '/progres': 'Progres Belajar & Penguasaan — mathripay.grafika',
      '/masuk': 'Masuk Akun — mathripay.grafika',
      '/daftar': 'Daftar Akun — mathripay.grafika',
      '/kelola-studio-rifai': 'Akses Terbatas — mathripay.grafika',
    };

    let pageTitle = routeTitles[pathname];
    if (!pageTitle && pathname.startsWith('/materi/')) {
      const topic = byId[pathname.slice('/materi/'.length)];
      if (topic) {
        pageTitle = `${topic.title} (${topic.cat}) — mathripay.grafika`;
      }
    }
    document.title = pageTitle || 'mathripay.grafika — Simulasi Matematika, Fisika & Teknik';

    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (robotsMeta) {
      robotsMeta.setAttribute(
        'content',
        pathname.startsWith('/kelola-studio-rifai')
          ? 'noindex, nofollow'
          : 'index, follow'
      );
    }

    const canonicalUrl = `${window.location.origin}${pathname}`;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    let ogUrl = document.querySelector('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.setAttribute('content', canonicalUrl);
  }, [pathname]);

  return (
    <div className="flex min-h-[100dvh] w-full flex-col overflow-x-clip bg-[var(--bg)] text-[var(--ink)] transition-colors duration-150">
      <VisitorTracker />
      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
      <header className="safe-top sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md">
        <div className="shell-container flex h-14 sm:h-16 items-center justify-between gap-2 sm:gap-4 lg:gap-6">
          {/* Zone 1: Crisp gear + sine-wave SVG brand logo & wordmark */}
          <Link
            to="/"
            onClick={handleHomeClick}
            data-testid="nav-logo"
            aria-label="mathripay.grafika — Beranda"
            className="inline-flex min-w-0 min-h-[44px] shrink cursor-pointer items-center whitespace-nowrap rounded-md py-1 transition-opacity hover:opacity-85 active:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
          >
            <BrandLogo variant="header" />
          </Link>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav aria-label="Navigasi utama" className="hidden items-center gap-3.5 lg:gap-6 md:flex">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative inline-flex h-16 items-center whitespace-nowrap shrink-0 text-[13px] lg:text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'text-[var(--ink)] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[var(--accent)]'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single clear set of utilities & primary CTAs (Search sm+, PWA lg+, Go Pro, Masuk/Akun, Theme, Menu md:hidden) */}
          <div className="flex items-center gap-1 min-[390px]:gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              data-testid="quick-search-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Pencarian cepat"
              className="touch-target hidden sm:inline-flex h-9 w-9 lg:w-auto items-center justify-center lg:gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] lg:px-2.5 text-xs font-medium text-[var(--muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)] shrink-0"
            >
              <Search size={14} />
              <span className="hidden lg:inline">Cari</span>
              <kbd className="hidden xl:inline rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted)]">
                ⌘K
              </kbd>
            </button>
            <div className="hidden lg:flex items-center">
              <PWAInstallButton variant="header" />
            </div>
            <span aria-hidden="true" className="hidden sm:block h-4 w-px bg-[var(--border)] mx-0.5" />
            <Link
              to="/layanan"
              data-testid="nav-go-pro"
              aria-current={pathname === '/layanan' ? 'page' : undefined}
              className={`touch-target-pill inline-flex h-7 sm:h-8 items-center gap-1 rounded-md sm:rounded-lg bg-[var(--accent)] px-1.5 min-[390px]:px-2 sm:px-2.5 text-[10px] min-[390px]:text-[10.5px] sm:text-[11px] font-bold text-[var(--accent-fg)] shadow-xs transition-all hover:opacity-90 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                pathname === '/layanan'
                  ? 'ring-1 ring-[var(--accent)]/60 brightness-105'
                  : ''
              }`}
            >
              <Crown size={11} className="shrink-0 sm:w-[12px] sm:h-[12px]" />
              <span>Go Pro</span>
            </Link>
            {user ? (
              <div ref={accountMenuRef} className="relative">
                <button
                  type="button"
                  data-testid="user-menu-btn"
                  onClick={() => setAccountOpen((o) => !o)}
                  className="touch-target-pill inline-flex h-7.5 min-[390px]:h-8 sm:h-9 items-center gap-1 sm:gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-1.5 min-[390px]:px-2 sm:px-2.5 sm:pr-3 text-[11px] sm:text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] whitespace-nowrap shrink-0"
                >
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[var(--accent)] font-mono text-[10px] font-bold text-[var(--accent-fg)]">
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="hidden min-[500px]:inline max-w-[84px] sm:max-w-[96px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown size={12} className="text-[var(--muted)]" />
                </button>
                {accountOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-xl z-50">
                    <div className="border-b border-[var(--border)] px-3 py-2">
                      <div className="truncate text-xs font-bold text-[var(--ink)]">{user.name}</div>
                      <div className="truncate text-[11px] text-[var(--muted)]">
                        {user.email || user.phone || 'Akun Terdaftar'}
                      </div>
                    </div>
                    <Link
                      to="/progres"
                      className="mt-1 flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
                    >
                      <TrendingUp size={14} className="text-[var(--accent)]" />
                      Progres &amp; Akun
                    </Link>
                    {isOwner && (
                      <Link
                        to="/kelola-studio-rifai"
                        data-testid="nav-owner-monitoring"
                        className="flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-medium text-[var(--accent)] hover:bg-[var(--surface-subtle)]"
                      >
                        <ShieldCheck size={14} />
                        Monitoring Pemilik
                      </Link>
                    )}
                    <button
                      type="button"
                      data-testid="btn-logout"
                      onClick={() => {
                        setAccountOpen(false);
                        setConfirmLogoutOpen(true);
                      }}
                      className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-medium text-[var(--danger)] hover:bg-[var(--surface-subtle)]"
                    >
                      <LogOut size={14} />
                      Keluar
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                <Link
                  to="/masuk"
                  data-testid="nav-login"
                  className="touch-target-pill inline-flex h-7.5 min-[390px]:h-8 sm:h-9 items-center gap-1 sm:gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 min-[390px]:px-2.5 sm:px-3 text-[10.5px] min-[390px]:text-[11px] sm:text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap shrink-0"
                >
                  <User size={12} className="hidden min-[480px]:inline shrink-0 text-[var(--accent)] sm:w-[13px] sm:h-[13px]" />
                  <span>Masuk</span>
                </Link>
                <Link
                  to="/daftar"
                  data-testid="nav-signup"
                  className="touch-target-pill hidden min-[440px]:inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2.5 sm:px-3 text-[11px] sm:text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] whitespace-nowrap shrink-0"
                >
                  <UserPlus size={12} className="shrink-0 sm:w-[13px] sm:h-[13px]" />
                  <span>Daftar</span>
                </Link>
              </div>
            )}
            <ThemeToggle dark={dark} onToggle={() => setDark((d) => !d)} />
            <button
              type="button"
              aria-label="Menu navigasi"
              onClick={() => setMobileOpen((o) => !o)}
              className="touch-target inline-flex h-7.5 w-7.5 min-[390px]:h-8 min-[390px]:w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] md:hidden shrink-0"
            >
              {mobileOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileOpen && (
          <div className="safe-bottom max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain border-t border-[var(--border)] bg-[var(--surface)] md:hidden">
            <nav className="shell-container flex flex-col gap-1 py-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setSearchOpen(true);
                }}
                className="sm:hidden mb-1 min-h-[44px] flex w-full items-center gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-xs font-medium text-[var(--muted)]"
              >
                <Search size={14} className="shrink-0 text-[var(--accent)]" />
                <span>Cari materi, rumus, atau kalkulator...</span>
              </button>
              <NavLink
                to="/"
                end
                onClick={handleHomeClick}
                className={({ isActive }) =>
                  `min-h-[44px] flex items-center rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                  }`
                }
              >
                Beranda
              </NavLink>
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `min-h-[44px] flex items-center rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/progres"
                className={({ isActive }) =>
                  `min-h-[44px] flex items-center rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                  }`
                }
              >
                Progres Belajar
              </NavLink>
              <NavLink
                to="/metodologi"
                className={({ isActive }) =>
                  `min-h-[44px] flex items-center rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                  }`
                }
              >
                Metodologi &amp; Standar
              </NavLink>
              <Link
                to="/layanan?tab=donasi"
                className="min-h-[44px] flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
              >
                Support Pengembang &amp; Donasi
              </Link>

              {!user && (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border)] mt-1">
                  <Link
                    to="/masuk"
                    className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--ink)]"
                  >
                    <LogIn size={14} className="text-[var(--accent)]" />
                    Masuk
                  </Link>
                  <Link
                    to="/daftar"
                    className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[var(--accent-fg)]"
                  >
                    <UserPlus size={14} />
                    Daftar
                  </Link>
                </div>
              )}

              <div className="pt-1">
                <PWAInstallButton variant="drawer" />
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="w-full min-w-0 flex-1 overflow-x-clip">
        <div className="shell-container min-w-0">
          <PageTransition />
        </div>
      </main>

      <PWAInstallButton variant="banner" />

      <footer className="safe-bottom mt-10 w-full border-t border-[var(--border)] bg-[var(--surface)] sm:mt-14">
        <div className="shell-container space-y-5 py-7 text-xs text-[var(--muted)] sm:space-y-6 sm:py-9">
          <div className="grid gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-[1.6fr_1fr_1fr]">
            <div className="min-w-0 space-y-3.5">
              <div className="space-y-2">
                <Link
                  to="/"
                  onClick={handleHomeClick}
                  data-testid="footer-brand"
                  aria-label="mathripay.grafika — Studio Simulasi Sains & Teknik"
                  className="group inline-flex min-h-[44px] cursor-pointer items-center rounded-md transition-opacity hover:opacity-90 active:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                >
                  <BrandLogo variant="footer" className="h-11 w-auto max-w-full shrink-0" />
                </Link>
                <p className="max-w-md text-xs leading-relaxed text-[var(--muted)]">
                  Ruang kerja simulasi real-time, kompendium persamaan SI, dan bank soal terkurasi untuk analisis Fisika, Mekanika Teknik, Teknik Mesin, Sipil, Industri, Kimia, Elektro, Sains Data, dan Kalkulus 3D.
                </p>
              </div>

              <div
                data-testid="footer-developer"
                className="flex max-w-md items-center gap-3 border-t border-[var(--border)] pt-3.5"
              >
                <img
                  src="/assets/aistudio/IMG-20261114-WA0080_db34213e.jpg"
                  alt="Ahmad Rifai — Mechanical Engineer"
                  width={48}
                  height={48}
                  loading="eager"
                  decoding="async"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.dataset.fallbackApplied) return;
                    img.dataset.fallbackApplied = '1';
                    img.src = founderPhotoFallback;
                  }}
                  className="h-12 w-12 shrink-0 rounded-lg border border-[var(--border)] object-cover object-top"
                />
                <div className="min-w-0">
                  <div className="text-[10px] font-medium uppercase tracking-wider text-[var(--muted)]">
                    Dirancang oleh
                  </div>
                  <div className="mt-0.5 font-display text-sm font-bold text-[var(--ink)] truncate">
                    Ahmad Rifai
                  </div>
                  <div className="text-xs font-medium text-[var(--accent)] truncate">
                    Mechanical Engineer
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink)]">
                Laboratorium &amp; Perangkat
              </div>
              <div className="flex flex-col gap-0.5 sm:gap-1.5">
                <Link to="/materi" className="flex min-h-[44px] sm:min-h-[28px] items-center hover:text-[var(--ink)] transition-colors">
                  Kurikulum {TOPICS.length} Lab Simulasi
                </Link>
                <Link to="/plotter" className="flex min-h-[44px] sm:min-h-[28px] items-center hover:text-[var(--ink)] transition-colors">
                  Plotter Multi-Fungsi &amp; Kalkulus
                </Link>
                <Link to="/kalkulator" className="flex min-h-[44px] sm:min-h-[28px] items-center hover:text-[var(--ink)] transition-colors">
                  Kalkulator Teknik &amp; Konverter SI
                </Link>
                <Link to="/latihan" className="flex min-h-[44px] sm:min-h-[28px] items-center hover:text-[var(--ink)] transition-colors">
                  Bank Soal &amp; Pembahasan
                </Link>
                <Link to="/rumus" className="flex min-h-[44px] sm:min-h-[28px] items-center hover:text-[var(--ink)] transition-colors">
                  Kompendium Persamaan Fisika &amp; Teknik
                </Link>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink)]">
                Layanan, Metodologi &amp; Akun
              </div>
              <div className="flex flex-col gap-0.5 sm:gap-1.5">
                <Link to="/layanan" className="flex min-h-[44px] sm:min-h-[28px] items-center font-semibold text-[var(--accent)] hover:underline transition-colors">
                  Akses Pro &amp; Template Teknik
                </Link>
                <Link to="/layanan?tab=donasi" className="flex min-h-[44px] sm:min-h-[28px] items-center hover:text-[var(--ink)] transition-colors">
                  Support Pengembang &amp; Donasi
                </Link>
                <Link to="/metodologi" className="flex min-h-[44px] sm:min-h-[28px] items-center hover:text-[var(--ink)] transition-colors">
                  Metodologi, Standar &amp; Disclaimer
                </Link>
                <Link to="/progres" className="flex min-h-[44px] sm:min-h-[28px] items-center hover:text-[var(--ink)] transition-colors">
                  Workspace &amp; Progres Belajar
                </Link>
                <Link to="/masuk" className="flex min-h-[44px] sm:min-h-[28px] items-center hover:text-[var(--ink)] transition-colors">
                  Masuk Akun Studio
                </Link>
                <Link to="/daftar" className="flex min-h-[44px] sm:min-h-[28px] items-center hover:text-[var(--ink)] transition-colors">
                  Daftar Akun Baru
                </Link>
              </div>
            </div>
          </div>

          <div
            data-testid="footer-legal"
            className="flex flex-col justify-between gap-2 border-t border-[var(--border)] pt-4 text-xs sm:flex-row sm:items-center"
          >
            <div>
              &copy; {new Date().getFullYear()}{' '}
              <span className="font-display font-bold text-[var(--ink)]">
                mathripay<span className="text-[var(--accent)]">.grafika</span>
              </span>{' '}
              &middot; Ahmad Rifai (Mechanical Engineer)
            </div>
            <div className="font-medium text-[var(--muted)]">All Rights Reserved.</div>
          </div>
        </div>
      </footer>
      <OfflineIndicator />

      {confirmLogoutOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="layout-logout-title"
          className="safe-top safe-bottom safe-inline fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur-sm"
        >
          <div className="w-full max-w-md px-4">
            <div className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4 shadow-xl">
            <h3 id="layout-logout-title" className="font-display text-xl font-bold text-[var(--ink)]">
              Apakah Anda yakin ingin keluar?
            </h3>
            <p className="text-sm leading-relaxed text-[var(--muted)]">
              Progres belajar Anda tetap tersimpan aman di akun maupun peramban ini, dan Anda dapat masuk kembali kapan saja.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmLogoutOpen(false)}
                className="min-h-[44px] rounded-lg border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
              >
                Batal
              </button>
              <button
                type="button"
                data-testid="confirm-logout-btn"
                onClick={() => {
                  setConfirmLogoutOpen(false);
                  void logout();
                }}
                className="min-h-[44px] rounded-lg bg-[var(--danger)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                Ya, Keluar
              </button>
            </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
