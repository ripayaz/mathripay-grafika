import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, Search } from 'lucide-react';
import { CATS, TOPICS, type CategoryName, type TopicMeta } from '../data/topics';
import { parse } from '../lib/graph';
import { mastery, useProgress } from '../lib/progress';

export type TopicDifficulty = 'Dasar' | 'Menengah' | 'Lanjut / FE-PE';
export type CurriculumTrack = 'Semua' | 'Matematika SMA' | 'Matematika Kuliah';

const DIFFICULTY_OPTIONS: ('Semua' | TopicDifficulty)[] = [
  'Semua',
  'Dasar',
  'Menengah',
  'Lanjut / FE-PE',
];

const TRACK_OPTIONS: CurriculumTrack[] = ['Semua', 'Matematika SMA', 'Matematika Kuliah'];

const MATH_CATS = new Set<CategoryName>(['Aljabar', 'Kalkulus', 'Geometri', 'Data & Peluang']);

const MATH_SMA_IDS = new Set([
  'linear',
  'kuadrat',
  'eksponen',
  'trigonometri',
  'komposisi',
  'barisan',
  'spldv',
  'proglin',
  'nilai-mutlak',
  'pertidaksamaan-rasional-akar',
  'induksi-logika-matematika',
  'polinomial-akar',
  'bilangan-kompleks-argand',
  'limit',
  'turunan',
  'integral',
  'maksmin',
  'matriks',
  'vektor',
  'lingkaran',
  'transformasi',
  'kerucut',
  'segitiga-sinus-kosinus',
  'statistika',
  'peluang',
  'kaidah-pencacahan-binomial',
  'distribusi-normal',
  'distribusi-probabilitas-diskrit',
  'kombinatorika-bayes',
]);

const MATH_KULIAH_IDS = new Set([
  'induksi-logika-matematika',
  'bilangan-kompleks-argand',
  'deret-taylor',
  'benda-putar',
  'medan-arah-ode',
  'integral-substitusi-parsial',
  'kurva-polar-parametrik',
  'deret-fourier-harmonik',
  'diferensiasi-implisit',
  'kalkulus-multivariabel-gradien',
  'transformasi-laplace-ode',
  'integrasi-numerik-galat',
  'integral-lipat-volume',
  'persamaan-diferensial-orde2',
  'transformasi-fourier-fft',
  'aljabar-linear-eigen',
  'geometri-analitik-3d-bidang',
  'ruang-vektor-svd-orthogonality',
  'regresi',
  'uji-hipotesis-statistik',
  'distribusi-probabilitas-diskrit',
  'kombinatorika-bayes',
]);

export function getMathTrackLabel(t: TopicMeta): string | null {
  if (!MATH_CATS.has(t.cat)) return null;
  const isSma = MATH_SMA_IDS.has(t.id);
  const isKuliah = MATH_KULIAH_IDS.has(t.id);
  if (isSma && isKuliah) return 'SMA & Kuliah';
  if (isKuliah) return 'Kuliah';
  if (isSma) return 'SMA';
  return null;
}

const BASIC_IDS = new Set([
  'linear',
  'kuadrat',
  'eksponen',
  'trigonometri',
  'komposisi',
  'barisan',
  'spldv',
  'vektor',
  'lingkaran',
  'statistika',
  'peluang',
  'pertidaksamaan-rasional-akar',
  'kaidah-pencacahan-binomial',
  'gerak-parabola',
  'osilasi-pegas',
  'hukum-newton',
  'usaha-energi',
  'momentum-impuls',
  'titrasi-asam-basa',
  'stoikiometri-pereaksi-pembatas',
  'gas-ideal-kinetik',
]);

const MENENGAH_IDS = new Set([
  'polinomial-akar',
  'bilangan-kompleks-argand',
  'induksi-logika-matematika',
  'distribusi-probabilitas-diskrit',
  'geometri-analitik-3d-bidang',
  'kombinatorika-bayes',
  'ruang-vektor-svd-orthogonality',
]);

const ADVANCED_CATS = new Set<CategoryName>([
  'Mekanika Teknik',
  'Teknik Mesin',
  'Teknik Sipil',
  'Teknik Industri',
  'Teknik Elektro',
  'Teknik Kimia & Sistem',
]);

