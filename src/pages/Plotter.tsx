import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Activity,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  GitBranch,
  Lightbulb,
  LineChart,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Share2,
  Sliders,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import Graph from '../components/Graph';
import {
  MODE_INFO,
  PLOTTER_PRESETS,
  type EngineeringSubMode,
  type PlotterMode,
  type PlotterPreset,
  type PresetDiscipline,
} from '../data/plotterPresets';
import { useAuth } from '../lib/auth';
import { copyTextSafe, downloadFileSafe, shareOrDownloadImage } from '../lib/reportExport';
import {
  drawPolarGrid,
  findExtrema,
  fmt,
  numericDerivative,
  parse,
  parseVars,
  rk4FieldTrace,
  roots,
  secondDerivative,
  simpsonIntegral,
  type ViewBox,
} from '../lib/graph';

interface FnEntry {
  id: number;
  expr: string;
  color: 'f1' | 'f2' | 'f3' | 'f4';
  visible: boolean;
}

const COLORS: ('f1' | 'f2' | 'f3' | 'f4')[] = ['f1', 'f2', 'f3', 'f4'];
const HOME_VIEWS: Record<PlotterMode, ViewBox> = {
  cartesian: { x: [-8, 8], y: [-5, 5] },
  parametric: { x: [-5.5, 5.5], y: [-4.5, 4.5] },
  polar: { x: [-4.8, 4.8], y: [-4.2, 4.2] },
  ode: { x: [-4.5, 5.5], y: [-3.5, 4.5] },
  engineering: { x: [-1.2, 2.2], y: [-50, 28] },
};

const QUICK_CARTESIAN = [
  'x^2 - 4',
  'sin(x - t) * 2',
  'x^3 - 3x',
  'exp(-0.3*x^2)*3',
  '1 / x',
  'ln(x)',
];

let nextUid = 20;

const MODE_TABS: { id: PlotterMode; label: string; icon: React.ReactNode }[] = [
  { id: 'cartesian', label: 'Kartesian', icon: <LineChart size={14} /> },
  { id: 'parametric', label: 'Parametrik', icon: <Activity size={14} /> },
  { id: 'polar', label: 'Polar', icon: <Compass size={14} /> },
  { id: 'ode', label: 'Medan ODE', icon: <GitBranch size={14} /> },
  { id: 'engineering', label: 'Teknik & Sinyal', icon: <Sliders size={14} /> },
];

const DISCIPLINE_TABS: { id: PresetDiscipline; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'matematika', label: 'Matematika' },
  { id: 'parametrik_polar', label: 'Parametrik & Polar' },
  { id: 'ode', label: 'Medan ODE' },
  { id: 'teknik', label: 'Teknik' },
];

function computeStepResponse(t: number, K: number, wn: number, zeta: number): number {
  if (t <= 0) return 0;
  if (zeta < 0.999) {
    const wd = wn * Math.sqrt(1 - zeta * zeta);
    const phi = Math.atan2(Math.sqrt(1 - zeta * zeta), zeta);
    return K * (1 - (Math.exp(-zeta * wn * t) / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * t + phi));
  }
  if (Math.abs(zeta - 1) <= 0.001) {
    return K * (1 - Math.exp(-wn * t) * (1 + wn * t));
  }
  const s1 = -wn * (zeta - Math.sqrt(zeta * zeta - 1));
  const s2 = -wn * (zeta + Math.sqrt(zeta * zeta - 1));
  return K * (1 + (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s1 - s2));
}

