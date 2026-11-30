import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BarChart3, Binary, Calculator, Compass, FunctionSquare, Gauge, ListChecks, RotateCcw } from 'lucide-react';
import Graph from '../components/Graph';
import EngineeringDesignCalculators from '../components/EngineeringDesignCalculators';
import {
  BeamDeflectionWidget,
  MaterialAndSectionReference,
  SiImperialConverterWidget,
  StressAnalysisWidget,
} from '../components/EngineeringWidgets';
import {
  MatrixNSolverWidget,
  OdeAndRegressionWidget,
  RootFindingWidget,
} from '../components/NumericalSolvers';
import { fmt, numericDerivative, parse, roots, simpsonIntegral } from '../lib/graph';

type CalcTab = 'ekspresi' | 'pembangun' | 'solver' | 'matriks' | 'konverter' | 'teknik';

const VALID_TABS: CalcTab[] = ['ekspresi', 'pembangun', 'solver', 'matriks', 'konverter', 'teknik'];

const KEYPAD = [
  'sin(',
  'cos(',
  'tan(',
  'sqrt(',
  'ln(',
  'log(',
  'abs(',
  'pi',
  'e',
  '^',
  '(',
  ')',
];

function formatComplex(re: number, im: number): string {
  const r = fmt(re, 3);
  const i = fmt(Math.abs(im), 3);
  return im >= 0 ? `${r} + ${i}i` : `${r} − ${i}i`;
}

