import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Gauge,
  Layers,
  Printer,
  Ruler,
  ShieldAlert,
} from 'lucide-react';
import { fmt } from '../lib/graph';
import { downloadCsv, triggerPrintReport } from '../lib/reportExport';

// ============================================================================
// 1. STRESS ANALYSIS CALCULATOR WIDGET (SI & Imperial — von Mises & Tresca)
// ============================================================================
const YIELD_PRESETS = [
  { id: 'a36', name: 'Baja Struktural A36', yieldMPa: 250, eGPa: 200 },
  { id: 's355', name: 'Baja Konstruksi S355', yieldMPa: 355, eGPa: 210 },
  { id: 'al6061', name: 'Aluminium 6061-T6', yieldMPa: 276, eGPa: 69 },
  { id: 'ss304', name: 'Stainless Steel 304', yieldMPa: 215, eGPa: 193 },
  { id: 'ti64', name: 'Titanium Ti-6Al-4V', yieldMPa: 880, eGPa: 114 },
  { id: 'custom', name: 'Kustom (Input Manual)', yieldMPa: 350, eGPa: 200 },
] as const;

export function StressAnalysisWidget() {
  const [unitSys, setUnitSys] = useState<'SI' | 'Imperial'>('SI');
  const [sectionShape, setSectionShape] = useState<'solid-circle' | 'rect'>('solid-circle');
  const [presetId, setPresetId] = useState<(typeof YIELD_PRESETS)[number]['id']>('a36');

  const [axialForce, setAxialForce] = useState(45); // kN (SI) or kips (Imp)
  const [moment, setMoment] = useState(2.8); // kN.m (SI) or kip.ft (Imp)
  const [torque, setTorque] = useState(1.6); // kN.m (SI) or kip.ft (Imp)
  const [dim1, setDim1] = useState(60); // diameter d or width b: mm (SI) or in (Imp)
  const [dim2, setDim2] = useState(90); // height h for rect: mm (SI) or in (Imp)
  const [customYield, setCustomYield] = useState(250); // MPa (SI) or ksi (Imp)

  const handleUnitSwitch = (next: 'SI' | 'Imperial') => {
    if (next === unitSys) return;
    if (next === 'Imperial') {
      setAxialForce(Number((axialForce * 0.224809).toFixed(2)));
      setMoment(Number((moment * 0.737562).toFixed(2)));
      setTorque(Number((torque * 0.737562).toFixed(2)));
      setDim1(Number((dim1 / 25.4).toFixed(2)));
      setDim2(Number((dim2 / 25.4).toFixed(2)));
      setCustomYield(Number((customYield * 0.145038).toFixed(1)));
    } else {
      setAxialForce(Number((axialForce / 0.224809).toFixed(1)));
      setMoment(Number((moment / 0.737562).toFixed(2)));
      setTorque(Number((torque / 0.737562).toFixed(2)));
      setDim1(Number((dim1 * 25.4).toFixed(1)));
      setDim2(Number((dim2 * 25.4).toFixed(1)));
      setCustomYield(Number((customYield / 0.145038).toFixed(0)));
    }
    setUnitSys(next);
  };

  const preset = YIELD_PRESETS.find((p) => p.id === presetId) ?? YIELD_PRESETS[0];
  const yieldStrengthDisplay =
    presetId === 'custom'
      ? customYield
      : unitSys === 'SI'
        ? preset.yieldMPa
        : Number((preset.yieldMPa * 0.145038).toFixed(1));

  const calc = useMemo(() => {
    const P_N = unitSys === 'SI' ? axialForce * 1e3 : axialForce * 4448.2216;
    const M_Nm = unitSys === 'SI' ? moment * 1e3 : moment * 1355.8179;
    const T_Nm = unitSys === 'SI' ? torque * 1e3 : torque * 1355.8179;
    const d1_m = Math.max(1e-4, unitSys === 'SI' ? dim1 * 1e-3 : dim1 * 0.0254);
    const d2_m = Math.max(1e-4, unitSys === 'SI' ? dim2 * 1e-3 : dim2 * 0.0254);

    let area = 0;
    let inertia = 0;
    let cMax = 0;
    let polarJ = 0;
    let rShear = 0;

    if (sectionShape === 'solid-circle') {
      const r = d1_m / 2;
      area = Math.PI * r * r;
      inertia = (Math.PI * Math.pow(d1_m, 4)) / 64;
      cMax = r;
      polarJ = (Math.PI * Math.pow(d1_m, 4)) / 32;
      rShear = r;
    } else {
      area = d1_m * d2_m;
      inertia = (d1_m * Math.pow(d2_m, 3)) / 12;
      cMax = d2_m / 2;
      const shortSide = Math.min(d1_m, d2_m);
      const longSide = Math.max(d1_m, d2_m);
      const ratio = longSide / shortSide;
      const alpha = 1 / (3 + 1.8 / ratio);
      polarJ = alpha * longSide * Math.pow(shortSide, 3);
      rShear = shortSide;
    }

    const sigmaAxialPa = P_N / area;
    const sigmaBendPa = (M_Nm * cMax) / inertia;
    const sigmaXPa = sigmaAxialPa + sigmaBendPa;
    const tauPa = sectionShape === 'solid-circle' ? (T_Nm * rShear) / polarJ : T_Nm / polarJ;

    const avg = sigmaXPa / 2;
    const radius = Math.hypot(avg, tauPa);
    const sigma1Pa = avg + radius;
    const sigma2Pa = avg - radius;
    const tauMaxPa = radius;
    const vonMisesPa = Math.sqrt(sigma1Pa * sigma1Pa - sigma1Pa * sigma2Pa + sigma2Pa * sigma2Pa);
    const trescaEqPa = Math.max(Math.abs(sigma1Pa - sigma2Pa), Math.abs(sigma1Pa), Math.abs(sigma2Pa));

    const yieldPa = yieldStrengthDisplay * (unitSys === 'SI' ? 1e6 : 6.894757e6);
    const sfVonMises = vonMisesPa > 1 ? yieldPa / vonMisesPa : Infinity;
    const sfTresca = trescaEqPa > 1 ? yieldPa / trescaEqPa : Infinity;

    const toStress = (pa: number) => (unitSys === 'SI' ? pa / 1e6 : pa / 6.894757e6);

    const domContrib =
      Math.abs(sigmaBendPa) >= Math.abs(sigmaAxialPa) && Math.abs(sigmaBendPa) >= Math.abs(tauPa)
        ? 'Momen Lentur (∝ 1/d³)'
        : Math.abs(tauPa) >= Math.abs(sigmaAxialPa)
          ? 'Torsi Puntir (∝ 1/d³)'
          : 'Gaya Aksial (∝ 1/d²)';

    return {
      sigmaAxial: toStress(sigmaAxialPa),
      sigmaBend: toStress(sigmaBendPa),
      sigmaX: toStress(sigmaXPa),
      tauXY: toStress(tauPa),
      sigma1: toStress(sigma1Pa),
      sigma2: toStress(sigma2Pa),
      tauMax: toStress(tauMaxPa),
      vonMises: toStress(vonMisesPa),
      trescaEq: toStress(trescaEqPa),
      sfVonMises,
      sfTresca,
      domContrib,
      areaDisp: unitSys === 'SI' ? area * 1e6 : area / 0.00064516,
    };
  }, [unitSys, sectionShape, axialForce, moment, torque, dim1, dim2, yieldStrengthDisplay]);

  const stressUnit = unitSys === 'SI' ? 'MPa' : 'ksi';
  const sfStatus =
    calc.sfVonMises >= 1.5
      ? { label: 'AMAN (Daktail ≥ 1,5)', cls: 'text-[var(--success)]' }
      : calc.sfVonMises >= 1.0
        ? { label: 'MARGIN TIPIS (1,0 ≤ SF < 1,5)', cls: 'text-[var(--warning)]' }
        : { label: 'GAGAL LELEH (SF < 1,0)', cls: 'text-[var(--danger)]' };

  return (
    <section
      data-testid="widget-stress-analysis"
      className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            <ShieldAlert size={14} />
            Mekanika Bahan · von Mises &amp; Tresca
          </div>
          <h2 className="mt-1 font-display text-lg sm:text-xl font-bold text-[var(--ink)]">
            Analisis Tegangan Gabungan &amp; Kriteria Luluh
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Aksial + lentur + puntir pada penampang elastis-linear, lengkap dengan perbandingan von Mises vs Tresca (konservatif) dan sensitivitas ukuran.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1">
          {(['SI', 'Imperial'] as const).map((sys) => (
            <button
              key={sys}
              type="button"
              data-testid={`stress-unit-${sys.toLowerCase()}`}
              onClick={() => handleUnitSwitch(sys)}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                unitSys === sys
                  ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {sys === 'SI' ? 'SI (MPa / mm)' : 'Imperial (ksi / in)'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
          <span>Profil Penampang</span>
          <select
            value={sectionShape}
            onChange={(e) => setSectionShape(e.target.value as 'solid-circle' | 'rect')}
            className="min-h-[42px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--ink)]"
          >
            <option value="solid-circle">Poros Lingkaran Pejal (Diameter d)</option>
            <option value="rect">Balok Persegi (Lebar b × Tinggi h)</option>
          </select>
        </label>

        <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
          <span>Material Batas Luluh (σ_y)</span>
          <select
            value={presetId}
            onChange={(e) => setPresetId(e.target.value as (typeof YIELD_PRESETS)[number]['id'])}
            className="min-h-[42px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--ink)]"
          >
            {YIELD_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} {p.id !== 'custom' ? `(${p.yieldMPa} MPa)` : ''}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
          <span>Gaya Aksial P ({unitSys === 'SI' ? 'kN' : 'kips'})</span>
          <input
            type="number"
            step={unitSys === 'SI' ? 5 : 1}
            value={axialForce}
            onChange={(e) => setAxialForce(Number(e.target.value))}
            className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--ink)]"
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
          <span>Momen Lentur M ({unitSys === 'SI' ? 'kN·m' : 'kip·ft'})</span>
          <input
            type="number"
            step={0.2}
            value={moment}
            onChange={(e) => setMoment(Number(e.target.value))}
            className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--ink)]"
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
          <span>Torsi Puntir T ({unitSys === 'SI' ? 'kN·m' : 'kip·ft'})</span>
          <input
            type="number"
            step={0.2}
            value={torque}
            onChange={(e) => setTorque(Number(e.target.value))}
            className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--ink)]"
          />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
          <span>
            {sectionShape === 'solid-circle' ? 'Diameter Poros d' : 'Lebar b'} ({unitSys === 'SI' ? 'mm' : 'in'})
          </span>
          <input
            type="number"
            min={1}
            step={unitSys === 'SI' ? 5 : 0.25}
            value={dim1}
            onChange={(e) => setDim1(Math.max(0.1, Number(e.target.value)))}
            className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--ink)]"
          />
        </label>

        {sectionShape === 'rect' && (
          <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
            <span>Tinggi Penampang h ({unitSys === 'SI' ? 'mm' : 'in'})</span>
            <input
              type="number"
              min={1}
              step={unitSys === 'SI' ? 5 : 0.25}
              value={dim2}
              onChange={(e) => setDim2(Math.max(0.1, Number(e.target.value)))}
              className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--ink)]"
            />
          </label>
        )}

        <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
          <span>Kuat Luluh σ_y ({stressUnit})</span>
          <input
            type="number"
            min={1}
            value={yieldStrengthDisplay}
            disabled={presetId !== 'custom'}
            onChange={(e) => setCustomYield(Math.max(1, Number(e.target.value)))}
            className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--ink)] disabled:opacity-75"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2.5 font-mono text-xs tabular-nums sm:grid-cols-3">
        <div className="rounded-lg bg-[var(--bg)] px-3 py-2.5">
          <div className="text-[11px] text-[var(--muted)]">Normal σₓ (Aksial + Lentur)</div>
          <div className="mt-0.5 font-bold text-[var(--ink)]">
            {fmt(calc.sigmaX, 2)} {stressUnit}
          </div>
          <div className="text-[10px] text-[var(--muted)]">
            ({fmt(calc.sigmaAxial, 1)} + {fmt(calc.sigmaBend, 1)})
          </div>
        </div>
        <div className="rounded-lg bg-[var(--bg)] px-3 py-2.5">
          <div className="text-[11px] text-[var(--muted)]">Geser Puntir (τₓᵧ)</div>
          <div className="mt-0.5 font-bold text-[var(--ink)]">
            {fmt(calc.tauXY, 2)} {stressUnit}
          </div>
          <div className="text-[10px] text-[var(--muted)]">
            A = {fmt(calc.areaDisp, 1)} {unitSys === 'SI' ? 'mm²' : 'in²'}
          </div>
        </div>
        <div className="rounded-lg bg-[var(--bg)] px-3 py-2.5">
          <div className="text-[11px] text-[var(--muted)]">Utama (σ₁ / σ₂)</div>
          <div className="mt-0.5 font-bold text-[var(--accent)]">
            {fmt(calc.sigma1, 1)} / {fmt(calc.sigma2, 1)} {stressUnit}
          </div>
          <div className="text-[10px] text-[var(--muted)]">
            τ_maks = {fmt(calc.tauMax, 1)} {stressUnit}
          </div>
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] text-[var(--muted)]">
              von Mises vs Tresca (Konservatif untuk Daktail)
            </div>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-2.5 font-mono">
              <span className="text-sm font-bold text-[var(--ink)] tabular-nums">
                σ_vM = {fmt(calc.vonMises, 2)} {stressUnit} (SF {Number.isFinite(calc.sfVonMises) ? fmt(calc.sfVonMises, 2) : '∞'})
              </span>
              <span className="text-[var(--muted)]">·</span>
              <span className="text-xs font-semibold text-[var(--muted)] tabular-nums">
                Tresca = {fmt(calc.trescaEq, 2)} {stressUnit} (SF {Number.isFinite(calc.sfTresca) ? fmt(calc.sfTresca, 2) : '∞'})
              </span>
            </div>
          </div>
          <span className={`font-mono text-xs font-bold tabular-nums ${sfStatus.cls}`}>{sfStatus.label}</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2 text-[11px] text-[var(--muted)]">
          <span>
            Kontributor dominan: <strong className="text-[var(--ink)]">{calc.domContrib}</strong> · Berlaku pada rezim linear-elastis tanpa takik (Kt = 1).
          </span>
          <Link
            to="/materi/lingkaran-mohr"
            className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
          >
            Simulasi Mohr
            <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// 2. UPGRADED EULER-BERNOULLI BEAM CALCULATOR (SFD / BMD / DEFLECTION + CSV)