export function getTopicDifficulty(t: TopicMeta): TopicDifficulty {
  if (BASIC_IDS.has(t.id)) return 'Dasar';
  if (
    t.id.includes('fourier') ||
    t.id.includes('laplace') ||
    t.id.includes('eigen') ||
    t.id.includes('multivariabel') ||
    t.id.includes('integrasi-numerik') ||
    t.id.includes('integral-lipat') ||
    t.id.includes('diferensial-orde2') ||
    t.id.includes('mohr') ||
    t.id.includes('buckling') ||
    t.id.includes('tekuk') ||
    t.id.includes('fatik') ||
    t.id.includes('mccabe') ||
    t.id.includes('cstr') ||
    t.id.includes('pid') ||
    t.id.includes('kuantum') ||
    t.id.includes('relativitas') ||
    t.id.includes('implisit') ||
    t.id.includes('integral') ||
    t.id.includes('rembesan') ||
    t.id.includes('motor-induksi') ||
    t.id.includes('siklus-') ||
    t.id.includes('terzaghi')
  ) {
    return 'Lanjut / FE-PE';
  }
  if (ADVANCED_CATS.has(t.cat)) {
    return 'Lanjut / FE-PE';
  }
  if (MENENGAH_IDS.has(t.id)) {
    return 'Menengah';
  }
  if (t.cat === 'Kalkulus' || t.cat === 'Fisika' || t.cat === 'Kimia' || t.cat === 'Data & Peluang') {
    return 'Menengah';
  }
  return 'Dasar';
}

