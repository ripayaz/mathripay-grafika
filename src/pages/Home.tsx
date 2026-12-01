import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, BookOpen, Calculator, FunctionSquare, GraduationCap, LineChart, Pause, Play } from 'lucide-react';
import Graph from '../components/Graph';
import MechanicsThermoSections from '../components/MechanicsThermoSections';
import TopicGrid from '../components/TopicGrid';
import { byId, TOPICS } from '../data/topics';
import { FORMULA_GROUPS } from '../data/formulas';
import { fmt } from '../lib/graph';
import { useProgress } from '../lib/progress';

const HERO_MODES = ['kalkulus', 'gelombang', 'osilasi', 'teknik'] as const;
type HeroMode = (typeof HERO_MODES)[number];

const HERO_META: Record<HeroMode, { label: string; eq: string; tag: string }> = {
  kalkulus: {
    label: 'Kalkulus',
    eq: 'f(x) = a·sin(x − t) + 0.22x',
    tag: 'Garis Singgung & Luas',
  },
  gelombang: {
    label: 'Superposisi',
    eq: 'y(x,t) = sin(kx − ωt) + 0.85·sin(kx + ωt)',
    tag: 'Gelombang Berdiri',
  },
  osilasi: {
    label: 'Redaman',
    eq: 'x(t) = A·e^(−γx)·cos(ωx − ω₀t)',
    tag: 'Osilator Teredam',
  },
  teknik: {
    label: 'Harmonik',
    eq: 'u(x,t) = 2.2·sin(0.55x)cos(t) + harmonik',
    tag: 'Modus Getar Struktur',
  },
};