// ============================================================================
type BeamSupport = 'simple' | 'cantilever';
type SectionType = 'rect' | 'circle' | 'manual';

const BEAM_MATERIALS = [
  { id: 'steel-a36', name: 'Baja S275 / A36 (E = 200 GPa, σy = 250 MPa)', eGPa: 200, yieldMPa: 250 },
  { id: 'steel-s355', name: 'Baja S355 (E = 210 GPa, σy = 355 MPa)', eGPa: 210, yieldMPa: 355 },
  { id: 'al-6061', name: 'Aluminium 6061-T6 (E = 69 GPa, σy = 276 MPa)', eGPa: 69, yieldMPa: 276 },
  { id: 'timber', name: 'Kayu Struktural Kelas I (E = 12 GPa, σy = 25 MPa)', eGPa: 12, yieldMPa: 25 },
  { id: 'concrete', name: 'Beton fc′ 30 MPa (E = 25,7 GPa, σ_izin = 13,5 MPa)', eGPa: 25.7, yieldMPa: 13.5 },
] as const;

export function BeamDeflectionWidget() {
  const [support, setSupport] = useState<BeamSupport>('simple');
  const [spanM, setSpanM] = useState(6.0);
  const [pointLoadKN, setPointLoadKN] = useState(25.0);
  const [pointPosM, setPointPosM] = useState(3.0);
  const [udlKNm, setUdlKNm] = useState(8.0);

  const [secType, setSecType] = useState<SectionType>('rect');
  const [widthMm, setWidthMm] = useState(200);
  const [heightMm, setHeightMm] = useState(350);
  const [diamMm, setDiamMm] = useState(250);
  const [manualICm4, setManualICm4] = useState(71458);
  const [manualCMm, setManualCMm] = useState(175);

  const [matId, setMatId] = useState<(typeof BEAM_MATERIALS)[number]['id']>('steel-a36');
  const [showSteps, setShowSteps] = useState(false);

  const mat = BEAM_MATERIALS.find((m) => m.id === matId) ?? BEAM_MATERIALS[0];

  const geom = useMemo(() => {
    if (secType === 'rect') {
      const b = Math.max(10, widthMm) * 1e-3;
      const h = Math.max(10, heightMm) * 1e-3;
      const I = (b * Math.pow(h, 3)) / 12;
      const c = h / 2;
      return { I_m4: I, c_m: c, I_cm4: I * 1e8, c_mm: c * 1e3 };
    }
    if (secType === 'circle') {
      const d = Math.max(10, diamMm) * 1e-3;
      const I = (Math.PI * Math.pow(d, 4)) / 64;
      const c = d / 2;
      return { I_m4: I, c_m: c, I_cm4: I * 1e8, c_mm: c * 1e3 };
    }
    return {
      I_m4: Math.max(1e-9, manualICm4 * 1e-8),
      c_m: Math.max(1e-3, manualCMm * 1e-3),
      I_cm4: manualICm4,
      c_mm: manualCMm,
    };
  }, [secType, widthMm, heightMm, diamMm, manualICm4, manualCMm]);

  const analysis = useMemo(() => {
    const L = Math.max(0.5, spanM);
    const a = Math.min(L, Math.max(0, pointPosM));
    const b = L - a;
    const P = Math.max(0, pointLoadKN) * 1e3; // N
    const w = Math.max(0, udlKNm) * 1e3; // N/m
    const E = mat.eGPa * 1e9;
    const EI = E * geom.I_m4;

    const rA_N = support === 'simple' ? (P * b) / L + (w * L) / 2 : P + w * L;
    const rB_N = support === 'simple' ? (P * a) / L + (w * L) / 2 : 0;
    const mClamp_Nm = support === 'cantilever' ? -(P * a + 0.5 * w * L * L) : 0;

    const N = 100;
    const samples: { x: number; V_kN: number; M_kNm: number; y_mm: number }[] = [];
    let maxV = 0;
    let maxM = 0;
    let maxY = 0;
    let xAtMaxM = 0;
    let xAtMaxY = 0;

    for (let i = 0; i <= N; i++) {
      const x = (L * i) / N;
      let V = 0;
      let M = 0;
      let y = 0; // positive downward deflection (m)

      if (support === 'simple') {
        V = (P * b) / L - (x >= a ? P : 0) + w * (L / 2 - x);
        M = (P * b * x) / L - (x > a ? P * (x - a) : 0) + 0.5 * w * x * (L - x);

        // Macaulay exact Euler-Bernoulli superposition for Simple Support
        let yP = 0;
        if (x <= a) {
          yP = (P * b * x * (L * L - b * b - x * x)) / (6 * EI * L);
        } else {
          const xp = L - x;
          yP = (P * a * xp * (L * L - a * a - xp * xp)) / (6 * EI * L);
        }
        const yW = (w * x * (Math.pow(L, 3) - 2 * L * x * x + Math.pow(x, 3))) / (24 * EI);
        y = yP + yW;
      } else {
        V = (x <= a ? P : 0) + w * (L - x);
        M = -(x <= a ? P * (a - x) : 0) - 0.5 * w * Math.pow(L - x, 2);

        let yP = 0;
        if (x <= a) {
          yP = (P * x * x * (3 * a - x)) / (6 * EI);
        } else {
          yP = (P * a * a * (3 * x - a)) / (6 * EI);
        }
        const yW = (w * x * x * (6 * L * L - 4 * L * x + x * x)) / (24 * EI);
        y = yP + yW;
      }

      const V_kN = V / 1e3;
      const M_kNm = M / 1e3;
      const y_mm = y * 1e3;
      samples.push({ x, V_kN, M_kNm, y_mm });

      if (Math.abs(V_kN) > Math.abs(maxV)) maxV = V_kN;
      if (Math.abs(M_kNm) > Math.abs(maxM)) {
        maxM = M_kNm;
        xAtMaxM = x;
      }
      if (Math.abs(y_mm) > Math.abs(maxY)) {
        maxY = y_mm;
        xAtMaxY = x;
      }
    }

    const sigmaMaxMPa = (Math.abs(maxM) * 1e3 * geom.c_m) / geom.I_m4 / 1e6;
    const sfYield = sigmaMaxMPa > 1e-6 ? mat.yieldMPa / sigmaMaxMPa : Infinity;
    const limitDenom = support === 'cantilever' ? 180 : 360;
    const allowYmm = (L * 1e3) / limitDenom;
    const ratioDenom = Math.abs(maxY) > 1e-6 ? (L * 1e3) / Math.abs(maxY) : 99999;

    return {
      L,
      a,
      b,
      rA_kN: rA_N / 1e3,
      rB_kN: rB_N / 1e3,
      mClamp_kNm: mClamp_Nm / 1e3,
      maxV,
      maxM,
      xAtMaxM,
      maxY,
      xAtMaxY,
      sigmaMaxMPa,
      sfYield,
      allowYmm,
      limitDenom,
      ratioDenom,
      deflectionOk: Math.abs(maxY) <= allowYmm,
      stressOk: sfYield >= 1.5,
      samples,
    };
  }, [support, spanM, pointLoadKN, pointPosM, udlKNm, mat, geom]);

  const buildCurveSvg = (key: 'V_kN' | 'M_kNm' | 'y_mm', invertSign = false) => {
    const vals = analysis.samples.map((s) => (invertSign ? -s[key] : s[key]));
    const peak = Math.max(1e-6, ...vals.map((v) => Math.abs(v)));
    const x0 = 24;
    const x1 = 376;
    const midY = 34;
    const amp = 24;
    const pts = analysis.samples.map((s, idx) => {
      const px = x0 + (s.x / analysis.L) * (x1 - x0);
      const py = midY - (vals[idx] / peak) * amp;
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    });
    const linePath = `M ${pts.join(' L ')}`;
    const areaPath = `M ${x0},${midY} L ${pts.join(' L ')} L ${x1},${midY} Z`;
    return { linePath, areaPath, midY };
  };

  const sfdSvg = useMemo(() => buildCurveSvg('V_kN'), [analysis]);
  const bmdSvg = useMemo(() => buildCurveSvg('M_kNm'), [analysis]);
  const defSvg = useMemo(() => buildCurveSvg('y_mm', true), [analysis]); // positive downward draws below axis

  const handleExportCsv = () => {
    downloadCsv(
      `mathripay-balok-${support}.csv`,
      ['x (m)', 'Geser V (kN)', 'Momen M (kN.m)', 'Defleksi y (mm)'],
      analysis.samples.map((s) => [Number(s.x.toFixed(4)), Number(s.V_kN.toFixed(4)), Number(s.M_kNm.toFixed(4)), Number(s.y_mm.toFixed(5))])
    );
  };

  return (
    <section
      data-testid="widget-beam-deflection"
      className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            <Ruler size={14} />
            Struktur &amp; Sipil · Teori Euler–Bernoulli (SNI 1729)
          </div>
          <h2 className="mt-1 font-display text-lg sm:text-xl font-bold text-[var(--ink)]">
            Kalkulator Balok Lengkap (SFD, BMD &amp; Defleksi)
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Superposisi beban titik P pada posisi bebas a + beban merata w pada balok sendi–rol maupun kantilever, lengkap dengan tegangan lentur σ dan SF.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <Download size={13} />
            CSV (x,V,M,y)
          </button>
          <button
            type="button"
            onClick={triggerPrintReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <Printer size={13} />
            PDF
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
          <span>Tipe Tumpuan</span>
          <select
            value={support}
            onChange={(e) => setSupport(e.target.value as BeamSupport)}
            className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--ink)]"
          >
            <option value="simple">Balok Sederhana (Sendi A – Rol B)</option>
            <option value="cantilever">Kantilever (Jepit A – Ujung Bebas B)</option>
          </select>
        </label>

        <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
          <span>Material Balok</span>
          <select
            value={matId}
            onChange={(e) => setMatId(e.target.value as (typeof BEAM_MATERIALS)[number]['id'])}
            className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--ink)]"
          >
            {BEAM_MATERIALS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
          <span>Bentang L (m)</span>
          <input
            type="number"
            min={0.5}
            step={0.5}
            value={spanM}
            onChange={(e) => setSpanM(Math.max(0.5, Number(e.target.value)))}
            className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]"
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
          <span>Beban Titik P (kN)</span>
          <input
            type="number"
            min={0}
            step={1}
            value={pointLoadKN}
            onChange={(e) => setPointLoadKN(Math.max(0, Number(e.target.value)))}
            className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]"
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
          <span>Posisi P, a (m)</span>
          <input
            type="number"
            min={0}
            max={spanM}
            step={0.25}
            value={Math.min(spanM, pointPosM)}
            onChange={(e) => setPointPosM(Math.min(spanM, Math.max(0, Number(e.target.value))))}
            className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]"
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
          <span>Beban Merata w (kN/m)</span>
          <input
            type="number"
            min={0}
            step={0.5}
            value={udlKNm}
            onChange={(e) => setUdlKNm(Math.max(0, Number(e.target.value)))}
            className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]"
          />
        </label>
      </div>

      {/* Cross section */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--ink)]">Geometri Penampang</span>
          <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5 text-[11px] font-semibold">
            {(
              [
                ['rect', 'Persegi b×h'],
                ['circle', 'Lingkaran d'],
                ['manual', 'Manual I & c'],
              ] as const
            ).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSecType(id)}
                className={`rounded-md px-2.5 py-1 transition-colors ${
                  secType === id ? 'bg-[var(--accent)] text-[var(--accent-fg)]' : 'text-[var(--muted)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {secType === 'rect' ? (
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-xs text-[var(--muted)]">
              <span>Lebar b (mm)</span>
              <input
                type="number"
                min={20}
                step={10}
                value={widthMm}
                onChange={(e) => setWidthMm(Math.max(10, Number(e.target.value)))}
                className="min-h-[36px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 font-mono text-xs text-[var(--ink)]"
              />
            </label>
            <label className="space-y-1 text-xs text-[var(--muted)]">
              <span>Tinggi h (mm)</span>
              <input
                type="number"
                min={20}
                step={10}
                value={heightMm}
                onChange={(e) => setHeightMm(Math.max(10, Number(e.target.value)))}
                className="min-h-[36px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 font-mono text-xs text-[var(--ink)]"
              />
            </label>
          </div>
        ) : secType === 'circle' ? (
          <label className="block space-y-1 text-xs text-[var(--muted)]">
            <span>Diameter d (mm)</span>
            <input
              type="number"
              min={20}
              step={10}
              value={diamMm}
              onChange={(e) => setDiamMm(Math.max(10, Number(e.target.value)))}
              className="min-h-[36px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 font-mono text-xs text-[var(--ink)]"
            />
          </label>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-xs text-[var(--muted)]">
              <span>Inersia I (cm⁴)</span>
              <input
                type="number"
                min={10}
                value={manualICm4}
                onChange={(e) => setManualICm4(Math.max(1, Number(e.target.value)))}
                className="min-h-[36px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 font-mono text-xs text-[var(--ink)]"
              />
            </label>
            <label className="space-y-1 text-xs text-[var(--muted)]">
              <span>Jarak Serat c (mm)</span>
              <input
                type="number"
                min={5}
                value={manualCMm}
                onChange={(e) => setManualCMm(Math.max(1, Number(e.target.value)))}
                className="min-h-[36px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 font-mono text-xs text-[var(--ink)]"
              />
            </label>
          </div>
        )}
        <div className="font-mono text-[11px] text-[var(--muted)] tabular-nums">
          I = {fmt(geom.I_cm4, 1)} cm⁴ · c = {fmt(geom.c_mm, 1)} mm · E = {mat.eGPa} GPa
        </div>
      </div>

      {/* Stacked SFD, BMD, Deflection SVG Diagrams */}
      <div className="grid gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
        {[
          { label: `SFD V(x) — |V|_maks = ${fmt(Math.abs(analysis.maxV), 2)} kN`, svg: sfdSvg, color: 'var(--cv-f1)' },
          { label: `BMD M(x) — |M|_maks = ${fmt(Math.abs(analysis.maxM), 2)} kN·m (@ x = ${fmt(analysis.xAtMaxM, 2)} m)`, svg: bmdSvg, color: 'var(--cv-f2)' },
          { label: `Defleksi y(x) — y_maks = ${fmt(analysis.maxY, 3)} mm (@ x = ${fmt(analysis.xAtMaxY, 2)} m)`, svg: defSvg, color: 'var(--cv-f3)' },
        ].map((d) => (
          <div key={d.label} className="space-y-1">
            <div className="font-mono text-[11px] font-semibold text-[var(--ink)]">{d.label}</div>
            <svg viewBox="0 0 400 68" className="h-14 w-full">
              <line x1="24" y1={d.svg.midY} x2="376" y2={d.svg.midY} stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="3 3" />
              <path d={d.svg.areaPath} fill={d.color} opacity="0.16" />
              <path d={d.svg.linePath} fill="none" stroke={d.color} strokeWidth="2.2" />
            </svg>
          </div>
        ))}
      </div>

      {/* Output Summary Grid */}
      <div className="grid grid-cols-2 gap-2.5 font-mono text-xs tabular-nums sm:grid-cols-3">
        <div className="rounded-lg bg-[var(--bg)] px-3 py-2.5">
          <div className="text-[11px] text-[var(--muted)]">
            {support === 'simple' ? 'Reaksi R_A / R_B' : 'Reaksi R_A / M_jepit'}
          </div>
          <div className="mt-0.5 font-bold text-[var(--ink)]">
            {support === 'simple'
              ? `${fmt(analysis.rA_kN, 2)} / ${fmt(analysis.rB_kN, 2)} kN`
              : `${fmt(analysis.rA_kN, 2)} kN / ${fmt(analysis.mClamp_kNm, 2)} kN·m`}
          </div>
        </div>
        <div className="rounded-lg bg-[var(--bg)] px-3 py-2.5">
          <div className="text-[11px] text-[var(--muted)]">Tegangan Lentur σ_maks</div>
          <div className={`mt-0.5 font-bold ${analysis.stressOk ? 'text-[var(--success)]' : 'text-[var(--warning)]'}`}>
            {fmt(analysis.sigmaMaxMPa, 2)} MPa
          </div>
          <div className="text-[10px] text-[var(--muted)]">
            SF = {Number.isFinite(analysis.sfYield) ? fmt(analysis.sfYield, 2) : '∞'} vs σy
          </div>
        </div>
        <div className="rounded-lg bg-[var(--bg)] px-3 py-2.5">
          <div className="text-[11px] text-[var(--muted)]">Cek Layan (L/{analysis.limitDenom})</div>
          <div className={`mt-0.5 font-bold ${analysis.deflectionOk ? 'text-[var(--success)]' : 'text-[var(--danger)]'}`}>
            {fmt(analysis.maxY, 2)} / {fmt(analysis.allowYmm, 2)} mm
          </div>
          <div className="text-[10px] text-[var(--muted)]">Rasio ≈ L / {Math.round(analysis.ratioDenom)}</div>
        </div>
      </div>

      {/* Expandable Formula & Substitution Steps */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]">
        <button
          type="button"
          onClick={() => setShowSteps((s) => !s)}
          className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-semibold text-[var(--ink)]"
        >
          <span>Langkah Perhitungan &amp; Asumsi Teori Balok</span>
          {showSteps ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>
        {showSteps && (
          <div className="border-t border-[var(--border)] px-4 py-3 space-y-2 font-mono text-[11px] leading-relaxed text-[var(--muted)] tabular-nums">
            {support === 'simple' ? (
              <p>
                1. Keseimbangan statis: R_A = P(L−a)/L + wL/2 = {fmt(pointLoadKN, 1)}·({fmt(analysis.b, 2)}/{fmt(analysis.L, 2)}) + {fmt(udlKNm, 1)}·{fmt(analysis.L, 2)}/2 = <strong className="text-[var(--ink)]">{fmt(analysis.rA_kN, 2)} kN</strong>.
              </p>
            ) : (
              <p>
                1. Reaksi jepit A: R_A = P + wL = <strong className="text-[var(--ink)]">{fmt(analysis.rA_kN, 2)} kN</strong>, M_A = −(P·a + wL²/2) = <strong className="text-[var(--ink)]">{fmt(analysis.mClamp_kNm, 2)} kN·m</strong>.
              </p>
            )}
            <p>
              2. Momen maksimum |M|_maks = <strong className="text-[var(--ink)]">{fmt(Math.abs(analysis.maxM), 2)} kN·m</strong> pada x = {fmt(analysis.xAtMaxM, 2)} m.
            </p>
            <p>
              3. Tegangan lentur Navier: σ = |M|_maks·c / I = ({fmt(Math.abs(analysis.maxM), 2)}×10³ · {fmt(geom.c_m, 4)}) / {geom.I_m4.toExponential(3)} = <strong className="text-[var(--ink)]">{fmt(analysis.sigmaMaxMPa, 2)} MPa</strong> (SF = {fmt(analysis.sfYield, 2)}).
            </p>
            <p className="font-sans text-[var(--muted)]">
              Asumsi berlaku: balok prismatik, elastis-linear (σ &lt; σ_y), defleksi kecil (y ≪ L), deformasi geser diabaikan (Euler–Bernoulli).
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

// ============================================================================
// 3. EXPANDED SI <-> IMPERIAL ENGINEERING CONVERTER + HARDNESS REFERENCE
// ============================================================================
type EngUnitCategory =
  | 'panjang'
  | 'massa'
  | 'gaya'
  | 'tekanan'
  | 'torsi'
  | 'energi'
  | 'daya'
  | 'debit'
  | 'viskositas_din'
  | 'konduktivitas'
  | 'koef_kalor'
  | 'suhu';

interface UnitDef {
  name: string;
  sys: 'SI' | 'Imperial';
  toBase: number;
}

const UNIT_GROUPS: Record<
  Exclude<EngUnitCategory, 'suhu'>,
  { label: string; units: Record<string, UnitDef> }
> = {
  panjang: {
    label: 'Panjang & Dimensi (Base: m)',
    units: {
      mm: { name: 'Milimeter (mm)', sys: 'SI', toBase: 1e-3 },
      cm: { name: 'Sentimeter (cm)', sys: 'SI', toBase: 1e-2 },
      m: { name: 'Meter (m)', sys: 'SI', toBase: 1 },
      km: { name: 'Kilometer (km)', sys: 'SI', toBase: 1e3 },
      in: { name: 'Inch (in)', sys: 'Imperial', toBase: 0.0254 },
      ft: { name: 'Foot (ft)', sys: 'Imperial', toBase: 0.3048 },
      mi: { name: 'Mile (mi)', sys: 'Imperial', toBase: 1609.344 },
    },
  },
  massa: {
    label: 'Massa & Muatan (Base: kg)',
    units: {
      g: { name: 'Gram (g)', sys: 'SI', toBase: 1e-3 },
      kg: { name: 'Kilogram (kg)', sys: 'SI', toBase: 1 },
      ton: { name: 'Ton Metrik (t)', sys: 'SI', toBase: 1000 },
      lb: { name: 'Pound-mass (lbm)', sys: 'Imperial', toBase: 0.45359237 },
      slug: { name: 'Slug (Imperial)', sys: 'Imperial', toBase: 14.5939 },
      short_ton: { name: 'Short Ton US', sys: 'Imperial', toBase: 907.1847 },
    },
  },
  gaya: {
    label: 'Gaya & Beban Struktur (Base: N)',
    units: {
      N: { name: 'Newton (N)', sys: 'SI', toBase: 1 },
      kN: { name: 'Kilonewton (kN)', sys: 'SI', toBase: 1e3 },
      kgf: { name: 'Kilogram-force (kgf)', sys: 'SI', toBase: 9.80665 },
      lbf: { name: 'Pound-force (lbf)', sys: 'Imperial', toBase: 4.4482216 },
      kip: { name: 'Kip (1.000 lbf)', sys: 'Imperial', toBase: 4448.2216 },
    },
  },
  tekanan: {
    label: 'Tekanan & Tegangan (Base: Pa)',
    units: {
      Pa: { name: 'Pascal (N/m²)', sys: 'SI', toBase: 1 },
      kPa: { name: 'Kilopascal (kPa)', sys: 'SI', toBase: 1e3 },
      MPa: { name: 'Megapascal (MPa)', sys: 'SI', toBase: 1e6 },
      bar: { name: 'Bar', sys: 'SI', toBase: 1e5 },
      atm: { name: 'Atmosfer (atm)', sys: 'SI', toBase: 101325 },
      psi: { name: 'Pound / sq in (psi)', sys: 'Imperial', toBase: 6894.757 },
      ksi: { name: 'Kip / sq in (ksi)', sys: 'Imperial', toBase: 6894757 },
    },
  },
  torsi: {
    label: 'Torsi & Momen (Base: N·m)',
    units: {
      'N·mm': { name: 'Newton-mm (N·mm)', sys: 'SI', toBase: 1e-3 },
      'N·m': { name: 'Newton-meter (N·m)', sys: 'SI', toBase: 1 },
      'kN·m': { name: 'Kilonewton-meter (kN·m)', sys: 'SI', toBase: 1e3 },
      'lbf·in': { name: 'Pound-inch (lbf·in)', sys: 'Imperial', toBase: 0.1129848 },
      'lbf·ft': { name: 'Pound-foot (lbf·ft)', sys: 'Imperial', toBase: 1.3558179 },
    },
  },
  energi: {
    label: 'Energi & Kalor (Base: J)',
    units: {
      J: { name: 'Joule (J)', sys: 'SI', toBase: 1 },
      kJ: { name: 'Kilojoule (kJ)', sys: 'SI', toBase: 1e3 },
      kcal: { name: 'Kilokalori (kcal)', sys: 'SI', toBase: 4184 },
      kWh: { name: 'Kilowatt-jam (kWh)', sys: 'SI', toBase: 3.6e6 },
      BTU: { name: 'British Thermal Unit (BTU)', sys: 'Imperial', toBase: 1055.056 },
      'ft·lbf': { name: 'Foot-pound (ft·lbf)', sys: 'Imperial', toBase: 1.355818 },
    },
  },
  daya: {
    label: 'Daya Mekanis & Termal (Base: W)',
    units: {
      W: { name: 'Watt (W)', sys: 'SI', toBase: 1 },
      kW: { name: 'Kilowatt (kW)', sys: 'SI', toBase: 1e3 },
      PS: { name: 'Metric Horsepower (PS)', sys: 'SI', toBase: 735.499 },
      hp: { name: 'Mechanical Horsepower (hp)', sys: 'Imperial', toBase: 745.7 },
      'BTU/h': { name: 'BTU per hour (BTU/h)', sys: 'Imperial', toBase: 0.293071 },
    },
  },
  debit: {
    label: 'Debit Aliran Fluida (Base: m³/s)',
    units: {
      'L/s': { name: 'Liter / detik (L/s)', sys: 'SI', toBase: 1e-3 },
      'L/min': { name: 'Liter / menit (L/min)', sys: 'SI', toBase: 1 / 60000 },
      'm³/h': { name: 'Meter kubik / jam (m³/h)', sys: 'SI', toBase: 1 / 3600 },
      'm³/s': { name: 'Meter kubik / detik (m³/s)', sys: 'SI', toBase: 1 },
      gpm: { name: 'US Gallon / min (GPM)', sys: 'Imperial', toBase: 6.30902e-5 },
      cfm: { name: 'Cubic feet / min (CFM)', sys: 'Imperial', toBase: 4.71947e-4 },
    },
  },
  viskositas_din: {
    label: 'Viskositas Dinamis μ (Base: Pa·s)',
    units: {
      'Pa·s': { name: 'Pascal-second (Pa·s = N·s/m²)', sys: 'SI', toBase: 1 },
      cP: { name: 'Centipoise (cP = mPa·s)', sys: 'SI', toBase: 1e-3 },
      P: { name: 'Poise (dyne·s/cm²)', sys: 'SI', toBase: 0.1 },
      'lbf·s/ft²': { name: 'Pound-sec / ft²', sys: 'Imperial', toBase: 47.88026 },
      'lbm/(ft·s)': { name: 'lbm / (ft·s)', sys: 'Imperial', toBase: 1.488164 },
    },
  },
  konduktivitas: {
    label: 'Konduktivitas Termal k (Base: W/(m·K))',
    units: {
      'W/(m·K)': { name: 'Watt / (m·K)', sys: 'SI', toBase: 1 },
      'kcal/(h·m·°C)': { name: 'kcal / (h·m·°C)', sys: 'SI', toBase: 1.163 },
      'BTU/(h·ft·°F)': { name: 'BTU / (h·ft·°F)', sys: 'Imperial', toBase: 1.730735 },
    },
  },
  koef_kalor: {
    label: 'Koef. Perpindahan Kalor h / U (Base: W/(m²·K))',
    units: {
      'W/(m²·K)': { name: 'Watt / (m²·K)', sys: 'SI', toBase: 1 },
      'kcal/(h·m²·°C)': { name: 'kcal / (h·m²·°C)', sys: 'SI', toBase: 1.163 },
      'BTU/(h·ft²·°F)': { name: 'BTU / (h·ft²·°F)', sys: 'Imperial', toBase: 5.678263 },
    },
  },
};

export function SiImperialConverterWidget() {
  const [engCategory, setEngCategory] = useState<EngUnitCategory>('tekanan');
  const [engValue, setEngValue] = useState('250');
  const [engFromUnit, setEngFromUnit] = useState('MPa');
  const [copiedUnit, setCopiedUnit] = useState<string | null>(null);
  const [hrcVal, setHrcVal] = useState(35);

  const catLabels: [EngUnitCategory, string][] = [
    ['panjang', 'Panjang'],
    ['massa', 'Massa'],
    ['gaya', 'Gaya'],
    ['tekanan', 'Tekanan'],
    ['torsi', 'Torsi'],
    ['energi', 'Energi & BTU'],
    ['daya', 'Daya & hp'],
    ['debit', 'Debit Aliran'],
    ['viskositas_din', 'Viskositas'],
    ['konduktivitas', 'Konduktivitas k'],
    ['koef_kalor', 'Koef. Kalor h'],
    ['suhu', 'Suhu'],
  ];

  const handleCatChange = (next: EngUnitCategory) => {
    setEngCategory(next);
    if (next === 'suhu') {
      setEngFromUnit('°C');
      setEngValue('100');
    } else {
      const firstKey = Object.keys(UNIT_GROUPS[next].units)[0];
      setEngFromUnit(firstKey);
      setEngValue('100');
    }
  };

  const numVal = Number(engValue);

  const rows = useMemo(() => {
    if (engCategory === 'suhu') {
      const activeFrom = ['°C', 'K', '°F', '°R'].includes(engFromUnit) ? engFromUnit : '°C';
      const toKelvin = (v: number) => {
        if (!Number.isFinite(v)) return NaN;
        if (activeFrom === '°C') return v + 273.15;
        if (activeFrom === 'K') return v;
        if (activeFrom === '°F') return ((v - 32) * 5) / 9 + 273.15;
        return (v * 5) / 9;
      };
      const k = toKelvin(numVal);
      return [
        { key: '°C', name: 'Celsius (°C)', sys: 'SI' as const, val: k - 273.15 },
        { key: 'K', name: 'Kelvin (K)', sys: 'SI' as const, val: k },
        { key: '°F', name: 'Fahrenheit (°F)', sys: 'Imperial' as const, val: ((k - 273.15) * 9) / 5 + 32 },
        { key: '°R', name: 'Rankine (°R)', sys: 'Imperial' as const, val: (k * 9) / 5 },
      ];
    }

    const group = UNIT_GROUPS[engCategory];
    const activeFrom = group.units[engFromUnit] ? engFromUnit : Object.keys(group.units)[0];
    const baseVal = Number.isFinite(numVal) ? numVal * group.units[activeFrom].toBase : NaN;
    return Object.entries(group.units).map(([key, info]) => ({
      key,
      name: info.name,
      sys: info.sys,
      val: Number.isFinite(baseVal) ? baseVal / info.toBase : NaN,
    }));
  }, [engCategory, engFromUnit, numVal]);

  // Empirical ASTM E140 steel hardness correlation for HRC 20..65
  const hardnessApprox = useMemo(() => {
    const hrc = Math.min(65, Math.max(20, hrcVal));
    const hv = Math.round(237 + 5.8 * (hrc - 20) + 0.34 * Math.pow(hrc - 20, 2));
    const hb = Math.round(hrc <= 45 ? hv * 0.95 : hv * 0.91);
    const utsMPa = Math.round(hb * 3.45);
    return { hrc, hv, hb, utsMPa };
  }, [hrcVal]);

  const unitOptions = engCategory === 'suhu' ? ['°C', 'K', '°F', '°R'] : Object.keys(UNIT_GROUPS[engCategory].units);

  const copyOut = (uKey: string, val: number) => {
    if (!Number.isFinite(val)) return;
    navigator.clipboard?.writeText(`${val}`).catch(() => {});
    setCopiedUnit(uKey);
    setTimeout(() => setCopiedUnit(null), 1200);
  };

  return (
    <section
      data-testid="widget-si-imperial"
      className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          <ArrowLeftRight size={14} />
          Konverter Satuan SI ↔ Imperial (12 Besaran Rekayasa)
        </div>
        <span className="font-mono text-[11px] text-[var(--muted)]">Klik nilai hasil untuk menyalin</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {catLabels.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => handleCatChange(id)}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              engCategory === id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_170px]">
        <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
          <span>Nilai Masukan</span>
          <input
            type="number"
            data-testid="eng-unit-input"
            value={engValue}
            onChange={(e) => setEngValue(e.target.value)}
            className="min-h-[42px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 font-mono text-sm text-[var(--ink)]"
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
          <span>Satuan Asal</span>
          <select
            value={unitOptions.includes(engFromUnit) ? engFromUnit : unitOptions[0]}
            onChange={(e) => setEngFromUnit(e.target.value)}
            className="min-h-[42px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--ink)]"
          >
            {unitOptions.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 font-mono text-xs tabular-nums">
        {rows.map((r) => {
          const isActive = r.key === engFromUnit;
          const copied = copiedUnit === r.key;
          const formatted = Number.isFinite(r.val)
            ? Math.abs(r.val) >= 1e5 || (Math.abs(r.val) > 0 && Math.abs(r.val) < 1e-3)
              ? r.val.toExponential(3)
              : fmt(r.val, 4)
            : '—';
          return (
            <button
              key={r.key}
              type="button"
              onClick={() => copyOut(r.key, r.val)}
              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors ${
                isActive
                  ? 'border-[var(--accent)]/60 bg-[var(--accent-soft)]/50'
                  : 'border-[var(--border)]/60 bg-[var(--bg)] hover:border-[var(--accent)]/40'
              }`}
            >
              <div className="min-w-0">
                <div className="truncate font-sans text-xs font-medium text-[var(--ink)]">{r.name}</div>
                <div className="text-[10px] text-[var(--muted)]">{r.sys}</div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className={`font-bold ${isActive ? 'text-[var(--accent)]' : 'text-[var(--ink)]'}`}>
                  {formatted} {r.key}
                </span>
                {copied ? <Check size={12} className="text-[var(--success)]" /> : <Copy size={12} className="text-[var(--muted)]" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Steel Hardness Cross-Reference (ASTM E140) */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[var(--ink)]">Konversi Kekerasan Baja (Aproksimasi ASTM E140)</span>
          <span className="font-mono text-[11px] text-[var(--muted)]">Rentang valid: 20–65 HRC</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-[140px_1fr] items-center">
          <label className="space-y-1 text-xs text-[var(--muted)]">
            <span>Rockwell C (HRC)</span>
            <input
              type="number"
              min={20}
              max={65}
              step={1}
              value={hrcVal}
              onChange={(e) => setHrcVal(Number(e.target.value))}
              className="min-h-[36px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 font-mono text-xs text-[var(--ink)]"
            />
          </label>
          <div className="grid grid-cols-3 gap-2 font-mono text-xs tabular-nums">
            <div className="rounded-lg bg-[var(--surface)] px-2.5 py-2">
              <div className="text-[10px] text-[var(--muted)]">Vickers (HV)</div>
              <div className="font-bold text-[var(--ink)]">≈ {hardnessApprox.hv} HV</div>
            </div>
            <div className="rounded-lg bg-[var(--surface)] px-2.5 py-2">
              <div className="text-[10px] text-[var(--muted)]">Brinell (HB)</div>
              <div className="font-bold text-[var(--ink)]">≈ {hardnessApprox.hb} HB</div>
            </div>
            <div className="rounded-lg bg-[var(--surface)] px-2.5 py-2">
              <div className="text-[10px] text-[var(--muted)]">Est. σ_u Baja</div>
              <div className="font-bold text-[var(--accent)]">≈ {hardnessApprox.utsMPa} MPa</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// 4. COMPLETE MATERIAL PROPERTIES TABLE (E, σ_y, σ_u, ρ, ν, α, k, Cp + SOURCES)
// ============================================================================
export function MaterialAndSectionReference() {
  const materials = [
    {
      name: 'Baja Karbon ASTM A36',
      E: '200',
      sy: '250',
      su: '400',
      rho: '7.850',
      nu: '0,26',
      alpha: '11,7',
      k: '51,9',
      cp: '486',
      source: 'ASM Metals Handbook / MatWeb',
    },
    {
      name: 'Baja Paduan AISI 4140 (Annealed)',
      E: '210',
      sy: '415',
      su: '655',
      rho: '7.850',
      nu: '0,29',
      alpha: '12,2',
      k: '42,6',
      cp: '473',
      source: 'ASM Vol. 1 / Shigley',
    },
    {
      name: 'Stainless Steel 304',
      E: '193',
      sy: '215',
      su: '505',
      rho: '8.000',
      nu: '0,29',
      alpha: '17,3',
      k: '16,2',
      cp: '500',
      source: 'MatWeb / ASM Specialty',
    },
    {
      name: 'Aluminium 6061-T6',
      E: '69',
      sy: '276',
      su: '310',
      rho: '2.700',
      nu: '0,33',
      alpha: '23,6',
      k: '167',
      cp: '896',
      source: 'ASM Vol. 2 / Aluminum Assoc.',
    },
    {
      name: 'Titanium Ti-6Al-4V (Grade 5)',
      E: '114',
      sy: '880',
      su: '950',
      rho: '4.430',
      nu: '0,34',
      alpha: '8,6',
      k: '6,7',
      cp: '526',
      source: 'ASM Vol. 2 / MMPDS',
    },
    {
      name: 'Tembaga Elektrolit (Cu ETP)',
      E: '117',
      sy: '70–220',
      su: '220',
      rho: '8.940',
      nu: '0,34',
      alpha: '16,5',
      k: '391',
      cp: '385',
      source: 'MatWeb / ASM Vol. 2',
    },
    {
      name: 'Beton Struktural fc′ 25 MPa',
      E: '23,5',
      sy: '—',
      su: '25 (tekan)',
      rho: '2.400',
      nu: '0,20',
      alpha: '10,0',
      k: '1,4',
      cp: '880',
      source: 'SNI 2847:2019 (4700√fc′)',
    },
  ];

  const [bMm, setBMm] = useState(150);
  const [hMm, setHMm] = useState(300);
  const areaMm2 = bMm * hMm;
  const inertiaCm4 = (bMm * Math.pow(hMm, 3)) / 12 / 1e4;
  const inertiaIn4 = inertiaCm4 / 41.6231;

  return (
    <section className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          <Layers size={14} />
          Properti Mekanik &amp; Termal Lengkap (ASM / MatWeb / SNI)
        </div>
        <h2 className="mt-1 font-display text-lg sm:text-xl font-bold text-[var(--ink)]">
          Tabel Sifat Material Teknik (E, σ_y, σ_u, ρ, ν, α, k, Cp)
        </h2>
      </div>

      {/* Mobile stacked material cards */}
      <div className="space-y-2.5 md:hidden">
        {materials.map((m) => (
          <div key={m.name} className="rounded-lg border border-[var(--border)]/70 bg-[var(--bg)] p-3 space-y-2 text-xs">
            <div>
              <div className="font-semibold text-[var(--ink)]">{m.name}</div>
              <div className="text-[10px] text-[var(--muted)]">Sumber: {m.source}</div>
            </div>
            <div className="grid grid-cols-4 gap-2 font-mono text-[11px] tabular-nums">
              <div>
                <div className="text-[10px] text-[var(--muted)]">E (GPa)</div>
                <div className="font-semibold text-[var(--accent)]">{m.E}</div>
              </div>
              <div>
                <div className="text-[10px] text-[var(--muted)]">σy/σu</div>
                <div className="text-[var(--ink)]">{m.sy}/{m.su}</div>
              </div>
              <div>
                <div className="text-[10px] text-[var(--muted)]">ρ / ν</div>
                <div className="text-[var(--ink)]">{m.rho}/{m.nu}</div>
              </div>
              <div>
                <div className="text-[10px] text-[var(--muted)]">k / Cp</div>
                <div className="text-[var(--muted)]">{m.k}/{m.cp}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop full engineering property matrix */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-[11px] sm:text-xs">
          <thead>
            <tr className="border-b border-[var(--border)] text-[var(--muted)] font-mono">
              <th className="pb-2 pr-3 font-sans">Material &amp; Sumber</th>
              <th className="pb-2 pr-2">E (GPa)</th>
              <th className="pb-2 pr-2">σ_y (MPa)</th>
              <th className="pb-2 pr-2">σ_u (MPa)</th>
              <th className="pb-2 pr-2">ρ (kg/m³)</th>
              <th className="pb-2 pr-2">ν</th>
              <th className="pb-2 pr-2">α (10⁻⁶/K)</th>
              <th className="pb-2 pr-2">k (W/mK)</th>
              <th className="pb-2">Cp (J/kgK)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]/60 font-mono tabular-nums">
            {materials.map((m) => (
              <tr key={m.name}>
                <td className="py-2 pr-3 font-sans">
                  <div className="font-semibold text-[var(--ink)]">{m.name}</div>
                  <div className="text-[10px] text-[var(--muted)]">{m.source}</div>
                </td>
                <td className="py-2 pr-2 font-semibold text-[var(--accent)]">{m.E}</td>
                <td className="py-2 pr-2 text-[var(--ink)]">{m.sy}</td>
                <td className="py-2 pr-2 text-[var(--ink)]">{m.su}</td>
                <td className="py-2 pr-2 text-[var(--muted)]">{m.rho}</td>
                <td className="py-2 pr-2 text-[var(--muted)]">{m.nu}</td>
                <td className="py-2 pr-2 text-[var(--muted)]">{m.alpha}</td>
                <td className="py-2 pr-2 text-[var(--muted)]">{m.k}</td>
                <td className="py-2 text-[var(--muted)]">{m.cp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Quick Rectangular Section I_x Calculator */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)]">
          <Gauge size={13} className="text-[var(--accent)]" />
          Hitung Cepat Inersia Penampang Persegi (I = b·h³ / 12)
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs text-[var(--muted)]">
            <span>Lebar b (mm)</span>
            <input
              type="number"
              min={10}
              value={bMm}
              onChange={(e) => setBMm(Math.max(1, Number(e.target.value)))}
              className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 font-mono text-sm text-[var(--ink)]"
            />
          </label>
          <label className="space-y-1 text-xs text-[var(--muted)]">
            <span>Tinggi h (mm)</span>
            <input
              type="number"
              min={10}
              value={hMm}
              onChange={(e) => setHMm(Math.max(1, Number(e.target.value)))}
              className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 font-mono text-sm text-[var(--ink)]"
            />
          </label>
        </div>
        <div className="flex flex-wrap justify-between gap-2 font-mono text-xs tabular-nums">
          <span className="text-[var(--muted)]">
            Luas A = <strong className="text-[var(--ink)]">{areaMm2.toLocaleString('id-ID')} mm²</strong>
          </span>
          <span className="text-[var(--accent)] font-bold">
            I_x = {fmt(inertiaCm4, 1)} cm⁴ ({fmt(inertiaIn4, 2)} in⁴)
          </span>
        </div>
      </div>
    </section>
  );
}
