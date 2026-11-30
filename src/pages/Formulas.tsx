import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Check, Copy, Hash, Search, Star } from 'lucide-react';
import {
  FORMULA_GROUPS,
  PHYSICAL_CONSTANTS,
  type FormulaDomain,
} from '../data/formulas';
import { TOPICS } from '../data/topics';
import { useAuth } from '../lib/auth';
import { CuratedAdSlot, CuratedRecommendations } from '../components/CuratedRecommendations';

const DOMAINS: ('Semua' | FormulaDomain)[] = [
  'Semua',
  'Fisika',
  'Mekanika Teknik',
  'Teknik Mesin',
  'Teknik Sipil',
  'Teknik Industri',
  'Teknik Elektro',
  'Kimia',
  'Matematika',
];

export default function Formulas() {
  const [searchParams] = useSearchParams();
  const { bookmarks, toggleBookmark } = useAuth();
  const [domain, setDomain] = useState<'Semua' | FormulaDomain>('Semua');
  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [onlyFav, setOnlyFav] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null) {
      setQuery(qParam);
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FORMULA_GROUPS.filter((g) => domain === 'Semua' || g.domain === domain)
      .map((grp) => {
        const titleMatch =
          !onlyFav &&
          q &&
          (grp.title.toLowerCase().includes(q) ||
            grp.domain.toLowerCase().includes(q) ||
            grp.summary.toLowerCase().includes(q));
        const rows = grp.rows.filter(([name, formula, notes]) => {
          const rowKey = `${grp.id}-${name}`;
          if (onlyFav && !bookmarks.includes(rowKey)) return false;
          if (!q || titleMatch) return true;
          return (
            name.toLowerCase().includes(q) ||
            formula.toLowerCase().includes(q) ||
            notes.toLowerCase().includes(q)
          );
        });
        return rows.length ? { ...grp, rows } : null;
      })
      .filter((g): g is NonNullable<typeof g> => g !== null);
  }, [domain, query, onlyFav, bookmarks]);

  const copyFormula = (key: string, formula: string) => {
    navigator.clipboard?.writeText(formula).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="py-6 sm:py-9 space-y-8 min-w-0">
      {/* Header */}
      <div className="flex flex-col gap-5 border-b border-[var(--border)] pb-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-3xl">
            <div className="studio-kicker">
              Kompendium Persamaan · Fisika, Kimia, Kalkulus &amp; Rekayasa
            </div>
            <h1 className="balance mt-2 font-display text-3xl font-extrabold text-[var(--ink)] sm:text-5xl">
              Persamaan Penting &amp; Referensi Teknik
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--muted)]">
              Indeks persamaan terstruktur dengan simbol besaran, satuan SI, konstanta fisika, serta tautan langsung menuju {TOPICS.length} laboratorium simulasi &amp; contoh soal interaktif.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              data-testid="btn-filter-bookmarks"
              onClick={() => setOnlyFav((v) => !v)}
              className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                onlyFav
                  ? 'border-[var(--warning)] bg-[var(--warning)]/15 text-[var(--warning)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Star size={14} className={onlyFav ? 'fill-current' : ''} />
              Favorit ({bookmarks.length})
            </button>

            <div className="relative w-full sm:w-72">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari hukum, simbol, atau satuan (Mohr, Ksp, Carnot)..."
                className="min-h-[42px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-2 pl-9 pr-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Discipline Filter Bar */}
        <div className="inline-flex max-w-full flex-wrap items-center gap-1 self-start rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
          {DOMAINS.map((d) => {
            const active = domain === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setDomain(d)}
                className={`touch-target-pill min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {d}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Two-Column Compendium Layout (physics.info style: Sticky Index + Equation Tables) */}
      <div className="grid gap-6 lg:gap-8 lg:grid-cols-[260px_1fr] lg:items-start">
        {/* Left Sticky Sidebar: Anchor Index & Constants */}
        <aside className="min-w-0 space-y-4 lg:space-y-6 lg:sticky lg:top-20">
          <nav
            aria-label="Daftar isi persamaan"
            className="studio-panel p-4 space-y-2"
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
              Daftar Isi Bagian
            </div>
            <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1 text-xs">
              {filtered.map((grp) => (
                <li key={grp.id} className="min-w-0">
                  <a
                    href={`#${grp.anchorId}`}
                    className="flex min-h-[44px] lg:min-h-[34px] items-center gap-1.5 rounded-md px-2 py-1.5 text-[var(--muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
                  >
                    <Hash size={12} className="shrink-0 text-[var(--accent)]" />
                    <span className="leading-snug break-words">{grp.title}</span>
                  </a>
                </li>
              ))}
              <li className="min-w-0">
                <a
                  href="#eq-constants"
                  className="flex min-h-[44px] lg:min-h-[34px] items-center gap-1.5 rounded-md px-2 py-1.5 font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--surface-subtle)]"
                >
                  <Hash size={12} className="shrink-0" />
                  <span>Konstanta Fisika &amp; Teknik SI</span>
                </a>
              </li>
              <li className="min-w-0">
                <a
                  href="#eq-cram-sheet"
                  className="flex min-h-[44px] lg:min-h-[34px] items-center gap-1.5 rounded-md px-2 py-1.5 font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--surface-subtle)]"
                >
                  <Hash size={12} className="mt-0.5 shrink-0" />
                  <span>Ringkasan Perbandingan Konsep</span>
                </a>
              </li>
            </ul>
          </nav>

          <div className="hidden lg:block studio-panel p-4 space-y-2 text-xs">
            <div className="font-bold text-[var(--ink)]">Catatan Simbol SI</div>
            <p className="leading-relaxed text-[var(--muted)]">
              Seluruh persamaan memakai Satuan Internasional (SI) baku kecuali disebutkan lain: panjang (<span className="font-mono text-[var(--ink)]">m</span>), massa (<span className="font-mono text-[var(--ink)]">kg</span>), waktu (<span className="font-mono text-[var(--ink)]">s</span>), arus (<span className="font-mono text-[var(--ink)]">A</span>), suhu (<span className="font-mono text-[var(--ink)]">K</span>), mol (<span className="font-mono text-[var(--ink)]">mol</span>).
            </p>
          </div>
        </aside>

        {/* Right Compendium Sections */}
        <div className="min-w-0 space-y-6 sm:space-y-8">
          {filtered.length === 0 ? (
            <div className="studio-panel p-8 sm:p-10 text-center text-sm text-[var(--muted)]">
              {onlyFav
                ? 'Belum ada rumus favorit yang ditandai bintang.'
                : `Tidak ada persamaan yang cocok dengan kata kunci “${query}”.`}
            </div>
          ) : (
            filtered.map((grp) => (
              <section
                key={grp.id}
                id={grp.anchorId}
                className="studio-panel min-w-0 overflow-hidden scroll-mt-24 p-4 sm:p-6 space-y-4"
              >
                <div className="flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-1.5 text-xs font-semibold text-[var(--accent)]">
                      <span>{grp.domain}</span>
                      <span className="text-[var(--muted)]" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono text-[var(--muted)] break-all">#{grp.anchorId}</span>
                    </div>
                    <h2 className="font-display text-lg sm:text-2xl font-bold text-[var(--ink)] break-words">
                      {grp.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-[var(--muted)] break-words">{grp.summary}</p>
                  </div>
                  <Link
                    to={`/materi/${grp.topicId}`}
                    className="inline-flex min-h-[44px] items-center self-start gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--accent)] transition-colors hover:border-[var(--accent)] whitespace-nowrap shrink-0"
                  >
                    Buka Simulasi &amp; Contoh
                    <ArrowUpRight size={13} />
                  </Link>
                </div>

                {/* Mobile-first hairline equation rows (clean & compact without nested cards) */}
                <div className="divide-y divide-[var(--border)] md:hidden">
                  {grp.rows.map(([name, formula, unitInfo]) => {
                    const rowKey = `${grp.id}-${name}`;
                    const copied = copiedKey === rowKey;
                    const starred = bookmarks.includes(rowKey);
                    return (
                      <div
                        key={rowKey}
                        className="py-3 first:pt-1 last:pb-1 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 text-xs font-semibold text-[var(--ink)] leading-snug break-words">
                            {name}
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              aria-label={starred ? `Hapus favorit ${name}` : `Simpan favorit ${name}`}
                              onClick={() => toggleBookmark(rowKey)}
                              className={`inline-flex h-11 w-11 items-center justify-center rounded-md transition-colors ${
                                starred ? 'text-[var(--warning)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'
                              }`}
                            >
                              <Star size={15} className={starred ? 'fill-current' : ''} />
                            </button>
                            <button
                              type="button"
                              aria-label={`Salin rumus ${name}`}
                              onClick={() => copyFormula(rowKey, formula)}
                              className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[var(--muted)] hover:text-[var(--ink)]"
                            >
                              {copied ? (
                                <Check size={15} className="text-[var(--success)]" />
                              ) : (
                                <Copy size={15} />
                              )}
                            </button>
                          </div>
                        </div>
                        <div className="rounded-md bg-[var(--bg)] px-2.5 py-1.5 font-mono text-xs font-semibold text-[var(--accent)] tabular-nums break-words">
                          {formula}
                        </div>
                        <div className="font-mono text-[11px] text-[var(--muted)] tabular-nums break-words">
                          {unitInfo}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop 4-column compendium table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border)] text-xs font-semibold text-[var(--muted)]">
                        <th className="pb-2.5 pr-4">{grp.headers[0]}</th>
                        <th className="pb-2.5 pr-4">{grp.headers[1]}</th>
                        <th className="pb-2.5 pr-4">{grp.headers[2]}</th>
                        <th className="pb-2.5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]/60">
                      {grp.rows.map(([name, formula, unitInfo]) => {
                        const rowKey = `${grp.id}-${name}`;
                        const copied = copiedKey === rowKey;
                        const starred = bookmarks.includes(rowKey);
                        return (
                          <tr key={rowKey} className="align-top">
                            <td className="py-2.5 pr-4 text-xs font-medium text-[var(--ink)] sm:text-sm">
                              {name}
                            </td>
                            <td className="py-2.5 pr-4 font-mono text-xs font-semibold text-[var(--accent)] tabular-nums break-words">
                              {formula}
                            </td>
                            <td className="py-2.5 pr-4 font-mono text-[11px] text-[var(--muted)] tabular-nums break-words">
                              {unitInfo}
                            </td>
                            <td className="py-2.5 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  aria-label={starred ? `Hapus favorit ${name}` : `Simpan favorit ${name}`}
                                  onClick={() => toggleBookmark(rowKey)}
                                  className={`touch-target inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                                    starred ? 'text-[var(--warning)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'
                                  }`}
                                >
                                  <Star size={14} className={starred ? 'fill-current' : ''} />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Salin rumus ${name}`}
                                  onClick={() => copyFormula(rowKey, formula)}
                                  className="touch-target inline-flex h-9 w-9 items-center justify-center rounded-md text-[var(--muted)] hover:text-[var(--ink)]"
                                >
                                {copied ? (
                                  <Check size={14} className="text-[var(--success)]" />
                                ) : (
                                  <Copy size={14} />
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            ))
          )}

          {/* Physical & Engineering Constants Table */}
          <section
            id="eq-constants"
            className="studio-panel min-w-0 overflow-hidden scroll-mt-24 p-4 sm:p-6 space-y-4"
          >
            <div className="border-b border-[var(--border)] pb-3">
              <div className="studio-kicker">Referensi Konstanta Fundamental</div>
              <h2 className="mt-1 font-display text-lg sm:text-xl font-bold text-[var(--ink)]">
                Konstanta Fisika, Kimia &amp; Material Teknik
              </h2>
            </div>

            {/* Mobile stacked constants list */}
            <div className="space-y-2 md:hidden">
              {PHYSICAL_CONSTANTS.map((c) => (
                <div
                  key={c.name}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border)]/70 bg-[var(--bg)] px-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-[var(--ink)] break-words">{c.name}</div>
                    <div className="mt-0.5 font-mono font-semibold text-[var(--accent)]">{c.symbol}</div>
                  </div>
                  <div className="text-right font-mono shrink-0 tabular-nums">
                    <div className="font-semibold text-[var(--ink)]">{c.value}</div>
                    <div className="text-[11px] text-[var(--muted)]">{c.unit}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] text-xs font-semibold text-[var(--muted)]">
                    <th className="pb-2 pr-4">Konstanta</th>
                    <th className="pb-2 pr-4">Simbol</th>
                    <th className="pb-2 pr-4">Nilai Numerik</th>
                    <th className="pb-2">Satuan SI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]/60">
                  {PHYSICAL_CONSTANTS.map((c) => (
                    <tr key={c.name}>
                      <td className="py-2 pr-4 text-[var(--ink)]">{c.name}</td>
                      <td className="py-2 pr-4 font-mono font-semibold text-[var(--accent)]">{c.symbol}</td>
                      <td className="py-2 pr-4 font-mono font-semibold text-[var(--ink)] tabular-nums">
                        {c.value}
                      </td>
                      <td className="py-2 font-mono text-[var(--muted)]">{c.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Cram Sheet & Side-by-Side Concept Comparison */}
          <section id="eq-cram-sheet" className="min-w-0 scroll-mt-24 space-y-5 border-t border-[var(--border)] pt-8">
            <div className="max-w-2xl">
              <div className="studio-kicker">
                Panduan Ujian &amp; Perbandingan Konsep
              </div>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
                Cram Sheet: Fisika, Kimia, Teknik &amp; Kalkulus
              </h2>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="studio-panel min-w-0 p-4 sm:p-5 space-y-2.5">
                <h3 className="font-display text-lg font-bold text-[var(--ink)]">
                  Mekanika Teknik: Tegangan, Tekuk &amp; Truss
                </h3>
                <ul className="space-y-2 text-xs leading-relaxed text-[var(--muted)] break-words">
                  <li>
                    <strong className="text-[var(--ink)]">Tegangan Aksial vs Lentur vs Puntir:</strong> Aksial{' '}
                    <span className="font-mono">P/A</span> seragam; Lentur{' '}
                    <span className="font-mono">My/I</span> maksimum di serat tepi; Puntir{' '}
                    <span className="font-mono">Tr/J</span> maksimum di permukaan luar poros.
                  </li>
                  <li>
                    <strong className="text-[var(--ink)]">Tarik (Tension) vs Tekan (Compression):</strong> Batang tarik gagal karena leleh/putus (<span className="font-mono">σ_y</span>), sedangkan kolom tekan langsing gagal lebih awal oleh tekuk Euler (<span className="font-mono">π²EI/(KL)²</span>).
                  </li>
                  <li>
                    <strong className="text-[var(--ink)]">Bidang Utama (Mohr):</strong> Sudut putar <span className="font-mono">θₚ</span> membuat <span className="font-mono">τ = 0</span>; pada sudut <span className="font-mono">θₚ ± 45°</span> terjadi <span className="font-mono">τ_maks</span>.
                  </li>
                </ul>
              </div>

              <div className="studio-panel min-w-0 p-4 sm:p-5 space-y-2.5">
                <h3 className="font-display text-lg font-bold text-[var(--ink)]">
                  Kimia Fisika: Termokimia, Kelarutan &amp; Elektrokimia
                </h3>
                <ul className="space-y-2 text-xs leading-relaxed text-[var(--muted)] break-words">
                  <li>
                    <strong className="text-[var(--ink)]">Eksotermis vs Endotermis:</strong> Pada reaksi eksotermis (<span className="font-mono">ΔH &lt; 0</span>) kalor dilepas ke kalorimeter (<span className="font-mono">q = mcΔT</span>); katalis menurunkan energi aktivasi <span className="font-mono">Eₐ</span> tanpa mengubah <span className="font-mono">ΔH</span>.
                  </li>
                  <li>
                    <strong className="text-[var(--ink)]">Hasil Kali Kelarutan (Q_sp vs K_sp):</strong> Larutan tetap larut bila <span className="font-mono">Q_sp &lt; K_sp</span>, tepat jenuh bila <span className="font-mono">Q_sp = K_sp</span>, dan mengendap bila <span className="font-mono">Q_sp &gt; K_sp</span>; efek ion senama menekan kelarutan molar <span className="font-mono">s</span>.
                  </li>
                  <li>
                    <strong className="text-[var(--ink)]">Sel Nernst &amp; Faraday:</strong> Reaksi spontan jika <span className="font-mono">E_sel &gt; 0</span> (<span className="font-mono">ΔG = −nFE &lt; 0</span>); massa endapan elektrolisis <span className="font-mono">m = (ItM)/(nF)</span>.
                  </li>
                </ul>
              </div>

              <div className="studio-panel min-w-0 p-4 sm:p-5 space-y-2.5">
                <h3 className="font-display text-lg font-bold text-[var(--ink)]">
                  Fisika Klasik, Optik &amp; Kuantum Fotolistrik
                </h3>
                <ul className="space-y-2 text-xs leading-relaxed text-[var(--muted)] break-words">
                  <li>
                    <strong className="text-[var(--ink)]">Impuls vs Usaha:</strong> Impuls <span className="font-mono">F·Δt = Δp</span> (vektor momentum); Usaha <span className="font-mono">F·Δx = ΔE_k</span> (skalar energi).
                  </li>
                  <li>
                    <strong className="text-[var(--ink)]">Snellius &amp; Pemantulan Sempurna:</strong> <span className="font-mono">n₁ sin θ₁ = n₂ sin θ₂</span>; saat cahaya merambat dari medium rapat ke renggang (<span className="font-mono">n₁ &gt; n₂</span>) melebihi sudut kritis <span className="font-mono">sin θ_c = n₂/n₁</span>, terjadi pemantulan internal total.
                  </li>
                  <li>
                    <strong className="text-[var(--ink)]">Efek Fotolistrik Einstein:</strong> Elektron terlepas hanya jika frekuensi foton melampaui ambang <span className="font-mono">hf &gt; Φ</span> dengan energi kinetik maksimum <span className="font-mono">K_maks = hc/λ − Φ = eV_s</span>.
                  </li>
                </ul>
              </div>

              <div className="studio-panel min-w-0 p-4 sm:p-5 space-y-2.5">
                <h3 className="font-display text-lg font-bold text-[var(--ink)]">
                  Kalkulus: Substitusi, Parsial &amp; Kurva Polar
                </h3>
                <ul className="space-y-2 text-xs leading-relaxed text-[var(--muted)] break-words">
                  <li>
                    <strong className="text-[var(--ink)]">Substitusi-u vs Integral Parsial:</strong> Substitusi <span className="font-mono">∫f(g(x))g′(x)dx = ∫f(u)du</span> membalik aturan rantai; parsial <span className="font-mono">∫u dv = uv − ∫v du</span> membalik aturan hasil kali.
                  </li>
                  <li>
                    <strong className="text-[var(--ink)]">Kalkulus Parametrik &amp; Polar:</strong> Laju kelengkungan kurva <span className="font-mono">(x(t), y(t))</span> memiliki kemiringan <span className="font-mono">dy/dx = y′(t)/x′(t)</span>; luas daerah polar dihitung dengan <span className="font-mono">A = ½∫ r(θ)² dθ</span>.
                  </li>
                  <li>
                    <strong className="text-[var(--ink)]">Deret Geometri &amp; Benda Putar:</strong> <span className="font-mono">Σarⁿ</span> konvergen bila <span className="font-mono">|r| &lt; 1</span>; volume Cakram/Cincin adalah <span className="font-mono">π∫(R² − r²)dx</span>.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <div className="space-y-6 border-t border-[var(--border)] pt-8">
            <CuratedRecommendations compact discipline={domain === 'Semua' ? 'semua' : domain} />
            <CuratedAdSlot placement="formulas" />
          </div>
        </div>
      </div>
    </div>
  );
}