function HeroGraph() {
  const [t, setT] = useState(0.5);
  const [running, setRunning] = useState(true);
  const [autoSwitch, setAutoSwitch] = useState(true);
  const [mode, setMode] = useState<HeroMode>('kalkulus');

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((prev) => prev + dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  useEffect(() => {
    if (!running || !autoSwitch) return;
    const timer = window.setInterval(() => {
      setMode((prev) => HERO_MODES[(HERO_MODES.indexOf(prev) + 1) % HERO_MODES.length]);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [running, autoSwitch]);

  const a = 1.45 + Math.sin(t * 0.55) * 0.65;
  const x0 = Math.sin(t * 0.45) * 2.4;
  const f = (x: number) =>
    mode === 'kalkulus'
      ? Math.sin(x - t * 0.8) * a + x * 0.22
      : mode === 'gelombang'
        ? Math.sin(2.1 * x - t * 1.8) + Math.sin(2.1 * x + t * 1.8) * 0.85
        : mode === 'osilasi'
          ? Math.exp(-0.22 * (x + 5.5)) * 2.5 * Math.cos(2.6 * x - t * 2.0)
          : 2.2 * Math.sin(0.55 * x) * Math.cos(t * 1.1) + 0.35 * Math.sin(1.65 * x - t * 1.6);
  const df = (x: number) =>
    mode === 'kalkulus'
      ? Math.cos(x - t * 0.8) * a + 0.22
      : (f(x + 0.001) - f(x - 0.001)) / 0.002;
  const y0 = f(x0);
  const slope = df(x0);
  const meta = HERO_META[mode];

  return (
    <div className="min-w-0 space-y-2.5">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 px-0.5 text-[11px] font-mono text-[var(--muted)]">
        <span className="min-w-0 max-w-full truncate font-semibold text-[var(--ink)]">{meta.eq}</span>
        <span className="shrink-0 tabular-nums text-[var(--accent)]">
          x₀ = {fmt(x0)} · f′ = {fmt(slope)}
        </span>
      </div>

      <Graph
        testId="hero-graph"
        height={390}
        view={{ x: [-6.5, 6.5], y: [-3.8, 3.8] }}
        draw={(g) => {
          if (mode === 'kalkulus') {
            g.shadeBetween(f, () => 0, -2.5, 2.5, g.col('area'), 80);
            g.curve((x) => Math.cos(x * 0.85 + t * 0.6) * 1.15 - 0.9, g.col('f2'), 1.9, [6, 5]);
          } else if (mode === 'gelombang') {
            g.curve((x) => Math.sin(2.1 * x - t * 1.8), g.col('f2'), 1.6, [5, 5]);
            g.curve((x) => Math.sin(2.1 * x + t * 1.8) * 0.85, g.col('f3'), 1.6, [4, 4]);
          } else if (mode === 'osilasi') {
            g.curve((x) => Math.exp(-0.22 * (x + 5.5)) * 2.5, g.col('f2'), 1.6, [5, 5]);
            g.curve((x) => -Math.exp(-0.22 * (x + 5.5)) * 2.5, g.col('f2'), 1.6, [5, 5]);
          } else {
            g.curve((x) => 2.2 * Math.sin(0.55 * x) * Math.cos(t * 1.1), g.col('f2'), 1.6, [6, 4]);
            g.curve((x) => -2.2 * Math.sin(0.55 * x) * Math.cos(t * 1.1), g.col('f3'), 1.3, [4, 4]);
          }
          g.curve(f, g.col('f1'), 2.8);
          g.line(x0 - 2.4, y0 - 2.4 * slope, x0 + 2.4, y0 + 2.4 * slope, g.col('tan'), 2.2);
          g.dot(x0, y0, g.col('tan'), 6);
          g.label(x0, y0, `f′(${fmt(x0)}) = ${fmt(slope)}`, g.col('tan'), 10, -12);
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
        <div className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
          {HERO_MODES.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`touch-target-pill min-h-[36px] rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                mode === id
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {HERO_META[id].label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoSwitch((s) => !s)}
            className={`touch-target-pill min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-sans text-[11px] font-semibold transition-colors ${
              autoSwitch && running
                ? 'border-[var(--accent)]/50 bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {autoSwitch && running ? 'Auto' : 'Manual'}
          </button>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="touch-target-pill min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-sans text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--border-strong)]"
          >
            {running ? <Pause size={13} /> : <Play size={13} />}
            {running ? 'Jeda' : 'Putar'}
          </button>
        </div>
      </div>
    </div>
  );
}

function AutoMainMenuShowcase() {
  const menus = [
    {
      id: 'materi',
      label: 'Materi',
      to: '/materi',
      icon: BookOpen,
      eyebrow: `${TOPICS.length} Laboratorium Simulasi Interaktif`,
      title: 'Eksperimen Fisika, Mekanika Teknik, Mesin, Sipil, Industri, Kimia & Kalkulus',
      desc: 'Setiap laboratorium dilengkapi grafik interaktif real-time, slider parameter, 2 contoh pembahasan soal bertahap, serta penurunan rumus.',
      highlights: [`${TOPICS.length} Simulasi Real-Time`, `${TOPICS.length * 2} Contoh Pembahasan`, '12 Rumpun Disiplin'],
      cta: 'Jelajahi Semua Materi',
    },
    {
      id: 'plotter',
      label: 'Plotter',
      to: '/plotter',
      icon: LineChart,
      eyebrow: 'Plotter Multi-Fungsi & Analisis Kalkulus',
      title: 'Gambar hingga 4 Kurva f(x) Sekaligus dengan Turunan & Integral Tentu',
      desc: 'Deteksi akar, titik ekstremum, titik potong antarkurva, garis singgung dinamis, animasi parameter t, dan ekspor grafik PNG siap cetak.',
      highlights: ['4 Kurva Simultan', 'Akar & Titik Potong', 'Ekspor PNG HD'],
      cta: 'Buka Plotter Grafik',
    },
    {
      id: 'kalkulator',
      label: 'Kalkulator',
      to: '/kalkulator?tab=teknik',
      icon: Calculator,
      eyebrow: 'Solver Numerik & 7 Modul Desain Teknik Berstandar',
      title: 'Solver Matriks n×n, ODE RK4, Balok SFD/BMD & Desain ASME/SNI/IEC',
      desc: 'Selesaikan sistem Ax=b, eigen Jacobi, akar Newton–Raphson, defleksi balok SFD/BMD, poros/gear, pegas & las AWS D1.1, sabuk-V & bejana tekan ASME VIII, pipa Darcy–Weisbach, LMTD & kabel IEC.',
      highlights: ['Matriks n×n & RK4', 'Balok SFD/BMD & 6 Modul', 'Ekspor CSV & Cetak PDF'],
      cta: 'Buka Kalkulator & Desain',
    },
    {
      id: 'latihan',
      label: 'Latihan',
      to: '/latihan',
      icon: GraduationCap,
      eyebrow: 'Bank 304 Soal Terkurasi & Pembahasan',
      title: 'Uji Pemahaman Bertingkat Lengkap dengan Pembahasan Langkah Demi Langkah',
      desc: 'Filter soal per materi dan tingkat kesulitan (Dasar, Menengah, Tantangan), kumpulkan XP belajar, dan pantau akurasi tiap disiplin.',
      highlights: ['304 Soal Siap Uji', '3 Level Kesulitan', 'Pembahasan Instan'],
      cta: 'Mulai Latihan Soal',
    },
    {
      id: 'rumus',
      label: 'Rumus',
      to: '/rumus',
      icon: FunctionSquare,
      eyebrow: 'Kompendium Persamaan Baku & Konstanta SI',
      title: 'Referensi Cepat Rumus Fisika, Teknik Mesin, Sipil, Industri, Kimia & Elektro',
      desc: `Telusuri ${FORMULA_GROUPS.length} kelompok persamaan terstruktur lengkap dengan definisi variabel, satuan SI, dan tombol salin maupun simpan ke akun.`,
      highlights: [`${FORMULA_GROUPS.length} Kelompok Persamaan`, 'Tabel Konstanta Fisika', 'Simpan Rumus Favorit'],
      cta: 'Buka Lembar Rumus',
    },
  ] as const;

  const [activeIndex, setActiveIndex] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);
  const [isPausedByHover, setIsPausedByHover] = useState(false);

  useEffect(() => {
    if (!autoCycle || isPausedByHover) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % menus.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [autoCycle, isPausedByHover, menus.length]);

  const current = menus[activeIndex];
  const ActiveIcon = current.icon;

  return (
    <section
      aria-label="Sorotan Menu Utama Otomatis"
      data-testid="auto-main-menu"
      onMouseEnter={() => setIsPausedByHover(true)}
      onMouseLeave={() => setIsPausedByHover(false)}
      className="studio-panel overflow-hidden"
    >
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface-subtle)]/55 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1">
          {menus.map((item, idx) => {
            const Icon = item.icon;
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`auto-menu-tab-${item.id}`}
                onClick={() => setActiveIndex(idx)}
                className={`touch-target-pill relative inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                <Icon size={14} className={active ? 'text-[var(--accent)]' : ''} />
                <span>{item.label}</span>
                {active && autoCycle && !isPausedByHover && (
                  <motion.span
                    key={`bar-${activeIndex}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 4.5, ease: 'linear' }}
                    style={{ transformOrigin: 'left' }}
                    className="absolute bottom-0 left-2 right-2 h-0.5 bg-[var(--accent)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setAutoCycle((c) => !c)}
          className="touch-target-pill inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)] whitespace-nowrap"
        >
          {autoCycle ? <Pause size={13} className="text-[var(--accent)]" /> : <Play size={13} />}
          {autoCycle ? 'Berpindah Otomatis' : 'Berhenti Otomatis'}
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.18 }}
          className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.5fr_auto] lg:items-center"
        >
          <div className="min-w-0 space-y-2.5">
            <div className="flex items-center gap-2 studio-kicker">
              <ActiveIcon size={14} />
              <span>{current.eyebrow}</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink)]">
              {current.title}
            </h2>
            <p className="max-w-3xl text-xs sm:text-sm leading-relaxed text-[var(--muted)]">
              {current.desc}
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 font-mono text-[11px] font-medium text-[var(--ink)]">
              {current.highlights.map((h, i) => (
                <React.Fragment key={h}>
                  {i > 0 && (
                    <span className="text-[var(--muted)]" aria-hidden="true">
                      ·
                    </span>
                  )}
                  <span>{h}</span>
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="flex min-w-0 items-center">
            <Link
              to={current.to}
              className="inline-flex min-h-[42px] max-w-full items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90"
            >
              <span>{current.cta}</span>
              <ArrowRight size={15} className="shrink-0" />
            </Link>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

export default function Home() {
  const st = useProgress();
  const visitedCount = Object.keys(st.visited).length;

  const kpis = [
    { value: String(TOPICS.length), unit: 'lab', label: 'Laboratorium simulasi interaktif' },
    { value: String(TOPICS.length * 2), unit: 'kasus', label: 'Contoh soal langkah demi langkah' },
    { value: '304', unit: 'soal', label: 'Bank soal & pembahasan SI' },
    { value: `${st.xp}`, unit: 'XP', label: 'Poin eksplorasi sesi Anda' },
  ];

  return (
    <div className="min-w-0 space-y-9 py-5 sm:space-y-11 sm:py-8 lg:py-10">
      {/* Hero Split with calibrated workbench backdrop */}
      <section className="studio-panel relative overflow-hidden p-5 sm:p-8 lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.03] dark:opacity-[0.055]"
          style={{
            backgroundImage:
              'linear-gradient(to right, var(--ink) 1px, transparent 1px), linear-gradient(to bottom, var(--ink) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="relative grid items-stretch gap-8 lg:grid-cols-[1fr_1.16fr] lg:gap-12">
          <div className="min-w-0 flex flex-col justify-center">
            <div className="studio-kicker">
              mathripay.grafika · Laboratorium Virtual Interaktif
            </div>
            <h1 className="balance mt-3.5 font-display text-3xl font-extrabold leading-[1.08] text-[var(--ink)] sm:text-5xl lg:text-[3.15rem]">
              Simulasi Matematika, Fisika &amp; Teknik secara visual dan presisi.
            </h1>
            <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[var(--muted)] sm:text-[17px]">
              Dirancang untuk mahasiswa, insinyur, dan pengajar—jelajahi {TOPICS.length} laboratorium simulasi interaktif, {TOPICS.length * 2} studi kasus terstruktur, serta 304 latihan soal berbasis standar SI untuk Matematika SMA–Kuliah, Fisika, Kimia, Mekanika, Teknik Mesin, Sipil, Industri, dan Elektro dalam satu ruang kerja.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/materi"
                className="inline-flex min-h-[44px] max-w-full items-center gap-2 rounded-lg bg-[var(--accent)] px-4 sm:px-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90"
              >
                <span>Jelajahi {TOPICS.length} Simulasi</span>
                <ArrowRight size={16} className="shrink-0" />
              </Link>
              <Link
                to="/kalkulator?tab=teknik"
                className="inline-flex min-h-[44px] max-w-full items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 sm:px-5 py-2.5 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--border-strong)]"
              >
                Kalkulator Desain &amp; Matriks
              </Link>
              <Link
                to="/metodologi"
                className="inline-flex min-h-[44px] max-w-full items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
              >
                Metodologi &amp; Standar
              </Link>
            </div>
          </div>

          <div className="min-w-0 flex flex-col justify-center">
            <HeroGraph />
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Architectural KPI Strip */}
      <section
        aria-label="Ringkasan platform"
        className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--border)] sm:grid-cols-4"
      >
        {kpis.map((item) => (
          <div key={item.label} className="bg-[var(--surface)] p-4 sm:px-6 sm:py-5">
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="font-display text-2xl font-bold text-[var(--ink)] sm:text-4xl">
                {item.value}
              </span>
              <span className="font-mono text-xs font-semibold uppercase text-[var(--accent)]">
                {item.unit}
              </span>
            </div>
            <div className="mt-1 text-xs font-medium text-[var(--muted)] sm:text-[13px]">{item.label}</div>
          </div>
        ))}
      </section>

      {/* Unified Interactive Studio Workbench Spotlight */}
      <AutoMainMenuShowcase />

      {/* Guided Learning Paths */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="studio-kicker">Jalur Belajar Terpandu</div>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
              Mulai dari lintasan materi terstruktur
            </h2>
          </div>
          <Link
            to="/latihan"
            className="inline-flex min-h-[44px] max-w-full items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            <span>Semua Bank Soal (304)</span>
            <ArrowRight size={15} className="shrink-0" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {[
            {
              title: 'Kalkulus 1 & Kimia Industri',
              desc: 'Aplikasi Turunan Optimasi (Stamping/Welding), Diferensiasi Implisit (PV=C & Garis Singgung), Reaksi Kimia Industri (Bayer/Hall–Héroult, HDS), dan Analisis Gravimetri.',
              topics: ['maksmin', 'diferensiasi-implisit', 'stoikiometri-pereaksi-pembatas', 'analisis-gravimetri', 'distilasi-mccabe-thiele', 'diagram-fasa-pt'],
              practiceTopic: 'diferensiasi-implisit',
            },
            {
              title: 'Mekanika Teknik & Teknik Mesin 3D',
              desc: '4 Simulasi WebGL 3D (Engkol–Piston, Gearbox, Cam–Katup, Turbin Aksial), Bantalan Stribeck, dan Roda Gigi Heliks & Planet.',
              topics: ['mekanisme-engkol-peluncur-3d', 'poros-transmisi-gearbox-3d', 'mekanisme-cam-follower-pegas-3d', 'turbin-aksial-rotor-3d', 'bantalan-distribusi-beban-stribeck', 'roda-gigi-heliks-planet'],
              practiceTopic: 'mekanisme-engkol-peluncur-3d',
            },
            {
              title: 'Fisika: Mekanika, Gelombang & Nuklir',
              desc: 'Gaya Gesek Statis–Kinetis, Kinematika Proyektil, Perpindahan Kalor, Siklus Gas P–V, Gelombang Berdiri Akustik & Peluruhan Radioaktif.',
              topics: ['gesekan-statis-kinetis', 'gerak-parabola', 'perpindahan-kalor', 'termodinamika', 'gelombang-berdiri-akustik', 'peluruhan-radioaktif-nuklir'],
              practiceTopic: 'gesekan-statis-kinetis',
            },
            {
              title: 'Teknik Sipil, Industri, Elektro & Lanjut',
              desc: 'Rembesan Flow Net, Line Balancing & Takt Time, Motor Induksi 3-Fasa, Absorpsi Packed Tower, Deret Fourier & Uji Hipotesis.',
              topics: ['rembesan-aliran-tanah', 'penyeimbangan-lini-perakitan', 'motor-induksi-torsi-slip', 'absorpsi-gas-packed-tower', 'deret-fourier-harmonik', 'uji-hipotesis-statistik'],
              practiceTopic: 'motor-induksi-torsi-slip',
            },
          ].map((track) => {
            const doneCount = track.topics.filter((tid) => st.visited[tid]).length;
            const pct = Math.round((100 * doneCount) / track.topics.length);
            return (
              <div
                key={track.title}
                className="studio-panel min-w-0 overflow-hidden flex flex-col justify-between p-4 sm:p-6 space-y-4 sm:space-y-5"
              >
                <div className="min-w-0 space-y-3">
                  <div className="flex min-w-0 items-start justify-between gap-2">
                    <h3 className="min-w-0 font-display text-lg font-bold leading-snug text-[var(--ink)] break-words">
                      {track.title}
                    </h3>
                    <span className="shrink-0 font-mono text-xs font-semibold text-[var(--accent)] tabular-nums pt-0.5">
                      {doneCount}/{track.topics.length}
                    </span>
                  </div>
                  <p className="text-xs sm:text-[13px] leading-relaxed text-[var(--muted)] break-words">
                    {track.desc}
                  </p>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                    <div
                      className="h-full bg-[var(--accent)] transition-[width] duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="grid min-w-0 gap-x-4 border-t border-[var(--border)] pt-2 sm:grid-cols-2">
                    {track.topics.map((tid) => {
                      const visited = Boolean(st.visited[tid]);
                      return (
                        <Link
                          key={tid}
                          to={`/materi/${tid}`}
                          className="group min-w-0 min-h-[44px] flex items-center justify-between gap-2 border-b border-[var(--border)]/60 py-2.5 text-xs transition-colors hover:text-[var(--accent)]"
                        >
                          <span
                            className={`min-w-0 flex-1 truncate font-medium ${
                              visited
                                ? 'text-[var(--success)]'
                                : 'text-[var(--ink)]/85 group-hover:text-[var(--accent)]'
                            }`}
                          >
                            {byId[tid]?.title || tid}
                          </span>
                          <ArrowRight
                            size={12}
                            className="shrink-0 text-[var(--muted)] opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)] group-hover:opacity-100"
                          />
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2 text-xs">
                  <Link
                    to={`/materi/${track.topics[0]}`}
                    className="inline-flex min-h-[44px] items-center font-semibold text-[var(--accent)] hover:underline"
                  >
                    Buka Lab Pertama
                  </Link>
                  <Link
                    to={`/latihan?topic=${track.practiceTopic}`}
                    className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-[var(--ink)] hover:text-[var(--accent)]"
                  >
                    Uji Pemahaman <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Classical Mechanics & Thermodynamics Featured Educational Sections + Sandbox */}
      <MechanicsThermoSections showInlineSim />

      {/* Equation Compendium Quick Index (Architectural Hairline Grid) */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="studio-kicker">Indeks Persamaan Baku &amp; Satuan SI</div>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
              Kompendium Hukum Fisika, Mekanika &amp; Teknik
            </h2>
          </div>
          <Link
            to="/rumus"
            className="inline-flex min-h-[44px] max-w-full items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            <span>Semua Tabel Persamaan &amp; Konstanta</span>
            <ArrowRight size={15} className="shrink-0" />
          </Link>
        </div>

        <div className="grid gap-px overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--border)] sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['#eq-mechanics', 'Mekanika Klasik', 'Kinematika, Newton, Energi, Momentum, Rotasi'],
            ['#eq-mekanika-teknik', 'Mekanika Teknik', 'Statika Truss, Lingkaran Mohr, Tekuk Euler'],
            ['#eq-teknik-mesin', 'Teknik Mesin & Desain', 'Poros ASME, Bantalan ISO, Pegas, Las, Bejana Tekan'],
            ['#eq-teknik-sipil', 'Teknik Sipil', 'Balok SFD/BMD, Beton SNI, Rankine, Manning'],
            ['#eq-teknik-industri', 'Teknik Industri', 'EOQ, Antrean M/M/1, SPC X̄/Cpk, OEE'],
            ['#eq-fisika-termal', 'Fisika Termal & Gelombang', 'Gas Ideal, Entropi, Doppler, Interferensi'],
            ['#eq-fisika-listrik', 'Listrik, Magnet & Elektro', 'Coulomb, Lorentz, RLC AC, Konverter Buck'],
            ['#eq-kimia', 'Kimia & Proses', 'pH Buffer, Nernst–Faraday, CSTR PID, LMTD'],
          ].map(([hash, title, sub]) => (
            <Link
              key={hash}
              to={`/rumus${hash}`}
              className="group min-w-0 bg-[var(--surface)] p-4 sm:p-5 transition-colors hover:bg-[var(--surface-subtle)]"
            >
              <div className="font-mono text-[11px] font-semibold text-[var(--accent)] break-words">{hash}</div>
              <div className="mt-1 font-display text-[15px] font-bold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors break-words">
                {title}
              </div>
              <div className="mt-1 text-xs leading-relaxed text-[var(--muted)] break-words">{sub}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Curriculum Explorer */}
      <section className="space-y-5 border-t border-[var(--border)] pt-7 sm:pt-9">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="studio-kicker">Kurikulum Lengkap</div>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
              Pilih topik untuk dieksplorasi
            </h2>
          </div>
          <Link
            to="/materi"
            className="inline-flex min-h-[44px] max-w-full items-center gap-1.5 text-sm font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
          >
            <span>Semua {TOPICS.length} laboratorium ({visitedCount} dibuka)</span>
            <ArrowRight size={15} className="shrink-0" />
          </Link>
        </div>

        <TopicGrid />
      </section>
    </div>
  );
}
