import React, { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame, Orbit } from 'lucide-react';
import { byId } from '../data/topics';

const GayaGesekStatisKinetis = lazy(() =>
  import('../topics/PhysicsLabs').then((m) => ({ default: m.GayaGesekStatisKinetis }))
);
const GerakParabola = lazy(() =>
  import('../topics/PhysicsLabs').then((m) => ({ default: m.GerakParabola }))
);
const PerpindahanKalor = lazy(() =>
  import('../topics/PhysicsLabs').then((m) => ({ default: m.PerpindahanKalor }))
);
const Termodinamika = lazy(() =>
  import('../topics/PhysicsLabs').then((m) => ({ default: m.Termodinamika }))
);
const GetaranMekanisMesin = lazy(() =>
  import('../topics/ExpandedEngLabs').then((m) => ({ default: m.GetaranMekanisMesin }))
);
const PompaSentrifugalHq = lazy(() =>
  import('../topics/ExpandedEng2Labs').then((m) => ({ default: m.PompaSentrifugalHq }))
);
const BantalanGelindingKinematika = lazy(() =>
  import('../topics/BearingGearLabs').then((m) => ({ default: m.BantalanGelindingKinematika }))
);
const RodaGigiHeliksPlanet = lazy(() =>
  import('../topics/BearingGearLabs').then((m) => ({ default: m.RodaGigiHeliksPlanet }))
);
const MekanismeEngkolPeluncur3D = lazy(() =>
  import('../topics/Mech3DLabs').then((m) => ({ default: m.MekanismeEngkolPeluncur3D }))
);
const PorosGearbox3D = lazy(() =>
  import('../topics/Mech3DLabs').then((m) => ({ default: m.PorosGearbox3D }))
);
const MekanismeCamFollower3D = lazy(() =>
  import('../topics/Mech3DAdvancedLabs').then((m) => ({ default: m.MekanismeCamFollower3D }))
);
const TurbinAksialRotor3D = lazy(() =>
  import('../topics/Mech3DAdvancedLabs').then((m) => ({ default: m.TurbinAksialRotor3D }))
);

type SimKey =
  | 'mekanisme-engkol-peluncur-3d'
  | 'poros-transmisi-gearbox-3d'
  | 'mekanisme-cam-follower-pegas-3d'
  | 'turbin-aksial-rotor-3d'
  | 'gesekan-statis-kinetis'
  | 'gerak-parabola'
  | 'perpindahan-kalor'
  | 'termodinamika'
  | 'getaran-mekanis-mesin'
  | 'pompa-sentrifugal-hq'
  | 'bantalan-distribusi-beban-stribeck'
  | 'roda-gigi-heliks-planet';

const SIM_TABS: { id: SimKey; label: string; discipline: string }[] = [
  { id: 'mekanisme-engkol-peluncur-3d', label: '3D Engkol–Piston', discipline: 'Teknik Mesin 3D' },
  { id: 'poros-transmisi-gearbox-3d', label: '3D Gearbox', discipline: 'Teknik Mesin 3D' },
  { id: 'mekanisme-cam-follower-pegas-3d', label: '3D Cam & Katup', discipline: 'Teknik Mesin 3D' },
  { id: 'turbin-aksial-rotor-3d', label: '3D Turbin Aksial', discipline: 'Teknik Mesin 3D' },
  { id: 'bantalan-distribusi-beban-stribeck', label: 'Bearing Stribeck', discipline: 'Elemen Mesin' },
  { id: 'roda-gigi-heliks-planet', label: 'Gear Heliks & Planet', discipline: 'Elemen Mesin' },
  { id: 'gesekan-statis-kinetis', label: 'Gaya Gesek', discipline: 'Mekanika Klasik' },
  { id: 'gerak-parabola', label: 'Gerak Proyektil', discipline: 'Mekanika Klasik' },
  { id: 'perpindahan-kalor', label: 'Perpindahan Kalor', discipline: 'Termodinamika' },
  { id: 'termodinamika', label: 'Siklus Gas P–V', discipline: 'Termodinamika' },
  { id: 'getaran-mekanis-mesin', label: 'Getaran & Resonansi', discipline: 'Teknik Mesin' },
  { id: 'pompa-sentrifugal-hq', label: 'Pompa H–Q & NPSH', discipline: 'Fluida & Mesin' },
];