function computeFourier(
  x: number,
  type: 'square' | 'sawtooth' | 'triangle' | 'am',
  N: number,
  phaseShift: number
): { approx: number; target: number } {
  const u = x - phaseShift;
  if (type === 'square') {
    let approx = 0;
    for (let k = 1; k <= N; k++) {
      const m = 2 * k - 1;
      approx += (4 / Math.PI) * (Math.sin(m * u) / m);
    }
    const target = Math.sin(u) >= 0 ? 1 : -1;
    return { approx, target };
  }
  if (type === 'sawtooth') {
    let approx = 0;
    for (let k = 1; k <= N; k++) {
      approx += (2 / Math.PI) * (((k % 2 === 1 ? 1 : -1) * Math.sin(k * u)) / k);
    }
    const mod = ((((u + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
    return { approx, target: mod / Math.PI };
  }
  if (type === 'triangle') {
    let approx = 0;
    for (let k = 1; k <= N; k++) {
      const m = 2 * k - 1;
      const sgn = k % 2 === 1 ? 1 : -1;
      approx += (8 / (Math.PI * Math.PI)) * (sgn * Math.sin(m * u)) / (m * m);
    }
    const mod = ((((u + Math.PI / 2) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI / 2;
    const target = 1 - (2 * Math.abs(mod > Math.PI / 2 ? Math.PI - mod : mod)) / Math.PI;
    return { approx, target };
  }
  // AM modulation
  const approx = (1 + 0.55 * Math.cos(u)) * Math.sin(Math.max(4, N) * u * 0.8);
  const target = 1 + 0.55 * Math.cos(u);
  return { approx, target };
}

function evalBeamAt(
  x: number,
  L: number,
  type: 'simple' | 'cantilever',
  P: number,
  w: number,
  a: number
): { V: number; M: number; yNorm: number; Ra: number; Rb: number; Ma: number } {
  if (x < 0 || x > L) return { V: 0, M: 0, yNorm: 0, Ra: 0, Rb: 0, Ma: 0 };
  if (type === 'simple') {
    const Rb = (P * a) / L + (w * L) / 2;
    const Ra = P + w * L - Rb;
    const V = Ra - w * x - (x >= a ? P : 0);
    const M = Ra * x - 0.5 * w * x * x - (x >= a ? P * (x - a) : 0);
    const b = L - a;
    const yW = (w * x * (L ** 3 - 2 * L * x * x + x ** 3)) / 24;
    const yP =
      x <= a
        ? (P * b * x * (L * L - b * b - x * x)) / (6 * L)
        : (P * a * (L - x) * (2 * L * x - x * x - a * a)) / (6 * L);
    return { V, M, yNorm: -(yW + yP), Ra, Rb, Ma: 0 };
  }
  // Cantilever fixed at x = 0, free at x = L
  const Ra = P + w * L;
  const Ma = -(P * a + 0.5 * w * L * L);
  const V = Ra - w * x - (x >= a ? P : 0);
  const M = Ma + Ra * x - 0.5 * w * x * x - (x >= a ? P * (x - a) : 0);
  const yW = (w * x * x * (6 * L * L - 4 * L * x + x * x)) / 24;
  const yP = x <= a ? (P * x * x * (3 * a - x)) / 6 : (P * a * a * (3 * x - a)) / 6;
  return { V, M, yNorm: -(yW + yP), Ra, Rb: 0, Ma };
}

export default function Plotter() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialModeParam = searchParams.get('mode') as PlotterMode | null;

  const [mode, setMode] = useState<PlotterMode>(() =>
    initialModeParam && ['cartesian', 'parametric', 'polar', 'ode', 'engineering'].includes(initialModeParam)
      ? initialModeParam
      : 'cartesian'
  );
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [disciplineFilter, setDisciplineFilter] = useState<PresetDiscipline>('semua');

  // Cartesian state
  const [fns, setFns] = useState<FnEntry[]>(() => {
    const raw = searchParams.get('fns');
    if (raw) {
      const list = raw
        .split('|')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4);
      if (list.length) {
        return list.map((expr, i) => ({
          id: ++nextUid,
          expr,
          color: COLORS[i % 4],
          visible: true,
        }));
      }
    }
    return [
      { id: 1, expr: 'x^2 - 3', color: 'f1', visible: true },
      { id: 2, expr: 'sin(x - t) * 2', color: 'f2', visible: true },
    ];
  });

  const [view, setView] = useState<ViewBox>(HOME_VIEWS[mode]);
  const [tParam, setTParam] = useState(0);
  const [playingT, setPlayingT] = useState(false);

  // Cartesian calculus toggles
  const [showRoots, setShowRoots] = useState(true);
  const [showInt, setShowInt] = useState(true);
  const [showExtrema, setShowExtrema] = useState(false);
  const [showDeriv, setShowDeriv] = useState(false);
  const [showSecondDeriv, setShowSecondDeriv] = useState(false);
  const [showTangent, setShowTangent] = useState(false);
  const [probeX, setProbeX] = useState(1.0);
  const [showArea, setShowArea] = useState(false);
  const [betweenCurves, setBetweenCurves] = useState(false);
  const [intA, setIntA] = useState(0);
  const [intB, setIntB] = useState(2);

  // Parametric state
  const [paramX1, setParamX1] = useState('4*sin(3*u + t)');
  const [paramY1, setParamY1] = useState('3*sin(2*u)');
  const [paramX2, setParamX2] = useState('');
  const [paramY2, setParamY2] = useState('');
  const [showParam2, setShowParam2] = useState(false);
  const [uMin, setUMin] = useState(0);
  const [uMax, setUMax] = useState(6.2832);
  const [uTracer, setUTracer] = useState(1.2);

  // Polar state
  const [polarExprs, setPolarExprs] = useState<string[]>(['3.4*cos(4*theta - t)', '2.1 + 0.45*cos(2*theta)']);
  const [polarThetaMax, setPolarThetaMax] = useState(6.2832);

  // ODE state
  const [odeExpr, setOdeExpr] = useState('0.8*y*(1 - y/3)');
  const [odeSeeds, setOdeSeeds] = useState<[number, number][]>([
    [-3, 0.35],
    [-3, 1.4],
    [-3, 4.2],
    [-2, -0.4],
  ]);

  // Engineering state
  const [engSubMode, setEngSubMode] = useState<EngineeringSubMode>('bode');
  const [engGain, setEngGain] = useState(1.5);
  const [engWn, setEngWn] = useState(4.0);
  const [engZeta, setEngZeta] = useState(0.28);
  const [fourierType, setFourierType] = useState<'square' | 'sawtooth' | 'triangle' | 'am'>('square');
  const [fourierN, setFourierN] = useState(7);
  const [beamType, setBeamType] = useState<'simple' | 'cantilever'>('simple');
  const [beamP, setBeamP] = useState(12);
  const [beamW, setBeamW] = useState(4);
  const [beamA, setBeamA] = useState(2.5);

  // Shared UI state
  const [rightTab, setRightTab] = useState<'titik' | 'tabel'>('titik');
  const [copiedShare, setCopiedShare] = useState(false);
  const [presetTitle, setPresetTitle] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const { savedPlots, savePlotPreset, deletePlotPreset } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!playingT) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setTParam((prev) => {
        const next = prev + dt * 1.25;
        return next > 6.28 ? -6.28 : next;
      });
      if (mode === 'parametric') {
        setUTracer((prev) => {
          const span = Math.max(0.5, uMax - uMin);
          const next = prev + dt * (span / 5);
          return next > uMax ? uMin : next;
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playingT, mode, uMin, uMax]);

  // Parsed Cartesian
  const parsed = useMemo(
    () =>
      fns.map((item, idx) => ({
        ...item,
        idx,
        fn: item.visible ? parse(item.expr) : null,
        valid: Boolean(parse(item.expr)),
      })),
    [fns]
  );

  const f1Parsed = parsed[0]?.fn || null;
  const f2Parsed = parsed[1]?.fn || null;

  // Parsed Parametric
  const paramParsed = useMemo(() => {
    const x1 = parseVars(paramX1, ['u', 't']);
    const y1 = parseVars(paramY1, ['u', 't']);
    const x2 = showParam2 ? parseVars(paramX2, ['u', 't']) : null;
    const y2 = showParam2 ? parseVars(paramY2, ['u', 't']) : null;
    return {
      x1,
      y1,
      x2,
      y2,
      valid1: Boolean(x1 && y1),
      valid2: !showParam2 || Boolean(x2 && y2),
    };
  }, [paramX1, paramY1, paramX2, paramY2, showParam2]);

  // Parsed Polar
  const polarParsed = useMemo(
    () =>
      polarExprs.map((expr, idx) => {
        const fn = parseVars(expr, ['theta', 't']);
        return { idx, expr, fn, valid: Boolean(fn), color: COLORS[idx % 4] };
      }),
    [polarExprs]
  );

  // Parsed ODE
  const odeParsed = useMemo(() => parseVars(odeExpr, ['x', 'y', 't']), [odeExpr]);

  // Points analysis (Cartesian)
  const pointsList = useMemo(() => {
    if (mode !== 'cartesian') return [];
    const out: { kind: string; x: number; y: number }[] = [];
    const [x0, x1] = view.x;

    if (showRoots) {
      parsed.forEach((p) => {
        if (!p.fn) return;
        const fn = p.fn;
        const rts = roots((x) => fn(x, tParam), x0, x1, 800);
        rts.slice(0, 8).forEach((rx) => {
          out.push({ kind: `Akar f${p.idx + 1}`, x: rx, y: 0 });
        });
      });
    }

    if (showInt) {
      for (let i = 0; i < parsed.length; i++) {
        for (let j = i + 1; j < parsed.length; j++) {
          const fi = parsed[i].fn;
          const fj = parsed[j].fn;
          if (!fi || !fj) continue;
          const ints = roots((x) => fi(x, tParam) - fj(x, tParam), x0, x1, 800);
          ints.slice(0, 8).forEach((ix) => {
            const iy = fi(ix, tParam);
            if (Number.isFinite(iy)) {
              out.push({ kind: `f${i + 1} ∩ f${j + 1}`, x: ix, y: iy });
            }
          });
        }
      }
    }

    if (showExtrema && f1Parsed) {
      const exts = findExtrema((x) => f1Parsed(x, tParam), x0, x1, 500);
      exts.slice(0, 8).forEach((ex) => {
        out.push({ kind: `${ex.kind} f1`, x: ex.x, y: ex.y });
      });
    }

    return out;
  }, [mode, parsed, f1Parsed, showRoots, showInt, showExtrema, view.x, tParam]);

  const areaVal = useMemo(() => {
    if (!showArea || !f1Parsed) return NaN;
    if (betweenCurves && f2Parsed) {
      return simpsonIntegral((x) => f1Parsed(x, tParam) - f2Parsed(x, tParam), intA, intB, 120);
    }
    return simpsonIntegral((x) => f1Parsed(x, tParam), intA, intB, 120);
  }, [showArea, betweenCurves, f1Parsed, f2Parsed, intA, intB, tParam]);

  const tangentInfo = useMemo(() => {
    if (!f1Parsed) return null;
    const y0 = f1Parsed(probeX, tParam);
    const slope = numericDerivative((x) => f1Parsed(x, tParam), probeX);
    const d2 = secondDerivative((x) => f1Parsed(x, tParam), probeX);
    return { x0: probeX, y0, slope, d2 };
  }, [f1Parsed, probeX, tParam]);

  // Engineering metrics
  const engMetrics = useMemo(() => {
    if (engSubMode === 'bode') {
      const peakRatio = engZeta < 0.707 ? 1 / (2 * engZeta * Math.sqrt(1 - engZeta * engZeta)) : 1;
      const peakDb = 20 * Math.log10(engGain * peakRatio);
      const wr = engZeta < 0.707 ? engWn * Math.sqrt(1 - 2 * engZeta * engZeta) : 0;
      const dcDb = 20 * Math.log10(engGain);
      return { kind: 'bode' as const, peakDb, wr, dcDb };
    }
    if (engSubMode === 'step') {
      const os = engZeta < 1 ? 100 * Math.exp((-Math.PI * engZeta) / Math.sqrt(1 - engZeta * engZeta)) : 0;
      const tp = engZeta < 1 ? Math.PI / (engWn * Math.sqrt(1 - engZeta * engZeta)) : NaN;
      const ts = 4 / Math.max(engZeta * engWn, 0.05);
      return { kind: 'step' as const, os, tp, ts };
    }
    if (engSubMode === 'beam') {
      const L = 6;
      let maxM = 0;
      let maxV = 0;
      let maxAbsY = 0;
      let xAtMaxM = 0;
      let ra = 0;
      let rb = 0;
      let ma = 0;
      for (let i = 0; i <= 120; i++) {
        const x = (L * i) / 120;
        const r = evalBeamAt(x, L, beamType, beamP, beamW, beamA);
        if (i === 0) {
          ra = r.Ra;
          rb = r.Rb;
          ma = r.Ma;
        }
        if (Math.abs(r.V) > maxV) maxV = Math.abs(r.V);
        if (Math.abs(r.M) > Math.abs(maxM)) {
          maxM = r.M;
          xAtMaxM = x;
        }
        if (Math.abs(r.yNorm) > maxAbsY) maxAbsY = Math.abs(r.yNorm);
      }
      return { kind: 'beam' as const, maxM, maxV, maxAbsY, xAtMaxM, ra, rb, ma };
    }
    return null;
  }, [engSubMode, engGain, engWn, engZeta, beamType, beamP, beamW, beamA]);

  // Value Table rows depending on mode
  const tableData = useMemo(() => {
    if (mode === 'cartesian') {
      const xs = [-3, -2, -1, 0, 1, 2, 3];
      return {
        headers: ['x', ...parsed.map((p) => `f${p.idx + 1}(x)`)],
        rows: xs.map((x) => [x, ...parsed.map((p) => (p.fn ? p.fn(x, tParam) : NaN))]),
      };
    }
    if (mode === 'parametric') {
      const rows: number[][] = [];
      for (let i = 0; i <= 6; i++) {
        const u = uMin + ((uMax - uMin) * i) / 6;
        rows.push([
          u,
          paramParsed.x1 ? paramParsed.x1(u, tParam) : NaN,
          paramParsed.y1 ? paramParsed.y1(u, tParam) : NaN,
        ]);
      }
      return { headers: ['u', 'x₁(u)', 'y₁(u)'], rows };
    }
    if (mode === 'polar') {
      const degs = [0, 45, 90, 135, 180, 225, 270, 315];
      return {
        headers: ['θ (°)', ...polarParsed.map((p) => `r${p.idx + 1}(θ)`)],
        rows: degs.map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return [deg, ...polarParsed.map((p) => (p.fn ? p.fn(rad, tParam) : NaN))];
        }),
      };
    }
    if (mode === 'ode') {
      const pts: [number, number][] = [
        [-2, 1],
        [0, 1],
        [2, 1],
        [-2, 2.5],
        [0, 2.5],
        [2, 2.5],
      ];
      return {
        headers: ['x', 'y', 'dy/dx'],
        rows: pts.map(([x, y]) => [x, y, odeParsed ? odeParsed(x, y, tParam) : NaN]),
      };
    }
    // Engineering
    if (engSubMode === 'bode') {
      const omegas = [0.2, 0.5, 1, 2, 4, 10, 30];
      return {
        headers: ['ω (rad/s)', '|G| (dB)', 'Fase (°)'],
        rows: omegas.map((w) => {
          const re = engWn * engWn - w * w;
          const im = 2 * engZeta * engWn * w;
          const mag = (engGain * engWn * engWn) / Math.hypot(re, im);
          const phase = (-Math.atan2(im, re) * 180) / Math.PI;
          return [w, 20 * Math.log10(Math.max(mag, 1e-6)), phase];
        }),
      };
    }
    if (engSubMode === 'step') {
      const ts = [0, 0.5, 1, 1.5, 2, 3, 4, 5];
      return {
        headers: ['t (s)', 'y(t)', 'Galat (%)'],
        rows: ts.map((tt) => {
          const y = computeStepResponse(tt, engGain, engWn, engZeta);
          const err = ((engGain - y) / Math.max(engGain, 1e-4)) * 100;
          return [tt, y, err];
        }),
      };
    }
    if (engSubMode === 'fourier') {
      const xs = [-3, -2, -1, 0, 1, 2, 3];
      return {
        headers: ['x', 'Fourier S_N', 'Target'],
        rows: xs.map((x) => {
          const { approx, target } = computeFourier(x, fourierType, fourierN, tParam);
          return [x, approx, target];
        }),
      };
    }
    // Beam
    const xs = [0, 1, 2, 3, 4, 5, 6];
    return {
      headers: ['x (m)', 'V (kN)', 'M (kN·m)'],
      rows: xs.map((x) => {
        const b = evalBeamAt(x, 6, beamType, beamP, beamW, beamA);
        return [x, b.V, b.M];
      }),
    };
  }, [
    mode,
    parsed,
    tParam,
    uMin,
    uMax,
    paramParsed,
    polarParsed,
    odeParsed,
    engSubMode,
    engGain,
    engWn,
    engZeta,
    fourierType,
    fourierN,
    beamType,
    beamP,
    beamW,
    beamA,
  ]);

  const switchMode = (next: PlotterMode) => {
    setMode(next);
    setActivePresetId(null);
    if (next === 'engineering') {
      if (engSubMode === 'bode') setView({ x: [-1.2, 2.2], y: [-50, 28] });
      else if (engSubMode === 'step') setView({ x: [-0.3, 6.5], y: [-0.2, 1.8] });
      else if (engSubMode === 'fourier') setView({ x: [-6.5, 6.5], y: [-1.8, 1.8] });
      else setView({ x: [-0.6, 6.6], y: [-1.5, 1.5] });
    } else {
      setView(HOME_VIEWS[next]);
    }
  };

  const applyPreset = (preset: PlotterPreset) => {
    setActivePresetId(preset.id);
    setMode(preset.mode);
    setView(preset.view);
    setTParam(0);

    if (preset.mode === 'cartesian' && preset.fns) {
      setFns(
        preset.fns.slice(0, 4).map((expr, i) => ({
          id: ++nextUid,
          expr,
          color: COLORS[i % 4],
          visible: true,
        }))
      );
      const opts = preset.cartesianOpts || {};
      setShowRoots(opts.showRoots ?? true);
      setShowInt(opts.showInt ?? true);
      setShowExtrema(false);
      setShowDeriv(opts.showDeriv ?? false);
      setShowSecondDeriv(opts.showSecondDeriv ?? false);
      setShowTangent(opts.showTangent ?? false);
      if (opts.probeX !== undefined) setProbeX(opts.probeX);
      setShowArea(opts.showArea ?? false);
      setBetweenCurves(opts.betweenCurves ?? false);
      if (opts.intA !== undefined) setIntA(opts.intA);
      if (opts.intB !== undefined) setIntB(opts.intB);
    } else if (preset.mode === 'parametric' && preset.parametric) {
      setParamX1(preset.parametric.x1);
      setParamY1(preset.parametric.y1);
      setParamX2(preset.parametric.x2 || '');
      setParamY2(preset.parametric.y2 || '');
      setShowParam2(Boolean(preset.parametric.x2 && preset.parametric.y2));
      setUMin(preset.parametric.uMin);
      setUMax(preset.parametric.uMax);
      setUTracer((preset.parametric.uMin + preset.parametric.uMax) / 3);
    } else if (preset.mode === 'polar' && preset.polar) {
      setPolarExprs(preset.polar.exprs.slice(0, 3));
      setPolarThetaMax(preset.polar.thetaMax);
    } else if (preset.mode === 'ode' && preset.ode) {
      setOdeExpr(preset.ode.expr);
      setOdeSeeds(preset.ode.seeds);
    } else if (preset.mode === 'engineering' && preset.engineering) {
      const e = preset.engineering;
      setEngSubMode(e.subMode);
      if (e.gain !== undefined) setEngGain(e.gain);
      if (e.wn !== undefined) setEngWn(e.wn);
      if (e.zeta !== undefined) setEngZeta(e.zeta);
      if (e.fourierType !== undefined) setFourierType(e.fourierType);
      if (e.harmonics !== undefined) setFourierN(e.harmonics);
      if (e.beamType !== undefined) setBeamType(e.beamType);
      if (e.beamLoadP !== undefined) setBeamP(e.beamLoadP);
      if (e.beamLoadW !== undefined) setBeamW(e.beamLoadW);
      if (e.beamPosA !== undefined) setBeamA(e.beamPosA);
    }
  };

  const activePreset = useMemo(
    () => PLOTTER_PRESETS.find((p) => p.id === activePresetId) || null,
    [activePresetId]
  );

  const filteredPresets = useMemo(
    () =>
      disciplineFilter === 'semua'
        ? PLOTTER_PRESETS
        : PLOTTER_PRESETS.filter((p) => p.discipline === disciplineFilter),
    [disciplineFilter]
  );

  const cyclePreset = (dir: -1 | 1) => {
    const list = PLOTTER_PRESETS;
    const idx = activePreset ? list.findIndex((p) => p.id === activePreset.id) : -1;
    const nextIdx = idx === -1 ? (dir === 1 ? 0 : list.length - 1) : (idx + dir + list.length) % list.length;
    applyPreset(list[nextIdx]);
  };

  const addFn = (expr = 'cos(x)') => {
    if (fns.length >= 4) return;
    setFns((prev) => [
      ...prev,
      {
        id: ++nextUid,
        expr,
        color: COLORS[prev.length % 4],
        visible: true,
      },
    ]);
  };

  const zoom = (factor: number) => {
    setView((v) => {
      const cx = (v.x[0] + v.x[1]) / 2;
      const cy = (v.y[0] + v.y[1]) / 2;
      return {
        x: [cx + (v.x[0] - cx) * factor, cx + (v.x[1] - cx) * factor],
        y: [cy + (v.y[0] - cy) * factor, cy + (v.y[1] - cy) * factor],
      };
    });
  };

  const resetView = () => {
    if (activePreset) setView(activePreset.view);
    else if (mode === 'engineering') {
      if (engSubMode === 'bode') setView({ x: [-1.2, 2.2], y: [-50, 28] });
      else if (engSubMode === 'step') setView({ x: [-0.3, 6.5], y: [-0.2, 1.8] });
      else if (engSubMode === 'fourier') setView({ x: [-6.5, 6.5], y: [-1.8, 1.8] });
      else setView({ x: [-0.6, 6.6], y: [-1.5, 1.5] });
    } else setView(HOME_VIEWS[mode]);
  };

  const downloadPng = () => {
    if (!canvasRef.current) return;
    void shareOrDownloadImage(
      canvasRef.current.toDataURL('image/png'),
      `mathripay-plotter-${mode}.png`,
      `Grafik Plotter ${mode} — mathripay.grafika`
    );
  };

  const downloadCsv = () => {
    const lines: string[] = [];
    if (mode === 'cartesian') {
      lines.push(['x', ...parsed.map((p) => `f${p.idx + 1}(x)`)].join(','));
      const N = 160;
      for (let i = 0; i <= N; i++) {
        const x = view.x[0] + ((view.x[1] - view.x[0]) * i) / N;
        lines.push([fmt(x, 4), ...parsed.map((p) => (p.fn ? fmt(p.fn(x, tParam), 5) : ''))].join(','));
      }
    } else if (mode === 'parametric') {
      lines.push('u,x1,y1');
      const N = 180;
      for (let i = 0; i <= N; i++) {
        const u = uMin + ((uMax - uMin) * i) / N;
        lines.push(
          [
            fmt(u, 4),
            paramParsed.x1 ? fmt(paramParsed.x1(u, tParam), 5) : '',
            paramParsed.y1 ? fmt(paramParsed.y1(u, tParam), 5) : '',
          ].join(',')
        );
      }
    } else if (mode === 'polar') {
      lines.push(['theta_rad', ...polarParsed.map((p) => `r${p.idx + 1}`)].join(','));
      const N = 180;
      for (let i = 0; i <= N; i++) {
        const th = (polarThetaMax * i) / N;
        lines.push([fmt(th, 4), ...polarParsed.map((p) => (p.fn ? fmt(p.fn(th, tParam), 5) : ''))].join(','));
      }
    } else if (mode === 'ode' && odeParsed && odeSeeds.length) {
      lines.push('x,y_solusi');
      const pts = rk4FieldTrace(
        (x, y) => odeParsed(x, y, tParam),
        odeSeeds[0][0],
        odeSeeds[0][1],
        view.x[0],
        view.x[1],
        view.y[0],
        view.y[1]
      );
      pts.forEach(([x, y]) => lines.push(`${fmt(x, 4)},${fmt(y, 5)}`));
    } else if (mode === 'engineering') {
      lines.push(tableData.headers.join(','));
      const N = 140;
      for (let i = 0; i <= N; i++) {
        if (engSubMode === 'bode') {
          const logW = -1 + (3 * i) / N;
          const w = 10 ** logW;
          const re = engWn * engWn - w * w;
          const im = 2 * engZeta * engWn * w;
          const mag = (engGain * engWn * engWn) / Math.hypot(re, im);
          const phase = (-Math.atan2(im, re) * 180) / Math.PI;
          lines.push(`${fmt(w, 4)},${fmt(20 * Math.log10(Math.max(mag, 1e-6)), 4)},${fmt(phase, 3)}`);
        } else if (engSubMode === 'step') {
          const t = (6 * i) / N;
          const y = computeStepResponse(t, engGain, engWn, engZeta);
          lines.push(`${fmt(t, 4)},${fmt(y, 5)},${fmt(((engGain - y) / Math.max(engGain, 1e-4)) * 100, 3)}`);
        } else if (engSubMode === 'fourier') {
          const x = -6 + (12 * i) / N;
          const { approx, target } = computeFourier(x, fourierType, fourierN, tParam);
          lines.push(`${fmt(x, 4)},${fmt(approx, 5)},${fmt(target, 5)}`);
        } else {
          const x = (6 * i) / N;
          const b = evalBeamAt(x, 6, beamType, beamP, beamW, beamA);
          lines.push(`${fmt(x, 4)},${fmt(b.V, 4)},${fmt(b.M, 4)}`);
        }
      }
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    downloadFileSafe(url, `mathripay-data-${mode}.csv`, true);
  };

  const copyShareUrl = () => {
    const encoded = fns.map((f) => f.expr).join('|');
    setSearchParams({ mode, fns: encoded });
    const url = `${window.location.origin}/plotter?mode=${mode}&fns=${encodeURIComponent(encoded)}`;
    void copyTextSafe(url);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const handleCanvasClickWorld = (pt: { x: number; y: number }) => {
    if (mode === 'ode') {
      setOdeSeeds((prev) => [...prev.slice(-7), [Number(pt.x.toFixed(2)), Number(pt.y.toFixed(2))]]);
    } else if (mode === 'cartesian' && showTangent) {
      setProbeX(Number(pt.x.toFixed(2)));
    }
  };

  const modeMeta = MODE_INFO[mode];

  return (
    <div className="py-8 sm:py-10 space-y-6">
      {/* Header + Toolbar */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <div className="studio-kicker">Studio Visualisasi Matematika &amp; Rekayasa</div>
          <h1 className="mt-1.5 font-display text-3xl font-extrabold text-[var(--ink)] sm:text-4xl">
            Plotter Multi-Mode
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--muted)]">{modeMeta.shortDesc}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => zoom(0.75)}
            title="Perbesar"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)] whitespace-nowrap shrink-0"
          >
            <ZoomIn size={14} />
            Zoom +
          </button>
          <button
            type="button"
            onClick={() => zoom(1.33)}
            title="Perkecil"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)] whitespace-nowrap shrink-0"
          >
            <ZoomOut size={14} />
            Zoom −
          </button>
          <button
            type="button"
            onClick={resetView}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)] whitespace-nowrap shrink-0"
          >
            <RotateCcw size={14} />
            Reset
          </button>
          <button
            type="button"
            onClick={copyShareUrl}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)] whitespace-nowrap shrink-0"
          >
            {copiedShare ? <Check size={14} className="text-[var(--success)]" /> : <Share2 size={14} />}
            {copiedShare ? 'Tersalin' : 'Bagikan'}
          </button>
          <button
            type="button"
            onClick={downloadCsv}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)] whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet size={14} />
            CSV
          </button>
          <button
            type="button"
            onClick={downloadPng}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <Download size={14} />
            Ekspor PNG
          </button>
        </div>
      </div>

      {/* Mode Switcher Strip */}
      <div
        role="tablist"
        aria-label="Mode Plotter"
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        {MODE_TABS.map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`plotter-mode-${tab.id}`}
              onClick={() => switchMode(tab.id)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main 2-Zone Studio Grid */}
      <div className="grid gap-6 lg:grid-cols-[1.52fr_1fr] lg:items-start">
        {/* Left Stage: Legend + Canvas + Scrubber + Interactive Learning Card */}
        <div className="min-w-0 space-y-3">
          {/* Clean inline legend strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[var(--muted)]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {mode === 'cartesian' &&
                parsed
                  .filter((p) => p.visible && p.valid)
                  .map((p) => (
                    <span key={p.id} className="inline-flex items-center gap-1.5 font-mono">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: `var(--cv-${p.color})` }} />
                      <span className="text-[var(--ink)]">f{p.idx + 1}(x)</span>
                    </span>
                  ))}
              {mode === 'cartesian' && showDeriv && (
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <span className="h-0.5 w-4 border-t-2 border-dashed border-[var(--cv-tan)]" />
                  <span>f₁′(x)</span>
                </span>
              )}
              {mode === 'cartesian' && showSecondDeriv && (
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <span className="h-0.5 w-4 border-t-2 border-dotted border-[var(--cv-f4)]" />
                  <span>f₁″(x)</span>
                </span>
              )}
              {mode === 'parametric' && (
                <>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--cv-f1)]" />
                    <span className="text-[var(--ink)]">Kurva 1 (x₁, y₁)</span>
                  </span>
                  {showParam2 && (
                    <span className="inline-flex items-center gap-1.5 font-mono">
                      <span className="h-2.5 w-2.5 rounded-full bg-[var(--cv-f2)]" />
                      <span className="text-[var(--ink)]">Kurva 2 (x₂, y₂)</span>
                    </span>
                  )}
                </>
              )}
              {mode === 'polar' &&
                polarParsed
                  .filter((p) => p.valid)
                  .map((p) => (
                    <span key={p.idx} className="inline-flex items-center gap-1.5 font-mono">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: `var(--cv-${p.color})` }} />
                      <span className="text-[var(--ink)]">r{p.idx + 1}(θ)</span>
                    </span>
                  ))}
              {mode === 'ode' && (
                <>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <span className="h-0.5 w-4 bg-[var(--cv-axis)]" />
                    <span>Medan Gradien</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--cv-f1)]" />
                    <span className="text-[var(--ink)]">Kurva Solusi RK4 ({odeSeeds.length})</span>
                  </span>
                </>
              )}
              {mode === 'engineering' && engSubMode === 'bode' && (
                <>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--cv-f1)]" />
                    <span className="text-[var(--ink)]">|G(jω)| dB (sumbu-x = log₁₀ ω)</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--cv-f2)]" />
                    <span>Fase (° ÷ 4)</span>
                  </span>
                </>
              )}
              {mode === 'engineering' && engSubMode === 'step' && (
                <>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--cv-f1)]" />
                    <span className="text-[var(--ink)]">Respon y(t)</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <span className="h-0.5 w-4 border-t-2 border-dashed border-[var(--cv-f3)]" />
                    <span>Steady-State K = {fmt(engGain, 2)}</span>
                  </span>
                </>
              )}
              {mode === 'engineering' && engSubMode === 'fourier' && (
                <>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--cv-f1)]" />
                    <span className="text-[var(--ink)]">Sintesis Fourier (N={fourierN})</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <span className="h-0.5 w-4 border-t-2 border-dashed border-[var(--cv-f2)]" />
                    <span>{fourierType === 'am' ? 'Selubung AM' : 'Sinyal Ideal'}</span>
                  </span>
                </>
              )}
              {mode === 'engineering' && engSubMode === 'beam' && (
                <>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--cv-f1)]" />
                    <span className="text-[var(--ink)]">Geser V(x) (skala)</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--cv-f2)]" />
                    <span className="text-[var(--ink)]">Momen M(x) (skala)</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <span className="h-0.5 w-4 border-t-2 border-dashed border-[var(--cv-f3)]" />
                    <span>Bentuk Lendutan y(x)</span>
                  </span>
                </>
              )}
            </div>
            <span className="font-mono text-[11px] tabular-nums">
              {mode === 'ode'
                ? 'Klik kanvas untuk menambah kurva solusi'
                : mode === 'cartesian' && showTangent
                  ? 'Klik kanvas untuk pindahkan x₀'
                  : 'Seret untuk geser · Gulir untuk zoom'}
            </span>
          </div>

          <Graph
            testId="plotter-canvas"
            canvasRefExternal={canvasRef}
            height={470}
            view={view}
            onView={setView}
            onClickWorld={handleCanvasClickWorld}
            draw={(g) => {
              if (mode === 'cartesian') {
                if (showArea && f1Parsed) {
                  g.shadeBetween(
                    (x) => f1Parsed(x, tParam),
                    betweenCurves && f2Parsed ? (x) => f2Parsed(x, tParam) : () => 0,
                    intA,
                    intB,
                    g.col('area'),
                    150
                  );
                }

                if (showSecondDeriv && f1Parsed) {
                  g.curve((x) => secondDerivative((xx) => f1Parsed(xx, tParam), x), g.col('f4'), 1.7, [2, 3]);
                }

                if (showDeriv && f1Parsed) {
                  g.curve((x) => numericDerivative((xx) => f1Parsed(xx, tParam), x), g.col('tan'), 1.9, [5, 4]);
                }

                parsed.forEach((p) => {
                  if (!p.fn) return;
                  const fn = p.fn;
                  g.curve((x) => fn(x, tParam), g.col(p.color), 2.6);
                });

                if (showTangent && f1Parsed && tangentInfo && Number.isFinite(tangentInfo.y0) && Number.isFinite(tangentInfo.slope)) {
                  const { x0, y0, slope } = tangentInfo;
                  g.curve((x) => y0 + slope * (x - x0), g.col('tan'), 2, [6, 4]);
                  g.dot(x0, y0, g.col('tan'), 5.5);
                  g.label(x0, y0, `m=${fmt(slope, 2)}`, g.col('tan'), 8, -10);
                }

                pointsList.forEach((pt) => {
                  const color = pt.kind.startsWith('Akar')
                    ? g.col('tan')
                    : pt.kind.startsWith('Maks') || pt.kind.startsWith('Min')
                      ? g.col('f3')
                      : g.col('pt');
                  g.dot(pt.x, pt.y, color, 5);
                });
              } else if (mode === 'parametric') {
                const N = 420;
                if (paramParsed.x1 && paramParsed.y1) {
                  const pts: [number, number][] = [];
                  for (let i = 0; i <= N; i++) {
                    const u = uMin + ((uMax - uMin) * i) / N;
                    const px = paramParsed.x1(u, tParam);
                    const py = paramParsed.y1(u, tParam);
                    if (Number.isFinite(px) && Number.isFinite(py)) pts.push([px, py]);
                  }
                  g.path(pts, g.col('f1'), 2.6);

                  // Tracer point + tangent velocity vector
                  const tx = paramParsed.x1(uTracer, tParam);
                  const ty = paramParsed.y1(uTracer, tParam);
                  const h = 1e-3;
                  const vx = (paramParsed.x1(uTracer + h, tParam) - paramParsed.x1(uTracer - h, tParam)) / (2 * h);
                  const vy = (paramParsed.y1(uTracer + h, tParam) - paramParsed.y1(uTracer - h, tParam)) / (2 * h);
                  if (Number.isFinite(tx) && Number.isFinite(ty)) {
                    const vNorm = Math.hypot(vx, vy);
                    if (Number.isFinite(vNorm) && vNorm > 1e-4) {
                      const scale = 0.9 / Math.max(vNorm, 1);
                      g.arrow(tx, ty, tx + vx * scale, ty + vy * scale, g.col('tan'), 2.3);
                    }
                    g.dot(tx, ty, g.col('tan'), 6);
                    g.label(tx, ty, `(${fmt(tx, 2)}, ${fmt(ty, 2)})`, g.col('tan'), 8, -8);
                  }
                }
                if (showParam2 && paramParsed.x2 && paramParsed.y2) {
                  const pts2: [number, number][] = [];
                  for (let i = 0; i <= N; i++) {
                    const u = uMin + ((uMax - uMin) * i) / N;
                    const px = paramParsed.x2(u, tParam);
                    const py = paramParsed.y2(u, tParam);
                    if (Number.isFinite(px) && Number.isFinite(py)) pts2.push([px, py]);
                  }
                  g.path(pts2, g.col('f2'), 2.2);
                }
              } else if (mode === 'polar') {
                const maxExtent = Math.max(
                  Math.abs(view.x[0]),
                  Math.abs(view.x[1]),
                  Math.abs(view.y[0]),
                  Math.abs(view.y[1])
                );
                drawPolarGrid(g, Math.min(20, Math.max(2, Math.ceil(maxExtent * 0.85))));
                const N = 480;
                polarParsed.forEach((p) => {
                  if (!p.fn) return;
                  const pts: [number, number][] = [];
                  for (let i = 0; i <= N; i++) {
                    const th = (polarThetaMax * i) / N;
                    const r = p.fn(th, tParam);
                    if (Number.isFinite(r) && Math.abs(r) < 100) {
                      pts.push([r * Math.cos(th), r * Math.sin(th)]);
                    }
                  }
                  g.path(pts, g.col(p.color), 2.5);
                });
              } else if (mode === 'ode') {
                if (odeParsed) {
                  const [x0, x1] = view.x;
                  const [y0, y1] = view.y;
                  const cols = 19;
                  const rows = 15;
                  const dx = (x1 - x0) / cols;
                  const dy = (y1 - y0) / rows;
                  const segLen = Math.min(dx, dy) * 0.34;

                  for (let ix = 0; ix <= cols; ix++) {
                    for (let iy = 0; iy <= rows; iy++) {
                      const gx = x0 + (ix + 0.35) * dx * 0.96;
                      const gy = y0 + (iy + 0.35) * dy * 0.96;
                      const slope = odeParsed(gx, gy, tParam);
                      if (!Number.isFinite(slope)) continue;
                      const ang = Math.atan(slope);
                      const ux = Math.cos(ang) * segLen;
                      const uy = Math.sin(ang) * segLen;
                      g.line(gx - ux, gy - uy, gx + ux, gy + uy, g.col('axis'), 1.3);
                    }
                  }

                  odeSeeds.forEach(([sx, sy], idx) => {
                    const trace = rk4FieldTrace(
                      (x, y) => odeParsed(x, y, tParam),
                      sx,
                      sy,
                      x0,
                      x1,
                      y0,
                      y1,
                      Math.max((x1 - x0) / 180, 0.025),
                      360
                    );
                    const color = g.col(COLORS[idx % 4]);
                    g.path(trace, color, 2.5);
                    g.dot(sx, sy, color, 5);
                  });
                }
              } else if (mode === 'engineering') {
                if (engSubMode === 'bode') {
                  // Vertical dashed marker at log10(wn)
                  const logWn = Math.log10(Math.max(engWn, 0.05));
                  g.line(logWn, view.y[0], logWn, view.y[1], g.col('tan'), 1.3, [4, 4]);
                  g.label(logWn, view.y[1] - 4, `ωₙ=${fmt(engWn, 1)}`, g.col('tan'), 5, 0);

                  // DC Gain -3dB marker
                  const dcDb = 20 * Math.log10(Math.max(engGain, 1e-4));
                  g.line(view.x[0], dcDb - 3, view.x[1], dcDb - 3, g.col('grid-major'), 1.1, [3, 3]);

                  // Magnitude curve (dB)
                  g.curve((lx) => {
                    const w = 10 ** lx;
                    const re = engWn * engWn - w * w;
                    const im = 2 * engZeta * engWn * w;
                    const mag = (engGain * engWn * engWn) / Math.hypot(re, im);
                    return 20 * Math.log10(Math.max(mag, 1e-5));
                  }, g.col('f1'), 2.7);

                  // Phase curve (degrees / 4)
                  g.curve((lx) => {
                    const w = 10 ** lx;
                    const re = engWn * engWn - w * w;
                    const im = 2 * engZeta * engWn * w;
                    const deg = (-Math.atan2(im, re) * 180) / Math.PI;
                    return deg / 4;
                  }, g.col('f2'), 2.1, [6, 3]);
                } else if (engSubMode === 'step') {
                  const tol = Math.max(0.02 * engGain, 0.01);
                  // 2% settling band
                  g.shadeBetween(
                    () => engGain + tol,
                    () => engGain - tol,
                    0,
                    Math.max(view.x[1], 6),
                    g.col('area2'),
                    40
                  );
                  g.line(0, engGain, Math.max(view.x[1], 6), engGain, g.col('f3'), 1.5, [5, 4]);
                  g.curve((t) => computeStepResponse(t, engGain, engWn, engZeta), g.col('f1'), 2.8);

                  if (engMetrics?.kind === 'step' && Number.isFinite(engMetrics.tp)) {
                    const yPeak = computeStepResponse(engMetrics.tp, engGain, engWn, engZeta);
                    g.dot(engMetrics.tp, yPeak, g.col('tan'), 5.5);
                    g.label(engMetrics.tp, yPeak, `Puncak (${fmt(engMetrics.os, 1)}%)`, g.col('tan'), 8, -8);
                  }
                } else if (engSubMode === 'fourier') {
                  g.curve(
                    (x) => computeFourier(x, fourierType, fourierN, tParam).target,
                    g.col('f2'),
                    1.6,
                    [5, 4]
                  );
                  g.curve(
                    (x) => computeFourier(x, fourierType, fourierN, tParam).approx,
                    g.col('f1'),
                    2.6
                  );
                } else if (engSubMode === 'beam') {
                  const L = 6;
                  const beamM = engMetrics?.kind === 'beam' ? engMetrics : null;
                  const maxV = Math.max(beamM?.maxV || 1, 1e-3);
                  const maxM = Math.max(Math.abs(beamM?.maxM || 1), 1e-3);
                  const maxY = Math.max(beamM?.maxAbsY || 1, 1e-3);

                  // Beam baseline
                  g.line(0, 0, L, 0, g.col('pt'), 3);
                  // Supports
                  if (beamType === 'simple') {
                    g.poly(
                      [
                        [0, 0],
                        [-0.18, -0.22],
                        [0.18, -0.22],
                      ],
                      g.col('tan')
                    );
                    g.poly(
                      [
                        [L, 0],
                        [L - 0.18, -0.22],
                        [L + 0.18, -0.22],
                      ],
                      g.col('tan')
                    );
                  } else {
                    g.line(0, -0.45, 0, 0.45, g.col('tan'), 4);
                  }

                  // Point load arrow at x = beamA
                  if (beamP > 0) {
                    g.arrow(beamA, 0.85, beamA, 0.06, g.col('f4'), 2.4);
                    g.label(beamA, 0.85, `P=${beamP}kN`, g.col('f4'), 6, 4);
                  }

                  // Normalized V(x), M(x), Deflection
                  g.curve((x) => (x >= 0 && x <= L ? evalBeamAt(x, L, beamType, beamP, beamW, beamA).V / maxV : NaN), g.col('f1'), 2.3);
                  g.curve((x) => (x >= 0 && x <= L ? evalBeamAt(x, L, beamType, beamP, beamW, beamA).M / maxM : NaN), g.col('f2'), 2.5);
                  g.curve(
                    (x) => (x >= 0 && x <= L ? (evalBeamAt(x, L, beamType, beamP, beamW, beamA).yNorm / maxY) * 0.7 : NaN),
                    g.col('f3'),
                    2.2,
                    [6, 4]
                  );
                }
              }
            }}
          />

          {/* Compact Parameter / Tracer Bar */}
          <div className="studio-panel flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
            <div className="flex flex-1 items-center gap-3 min-w-[220px]">
              <button
                type="button"
                onClick={() => setPlayingT((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--border-strong)] whitespace-nowrap shrink-0"
              >
                {playingT ? <Pause size={13} /> : <Play size={13} />}
                {playingT ? 'Jeda' : 'Animasi'}
              </button>

              {mode === 'parametric' ? (
                <>
                  <input
                    type="range"
                    aria-label="Pelacak kurva parametrik u"
                    className="mr-range"
                    min={uMin}
                    max={Math.max(uMin + 0.1, uMax)}
                    step={0.04}
                    value={uTracer}
                    onChange={(e) => setUTracer(+e.target.value)}
                  />
                  <span className="w-24 text-right font-mono text-xs font-semibold text-[var(--ink)] tabular-nums">
                    u = {fmt(uTracer, 2)}
                  </span>
                </>
              ) : (
                <>
                  <input
                    type="range"
                    aria-label="Parameter waktu t"
                    className="mr-range"
                    min={-6.28}
                    max={6.28}
                    step={0.05}
                    value={tParam}
                    onChange={(e) => setTParam(+e.target.value)}
                  />
                  <span className="w-20 text-right font-mono text-xs font-semibold text-[var(--ink)] tabular-nums">
                    t = {fmt(tParam)}
                  </span>
                </>
              )}
            </div>

            {mode === 'cartesian' && tangentInfo && showTangent && (
              <span className="font-mono text-xs text-[var(--muted)] tabular-nums">
                x₀={fmt(probeX, 2)} · f₁={fmt(tangentInfo.y0, 2)} · f₁′={fmt(tangentInfo.slope, 2)}
              </span>
            )}
          </div>

          {/* Learning Guide & Curated Concept Explanation Card */}
          <div className="studio-panel p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                  <Lightbulb size={14} />
                  {activePreset ? activePreset.title : modeMeta.guideTitle}
                </div>
                <p className="text-sm leading-relaxed text-[var(--ink)]">
                  {activePreset ? activePreset.summary : modeMeta.guideBody}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-mono text-xs text-[var(--muted)]">
                  {activePreset && (
                    <span className="text-[var(--ink)]">{activePreset.formulaHint}</span>
                  )}
                  <span>· {modeMeta.tip}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  title="Contoh Sebelumnya"
                  aria-label="Contoh Sebelumnya"
                  onClick={() => cyclePreset(-1)}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  title="Contoh Berikutnya"
                  aria-label="Contoh Berikutnya"
                  onClick={() => cyclePreset(1)}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-[var(--border-strong)] whitespace-nowrap"
                >
                  Eksplorasi
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Control Deck */}
        <div className="studio-panel min-w-0 space-y-4 p-4 sm:p-5">
          {/* Mode-Specific Expression / Parameter Inputs */}
          {mode === 'cartesian' && (
            <div className="space-y-2.5">
              {parsed.map((fn, i) => (
                <div
                  key={fn.id}
                  data-testid={`plotter-fn-row-${i}`}
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: `var(--cv-${fn.color})` }}
                    />
                    <span className="font-mono text-xs font-semibold text-[var(--muted)] whitespace-nowrap">
                      f{i + 1}(x) =
                    </span>
                    <input
                      data-testid={`plotter-fn-input-${i}`}
                      value={fn.expr}
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      onChange={(e) =>
                        setFns((list) => list.map((x) => (x.id === fn.id ? { ...x, expr: e.target.value } : x)))
                      }
                      placeholder="misal: x^2 - 4"
                      className="min-w-0 flex-1 bg-transparent font-mono text-sm text-[var(--ink)] focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label={fn.visible ? 'Sembunyikan fungsi' : 'Tampilkan fungsi'}
                      onClick={() =>
                        setFns((list) => list.map((x) => (x.id === fn.id ? { ...x, visible: !x.visible } : x)))
                      }
                      className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[var(--muted)] hover:text-[var(--ink)]"
                    >
                      {fn.visible ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                    {fns.length > 1 && (
                      <button
                        type="button"
                        aria-label="Hapus fungsi"
                        onClick={() => setFns((list) => list.filter((x) => x.id !== fn.id))}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[var(--muted)] hover:text-[var(--danger)]"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                  {!fn.valid && fn.expr.trim() !== '' && (
                    <div className="mt-1 text-xs text-[var(--danger)]">
                      Sintaks belum dikenali. Gunakan operator standar (*, /, ^, sin(x)).
                    </div>
                  )}
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  data-testid="btn-plotter-add-fn"
                  disabled={fns.length >= 4}
                  onClick={() => addFn()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-40"
                >
                  <Plus size={14} />
                  Tambah Fungsi ({fns.length}/4)
                </button>
                <div className="flex flex-wrap gap-1">
                  {QUICK_CARTESIAN.slice(0, 4).map((p) => (
                    <button
                      key={p}
                      type="button"
                      data-testid={`plotter-preset-${p}`}
                      disabled={fns.length >= 4}
                      onClick={() => addFn(p)}
                      className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-1 font-mono text-[11px] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)] disabled:opacity-40"
                    >
                      +{p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {mode === 'parametric' && (
            <div className="space-y-3">
              <div className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink)]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--cv-f1)]" />
                  Kurva Parametrik 1 (variabel <code className="font-mono">u</code>, opsional <code className="font-mono">t</code>)
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-12 font-mono text-xs text-[var(--muted)]">x₁(u)=</span>
                  <input
                    value={paramX1}
                    onChange={(e) => setParamX1(e.target.value)}
                    spellCheck={false}
                    className="min-w-0 flex-1 rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-12 font-mono text-xs text-[var(--muted)]">y₁(u)=</span>
                  <input
                    value={paramY1}
                    onChange={(e) => setParamY1(e.target.value)}
                    spellCheck={false}
                    className="min-w-0 flex-1 rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                {!paramParsed.valid1 && (
                  <div className="text-xs text-[var(--danger)]">Periksa kembali sintaks x₁(u) atau y₁(u).</div>
                )}
              </div>

              {showParam2 ? (
                <div className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink)]">
                    <span className="inline-flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-[var(--cv-f2)]" />
                      Kurva Parametrik 2
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowParam2(false)}
                      className="text-[var(--muted)] hover:text-[var(--danger)]"
                    >
                      Hapus
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-12 font-mono text-xs text-[var(--muted)]">x₂(u)=</span>
                    <input
                      value={paramX2}
                      onChange={(e) => setParamX2(e.target.value)}
                      spellCheck={false}
                      className="min-w-0 flex-1 rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-12 font-mono text-xs text-[var(--muted)]">y₂(u)=</span>
                    <input
                      value={paramY2}
                      onChange={(e) => setParamY2(e.target.value)}
                      spellCheck={false}
                      className="min-w-0 flex-1 rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setShowParam2(true);
                    if (!paramX2) setParamX2('2*cos(u)');
                    if (!paramY2) setParamY2('2*sin(u)');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <Plus size={14} /> Tambah Kurva Parametrik Kedua
                </button>
              )}

              <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                <label className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-[var(--muted)]">
                  u min
                  <input
                    type="number"
                    step={0.5}
                    value={uMin}
                    onChange={(e) => setUMin(Number(e.target.value))}
                    className="w-16 bg-transparent text-right text-[var(--ink)] focus:outline-none"
                  />
                </label>
                <label className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-[var(--muted)]">
                  u maks
                  <input
                    type="number"
                    step={0.5}
                    value={uMax}
                    onChange={(e) => setUMax(Number(e.target.value))}
                    className="w-16 bg-transparent text-right text-[var(--ink)] focus:outline-none"
                  />
                </label>
              </div>
            </div>
          )}

          {mode === 'polar' && (
            <div className="space-y-2.5">
              {polarParsed.map((p, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: `var(--cv-${p.color})` }}
                  />
                  <span className="font-mono text-xs font-semibold text-[var(--muted)] whitespace-nowrap">
                    r{i + 1}(θ) =
                  </span>
                  <input
                    value={p.expr}
                    spellCheck={false}
                    onChange={(e) =>
                      setPolarExprs((prev) => prev.map((v, idx) => (idx === i ? e.target.value : v)))
                    }
                    className="min-w-0 flex-1 bg-transparent font-mono text-sm text-[var(--ink)] focus:outline-none"
                  />
                  {polarExprs.length > 1 && (
                    <button
                      type="button"
                      aria-label="Hapus kurva polar"
                      onClick={() => setPolarExprs((prev) => prev.filter((_, idx) => idx !== i))}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[var(--muted)] hover:text-[var(--danger)]"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={polarExprs.length >= 3}
                  onClick={() => setPolarExprs((prev) => [...prev, '2 + cos(3*theta)'])}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-40"
                >
                  <Plus size={14} /> Tambah Kurva ({polarExprs.length}/3)
                </button>
                <div className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5 font-mono text-[11px]">
                  {[
                    { label: '2π', val: 6.2832 },
                    { label: '4π', val: 12.5664 },
                    { label: '6π', val: 18.8496 },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setPolarThetaMax(opt.val)}
                      className={`rounded px-2 py-0.5 ${
                        Math.abs(polarThetaMax - opt.val) < 0.1
                          ? 'bg-[var(--surface)] font-semibold text-[var(--ink)]'
                          : 'text-[var(--muted)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {mode === 'ode' && (
            <div className="space-y-3">
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[var(--muted)] whitespace-nowrap">
                    dy/dx =
                  </span>
                  <input
                    value={odeExpr}
                    spellCheck={false}
                    onChange={(e) => setOdeExpr(e.target.value)}
                    placeholder="misal: 0.8*y*(1 - y/3)"
                    className="min-w-0 flex-1 bg-transparent font-mono text-sm text-[var(--ink)] focus:outline-none"
                  />
                </div>
                {!odeParsed && odeExpr.trim() !== '' && (
                  <div className="mt-1 text-xs text-[var(--danger)]">
                    Gunakan variabel x, y (dan opsional t). Contoh: x - y atau y*(1 - y/4).
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--muted)]">
                    Titik Awal Solusi ({odeSeeds.length}/8)
                  </span>
                  <button
                    type="button"
                    onClick={() => setOdeSeeds([[0, 1]])}
                    className="text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    Sisakan 1 Titik
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {odeSeeds.map(([sx, sy], idx) => (
                    <span
                      key={`${sx}-${sy}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1 font-mono text-[11px] text-[var(--ink)] tabular-nums"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: `var(--cv-${COLORS[idx % 4]})` }}
                      />
                      ({fmt(sx, 1)}, {fmt(sy, 1)})
                      {odeSeeds.length > 1 && (
                        <button
                          type="button"
                          aria-label="Hapus titik awal"
                          onClick={() => setOdeSeeds((prev) => prev.filter((_, j) => j !== idx))}
                          className="text-[var(--muted)] hover:text-[var(--danger)]"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {mode === 'engineering' && (
            <div className="space-y-3">
              {/* Sub-mode switcher */}
              <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
                {(
                  [
                    { id: 'bode', label: 'Diagram Bode' },
                    { id: 'step', label: 'Respon Step' },
                    { id: 'fourier', label: 'Fourier & Sinyal' },
                    { id: 'beam', label: 'Balok SFD/BMD' },
                  ] as { id: EngineeringSubMode; label: string }[]
                ).map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      setEngSubMode(sub.id);
                      setActivePresetId(null);
                      if (sub.id === 'bode') setView({ x: [-1.2, 2.2], y: [-50, 28] });
                      else if (sub.id === 'step') setView({ x: [-0.3, 6.5], y: [-0.2, 1.8] });
                      else if (sub.id === 'fourier') setView({ x: [-6.5, 6.5], y: [-1.8, 1.8] });
                      else setView({ x: [-0.6, 6.6], y: [-1.5, 1.5] });
                    }}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      engSubMode === sub.id
                        ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                        : 'text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              {(engSubMode === 'bode' || engSubMode === 'step') && (
                <div className="space-y-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 text-xs">
                  <div>
                    <div className="mb-1 flex justify-between font-mono">
                      <span className="text-[var(--muted)]">Penguatan K</span>
                      <span className="font-semibold text-[var(--ink)] tabular-nums">{fmt(engGain, 2)}</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Penguatan K"
                      className="mr-range"
                      min={0.2}
                      max={3}
                      step={0.1}
                      value={engGain}
                      onChange={(e) => setEngGain(+e.target.value)}
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between font-mono">
                      <span className="text-[var(--muted)]">Frekuensi Alami ωₙ (rad/s)</span>
                      <span className="font-semibold text-[var(--ink)] tabular-nums">{fmt(engWn, 2)}</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Frekuensi Alami"
                      className="mr-range"
                      min={0.5}
                      max={15}
                      step={0.25}
                      value={engWn}
                      onChange={(e) => setEngWn(+e.target.value)}
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between font-mono">
                      <span className="text-[var(--muted)]">Rasio Redaman ζ</span>
                      <span className="font-semibold text-[var(--ink)] tabular-nums">{fmt(engZeta, 2)}</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Rasio Redaman"
                      className="mr-range"
                      min={0.05}
                      max={1.8}
                      step={0.03}
                      value={engZeta}
                      onChange={(e) => setEngZeta(+e.target.value)}
                    />
                  </div>
                </div>
              )}

              {engSubMode === 'fourier' && (
                <div className="space-y-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 text-xs">
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'square', label: 'Gelombang Kotak' },
                        { id: 'sawtooth', label: 'Gigi Gergaji' },
                        { id: 'triangle', label: 'Segitiga' },
                        { id: 'am', label: 'Modulasi AM' },
                      ] as const
                    ).map((ft) => (
                      <button
                        key={ft.id}
                        type="button"
                        onClick={() => setFourierType(ft.id)}
                        className={`rounded border px-2 py-1.5 font-medium ${
                          fourierType === ft.id
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]'
                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'
                        }`}
                      >
                        {ft.label}
                      </button>
                    ))}
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between font-mono">
                      <span className="text-[var(--muted)]">
                        {fourierType === 'am' ? 'Rasio Frekuensi Pembawa' : 'Jumlah Suku Harmonik N'}
                      </span>
                      <span className="font-semibold text-[var(--ink)] tabular-nums">{fourierN}</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Jumlah Suku Harmonik"
                      className="mr-range"
                      min={1}
                      max={25}
                      step={1}
                      value={fourierN}
                      onChange={(e) => setFourierN(+e.target.value)}
                    />
                  </div>
                </div>
              )}

              {engSubMode === 'beam' && (
                <div className="space-y-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 text-xs">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setBeamType('simple')}
                      className={`rounded border px-2 py-1.5 font-medium ${
                        beamType === 'simple'
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]'
                          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'
                      }`}
                    >
                      Sendi–Rol (L=6m)
                    </button>
                    <button
                      type="button"
                      onClick={() => setBeamType('cantilever')}
                      className={`rounded border px-2 py-1.5 font-medium ${
                        beamType === 'cantilever'
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]'
                          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'
                      }`}
                    >
                      Kantilever (L=6m)
                    </button>
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between font-mono">
                      <span className="text-[var(--muted)]">Beban Titik P (kN)</span>
                      <span className="font-semibold text-[var(--ink)] tabular-nums">{beamP} kN</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Beban Titik P"
                      className="mr-range"
                      min={0}
                      max={30}
                      step={1}
                      value={beamP}
                      onChange={(e) => setBeamP(+e.target.value)}
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between font-mono">
                      <span className="text-[var(--muted)]">Posisi a (m)</span>
                      <span className="font-semibold text-[var(--ink)] tabular-nums">{fmt(beamA, 1)} m</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Posisi beban a"
                      className="mr-range"
                      min={0.5}
                      max={5.8}
                      step={0.1}
                      value={beamA}
                      onChange={(e) => setBeamA(+e.target.value)}
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between font-mono">
                      <span className="text-[var(--muted)]">Beban Merata w (kN/m)</span>
                      <span className="font-semibold text-[var(--ink)] tabular-nums">{beamW} kN/m</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Beban Merata w"
                      className="mr-range"
                      min={0}
                      max={12}
                      step={0.5}
                      value={beamW}
                      onChange={(e) => setBeamW(+e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Curated Preset Library Across Disciplines */}
          <div className="border-t border-[var(--border)] pt-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Pustaka Plotter Pilihan
              </span>
              <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">
                {filteredPresets.length} contoh
              </span>
            </div>

            <div className="flex flex-wrap gap-1">
              {DISCIPLINE_TABS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDisciplineFilter(d.id)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                    disciplineFilter === d.id
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                      : 'bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div className="max-h-44 space-y-1.5 overflow-y-auto pr-0.5">
              {filteredPresets.map((preset) => {
                const isSelected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`w-full rounded-lg border px-3 py-2 text-left transition-colors ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-[var(--ink)]">{preset.title}</span>
                      <span className="shrink-0 font-mono text-[10px] uppercase text-[var(--accent)]">
                        {preset.mode === 'engineering' ? preset.engineering?.subMode : preset.mode}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[11px] text-[var(--muted)]">
                      {preset.preview}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cartesian Calculus Analysis Toggles */}
          {mode === 'cartesian' && (
            <div className="space-y-2 border-t border-[var(--border)] pt-3.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center gap-2 cursor-pointer text-[var(--ink)]">
                  <input
                    type="checkbox"
                    data-testid="plotter-toggle-roots"
                    checked={showRoots}
                    onChange={(e) => setShowRoots(e.target.checked)}
                    className="accent-[var(--accent)]"
                  />
                  Akar (y = 0)
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-[var(--ink)]">
                  <input
                    type="checkbox"
                    data-testid="plotter-toggle-intersections"
                    checked={showInt}
                    onChange={(e) => setShowInt(e.target.checked)}
                    className="accent-[var(--accent)]"
                  />
                  Titik Potong
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-[var(--ink)]">
                  <input
                    type="checkbox"
                    checked={showExtrema}
                    onChange={(e) => setShowExtrema(e.target.checked)}
                    className="accent-[var(--accent)]"
                  />
                  Maks / Min f₁
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-[var(--ink)]">
                  <input
                    type="checkbox"
                    checked={showTangent}
                    onChange={(e) => setShowTangent(e.target.checked)}
                    className="accent-[var(--accent)]"
                  />
                  Garis Singgung x₀
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-[var(--ink)]">
                  <input
                    type="checkbox"
                    checked={showDeriv}
                    onChange={(e) => setShowDeriv(e.target.checked)}
                    className="accent-[var(--accent)]"
                  />
                  Turunan f₁′(x)
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-[var(--ink)]">
                  <input
                    type="checkbox"
                    checked={showSecondDeriv}
                    onChange={(e) => setShowSecondDeriv(e.target.checked)}
                    className="accent-[var(--accent)]"
                  />
                  Turunan II f₁″(x)
                </label>
                <label className="col-span-2 flex items-center justify-between cursor-pointer text-[var(--ink)]">
                  <span className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={showArea}
                      onChange={(e) => setShowArea(e.target.checked)}
                      className="accent-[var(--accent)]"
                    />
                    Luas Integral ∫ₐᵇ
                  </span>
                  {showArea && f2Parsed && (
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
                      <input
                        type="checkbox"
                        checked={betweenCurves}
                        onChange={(e) => setBetweenCurves(e.target.checked)}
                        className="accent-[var(--accent)]"
                      />
                      Antara f₁ &amp; f₂
                    </label>
                  )}
                </label>
              </div>

              {showTangent && (
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-[var(--muted)]">Titik singgung x₀</span>
                    <span className="font-semibold text-[var(--ink)] tabular-nums">x₀ = {fmt(probeX, 2)}</span>
                  </div>
                  <input
                    type="range"
                    aria-label="Titik singgung x0"
                    className="mr-range"
                    min={view.x[0]}
                    max={view.x[1]}
                    step={0.05}
                    value={probeX}
                    onChange={(e) => setProbeX(+e.target.value)}
                  />
                </div>
              )}

              {showArea && (
                <div className="grid grid-cols-3 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 font-mono">
                  <label className="flex items-center gap-1 text-[var(--muted)]">
                    a=
                    <input
                      type="number"
                      step={0.5}
                      value={intA}
                      onChange={(e) => setIntA(Number(e.target.value))}
                      className="w-14 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 text-[var(--ink)]"
                    />
                  </label>
                  <label className="flex items-center gap-1 text-[var(--muted)]">
                    b=
                    <input
                      type="number"
                      step={0.5}
                      value={intB}
                      onChange={(e) => setIntB(Number(e.target.value))}
                      className="w-14 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 text-[var(--ink)]"
                    />
                  </label>
                  <div className="text-right font-semibold text-[var(--accent)] tabular-nums">
                    ∫ ≈ {fmt(areaVal, 3)}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Analysis / Key Points & Value Table */}
          <div className="border-t border-[var(--border)] pt-3.5">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-0.5">
                <button
                  type="button"
                  onClick={() => setRightTab('titik')}
                  className={`rounded-md px-3 py-1 text-xs font-semibold ${
                    rightTab === 'titik' ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm' : 'text-[var(--muted)]'
                  }`}
                >
                  {mode === 'cartesian' ? `Titik Penting (${pointsList.length})` : 'Ringkasan Analisis'}
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab('tabel')}
                  className={`rounded-md px-3 py-1 text-xs font-semibold ${
                    rightTab === 'tabel' ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm' : 'text-[var(--muted)]'
                  }`}
                >
                  Tabel Nilai
                </button>
              </div>
            </div>

            {rightTab === 'titik' ? (
              mode === 'cartesian' ? (
                pointsList.length > 0 ? (
                  <ul
                    data-testid="plotter-points-list"
                    className="max-h-36 space-y-1.5 overflow-y-auto font-mono text-xs tabular-nums"
                  >
                    {pointsList.map((pt, idx) => (
                      <li
                        key={`${pt.kind}-${idx}`}
                        className="flex items-center justify-between rounded-md bg-[var(--bg)] px-2.5 py-1.5"
                      >
                        <span className="text-[var(--muted)]">{pt.kind}</span>
                        <span className="font-semibold text-[var(--ink)]">
                          ({fmt(pt.x, 3)}, {fmt(pt.y, 3)})
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="rounded-lg bg-[var(--bg)] p-3 text-xs text-[var(--muted)]">
                    Tidak ada akar, titik potong, atau ekstremum terlihat pada rentang layar saat ini.
                  </div>
                )
              ) : mode === 'engineering' && engMetrics ? (
                <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums">
                  {engMetrics.kind === 'bode' && (
                    <>
                      <div className="rounded-md bg-[var(--bg)] p-2">
                        <div className="text-[11px] text-[var(--muted)]">Gain DC</div>
                        <div className="font-semibold text-[var(--ink)]">{fmt(engMetrics.dcDb, 2)} dB</div>
                      </div>
                      <div className="rounded-md bg-[var(--bg)] p-2">
                        <div className="text-[11px] text-[var(--muted)]">Puncak Resonansi</div>
                        <div className="font-semibold text-[var(--accent)]">{fmt(engMetrics.peakDb, 2)} dB</div>
                      </div>
                    </>
                  )}
                  {engMetrics.kind === 'step' && (
                    <>
                      <div className="rounded-md bg-[var(--bg)] p-2">
                        <div className="text-[11px] text-[var(--muted)]">Overshoot (%OS)</div>
                        <div className="font-semibold text-[var(--accent)]">{fmt(engMetrics.os, 1)}%</div>
                      </div>
                      <div className="rounded-md bg-[var(--bg)] p-2">
                        <div className="text-[11px] text-[var(--muted)]">Settling Tₛ (2%)</div>
                        <div className="font-semibold text-[var(--ink)]">{fmt(engMetrics.ts, 2)} s</div>
                      </div>
                    </>
                  )}
                  {engMetrics.kind === 'beam' && (
                    <>
                      <div className="rounded-md bg-[var(--bg)] p-2">
                        <div className="text-[11px] text-[var(--muted)]">Geser Maks |V|</div>
                        <div className="font-semibold text-[var(--ink)]">{fmt(engMetrics.maxV, 2)} kN</div>
                      </div>
                      <div className="rounded-md bg-[var(--bg)] p-2">
                        <div className="text-[11px] text-[var(--muted)]">Momen Maks |M|</div>
                        <div className="font-semibold text-[var(--accent)]">
                          {fmt(Math.abs(engMetrics.maxM || 0), 2)} kN·m
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="rounded-lg bg-[var(--bg)] p-3 font-mono text-xs text-[var(--muted)] tabular-nums">
                  {mode === 'parametric' && paramParsed.x1 && paramParsed.y1 && (
                    <div>
                      Pelacak u = {fmt(uTracer, 2)} → x = {fmt(paramParsed.x1(uTracer, tParam), 3)}, y ={' '}
                      {fmt(paramParsed.y1(uTracer, tParam), 3)}
                    </div>
                  )}
                  {mode === 'polar' && polarParsed[0]?.fn && (
                    <div>
                      Pada θ = 0°: r₁ = {fmt(polarParsed[0].fn(0, tParam), 3)} · Pada θ = 90°: r₁ ={' '}
                      {fmt(polarParsed[0].fn(Math.PI / 2, tParam), 3)}
                    </div>
                  )}
                  {mode === 'ode' && (
                    <div>
                      {odeSeeds.length} kurva solusi RK4 aktif. Klik kanvas untuk menambah kondisi awal baru.
                    </div>
                  )}
                  {mode === 'engineering' && engSubMode === 'fourier' && (
                    <div>Sintesis {fourierType} aktif dengan N = {fourierN} komponen harmonik.</div>
                  )}
                </div>
              )
            ) : (
              <div className="max-h-44 overflow-auto">
                <table className="w-full text-left font-mono text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                      {tableData.headers.map((h) => (
                        <th key={h} className="py-1.5 px-1.5 font-semibold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tableData.rows.map((row, ri) => (
                      <tr key={ri} className="border-b border-[var(--border)]/50">
                        {row.map((val, ci) => (
                          <td
                            key={ci}
                            className={`py-1.5 px-1.5 ${ci === 0 ? 'font-semibold text-[var(--ink)]' : 'text-[var(--muted)]'}`}
                          >
                            {fmt(val, 2)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Save & Load Plot Presets */}
          <div className="space-y-2.5 border-t border-[var(--border)] pt-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              <Bookmark size={13} className="text-[var(--accent)]" />
              Grafik Tersimpan ({savedPlots.length})
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const exprList =
                  mode === 'cartesian'
                    ? fns.map((f) => f.expr)
                    : mode === 'parametric'
                      ? [paramX1, paramY1]
                      : mode === 'polar'
                        ? polarExprs
                        : mode === 'ode'
                          ? [odeExpr]
                          : [`[${engSubMode}] K=${engGain}, wn=${engWn}, z=${engZeta}`];
                savePlotPreset(presetTitle || exprList.join(' | '), exprList);
                setPresetTitle('');
                setSavedNotice(true);
                setTimeout(() => setSavedNotice(false), 1800);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                data-testid="plotter-save-title"
                value={presetTitle}
                onChange={(e) => setPresetTitle(e.target.value)}
                placeholder="Nama preset (misal: Kurva Uji)"
                maxLength={60}
                className="min-h-[36px] min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
              />
              <button
                type="submit"
                data-testid="btn-plotter-save"
                className="min-h-[44px] inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90 whitespace-nowrap shrink-0"
              >
                {savedNotice ? <Check size={13} /> : <Save size={13} />}
                {savedNotice ? 'Tersimpan' : 'Simpan'}
              </button>
            </form>

            {savedPlots.length > 0 && (
              <ul className="max-h-36 space-y-1.5 overflow-y-auto text-xs">
                {savedPlots.map((sp) => (
                  <li
                    key={sp.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setMode('cartesian');
                        setFns(
                          sp.exprs.slice(0, 4).map((expr, i) => ({
                            id: ++nextUid,
                            expr,
                            color: COLORS[i % 4],
                            visible: true,
                          }))
                        );
                      }}
                      className="min-w-0 min-h-[44px] flex-1 text-left"
                    >
                      <div className="truncate font-semibold text-[var(--ink)] hover:text-[var(--accent)]">
                        {sp.title}
                      </div>
                      <div className="truncate font-mono text-[11px] text-[var(--muted)]">
                        {sp.exprs.join(' | ')}
                      </div>
                    </button>
                    <button
                      type="button"
                      aria-label={`Hapus preset ${sp.title}`}
                      onClick={() => deletePlotPreset(sp.id)}
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-[var(--muted)] hover:text-[var(--danger)]"
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
