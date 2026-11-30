import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Compass,
  FileText,
  FunctionSquare,
  GraduationCap,
  Search,
  Sparkles,
  TrendingUp,
  UserPlus,
  X,
} from 'lucide-react';
import { FORMULA_GROUPS, PHYSICAL_CONSTANTS } from '../data/formulas';
import { TOPICS } from '../data/topics';

type SearchScope = 'all' | 'simulasi' | 'rumus' | 'latihan' | 'alat';

interface SearchItem {
  id: string;
  scope: Exclude<SearchScope, 'all'>;
  title: string;
  subtitle: string;
  category: string;
  to: string;
  keywords: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const SCOPE_TABS: { id: SearchScope; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'simulasi', label: 'Simulasi' },
  { id: 'rumus', label: 'Rumus' },
  { id: 'latihan', label: 'Latihan' },
  { id: 'alat', label: 'Alat' },
];

const STATIC_ITEMS: SearchItem[] = [
  {
    id: 'tool-plotter',
    scope: 'alat',
    title: 'Plotter Multi-Fungsi & Kalkulus',
    subtitle: 'Plot hingga 4 kurva f₁(x)–f₄(x), animasi t, turunan & integral',
    category: 'Alat Visual',
    to: '/plotter',
    keywords: 'grafik kurva turunan integral akar titik potong plotter sinus fungsi',
    icon: FunctionSquare,
  },
  {
    id: 'tool-calc',
    scope: 'alat',
    title: 'Kalkulator Ilmiah, Solver & Pembangun Langkah',
    subtitle: 'Evaluasi ekspresi, kuadrat, SPLDV, akar non-linear, ODE RK4 & regresi',
    category: 'Alat Hitung',
    to: '/kalkulator',
    keywords: 'kalkulator kuadrat spldv root newton bisection rk4 ode regresi pembangun langkah solver',
    icon: Calculator,
  },
  {
    id: 'tool-matrix',
    scope: 'alat',
    title: 'Solver Matriks n×n (Gauss, Invers, Kondisi κ₁ & Jacobi Eigen)',
    subtitle: 'Sistem Ax=b 2×2–6×6 dengan partial pivoting, eigen simetri, tempel Excel & ekspor CSV/PDF',
    category: 'Alat Numerik',
    to: '/kalkulator?tab=matriks',
    keywords: 'matriks gauss pivoting invers determinan eigenvalue eigenvektor kondisi jacobi excel csv',
    icon: Calculator,
  },
  {
    id: 'tool-solver-ode',
    scope: 'alat',
    title: 'Solver Akar Non-Linear, ODE RK4 & Regresi Kurva',
    subtitle: 'Newton–Raphson, Bisection, Runge–Kutta Orde-4, regresi OLS R² & interpolasi Lagrange',
    category: 'Alat Numerik',
    to: '/kalkulator?tab=solver',
    keywords: 'newton raphson bisection akar ode runge kutta rk4 regresi interpolasi lagrange kurva',
    icon: Calculator,
  },
  {
    id: 'tool-eng-widgets',
    scope: 'alat',
    title: 'Kalkulator Desain Teknik & Balok SFD/BMD (ASME · SNI · IEC · ISO)',
    subtitle: 'Balok SFD/BMD, Poros/Bearing/Gear, Pipa Darcy–Weisbach, LMTD, Kabel IEC, Fondasi Terzaghi & ASM/MatWeb',
    category: 'Alat Teknik',
    to: '/kalkulator?tab=teknik',
    keywords: 'tegangan von mises tresca defleksi balok sfd bmd poros bearing gear pipa darcy weisbach pompa lmtd ntu kabel mcb iec puil terzaghi sni konverter si imperial psi astm material',
    icon: Calculator,
  },
  {
    id: 'tool-methodology',
    scope: 'alat',
    title: 'Metodologi Numerik, Standar Rekayasa & Disclaimer',
    subtitle: 'Dokumentasi algoritma, akurasi, rujukan standar ASME/SNI/IEC, disclaimer & changelog',
    category: 'Dokumentasi',
    to: '/metodologi',
    keywords: 'metodologi standar asme sni iec iso agma matweb disclaimer riwayat versi akurasi',
    icon: FileText,
  },
  {
    id: 'tool-services-pro',
    scope: 'alat',
    title: 'Layanan Pro, Bundel Excel & Gerbang Pembayaran (QRIS / VA / Midtrans)',
    subtitle: 'Upgrade Pro laporan PDF berkop proyek, 12 workbook Excel rekayasa & rekomendasi alat CAD',
    category: 'Layanan & Pro',
    to: '/layanan',
    keywords: 'pro bayar qris midtrans xendit mayar template excel ebook jasa sponsor afiliasi checkout',
    icon: Sparkles,
  },
  {
    id: 'practice-all',
    scope: 'latihan',
    title: 'Paket Latihan Umum (276 Soal Terkurasi)',
    subtitle: 'Uji pemahaman lintas Matematika, Fisika, Kimia & Teknik lengkap dengan pembahasan SI',
    category: 'Paket Latihan',
    to: '/latihan',
    keywords: 'kuis latihan soal ujian simulasi xp pembahasan semua paket bank soal',
    icon: GraduationCap,
  },
  {
    id: 'practice-math',
    scope: 'latihan',
    title: 'Paket Latihan: Matematika & Kalkulus',
    subtitle: 'Soal Aljabar, Limit, Turunan, Diferensiasi Implisit, Integral, Matriks & Statistika',
    category: 'Paket Latihan',
    to: '/latihan?discipline=matematika',
    keywords: 'latihan soal paket matematika kalkulus limit turunan integral implisit matriks',
    icon: GraduationCap,
  },
  {
    id: 'practice-science',
    scope: 'latihan',
    title: 'Paket Latihan: Fisika & Kimia Industri',
    subtitle: 'Soal Mekanika, Termodinamika, Listrik, Reaksi Kimia, Stoikiometri & Gravimetri',
    category: 'Paket Latihan',
    to: '/latihan?discipline=sains',
    keywords: 'latihan soal paket fisika kimia stoikiometri gravimetri reaksi termodinamika optik',
    icon: GraduationCap,
  },
  {
    id: 'practice-eng',
    scope: 'latihan',
    title: 'Paket Latihan: Rekayasa & Teknik',
    subtitle: 'Soal Mekanika Teknik, Teknik Mesin, Sipil, Industri, Elektro & Proses Kimia',
    category: 'Paket Latihan',
    to: '/latihan?discipline=teknik',
    keywords: 'latihan soal paket teknik mesin sipil industri elektro mohr truss pompa carnot',
    icon: GraduationCap,
  },
  {
    id: 'practice-challenge',
    scope: 'latihan',
    title: 'Mode Tantangan Ujian (+20 XP / Soal)',
    subtitle: 'Kumpulan soal analisis teknik & sains tingkat lanjut dengan pengatur waktu',
    category: 'Paket Latihan',
    to: '/latihan?difficulty=tantangan',
    keywords: 'tantangan ujian timer latihan sulit lanjutan xp',
    icon: Sparkles,
  },
  {
    id: 'tool-formulas',
    scope: 'rumus',
    title: 'Kompendium Persamaan Fisika, Mekanika & Teknik',
    subtitle: 'Indeks lengkap persamaan baku SI, konstanta fisika & tautan laboratorium',
    category: 'Referensi Rumus',
    to: '/rumus',
    keywords: 'rumus persamaan kompendium fisika mekanika teknik industri kimia konstanta',
    icon: FileText,
  },
  {
    id: 'tool-progress',
    scope: 'alat',
    title: 'Dasbor Progres Belajar & Lencana Pencapaian',
    subtitle: 'Bilah progres modul, lencana pencapaian, XP, streak & catatan pribadi',
    category: 'Dasbor Pengguna',
    to: '/progres',
    keywords: 'progres xp streak lencana badge pencapaian catatan bookmark backup dasbor',
    icon: TrendingUp,
  },
  {
    id: 'tool-signup',
    scope: 'alat',
    title: 'Daftar / Masuk Akun Studio',
    subtitle: 'Sinkronisasi cloud Firebase & database server',
    category: 'Akun',
    to: '/daftar',
    keywords: 'daftar login masuk signup akun google firebase',
    icon: UserPlus,
  },
];