const MECHANICS_TOPICS = [
  'mekanisme-engkol-peluncur-3d',
  'poros-transmisi-gearbox-3d',
  'mekanisme-cam-follower-pegas-3d',
  'turbin-aksial-rotor-3d',
  'bantalan-distribusi-beban-stribeck',
  'roda-gigi-heliks-planet',
];

const THERMO_TOPICS = [
  'perpindahan-kalor',
  'termodinamika',
  'siklus-carnot-rankine',
  'siklus-refrigerasi-cop',
  'pompa-sentrifugal-hq',
  'penukar-kalor',
];

export default function MechanicsThermoSections({
  showInlineSim = true,
}: {
  showInlineSim?: boolean;
}) {
  const [activeSim, setActiveSim] = useState<SimKey>('gesekan-statis-kinetis');

  const activeTabMeta = SIM_TABS.find((t) => t.id === activeSim) ?? SIM_TABS[0];

  const selectAndScroll = (id: SimKey) => {
    setActiveSim(id);
    const el = document.getElementById('sandbox-mekanika-termo');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      aria-label="Bagian Materi Mekanika Klasik, Termodinamika dan Rekayasa Fluida"
      className="min-w-0 space-y-8"
      data-testid="mechanics-thermo-sections"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          <div className="studio-kicker">
            Modul Inti Fisika &amp; Rekayasa
          </div>
          <h2 className="balance mt-1.5 font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
            Mekanika, Termodinamika &amp; Fluida Terpadu
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            Pelajari hukum gerak Newton, gaya gesek statis–kinetis, getaran resonansi, perpindahan kalor, siklus gas P–V, hingga kurva pompa sentrifugal H–Q dengan simulasi interaktif real-time.
          </p>
        </div>
        <Link
          to="/rumus#eq-mechanics"
          className="inline-flex min-h-[44px] max-w-full items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
        >
          <span>Kompendium Rumus Mekanika &amp; Termal</span>
          <ArrowRight size={15} className="shrink-0" />
        </Link>
      </div>

      {/* Two Structured Domain Educational Cards */}
      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        {/* 01. Classical Mechanics */}
        <article
          id="section-mekanika-klasik"
          className="studio-panel min-w-0 overflow-hidden flex flex-col justify-between p-4 sm:p-6 space-y-5"
        >
          <div className="min-w-0 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--accent)]">
                  <span>01</span>
                  <span aria-hidden="true">·</span>
                  <span>Mekanika Klasik &amp; Dinamika Mesin</span>
                </div>
                <h3 className="mt-1 font-display text-xl font-bold text-[var(--ink)]">
                  Kinematika Proyektil, Gesekan, Getaran &amp; Fatik S–N
                </h3>
              </div>
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                <Orbit size={20} />
              </div>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-[var(--muted)]">
              Mekanika klasik merumuskan gerak benda akibat gaya dan energi—mulai dari lintasan parabolik, transisi gesek statis ke kinetis, resonansi getaran 1-DOF, hingga batas ketahanan lelah logam Goodman.
            </p>

            <div className="min-w-0 divide-y divide-[var(--border)] border-y border-[var(--border)] text-xs font-mono tabular-nums">
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 py-2.5">
                <span className="text-[var(--muted)]">Proyektil &amp; Ketinggian</span>
                <span className="min-w-0 max-w-full font-semibold text-[var(--accent)] break-words">
                  x = v₀cosθ·t · y = h₀ + v₀sinθ·t − ½gt²
                </span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 py-2.5">
                <span className="text-[var(--muted)]">Gesek &amp; Getaran Alami</span>
                <span className="min-w-0 max-w-full font-semibold text-[var(--accent)] break-words">
                  f_s ≤ μ_s·N · ωₙ = √(k/m)
                </span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 py-2.5">
                <span className="text-[var(--muted)]">Dinamika &amp; Fatik Goodman</span>
                <span className="min-w-0 max-w-full font-semibold text-[var(--accent)] break-words">
                  ΣF = m·a · 1/n_f = σ_a/S_e + σ_m/S_ut
                </span>
              </div>
            </div>

            <div className="min-w-0 space-y-1.5">
              <div className="text-xs font-semibold text-[var(--ink)]">Laboratorium Mekanika &amp; Dinamika Terkait</div>
              <div className="grid min-w-0 gap-x-4 sm:grid-cols-2">
                {MECHANICS_TOPICS.map((id) => (
                  <Link
                    key={id}
                    to={`/materi/${id}`}
                    className="group min-w-0 min-h-[44px] flex items-center justify-between gap-2 border-b border-[var(--border)]/60 py-2.5 text-xs text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
                  >
                    <span className="min-w-0 flex-1 truncate font-medium text-[var(--ink)]/85 group-hover:text-[var(--accent)]">
                      {byId[id]?.title || id}
                    </span>
                    <ArrowRight size={12} className="shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => selectAndScroll('mekanisme-engkol-peluncur-3d')}
                className="min-h-[44px] rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] whitespace-nowrap"
              >
                3D Engkol
              </button>
              <button
                type="button"
                onClick={() => selectAndScroll('poros-transmisi-gearbox-3d')}
                className="min-h-[44px] rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] whitespace-nowrap"
              >
                3D Gearbox
              </button>
              <button
                type="button"
                onClick={() => selectAndScroll('mekanisme-cam-follower-pegas-3d')}
                className="min-h-[44px] rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] whitespace-nowrap"
              >
                3D Cam &amp; Katup
              </button>
              <button
                type="button"
                onClick={() => selectAndScroll('turbin-aksial-rotor-3d')}
                className="min-h-[44px] rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] whitespace-nowrap"
              >
                3D Turbin Aksial
              </button>
            </div>
            <Link
              to="/materi/gesekan-statis-kinetis"
              className="inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              Materi &amp; Contoh Soal
              <ArrowRight size={13} />
            </Link>
          </div>
        </article>

        {/* 02. Thermodynamics, Heat Transfer & Fluid Systems */}
        <article
          id="section-termodinamika"
          className="studio-panel min-w-0 overflow-hidden flex flex-col justify-between p-4 sm:p-6 space-y-5"
        >
          <div className="min-w-0 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--accent)]">
                  <span>02</span>
                  <span aria-hidden="true">·</span>
                  <span>Termodinamika, Refrigerasi &amp; Fluida</span>
                </div>
                <h3 className="mt-1 font-display text-xl font-bold text-[var(--ink)]">
                  Kalor, Siklus Gas P–V, Mesin Pendingin &amp; Pompa H–Q
                </h3>
              </div>
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                <Flame size={20} />
              </div>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-[var(--muted)]">
              Mengkaji konversi energi panas menjadi usaha, mekanisme konduksi–konveksi–radiasi, siklus refrigerasi kompresi uap COP, hingga perpotongan kurva head pompa sentrifugal dan jaringan perpipaan.
            </p>

            <div className="min-w-0 divide-y divide-[var(--border)] border-y border-[var(--border)] text-xs font-mono tabular-nums">
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 py-2.5">
                <span className="text-[var(--muted)]">Konduksi &amp; Radiasi T⁴</span>
                <span className="min-w-0 max-w-full font-semibold text-[var(--accent)] break-words">
                  Q̇ = kAΔT/d · Q̇_rad = εσA(T₁⁴ − T₂⁴)
                </span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 py-2.5">
                <span className="text-[var(--muted)]">Carnot &amp; Refrigerasi COP</span>
                <span className="min-w-0 max-w-full font-semibold text-[var(--accent)] break-words">
                  η = 1 − T_C/T_H · COP_R = q_L / w_in
                </span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 py-2.5">
                <span className="text-[var(--muted)]">Kurva Pompa &amp; Daya Hidrolik</span>
                <span className="min-w-0 max-w-full font-semibold text-[var(--accent)] break-words">
                  H_p = H₀ − k_p Q² · P = ρgQH/η
                </span>
              </div>
            </div>

            <div className="min-w-0 space-y-1.5">
              <div className="text-xs font-semibold text-[var(--ink)]">Laboratorium Termal &amp; Fluida Terkait</div>
              <div className="grid min-w-0 gap-x-4 sm:grid-cols-2">
                {THERMO_TOPICS.map((id) => (
                  <Link
                    key={id}
                    to={`/materi/${id}`}
                    className="group min-w-0 min-h-[44px] flex items-center justify-between gap-2 border-b border-[var(--border)]/60 py-2.5 text-xs text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
                  >
                    <span className="min-w-0 flex-1 truncate font-medium text-[var(--ink)]/85 group-hover:text-[var(--accent)]">
                      {byId[id]?.title || id}
                    </span>
                    <ArrowRight size={12} className="shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => selectAndScroll('perpindahan-kalor')}
                className="min-h-[44px] rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] whitespace-nowrap"
              >
                Simulasi Kalor
              </button>
              <button
                type="button"
                onClick={() => selectAndScroll('pompa-sentrifugal-hq')}
                className="min-h-[44px] rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] whitespace-nowrap"
              >
                Simulasi Pompa H–Q
              </button>
            </div>
            <Link
              to="/materi/perpindahan-kalor"
              className="inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              Materi &amp; Contoh Soal
              <ArrowRight size={13} />
            </Link>
          </div>
        </article>
      </div>

      {/* Inline Interactive Simulation Switcher */}
      {showInlineSim && (
        <div
          id="sandbox-mekanika-termo"
          className="studio-panel min-w-0 overflow-hidden scroll-mt-24 space-y-5 p-4 sm:p-6"
        >
          <div className="flex flex-col gap-3 border-b border-[var(--border)] pb-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent)]">
                <span>Lab Interaktif Langsung</span>
                <span className="text-[var(--muted)]" aria-hidden="true">·</span>
                <span className="text-[var(--muted)]">{activeTabMeta.discipline}</span>
              </div>
              <h3 className="mt-1 font-display text-lg sm:text-xl font-bold text-[var(--ink)]">
                {byId[activeSim]?.title || activeTabMeta.label}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex max-w-full flex-wrap gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1">
                {SIM_TABS.map((tab) => {
                  const active = activeSim === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveSim(tab.id)}
                      className={`touch-target-pill min-h-[38px] rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                          : 'text-[var(--muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <Link
                to={`/materi/${activeSim}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--accent)] hover:border-[var(--accent)] whitespace-nowrap shrink-0"
              >
                Buka Materi &amp; Contoh
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>

          <div className="min-w-0">
            <Suspense
              fallback={
                <div className="h-72 w-full animate-pulse rounded-xl border border-[var(--border)] bg-[var(--bg)]" />
              }
            >
              {activeSim === 'mekanisme-engkol-peluncur-3d' && <MekanismeEngkolPeluncur3D />}
              {activeSim === 'poros-transmisi-gearbox-3d' && <PorosGearbox3D />}
              {activeSim === 'mekanisme-cam-follower-pegas-3d' && <MekanismeCamFollower3D />}
              {activeSim === 'turbin-aksial-rotor-3d' && <TurbinAksialRotor3D />}
              {activeSim === 'bantalan-distribusi-beban-stribeck' && <BantalanGelindingKinematika />}
              {activeSim === 'roda-gigi-heliks-planet' && <RodaGigiHeliksPlanet />}
              {activeSim === 'gesekan-statis-kinetis' && <GayaGesekStatisKinetis />}
              {activeSim === 'gerak-parabola' && <GerakParabola />}
              {activeSim === 'perpindahan-kalor' && <PerpindahanKalor />}
              {activeSim === 'termodinamika' && <Termodinamika />}
              {activeSim === 'getaran-mekanis-mesin' && <GetaranMekanisMesin />}
              {activeSim === 'pompa-sentrifugal-hq' && <PompaSentrifugalHq />}
            </Suspense>
          </div>
        </div>
      )}
    </section>
  );
}