function MiniCurvePreview({ expr }: { expr: string }) {
  const pathD = useMemo(() => {
    const fn = parse(expr);
    if (!fn) return 'M 0 24 L 120 24';
    const w = 120;
    const h = 44;
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const x = -3 + (i / 40) * 6;
      const y = fn(x, 0);
      if (!Number.isFinite(y)) continue;
      const px = (i / 40) * w;
      const py = Math.min(h - 3, Math.max(3, h / 2 - y * 9));
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return pts.join(' ') || 'M 0 24 L 120 24';
  }, [expr]);

  return (
    <svg viewBox="0 0 120 44" className="h-11 w-28 shrink-0" aria-hidden="true">
      <line x1="0" y1="22" x2="120" y2="22" stroke="var(--border)" strokeWidth="1" />
      <line x1="60" y1="0" x2="60" y2="44" stroke="var(--border)" strokeWidth="1" />
      <path d={pathD} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function TopicGrid({ showFilters = true }: { showFilters?: boolean }) {
  const st = useProgress();
  const [searchParams, setSearchParams] = useSearchParams();
  const [cat, setCat] = useState<'Semua' | CategoryName>('Semua');
  const [diff, setDiff] = useState<'Semua' | TopicDifficulty>('Semua');
  const [track, setTrack] = useState<CurriculumTrack>('Semua');
  const [query, setQuery] = useState<string>(() => searchParams.get('q') || '');

  useEffect(() => {
    const qUrl = searchParams.get('q') || '';
    if (qUrl !== query && showFilters) {
      setQuery(qUrl);
    }
    // Only sync when URL param changes externally
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleQueryChange = (val: string) => {
    setQuery(val);
    if (!showFilters) return;
    const next = new URLSearchParams(searchParams);
    if (val.trim()) next.set('q', val);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOPICS.filter((t) => {
      const matchCat = cat === 'Semua' || t.cat === cat;
      const matchTrack =
        track === 'Semua' ||
        (track === 'Matematika SMA' && MATH_SMA_IDS.has(t.id)) ||
        (track === 'Matematika Kuliah' && MATH_KULIAH_IDS.has(t.id));
      const level = getTopicDifficulty(t);
      const matchDiff = diff === 'Semua' || level === diff;
      const mathTier = getMathTrackLabel(t) || '';
      const matchQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.short.toLowerCase().includes(q) ||
        t.cat.toLowerCase().includes(q) ||
        t.formula.toLowerCase().includes(q) ||
        level.toLowerCase().includes(q) ||
        mathTier.toLowerCase().includes(q);
      return matchCat && matchTrack && matchDiff && matchQuery;
    });
  }, [cat, track, diff, query]);

  return (
    <div className="space-y-6">
      {showFilters && (
        <div className="studio-panel p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative min-w-0 flex-1 lg:max-w-sm">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
              <input
                type="search"
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                placeholder="Cari topik, teknik, atau rumus..."
                aria-label="Cari topik simulasi"
                className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] py-1.5 pl-9 pr-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label className="inline-flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-[var(--muted)]">Jalur</span>
                <select
                  aria-label="Filter jalur matematika"
                  data-testid="topic-track-select"
                  value={track}
                  onChange={(e) => setTrack(e.target.value as CurriculumTrack)}
                  className="min-h-[38px] rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-semibold text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {TRACK_OPTIONS.map((tr) => (
                    <option key={tr} value={tr}>
                      {tr}
                    </option>
                  ))}
                </select>
              </label>

              <label className="inline-flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-[var(--muted)]">Tingkat</span>
                <select
                  aria-label="Filter tingkat kesulitan"
                  data-testid="topic-diff-select"
                  value={diff}
                  onChange={(e) => setDiff(e.target.value as 'Semua' | TopicDifficulty)}
                  className="min-h-[38px] rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-semibold text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {DIFFICULTY_OPTIONS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </label>

              <div className="ml-auto pl-1 font-mono text-[11px] text-[var(--muted)] tabular-nums">
                <strong className="text-[var(--ink)]">{filtered.length}</strong> / {TOPICS.length} lab
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 border-t border-[var(--border)] pt-2.5">
            {(['Semua', ...CATS] as const).map((c) => {
              const active = cat === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCat(c)}
                  className={`touch-target-pill min-h-[38px] whitespace-nowrap shrink-0 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                      : 'text-[var(--muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center space-y-3 text-sm text-[var(--muted)]">
          <div>
            Tidak ada topik yang cocok dengan filter saat ini{query ? ` ("${query}")` : ''}.
          </div>
          <button
            type="button"
            onClick={() => {
              setCat('Semua');
              setTrack('Semua');
              setDiff('Semua');
              handleQueryChange('');
            }}
            className="min-h-[44px] rounded-lg border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
          >
            Reset Semua Filter
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t: TopicMeta) => {
            const pct = mastery(st, t.id);
            const visited = Boolean(st.visited[t.id]);
            const level = getTopicDifficulty(t);
            const mathTier = getMathTrackLabel(t);
            return (
              <Link
                key={t.id}
                to={`/materi/${t.id}`}
                data-testid={`topic-card-${t.id}`}
                className="studio-panel overflow-hidden group min-w-0 flex flex-col justify-between p-4 sm:p-5 transition-colors duration-150 hover:border-[var(--accent)]"
              >
                <div className="min-w-0">
                  <div className="flex min-w-0 items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex min-w-0 items-center gap-1.5 text-[11px] text-[var(--muted)]">
                        <span className="min-w-0 truncate font-semibold text-[var(--accent)]">{t.cat}</span>
                        <span aria-hidden="true">·</span>
                        <span className="shrink-0 font-mono">{mathTier || level}</span>
                        {visited && (
                          <CheckCircle2
                            size={12}
                            aria-label="Sudah dibuka"
                            className="shrink-0 text-[var(--success)]"
                          />
                        )}
                      </div>
                      <h3 className="mt-1.5 font-display text-[17px] font-bold leading-snug text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors break-words">
                        {t.title}
                      </h3>
                    </div>
                    <MiniCurvePreview expr={t.previewExpr} />
                  </div>

                  <p className="mt-2.5 text-sm font-medium leading-relaxed text-[var(--ink)]/90 break-words">
                    {t.short}
                  </p>
                  {t.body[0] && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--muted)] break-words">
                      {t.body[0]}
                    </p>
                  )}
                </div>

                <div className="mt-5 min-w-0 border-t border-[var(--border)] pt-3">
                  <div className="flex min-w-0 items-center justify-between gap-2 font-mono text-xs text-[var(--muted)]">
                    <span className="min-w-0 flex-1 truncate">{t.formula}</span>
                    <span className="inline-flex items-center gap-1 font-sans font-semibold text-[var(--ink)] shrink-0">
                      <span className="tabular-nums">{pct}%</span>
                      <ArrowUpRight size={14} className="text-[var(--muted)] group-hover:text-[var(--accent)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                  <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                    <div
                      className="h-full bg-[var(--accent)] transition-[width] duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