export default function CalculatorPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') as CalcTab | null;
  const [tab, setTabState] = useState<CalcTab>(
    initialTab && VALID_TABS.includes(initialTab) ? initialTab : 'ekspresi'
  );
  const setTab = (next: CalcTab) => {
    setTabState(next);
    setSearchParams(next === 'ekspresi' ? {} : { tab: next }, { replace: true });
  };

  // Tab 1: Expression + Calculus Analyzer
  const [expr, setExpr] = useState('x^3 - 3x + 1');
  const [evalX, setEvalX] = useState(2);
  const [intA, setIntA] = useState(-1);
  const [intB, setIntB] = useState(2);

  // Tab 2A: Quadratic Solver ax^2 + bx + c = 0
  const [qa, setQa] = useState(1);
  const [qb, setQb] = useState(-5);
  const [qc, setQc] = useState(6);

  // Tab 2B: 2x2 Linear System Solver
  const [a1, setA1] = useState(2);
  const [b1, setB1] = useState(1);
  const [c1, setC1] = useState(5);
  const [a2, setA2] = useState(1);
  const [b2, setB2] = useState(-1);
  const [c2, setC2] = useState(1);

  // Tab 3: Matrix 2x2 & Statistics
  const [matA, setMatA] = useState<[number, number, number, number]>([3, 1, 2, 4]);
  const [matB, setMatB] = useState<[number, number, number, number]>([1, 2, 0, 5]);
  const [statsInput, setStatsInput] = useState('72, 78, 80, 84, 86, 90, 92, 95');

  // Tab 4: Unit & Number Base Converters
  const [degInput, setDegInput] = useState('45');
  const [decInput, setDecInput] = useState('42');

  // Tab Pembangun Langkah (CalcLearn-style Setup Builders for Calculus & Physics)
  const [builderMode, setBuilderMode] = useState<'related' | 'optimasi' | 'glbb' | 'energi'>('related');
  const [bParam1, setBParam1] = useState(5); // radius r / panjang kawat / v0 / massa m
  const [bParam2, setBParam2] = useState(2); // dr/dt / lebar atau h / percepatan a / tinggi h
  const [bParam3, setBParam3] = useState(4); // waktu t / v_awal

  const matrixResult = useMemo(() => {
    const [a, b, c, d] = matA;
    const [e, f, g, h] = matB;
    const detA = a * d - b * c;
    const detB = e * h - f * g;
    const prod: [number, number, number, number] = [
      a * e + b * g,
      a * f + b * h,
      c * e + d * g,
      c * f + d * h,
    ];
    const invA: [number, number, number, number] | null =
      Math.abs(detA) > 1e-9 ? [d / detA, -b / detA, -c / detA, a / detA] : null;
    return { detA, detB, prod, invA, transA: [a, c, b, d] as [number, number, number, number] };
  }, [matA, matB]);

  const statsResult = useMemo(() => {
    const nums = statsInput
      .split(/[\s,;]+/)
      .map((s) => Number(s.replace(',', '.')))
      .filter((n) => Number.isFinite(n))
      .sort((x, y) => x - y);
    if (!nums.length) return null;
    const n = nums.length;
    const sum = nums.reduce((acc, x) => acc + x, 0);
    const mean = sum / n;
    const medianAt = (arr: number[]) => {
      const m = Math.floor(arr.length / 2);
      return arr.length % 2 === 1 ? arr[m] : (arr[m - 1] + arr[m]) / 2;
    };
    const median = medianAt(nums);
    const lower = nums.slice(0, Math.floor(n / 2));
    const upper = nums.slice(Math.ceil(n / 2));
    const q1 = lower.length ? medianAt(lower) : nums[0];
    const q3 = upper.length ? medianAt(upper) : nums[n - 1];
    const variance = nums.reduce((acc, x) => acc + (x - mean) ** 2, 0) / n;
    return {
      n,
      sum,
      mean,
      median,
      q1,
      q3,
      min: nums[0],
      max: nums[n - 1],
      std: Math.sqrt(variance),
      variance,
    };
  }, [statsInput]);

  const parsedFn = useMemo(() => parse(expr), [expr]);

  const calculusStats = useMemo(() => {
    if (!parsedFn) return null;
    const fx = parsedFn(evalX, 0);
    const dfx = numericDerivative((x) => parsedFn(x, 0), evalX);
    const integral = simpsonIntegral((x) => parsedFn(x, 0), intA, intB, 140);
    const foundRoots = roots((x) => parsedFn(x, 0), -6, 6, 800).slice(0, 6);
    return { fx, dfx, integral, foundRoots };
  }, [parsedFn, evalX, intA, intB]);

  const quadSolution = useMemo(() => {
    if (qa === 0) {
      if (qb === 0) {
        return { kind: 'degenerate' as const, msg: qc === 0 ? 'Identitas (0 = 0, solusi tak hingga)' : 'Tidak ada solusi (kontradiksi)' };
      }
      const root = -qc / qb;
      return { kind: 'linear' as const, root };
    }
    const D = qb * qb - 4 * qa * qc;
    const vx = -qb / (2 * qa);
    const vy = qa * vx * vx + qb * vx + qc;
    if (D > 0) {
      const sd = Math.sqrt(D);
      return {
        kind: 'two-real' as const,
        D,
        vx,
        vy,
        x1: (-qb - sd) / (2 * qa),
        x2: (-qb + sd) / (2 * qa),
      };
    }
    if (D === 0) {
      return { kind: 'one-real' as const, D, vx, vy, x1: vx };
    }
    const re = -qb / (2 * qa);
    const im = Math.sqrt(-D) / (2 * qa);
    return { kind: 'complex' as const, D, vx, vy, re, im };
  }, [qa, qb, qc]);

  const spldvSolution = useMemo(() => {
    const det = a1 * b2 - a2 * b1;
    const dx = c1 * b2 - c2 * b1;
    const dy = a1 * c2 - a2 * c1;
    if (Math.abs(det) < 1e-9) {
      const coincident = Math.abs(dx) < 1e-9 && Math.abs(dy) < 1e-9;
      return { kind: coincident ? ('coincident' as const) : ('parallel' as const), det, dx, dy };
    }
    return {
      kind: 'unique' as const,
      det,
      dx,
      dy,
      x: dx / det,
      y: dy / det,
    };
  }, [a1, b1, c1, a2, b2, c2]);

  const degVal = Number(degInput);
  const decVal = Number.parseInt(decInput, 10);

  return (
    <div className="min-w-0 py-6 sm:py-9 space-y-8">
      <div className="flex flex-col gap-5 border-b border-[var(--border)] pb-6">
        <div className="max-w-2xl">
          <div className="studio-kicker">Alat Hitung &amp; Aljabar Instan</div>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[var(--ink)] sm:text-4xl">
            Kalkulator Ilmiah &amp; Solver Persamaan
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Evaluasi ekspresi, solver akar non-linear, ODE Runge–Kutta 4, matriks n×n (Gauss &amp; Eigen), serta kalkulator desain teknik berstandar SNI/ASME/IEC lengkap dengan ekspor CSV &amp; PDF.
          </p>
        </div>

        <div className="no-print grid w-full min-w-0 grid-cols-2 gap-1 self-start rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1 sm:inline-flex sm:w-auto sm:max-w-full sm:flex-wrap">
          {(
            [
              ['ekspresi', 'Kalkulator & Kalkulus', Calculator],
              ['pembangun', 'Pembangun Langkah', ListChecks],
              ['solver', 'Solver, Akar & ODE', FunctionSquare],
              ['matriks', 'Matriks n×n & Stat', BarChart3],
              ['konverter', 'Konverter SI & Sudut', Binary],
              ['teknik', 'Desain Teknik & SFD/BMD', Gauge],
            ] as [CalcTab, string, typeof Calculator][]
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              data-testid={`calc-tab-${id}`}
              onClick={() => setTab(id)}
              className={`min-h-[44px] min-w-0 inline-flex items-center justify-center sm:justify-start gap-1.5 rounded-lg px-2.5 sm:px-3 py-2 text-[11.5px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === id
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Icon size={14} className={tab === id ? 'shrink-0 text-[var(--accent)]' : 'shrink-0'} />
              <span className="min-w-0 truncate">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: Expression + Calculus Analyzer */}
      {tab === 'ekspresi' && (
        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
          <div className="min-w-0 space-y-4">
            <Graph
              height={400}
              view={{ x: [-6, 6], y: [-6, 6] }}
              draw={(g) => {
                if (!parsedFn) return;
                const fn = (x: number) => parsedFn(x, 0);
                g.shadeBetween(fn, () => 0, intA, intB, g.col('area'), 120);
                g.curve(fn, g.col('f1'), 2.6);

                const y0 = fn(evalX);
                const slope = calculusStats?.dfx ?? NaN;
                if (Number.isFinite(y0) && Number.isFinite(slope)) {
                  g.line(evalX - 2, y0 - 2 * slope, evalX + 2, y0 + 2 * slope, g.col('tan'), 2, [5, 4]);
                  g.dot(evalX, y0, g.col('tan'), 6);
                  g.label(evalX, y0, `(${fmt(evalX)}, ${fmt(y0)})`, g.col('tan'), 8, -10);
                }
                calculusStats?.foundRoots.forEach((rx) => {
                  g.dot(rx, 0, g.col('pt'), 5);
                });
              }}
            />

            <div className="flex flex-wrap gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
              {KEYPAD.map((token) => (
                <button
                  key={token}
                  type="button"
                  onClick={() => setExpr((prev) => `${prev}${token}`)}
                  className="min-h-[44px] min-w-[44px] rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                >
                  {token}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setExpr('')}
                className="min-h-[44px] inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)] hover:text-[var(--danger)]"
              >
                <RotateCcw size={13} />
                Bersihkan
              </button>
            </div>
          </div>

          <div className="min-w-0 space-y-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
            <div className="space-y-1.5">
              <label htmlFor="calc-expr" className="block text-xs font-semibold text-[var(--ink)]">
                Ekspresi atau Fungsi f(x)
              </label>
              <input
                id="calc-expr"
                data-testid="calc-expr-input"
                type="text"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={expr}
                onChange={(e) => setExpr(e.target.value)}
                placeholder="misal: sin(x) + 0.5*x^2"
                className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 font-mono text-base text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none sm:text-sm"
              />
              {!parsedFn && expr.trim() !== '' && (
                <div className="text-xs text-[var(--danger)]">
                  Sintaks belum dikenali. Gunakan operator standar seperti +, -, *, /, ^, sin(x), sqrt(x).
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <label className="space-y-1 text-xs text-[var(--muted)]">
                <span>Titik uji x₀</span>
                <input
                  type="number"
                  step={0.25}
                  value={evalX}
                  onChange={(e) => setEvalX(Number(e.target.value))}
                  className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-sm text-[var(--ink)]"
                />
              </label>
              <label className="space-y-1 text-xs text-[var(--muted)]">
                <span>Batas ∫ a</span>
                <input
                  type="number"
                  step={0.5}
                  value={intA}
                  onChange={(e) => setIntA(Number(e.target.value))}
                  className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-sm text-[var(--ink)]"
                />
              </label>
              <label className="space-y-1 text-xs text-[var(--muted)]">
                <span>Batas ∫ b</span>
                <input
                  type="number"
                  step={0.5}
                  value={intB}
                  onChange={(e) => setIntB(Number(e.target.value))}
                  className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-sm text-[var(--ink)]"
                />
              </label>
            </div>

            <div className="space-y-2.5 border-t border-[var(--border)] pt-4 font-mono text-sm tabular-nums">
              <div className="flex items-center justify-between rounded-lg bg-[var(--bg)] px-3.5 py-2.5">
                <span className="text-xs text-[var(--muted)]">f({fmt(evalX)})</span>
                <span data-testid="calc-fx-result" className="font-bold text-[var(--ink)]">
                  {calculusStats ? fmt(calculusStats.fx, 4) : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-[var(--bg)] px-3.5 py-2.5">
                <span className="text-xs text-[var(--muted)]">Turunan f′({fmt(evalX)})</span>
                <span className="font-bold text-[var(--accent)]">
                  {calculusStats ? fmt(calculusStats.dfx, 4) : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-[var(--bg)] px-3.5 py-2.5">
                <span className="text-xs text-[var(--muted)]">
                  Integral ∫[{fmt(intA)}, {fmt(intB)}]
                </span>
                <span className="font-bold text-[var(--success)]">
                  {calculusStats ? fmt(calculusStats.integral, 4) : '—'}
                </span>
              </div>
              <div className="rounded-lg bg-[var(--bg)] px-3.5 py-2.5">
                <div className="text-xs text-[var(--muted)]">Akar pada [-6, 6]</div>
                <div className="mt-1 text-xs font-semibold text-[var(--ink)]">
                  {calculusStats && calculusStats.foundRoots.length > 0
                    ? calculusStats.foundRoots.map((r) => `x = ${fmt(r, 3)}`).join(', ')
                    : 'Tidak ada akar real terdeteksi di [-6, 6]'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Quadratic, SPLDV, Non-Linear Root Finding & ODE/Regression */}
      {tab === 'solver' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
          {/* Quadratic Solver */}
          <section className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                Persamaan Kuadrat
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-[var(--ink)]">
                ax² + bx + c = 0
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {(
                [
                  ['a', qa, setQa],
                  ['b', qb, setQb],
                  ['c', qc, setQc],
                ] as [string, number, (n: number) => void][]
              ).map(([label, val, setter]) => (
                <label key={label} className="space-y-1 text-xs font-mono text-[var(--muted)]">
                  <span>{label} =</span>
                  <input
                    type="number"
                    step={0.5}
                    data-testid={`quad-input-${label}`}
                    value={val}
                    onChange={(e) => setter(Number(e.target.value))}
                    className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--ink)]"
                  />
                </label>
              ))}
            </div>

            <Graph
              height={240}
              view={{ x: [-8, 8], y: [-8, 10] }}
              draw={(g) => {
                const f = (x: number) => qa * x * x + qb * x + qc;
                g.curve(f, g.col('f1'), 2.5);
                if (quadSolution.kind === 'two-real') {
                  g.dot(quadSolution.x1, 0, g.col('tan'), 5);
                  g.dot(quadSolution.x2, 0, g.col('tan'), 5);
                  g.dot(quadSolution.vx, quadSolution.vy, g.col('pt'), 5);
                } else if (quadSolution.kind === 'one-real') {
                  g.dot(quadSolution.x1, 0, g.col('tan'), 6);
                } else if (quadSolution.kind === 'complex') {
                  g.dot(quadSolution.vx, quadSolution.vy, g.col('pt'), 5);
                }
              }}
            />

            <div data-testid="quad-result" className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 font-mono text-xs tabular-nums">
              {quadSolution.kind === 'degenerate' && <div>{quadSolution.msg}</div>}
              {quadSolution.kind === 'linear' && (
                <div>Persamaan linear: x = {fmt(quadSolution.root, 4)}</div>
              )}
              {(quadSolution.kind === 'two-real' || quadSolution.kind === 'one-real' || quadSolution.kind === 'complex') && (
                <>
                  <div className="flex justify-between">
                    <span className="text-[var(--muted)]">Diskriminan D = b² − 4ac</span>
                    <span className="font-bold text-[var(--ink)]">{fmt(quadSolution.D, 3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--muted)]">Titik Puncak (xₚ, yₚ)</span>
                    <span className="font-bold text-[var(--ink)]">
                      ({fmt(quadSolution.vx, 3)}, {fmt(quadSolution.vy, 3)})
                    </span>
                  </div>
                  {quadSolution.kind === 'two-real' && (
                    <div className="flex justify-between text-[var(--success)] font-bold">
                      <span>2 Akar Real</span>
                      <span>
                        x₁ = {fmt(quadSolution.x1, 4)}, x₂ = {fmt(quadSolution.x2, 4)}
                      </span>
                    </div>
                  )}
                  {quadSolution.kind === 'one-real' && (
                    <div className="flex justify-between text-[var(--accent)] font-bold">
                      <span>Akar Kembar</span>
                      <span>x₁ = x₂ = {fmt(quadSolution.x1, 4)}</span>
                    </div>
                  )}
                  {quadSolution.kind === 'complex' && (
                    <div className="flex justify-between text-[var(--warning)] font-bold">
                      <span>Akar Kompleks</span>
                      <span>
                        {formatComplex(quadSolution.re, quadSolution.im)} &amp;{' '}
                        {formatComplex(quadSolution.re, -quadSolution.im)}
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          {/* 2x2 Linear System Solver */}
          <section className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                Sistem Persamaan Linear (SPLDV)
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-[var(--ink)]">
                a₁x + b₁y = c₁ &amp; a₂x + b₂y = c₂
              </h2>
            </div>

            <div className="space-y-2.5 font-mono text-xs">
              <div className="grid grid-cols-3 gap-2">
                <label className="space-y-1 text-[var(--muted)]">
                  <span>a₁</span>
                  <input type="number" value={a1} onChange={(e) => setA1(Number(e.target.value))} className="min-h-[42px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-sm text-[var(--ink)]" />
                </label>
                <label className="space-y-1 text-[var(--muted)]">
                  <span>b₁</span>
                  <input type="number" value={b1} onChange={(e) => setB1(Number(e.target.value))} className="min-h-[42px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-sm text-[var(--ink)]" />
                </label>
                <label className="space-y-1 text-[var(--muted)]">
                  <span>c₁</span>
                  <input type="number" value={c1} onChange={(e) => setC1(Number(e.target.value))} className="min-h-[42px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-sm text-[var(--ink)]" />
                </label>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <label className="space-y-1 text-[var(--muted)]">
                  <span>a₂</span>
                  <input type="number" value={a2} onChange={(e) => setA2(Number(e.target.value))} className="min-h-[42px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-sm text-[var(--ink)]" />
                </label>
                <label className="space-y-1 text-[var(--muted)]">
                  <span>b₂</span>
                  <input type="number" value={b2} onChange={(e) => setB2(Number(e.target.value))} className="min-h-[42px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-sm text-[var(--ink)]" />
                </label>
                <label className="space-y-1 text-[var(--muted)]">
                  <span>c₂</span>
                  <input type="number" value={c2} onChange={(e) => setC2(Number(e.target.value))} className="min-h-[42px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-sm text-[var(--ink)]" />
                </label>
              </div>
            </div>

            <Graph
              height={240}
              view={{ x: [-8, 8], y: [-8, 8] }}
              draw={(g) => {
                if (Math.abs(b1) > 1e-6) {
                  g.curve((x) => (c1 - a1 * x) / b1, g.col('f1'), 2.4);
                } else if (Math.abs(a1) > 1e-6) {
                  g.line(c1 / a1, -8, c1 / a1, 8, g.col('f1'), 2.4);
                }
                if (Math.abs(b2) > 1e-6) {
                  g.curve((x) => (c2 - a2 * x) / b2, g.col('f2'), 2.4);
                } else if (Math.abs(a2) > 1e-6) {
                  g.line(c2 / a2, -8, c2 / a2, 8, g.col('f2'), 2.4);
                }
                if (spldvSolution.kind === 'unique') {
                  g.dot(spldvSolution.x, spldvSolution.y, g.col('tan'), 6);
                  g.label(
                    spldvSolution.x,
                    spldvSolution.y,
                    `(${fmt(spldvSolution.x, 2)}, ${fmt(spldvSolution.y, 2)})`,
                    g.col('tan'),
                    8,
                    -10
                  );
                }
              }}
            />

            <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 font-mono text-xs tabular-nums">
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Determinan Utama (Δ)</span>
                <span className="font-bold text-[var(--ink)]">{fmt(spldvSolution.det, 3)}</span>
              </div>
              {spldvSolution.kind === 'unique' ? (
                <>
                  <div className="flex justify-between">
                    <span className="text-[var(--muted)]">Δx / Δy (Aturan Cramer)</span>
                    <span className="text-[var(--ink)]">
                      {fmt(spldvSolution.dx, 2)} / {fmt(spldvSolution.dy, 2)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-[var(--success)]">
                    <span>Titik Potong Unik</span>
                    <span>
                      x = {fmt(spldvSolution.x, 4)}, y = {fmt(spldvSolution.y, 4)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="font-semibold text-[var(--warning)]">
                  {spldvSolution.kind === 'coincident'
                    ? 'Kedua garis berimpit (solusi tak hingga).'
                    : 'Kedua garis sejajar (tidak ada solusi).'}
                </div>
              )}
            </div>
          </section>
          </div>
          <RootFindingWidget />
          <OdeAndRegressionWidget />
        </div>
      )}

      {/* TAB 3: Matrix n×n, 2x2 & Statistics */}
      {tab === 'matriks' && (
        <div className="space-y-6">
          <MatrixNSolverWidget />
          <div className="grid gap-6 lg:grid-cols-2">
          <section className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                Aljabar Linear
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-[var(--ink)]">
                Kalkulator Matriks 2×2
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="font-mono text-xs font-semibold text-[var(--ink)]">Matriks A</div>
                <div className="grid grid-cols-2 gap-2">
                  {matA.map((v, i) => (
                    <input
                      key={i}
                      type="number"
                      value={v}
                      onChange={(e) => {
                        const next = [...matA] as [number, number, number, number];
                        next[i] = Number(e.target.value);
                        setMatA(next);
                      }}
                      className="min-h-[42px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-center font-mono text-sm text-[var(--ink)]"
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-mono text-xs font-semibold text-[var(--ink)]">Matriks B</div>
                <div className="grid grid-cols-2 gap-2">
                  {matB.map((v, i) => (
                    <input
                      key={i}
                      type="number"
                      value={v}
                      onChange={(e) => {
                        const next = [...matB] as [number, number, number, number];
                        next[i] = Number(e.target.value);
                        setMatB(next);
                      }}
                      className="min-h-[42px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-center font-mono text-sm text-[var(--ink)]"
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-3 font-mono text-xs tabular-nums">
              <div className="flex justify-between rounded-lg bg-[var(--bg)] px-3.5 py-2.5">
                <span className="text-[var(--muted)]">Determinan det(A) / det(B)</span>
                <span className="font-bold text-[var(--ink)]">
                  {fmt(matrixResult.detA, 2)} / {fmt(matrixResult.detB, 2)}
                </span>
              </div>
              <div className="rounded-lg bg-[var(--bg)] px-3.5 py-2.5 space-y-1">
                <div className="text-[var(--muted)]">Perkalian A × B</div>
                <div className="font-bold text-[var(--accent)]">
                  [{fmt(matrixResult.prod[0], 2)}, {fmt(matrixResult.prod[1], 2)}] · [
                  {fmt(matrixResult.prod[2], 2)}, {fmt(matrixResult.prod[3], 2)}]
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg)] px-3.5 py-2.5 space-y-1">
                <div className="text-[var(--muted)]">Invers Matriks A⁻¹</div>
                <div className="font-bold text-[var(--ink)]">
                  {matrixResult.invA
                    ? `[${fmt(matrixResult.invA[0], 3)}, ${fmt(matrixResult.invA[1], 3)}] · [${fmt(
                        matrixResult.invA[2],
                        3
                      )}, ${fmt(matrixResult.invA[3], 3)}]`
                    : 'Tidak memiliki invers (Matriks singular, det(A) = 0)'}
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg)] px-3.5 py-2.5 space-y-1">
                <div className="text-[var(--muted)]">Transpose Aᵀ</div>
                <div className="font-bold text-[var(--ink)]">
                  [{fmt(matrixResult.transA[0], 2)}, {fmt(matrixResult.transA[1], 2)}] · [
                  {fmt(matrixResult.transA[2], 2)}, {fmt(matrixResult.transA[3], 2)}]
                </div>
              </div>
            </div>
          </section>

          <section className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                Statistika Deskriptif
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-[var(--ink)]">
                Analisis Kumpulan Data
              </h2>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="stats-data-input" className="block text-xs font-semibold text-[var(--ink)]">
                Masukkan Angka (pisahkan dengan koma atau spasi)
              </label>
              <textarea
                id="stats-data-input"
                rows={2}
                value={statsInput}
                onChange={(e) => setStatsInput(e.target.value)}
                placeholder="Contoh: 70, 75, 80, 85, 90"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            {statsResult ? (
              <div className="grid grid-cols-2 gap-2.5 font-mono text-xs tabular-nums">
                {[
                  ['Jumlah Data (n)', String(statsResult.n)],
                  ['Total (Σx)', fmt(statsResult.sum, 2)],
                  ['Rata-rata (x̄)', fmt(statsResult.mean, 3)],
                  ['Median (Q₂)', fmt(statsResult.median, 3)],
                  ['Kuartil Q₁ / Q₃', `${fmt(statsResult.q1, 2)} / ${fmt(statsResult.q3, 2)}`],
                  ['Min / Maks', `${fmt(statsResult.min, 2)} / ${fmt(statsResult.max, 2)}`],
                  ['Varians (σ²)', fmt(statsResult.variance, 3)],
                  ['Simpangan Baku (σ)', fmt(statsResult.std, 3)],
                ].map(([label, val]) => (
                  <div key={label} className="rounded-lg bg-[var(--bg)] px-3 py-2.5">
                    <div className="text-[11px] text-[var(--muted)]">{label}</div>
                    <div className="mt-0.5 text-sm font-bold text-[var(--ink)]">{val}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg bg-[var(--bg)] p-4 text-xs text-[var(--muted)]">
                Masukkan minimal satu angka valid untuk melihat statistik.
              </div>
            )}
          </section>
          </div>
        </div>
      )}

      {/* TAB 4: Converters */}
      {tab === 'konverter' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
          <section className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              <Compass size={14} />
              Konverter Sudut Trigonometri
            </div>
            <div className="space-y-1.5">
              <label htmlFor="deg-conv" className="block text-xs font-semibold text-[var(--ink)]">
                Besar Sudut (Derajat °)
              </label>
              <input
                id="deg-conv"
                type="number"
                value={degInput}
                onChange={(e) => setDegInput(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 font-mono text-base text-[var(--ink)] sm:text-sm"
              />
            </div>

            <div className="grid gap-2.5 font-mono text-xs tabular-nums">
              <div className="flex justify-between rounded-lg bg-[var(--bg)] px-3.5 py-3">
                <span className="text-[var(--muted)]">Radian (rad)</span>
                <span className="font-bold text-[var(--ink)]">
                  {Number.isFinite(degVal) ? `${fmt((degVal * Math.PI) / 180, 6)} rad` : '—'}
                </span>
              </div>
              <div className="flex justify-between rounded-lg bg-[var(--bg)] px-3.5 py-3">
                <span className="text-[var(--muted)]">Kelipatan π</span>
                <span className="font-bold text-[var(--accent)]">
                  {Number.isFinite(degVal) ? `${fmt(degVal / 180, 4)} π` : '—'}
                </span>
              </div>
              <div className="flex justify-between rounded-lg bg-[var(--bg)] px-3.5 py-3">
                <span className="text-[var(--muted)]">Gradian (gon)</span>
                <span className="font-bold text-[var(--ink)]">
                  {Number.isFinite(degVal) ? `${fmt((degVal * 10) / 9, 4)} gon` : '—'}
                </span>
              </div>
              <div className="flex justify-between rounded-lg bg-[var(--bg)] px-3.5 py-3">
                <span className="text-[var(--muted)]">sin / cos / tan</span>
                <span className="font-bold text-[var(--ink)]">
                  {Number.isFinite(degVal)
                    ? `${fmt(Math.sin((degVal * Math.PI) / 180), 4)} / ${fmt(
                        Math.cos((degVal * Math.PI) / 180),
                        4
                      )} / ${
                        Math.abs(Math.cos((degVal * Math.PI) / 180)) < 1e-10
                          ? '∞'
                          : fmt(Math.tan((degVal * Math.PI) / 180), 4)
                      }`
                    : '—'}
                </span>
              </div>
            </div>
          </section>

          <section className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              <Binary size={14} />
              Konverter Basis Bilangan Bulat
            </div>
            <div className="space-y-1.5">
              <label htmlFor="dec-conv" className="block text-xs font-semibold text-[var(--ink)]">
                Bilangan Desimal (Basis 10)
              </label>
              <input
                id="dec-conv"
                type="number"
                step={1}
                value={decInput}
                onChange={(e) => setDecInput(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 font-mono text-base text-[var(--ink)] sm:text-sm"
              />
            </div>

            <div className="grid gap-2.5 font-mono text-xs tabular-nums">
              <div className="flex justify-between rounded-lg bg-[var(--bg)] px-3.5 py-3">
                <span className="text-[var(--muted)]">Biner (Basis 2)</span>
                <span className="font-bold text-[var(--ink)]">
                  {Number.isFinite(decVal) ? decVal.toString(2) : '—'}
                </span>
              </div>
              <div className="flex justify-between rounded-lg bg-[var(--bg)] px-3.5 py-3">
                <span className="text-[var(--muted)]">Oktal (Basis 8)</span>
                <span className="font-bold text-[var(--ink)]">
                  {Number.isFinite(decVal) ? decVal.toString(8) : '—'}
                </span>
              </div>
              <div className="flex justify-between rounded-lg bg-[var(--bg)] px-3.5 py-3">
                <span className="text-[var(--muted)]">Heksadesimal (Basis 16)</span>
                <span className="font-bold text-[var(--accent)]">
                  {Number.isFinite(decVal) ? `0x${decVal.toString(16).toUpperCase()}` : '—'}
                </span>
              </div>
            </div>
          </section>
          </div>
          <SiImperialConverterWidget />
        </div>
      )}

      {/* TAB 5: Specialized Engineering Design Calculators (SFD/BMD, Standards Modules, Stress, SI/Imperial & Materials) */}
      {tab === 'teknik' && (
        <div className="space-y-6">
          <BeamDeflectionWidget />
          <EngineeringDesignCalculators />
          <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
            <StressAnalysisWidget />
            <SiImperialConverterWidget />
          </div>
          <MaterialAndSectionReference />
        </div>
      )}

      {/* TAB PEMBANGUN LANGKAH (CalcLearn-style Teaching Setup Builder) */}
      {tab === 'pembangun' && (() => {
        const scenarios = {
          related: {
            kicker: 'Kalkulus — Laju Terkait (Related Rates)',
            title: 'Balon / Bola Mengembang: Laju Perubahan Volume dV/dt',
            p1Label: 'Jari-jari saat ini r (cm)',
            p2Label: 'Laju pertambahan jari-jari dr/dt (cm/s)',
            p3Label: 'Jarak waktu tambahan Δt (s)',
            steps: [
              {
                title: '1. Identifikasi Besaran & Laju Diketahui',
                body: `Diketahui r = ${fmt(bParam1, 2)} cm dan dr/dt = ${fmt(bParam2, 2)} cm/s. Dicari laju perubahan volume dV/dt pada saat r = ${fmt(bParam1, 2)} cm.`,
              },
              {
                title: '2. Persamaan Penghubung Geometri',
                body: 'Volume bola dinyatakan sebagai V = (4/3) · π · r³.',
              },
              {
                title: '3. Diferensiasi Implisit Terhadap Waktu t',
                body: 'Turunkan kedua ruas terhadap t dengan aturan rantai: dV/dt = 4 · π · r² · (dr/dt).',
              },
              {
                title: '4. Substitusi & Hasil Akhir',
                body: `dV/dt = 4π · (${fmt(bParam1, 2)})² · (${fmt(bParam2, 2)}) = ${fmt(4 * Math.PI * bParam1 * bParam1 * bParam2, 2)} cm³/s. Luas permukaan sesaat = ${fmt(4 * Math.PI * bParam1 * bParam1, 2)} cm².`,
              },
            ],
            resultLabel: 'dV/dt =',
            resultVal: `${fmt(4 * Math.PI * bParam1 * bParam1 * bParam2, 2)} cm³/s`,
          },
          optimasi: {
            kicker: 'Kalkulus — Optimasi Geometri',
            title: 'Memaksimalkan Luas Persegi Panjang di Tepi Sungai',
            p1Label: 'Total panjang pagar L (m) untuk 3 sisi',
            p2Label: 'Faktor pengali biaya sisi depan',
            p3Label: 'Target lebar uji x (m)',
            steps: [
              {
                title: '1. Tetapkan Variabel & Kendala',
                body: `Dengan total pagar L = ${fmt(bParam1 * 10, 1)} m untuk dua lebar x dan satu panjang y sejajar sungai: 2x + y = ${fmt(bParam1 * 10, 1)} ⇒ y = ${fmt(bParam1 * 10, 1)} − 2x.`,
              },
              {
                title: '2. Bentuk Fungsi Tujuan Luas A(x)',
                body: `A(x) = x · y = x(${fmt(bParam1 * 10, 1)} − 2x) = ${fmt(bParam1 * 10, 1)}x − 2x², dengan domain 0 < x < ${fmt((bParam1 * 10) / 2, 1)} m.`,
              },
              {
                title: '3. Cari Titik Kritis A′(x) = 0',
                body: `A′(x) = ${fmt(bParam1 * 10, 1)} − 4x = 0 ⇒ x_opt = ${fmt((bParam1 * 10) / 4, 2)} m, dan y_opt = ${fmt((bParam1 * 10) / 2, 2)} m.`,
              },
              {
                title: '4. Uji Turunan Kedua & Luas Maksimum',
                body: `A″(x) = −4 < 0 (cekung ke bawah ⇒ maksimum global). Luas maksimum = ${fmt(((bParam1 * 10) / 4) * ((bParam1 * 10) / 2), 2)} m².`,
              },
            ],
            resultLabel: 'Luas Maks A =',
            resultVal: `${fmt(((bParam1 * 10) / 4) * ((bParam1 * 10) / 2), 2)} m²`,
          },
          glbb: {
            kicker: 'Fisika — Kinematika Gerak Lurus Berubah Beraturan (GLBB)',
            title: 'Pembangun Persamaan Gerak: Posisi s(t) & Kecepatan v(t)',
            p1Label: 'Kecepatan awal v₀ (m/s)',
            p2Label: 'Percepatan konstan a (m/s²)',
            p3Label: 'Selang waktu t (s)',
            steps: [
              {
                title: '1. Kecepatan Akhir v(t) = v₀ + a·t',
                body: `v(${fmt(bParam3, 1)}) = ${fmt(bParam1, 2)} + (${fmt(bParam2, 2)})(${fmt(bParam3, 2)}) = ${fmt(bParam1 + bParam2 * bParam3, 2)} m/s.`,
              },
              {
                title: '2. Perpindahan s(t) = v₀·t + ½a·t²',
                body: `s(${fmt(bParam3, 1)}) = ${fmt(bParam1 * bParam3, 2)} + 0,5(${fmt(bParam2, 2)})(${fmt(bParam3 * bParam3, 2)}) = ${fmt(bParam1 * bParam3 + 0.5 * bParam2 * bParam3 * bParam3, 2)} m.`,
              },
              {
                title: '3. Verifikasi Bebas Waktu v² = v₀² + 2as',
                body: `v² = ${fmt(Math.pow(bParam1 + bParam2 * bParam3, 2), 2)} (m/s)², sama dengan v₀² + 2as = ${fmt(bParam1 * bParam1 + 2 * bParam2 * (bParam1 * bParam3 + 0.5 * bParam2 * bParam3 * bParam3), 2)}.`,
              },
              {
                title: '4. Kecepatan Rata-Rata Selang [0, t]',
                body: `v̄ = (v₀ + v) / 2 = ${fmt(bParam1 + 0.5 * bParam2 * bParam3, 2)} m/s.`,
              },
            ],
            resultLabel: 'Jarak Tempuh s =',
            resultVal: `${fmt(bParam1 * bParam3 + 0.5 * bParam2 * bParam3 * bParam3, 2)} m`,
          },
          energi: {
            kicker: 'Fisika — Kekekalan Energi Mekanik',
            title: 'Konversi Energi Potensial Gravitasi ke Energi Kinetik',
            p1Label: 'Massa benda m (kg)',
            p2Label: 'Ketinggian awal h (m)',
            p3Label: 'Kelajuan awal v₀ (m/s)',
            steps: [
              {
                title: '1. Hitung Energi Potensial Awal (Ep₀ = m·g·h)',
                body: `Dengan g = 9,81 m/s²: Ep₀ = ${fmt(bParam1, 2)} × 9,81 × ${fmt(bParam2, 2)} = ${fmt(bParam1 * 9.81 * bParam2, 2)} J.`,
              },
              {
                title: '2. Hitung Energi Kinetik Awal (Ek₀ = ½m·v₀²)',
                body: `Ek₀ = 0,5 × ${fmt(bParam1, 2)} × (${fmt(bParam3, 2)})² = ${fmt(0.5 * bParam1 * bParam3 * bParam3, 2)} J.`,
              },
              {
                title: '3. Energi Mekanik Total (Em = Ep₀ + Ek₀)',
                body: `Em = ${fmt(bParam1 * 9.81 * bParam2 + 0.5 * bParam1 * bParam3 * bParam3, 2)} J (konstan tanpa gaya gesek non-konservatif).`,
              },
              {
                title: '4. Kelajuan Saat Menyentuh Dasar (h = 0)',
                body: `v_dasar = √(v₀² + 2gh) = ${fmt(Math.sqrt(Math.max(0, bParam3 * bParam3 + 2 * 9.81 * bParam2)), 2)} m/s.`,
              },
            ],
            resultLabel: 'v di Dasar =',
            resultVal: `${fmt(Math.sqrt(Math.max(0, bParam3 * bParam3 + 2 * 9.81 * bParam2)), 2)} m/s`,
          },
        };

        const active = scenarios[builderMode];

        return (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['related', 'Kalkulus: Laju Terkait'],
                  ['optimasi', 'Kalkulus: Optimasi'],
                  ['glbb', 'Fisika: Kinematika GLBB'],
                  ['energi', 'Fisika: Energi Mekanik'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setBuilderMode(id)}
                  className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    builderMode === id
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-[0.95fr_1.4fr] lg:items-start">
              <section className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                    {active.kicker}
                  </div>
                  <h2 className="mt-1 font-display text-xl font-bold text-[var(--ink)]">{active.title}</h2>
                </div>

                <div className="space-y-3">
                  <label className="block space-y-1 text-xs font-semibold text-[var(--ink)]">
                    <span>{active.p1Label}</span>
                    <input
                      type="number"
                      step={0.5}
                      value={bParam1}
                      onChange={(e) => setBParam1(Number(e.target.value))}
                      className="min-h-[42px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--ink)]"
                    />
                  </label>
                  <label className="block space-y-1 text-xs font-semibold text-[var(--ink)]">
                    <span>{active.p2Label}</span>
                    <input
                      type="number"
                      step={0.5}
                      value={bParam2}
                      onChange={(e) => setBParam2(Number(e.target.value))}
                      className="min-h-[42px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--ink)]"
                    />
                  </label>
                  <label className="block space-y-1 text-xs font-semibold text-[var(--ink)]">
                    <span>{active.p3Label}</span>
                    <input
                      type="number"
                      step={0.5}
                      value={bParam3}
                      onChange={(e) => setBParam3(Number(e.target.value))}
                      className="min-h-[42px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--ink)]"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 font-mono text-sm">
                  <span className="text-xs text-[var(--muted)]">{active.resultLabel}</span>
                  <span className="font-bold text-[var(--accent)] tabular-nums">{active.resultVal}</span>
                </div>
              </section>

              <section className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Derivasi Langkah demi Langkah
                </div>
                <div className="space-y-3">
                  {active.steps.map((step) => (
                    <div key={step.title} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4">
                      <div className="text-xs font-bold text-[var(--ink)]">{step.title}</div>
                      <p className="mt-1.5 font-mono text-xs leading-relaxed text-[var(--muted)] tabular-nums">
                        {step.body}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