function scoreItem(item: SearchItem, tokens: string[], fullQuery: string): number {
  const titleLower = item.title.toLowerCase();
  const subLower = item.subtitle.toLowerCase();
  const catLower = item.category.toLowerCase();
  const haystack = `${titleLower} ${subLower} ${catLower} ${item.keywords}`;

  if (!tokens.every((tok) => haystack.includes(tok))) return -1;

  let score = 0;
  if (titleLower === fullQuery) score += 120;
  else if (titleLower.startsWith(fullQuery)) score += 80;
  else if (titleLower.includes(fullQuery)) score += 50;

  for (const tok of tokens) {
    if (titleLower.includes(tok)) score += 20;
    else if (catLower.includes(tok)) score += 10;
    else if (subLower.includes(tok)) score += 8;
    else score += 4;
  }

  if (item.scope === 'simulasi') score += 3;
  if (item.scope === 'rumus') score += 2;
  return score;
}

export default function CommandSearch({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('all');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  const allItems = useMemo<SearchItem[]>(() => {
    const topicItems: SearchItem[] = TOPICS.map((t) => ({
      id: `topic-${t.id}`,
      scope: 'simulasi',
      title: t.title,
      subtitle: `${t.short} · ${t.formula}`,
      category: `Simulasi · ${t.cat}`,
      to: `/materi/${t.id}`,
      keywords: `simulasi lab materi ${t.title} ${t.short} ${t.cat} ${t.formula}`.toLowerCase(),
      icon: BookOpen,
    }));

    const topicPracticeItems: SearchItem[] = TOPICS.map((t) => ({
      id: `practice-topic-${t.id}`,
      scope: 'latihan',
      title: `Latihan: ${t.title}`,
      subtitle: `Paket soal interaktif & pembahasan ${t.cat}`,
      category: `Latihan · ${t.cat}`,
      to: `/latihan?topic=${t.id}`,
      keywords: `latihan soal kuis uji paket ${t.title} ${t.cat} ${t.short}`.toLowerCase(),
      icon: GraduationCap,
    }));

    const formulaGroupItems: SearchItem[] = FORMULA_GROUPS.map((grp) => ({
      id: `formula-grp-${grp.id}`,
      scope: 'rumus',
      title: grp.title,
      subtitle: grp.summary,
      category: `Rumus · ${grp.domain}`,
      to: `/rumus?q=${encodeURIComponent(grp.title)}#${grp.anchorId}`,
      keywords: `rumus persamaan hukum ${grp.domain} ${grp.title} ${grp.summary}`.toLowerCase(),
      icon: FileText,
    }));

    const formulaRowItems: SearchItem[] = FORMULA_GROUPS.flatMap((grp) =>
      grp.rows.map(([name, equation, notes], idx) => ({
        id: `formula-row-${grp.id}-${idx}`,
        scope: 'rumus' as const,
        title: name,
        subtitle: `${equation} (${notes})`,
        category: `Rumus · ${grp.domain}`,
        to: `/rumus?q=${encodeURIComponent(name)}#${grp.anchorId}`,
        keywords: `rumus persamaan formula ${grp.domain} ${grp.title} ${name} ${equation} ${notes}`.toLowerCase(),
        icon: FileText,
      }))
    );

    const constantItems: SearchItem[] = PHYSICAL_CONSTANTS.map((c) => ({
      id: `const-${c.symbol}`,
      scope: 'rumus',
      title: `${c.name} (${c.symbol})`,
      subtitle: `Nilai baku SI: ${c.symbol} = ${c.value} ${c.unit}`,
      category: 'Konstanta SI',
      to: `/rumus?q=${encodeURIComponent(c.name)}`,
      keywords: `konstanta fisika kimia si ${c.name} ${c.symbol} ${c.unit}`.toLowerCase(),
      icon: FileText,
    }));

    return [
      ...STATIC_ITEMS,
      ...topicItems,
      ...formulaGroupItems,
      ...formulaRowItems,
      ...constantItems,
      ...topicPracticeItems,
    ];
  }, []);

  const scopedItems = useMemo(() => {
    if (scope === 'all') return allItems;
    return allItems.filter((item) => item.scope === scope);
  }, [allItems, scope]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      if (scope === 'all') {
        const featuredIds = [
          'tool-plotter',
          'tool-calc',
          'practice-all',
          'tool-formulas',
          'tool-progress',
          'topic-maksmin',
          'topic-diferensiasi-implisit',
          'topic-stoikiometri-pereaksi-pembatas',
          'topic-analisis-gravimetri',
          'topic-lingkaran-mohr',
        ];
        const featured = featuredIds
          .map((id) => scopedItems.find((x) => x.id === id))
          .filter((x): x is SearchItem => Boolean(x));
        return featured.length ? featured : scopedItems.slice(0, 10);
      }
      return scopedItems.slice(0, 14);
    }

    const tokens = q.split(/\s+/).filter(Boolean);
    return scopedItems
      .map((item) => ({ item, score: scoreItem(item, tokens, q) }))
      .filter((entry) => entry.score >= 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 16)
      .map((entry) => entry.item);
  }, [scopedItems, query, scope]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setScope('all');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, scope]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.children[activeIdx] as HTMLElement | undefined;
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIdx, open]);

  if (!open) return null;

  const selectItem = (item: SearchItem) => {
    onClose();
    navigate(item.to);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[activeIdx]) {
      e.preventDefault();
      selectItem(filtered[activeIdx]);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian global simulasi, rumus, latihan, dan alat"
      data-testid="global-search-dialog"
      onClick={onClose}
      className="safe-top safe-bottom safe-inline fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm"
    >
      <div className="flex w-full justify-center px-3.5 min-[400px]:px-4 pt-12 sm:pt-20">
      <div
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3">
          <Search size={18} className="shrink-0 text-[var(--accent)]" />
          <input
            ref={inputRef}
            data-testid="global-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Cari ${TOPICS.length} simulasi, rumus SI, paket latihan, atau alat teknik...`}
            className="w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
          >
            <X size={16} />
          </button>
        </div>

        {/* Scope Filter Tabs */}
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-subtle)]/50 px-3 py-2">
          <div
            role="group"
            aria-label="Filter kategori pencarian"
            className="flex flex-wrap items-center gap-1"
          >
            {SCOPE_TABS.map((tab) => {
              const active = scope === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`search-scope-${tab.id}`}
                  onClick={() => setScope(tab.id)}
                  className={`touch-target-pill min-h-[36px] rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <span className="hidden sm:inline font-mono text-[11px] text-[var(--muted)] tabular-nums">
            {filtered.length} hasil
          </span>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <div className="text-xs font-medium text-[var(--ink)]">
                Tidak ditemukan hasil untuk &ldquo;{query}&rdquo;.
              </div>
              <p className="text-[11px] text-[var(--muted)]">
                Coba kata kunci seperti &ldquo;gravimetri&rdquo;, &ldquo;mohr&rdquo;, &ldquo;turunan&rdquo;, &ldquo;carnot&rdquo;, atau &ldquo;latihan kimia&rdquo;.
              </p>
            </div>
          ) : (
            <ul ref={listRef} className="space-y-1">
              {filtered.map((item, idx) => {
                const Icon = item.icon || Compass;
                const active = idx === activeIdx;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => selectItem(item)}
                      className={`flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        active ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--surface-subtle)]'
                      }`}
                    >
                      <div
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          active
                            ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                            : 'bg-[var(--surface-subtle)] text-[var(--accent)]'
                        }`}
                      >
                        <Icon size={16} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-semibold text-[var(--ink)]">
                            {item.title}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] font-medium text-[var(--accent)]">
                            {item.category}
                          </span>
                        </div>
                        <div className="truncate text-xs text-[var(--muted)]">{item.subtitle}</div>
                      </div>
                      <ArrowRight
                        size={14}
                        className={`shrink-0 transition-transform ${
                          active ? 'translate-x-0.5 text-[var(--accent)]' : 'text-[var(--muted)]'
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--bg)]/50 px-4 py-2 text-[11px] text-[var(--muted)]">
          <span>Gunakan ↑ ↓ untuk memilih, Enter untuk buka</span>
          <span className="font-mono">⌘K / Esc</span>
        </div>
      </div>
      </div>
    </div>
  );
}
