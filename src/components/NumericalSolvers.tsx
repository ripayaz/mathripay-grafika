import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  Printer,
  RotateCcw,
  Share2,
} from 'lucide-react';
import Graph from './Graph';
import { fmt, parse } from '../lib/graph';
import {
  computeRegressionAndInterp,
  solveLinearSystem,
  solveOdeRk4,
  solveRootBisection,
  solveRootNewton,
} from '../lib/numericalSolvers';
import { buildShareUrl, downloadCsv, triggerPrintReport } from '../lib/reportExport';

const EXAMPLE_3X3_A = [
  [4, -1, 0],
  [-1, 4, -1],
  [0, -1, 4],
];
const EXAMPLE_3X3_B = [15, 11.25, 10]; // exact solution: x = [5.0, 5.0, 3.75], symmetric positive-definite

function makeEmptyMatrix(n: number): number[][] {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 2 : i === j - 1 || i === j + 1 ? -0.5 : 0))
  );
}

function makeEmptyVec(n: number): number[] {
  return Array.from({ length: n }, (_, i) => (i + 1) * 5);
}

export function MatrixNSolverWidget() {
  const [size, setSize] = useState<number>(3);
  const [matA, setMatA] = useState<number[][]>(() => EXAMPLE_3X3_A.map((r) => [...r]));
  const [vecB, setVecB] = useState<number[]>(() => [...EXAMPLE_3X3_B]);
  const [openStep, setOpenStep] = useState<number | null>(null);
  const [showInverse, setShowInverse] = useState(true);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const result = useMemo(() => solveLinearSystem(matA, vecB), [matA, vecB]);

  const changeSize = (nextN: number) => {
    const nextA = makeEmptyMatrix(nextN);
    const nextB = makeEmptyVec(nextN);
    for (let i = 0; i < Math.min(size, nextN); i++) {
      nextB[i] = vecB[i];
      for (let j = 0; j < Math.min(size, nextN); j++) {
        nextA[i][j] = matA[i][j];
      }
    }
    setSize(nextN);
    setMatA(nextA);
    setVecB(nextB);
    setOpenStep(null);
  };

  const loadExample = () => {
    setSize(3);
    setMatA(EXAMPLE_3X3_A.map((r) => [...r]));
    setVecB([...EXAMPLE_3X3_B]);
    setOpenStep(0);
  };

  const handlePasteFromExcel = (e: React.ClipboardEvent<HTMLInputElement>, startRow: number, startCol: number) => {
    const text = e.clipboardData.getData('text/plain');
    if (!text.includes('\t') && !text.includes('\n') && !text.includes(';')) return;
    e.preventDefault();
    const lines = text
      .trim()
      .split(/\r?\n/)
      .map((line) =>
        line
          .trim()
          .split(/[\t;,\s]+/)
          .map((tok) => Number(tok.replace(',', '.')))
          .filter((n) => Number.isFinite(n))
      )
      .filter((row) => row.length > 0);
    if (!lines.length) return;

    // Auto-resize if pasted at [0,0] and fits 2..6
    let targetN = size;
    if (startRow === 0 && startCol === 0 && lines.length >= 2 && lines.length <= 6) {
      targetN = lines.length;
      setSize(targetN);
    }

    const nextA = makeEmptyMatrix(targetN);
    const nextB = makeEmptyVec(targetN);
    for (let i = 0; i < targetN; i++) {
      for (let j = 0; j < targetN; j++) {
        nextA[i][j] = matA[i]?.[j] ?? (i === j ? 1 : 0);
      }
      nextB[i] = vecB[i] ?? 0;
    }

    lines.forEach((vals, rOff) => {
      const r = startRow + rOff;
      if (r >= targetN) return;
      vals.forEach((val, cOff) => {
        const c = startCol + cOff;
        if (c < targetN) nextA[r][c] = val;
        else if (c === targetN) nextB[r] = val; // optional augmented column b
      });
    });

    setMatA(nextA);
    setVecB(nextB);
  };

  const handleExportCsv = () => {
    const headers = [
      ...Array.from({ length: size }, (_, j) => `A_col${j + 1}`),
      'b',
      'Solusi_x',
    ];
    const rows = matA.map((row, i) => [
      ...row,
      vecB[i],
      result.x ? Number(result.x[i].toFixed(8)) : 'Singular',
    ]);
    rows.push([]);
    rows.push(['Determinan', result.determinant]);
    rows.push(['Kondisi_kappa1', result.conditionNumber1 ?? 'Inf']);
    rows.push(['Residu_Inf', result.residualInf ?? '—']);
    if (result.eigen?.symmetric) {
      rows.push(['Eigenvalues', ...result.eigen.eigenvalues.map((v) => Number(v.toFixed(6)))]);
    }
    downloadCsv(`mathripay-matriks-${size}x${size}.csv`, headers, rows);
  };

  return (
    <section
      data-testid="matrix-n-solver"
      className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="studio-kicker">Aljabar Linear Numerik · Eliminasi Gauss &amp; Jacobi</div>
          <h2 className="mt-1 font-display text-xl font-bold text-[var(--ink)]">
            Solver Matriks n×n (2×2 sampai 6×6)
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Eliminasi Gauss dengan pivoting parsial, invers A⁻¹, residu ‖Ax − b‖, angka kondisi κ₁(A), serta nilai &amp; vektor eigen simetris. Bisa tempel langsung dari Excel ke sel pertama.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1">
            {[2, 3, 4, 5, 6].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => changeSize(n)}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  size === n
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {n}×{n}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={loadExample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)] hover:border-[var(--accent)]"
          >
            <RotateCcw size={13} />
            Contoh
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <Download size={13} />
            CSV
          </button>
          <button
            type="button"
            onClick={triggerPrintReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <Printer size={13} />
            PDF
          </button>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(buildShareUrl({ tab: 'matriks', n: size })).catch(() => {});
              setCopiedUrl(true);
              setTimeout(() => setCopiedUrl(false), 1800);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
          >
            <Share2 size={13} />
            {copiedUrl ? 'Disalin' : 'Bagikan'}
          </button>
        </div>
      </div>

      {/* Augmented Matrix Input Grid [A | b] */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-block min-w-full align-middle space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--muted)]">
            <span>Masukkan koefisien A dan vektor kanan b (tempel blok Excel/CSV di sel A₁₁)</span>
            <span>Dimensi: {size}×{size}</span>
          </div>
          <div className="space-y-1.5">
            {matA.map((row, r) => (
              <div key={r} className="flex items-center gap-1.5">
                {row.map((val, c) => (
                  <input
                    key={`${r}-${c}`}
                    type="number"
                    step="any"
                    aria-label={`Matriks A baris ${r + 1} kolom ${c + 1}`}
                    value={val}
                    onPaste={(e) => handlePasteFromExcel(e, r, c)}
                    onChange={(e) => {
                      const next = matA.map((rr) => [...rr]);
                      next[r][c] = Number(e.target.value);
                      setMatA(next);
                    }}
                    className="min-h-[38px] w-16 sm:w-20 shrink-0 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 text-center font-mono text-xs text-[var(--ink)] tabular-nums focus:border-[var(--accent)] focus:outline-none"
                  />
                ))}
                <span className="px-1 font-mono text-sm font-bold text-[var(--muted)]">|</span>
                <input
                  type="number"
                  step="any"
                  aria-label={`Vektor b baris ${r + 1}`}
                  value={vecB[r]}
                  onChange={(e) => {
                    const next = [...vecB];
                    next[r] = Number(e.target.value);
                    setVecB(next);
                  }}
                  className="min-h-[38px] w-20 shrink-0 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2 text-center font-mono text-xs font-bold text-[var(--ink)] tabular-nums focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Diagnostic Banner */}
      {result.singular ? (
        <div className="rounded-xl border border-[var(--danger)]/40 bg-[var(--danger)]/10 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--danger)]">
            <AlertTriangle size={15} />
            Matriks Singular (det(A) ≈ 0) — Sistem Tidak Memiliki Solusi Unik
          </div>
          <p className="text-xs leading-relaxed text-[var(--ink)]">{result.singularReason}</p>
        </div>
      ) : result.conditioning === 'buruk' || result.conditioning === 'sedang' ? (
        <div className="rounded-xl border border-[var(--warning)]/40 bg-[var(--warning)]/10 p-3.5 text-xs text-[var(--ink)]">
          <strong className="text-[var(--warning)]">Peringatan Pengondisian (κ₁ = {result.conditionNumber1?.toExponential(2)}):</strong>{' '}
          {result.conditioning === 'buruk'
            ? 'Matriks terkondisikan buruk (ill-conditioned). Perubahan kecil pada input dapat menggeser solusi secara signifikan.'
            : 'Angka kondisi moderat. Periksa ketelitian data ukur atau skala satuan sistem.'}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--success)]/35 bg-[var(--success)]/10 px-4 py-2.5 text-xs text-[var(--ink)]">
          <CheckCircle2 size={15} className="text-[var(--success)] shrink-0" />
          <span>
            Matriks ter-kondisi baik (<span className="font-mono font-semibold">κ₁(A) = {fmt(result.conditionNumber1 ?? 0, 3)}</span>). Eliminasi Gauss dengan pivoting parsial stabil.
          </span>
        </div>
      )}

      {/* Results KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs tabular-nums">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
          <div className="text-[11px] text-[var(--muted)]">Determinan det(A)</div>
          <div className="mt-1 text-base font-bold text-[var(--ink)]">{fmt(result.determinant, 5)}</div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
          <div className="text-[11px] text-[var(--muted)]">Angka Kondisi κ₁(A)</div>
          <div className="mt-1 text-base font-bold text-[var(--accent)]">
            {result.conditionNumber1 !== null ? fmt(result.conditionNumber1, 3) : '∞ (Singular)'}
          </div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
          <div className="text-[11px] text-[var(--muted)]">Residu Maks ‖Ax − b‖∞</div>
          <div className="mt-1 text-base font-bold text-[var(--success)]">
            {result.residualInf !== null ? result.residualInf.toExponential(2) : '—'}
          </div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
          <div className="text-[11px] text-[var(--muted)]">Norma ‖A‖₁ / ‖A⁻¹‖₁</div>
          <div className="mt-1 text-sm font-bold text-[var(--ink)]">
            {fmt(result.normA1, 2)} / {result.normInv1 !== null ? fmt(result.normInv1, 3) : '—'}
          </div>
        </div>
      </div>

      {/* Solution Vector x + Inverse Matrix A^-1 */}
      {result.x && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              Vektor Solusi x
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 font-mono text-xs tabular-nums">
              {result.x.map((val, i) => (
                <div key={i} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
                  <span className="text-[var(--muted)]">x{i + 1} = </span>
                  <span className="font-bold text-[var(--ink)]">{fmt(val, 6)}</span>
                </div>
              ))}
            </div>
          </div>

          {result.inverse && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                  Matriks Invers A⁻¹
                </div>
                <button
                  type="button"
                  onClick={() => setShowInverse((s) => !s)}
                  className="text-[11px] font-semibold text-[var(--accent)] hover:underline"
                >
                  {showInverse ? 'Sembunyikan' : 'Tampilkan'}
                </button>
              </div>
              {showInverse && (
                <div className="overflow-x-auto">
                  <table className="font-mono text-[11px] tabular-nums">
                    <tbody>
                      {result.inverse.map((row, r) => (
                        <tr key={r}>
                          {row.map((v, c) => (
                            <td key={c} className="px-2 py-1 text-right text-[var(--ink)]">
                              {fmt(v, 4)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Symmetric Jacobi Eigenvalues & Eigenvectors */}
      {result.eigen && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              Analisis Eigen (Metode Jacobi — Untuk Matriks Simetris)
            </div>
            {result.eigen.symmetric ? (
              <span
                className={`font-mono text-xs font-semibold ${
                  result.eigen.positiveDefinite ? 'text-[var(--success)]' : 'text-[var(--warning)]'
                }`}
              >
                {result.eigen.positiveDefinite
                  ? 'Definit Positif (λ_min > 0)'
                  : result.eigen.semiPositiveDefinite
                    ? 'Semi-Definit Positif (λ_min ≈ 0)'
                    : 'Tidak Definit Positif (ada λ < 0)'}
              </span>
            ) : (
              <span className="text-xs text-[var(--muted)]">
                Matriks non-simetris (A ≠ Aᵀ) — eigenvalue Jacobi hanya untuk matriks simetris
              </span>
            )}
          </div>

          {result.eigen.symmetric && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 font-mono text-xs tabular-nums">
              {result.eigen.eigenvalues.map((lam, idx) => (
                <div key={idx} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 space-y-1">
                  <div className="font-bold text-[var(--accent)]">
                    λ{idx + 1} = {fmt(lam, 5)}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] break-all">
                    v{idx + 1} = [
                    {result.eigen!.eigenvectors.map((row) => fmt(row[idx], 3)).join(', ')}]ᵀ
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Expandable Step-by-Step Column Elimination */}
      <div className="space-y-2 border-t border-[var(--border)] pt-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
          Langkah Eliminasi Gauss per Kolom ({result.steps.length} Tahap)
        </div>
        <div className="space-y-2">
          {result.steps.map((st, idx) => {
            const opened = openStep === idx;
            return (
              <div key={st.col} className="rounded-lg border border-[var(--border)] bg-[var(--bg)]">
                <button
                  type="button"
                  onClick={() => setOpenStep(opened ? null : idx)}
                  className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-[var(--ink)]"
                >
                  <span className="font-mono">
                    Kolom {st.col} · Pivot = {fmt(st.pivotVal, 4)}
                    {st.swappedWith ? ` (Tukar R${st.col} ↔ R${st.swappedWith})` : ''}
                  </span>
                  {opened ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
                {opened && (
                  <div className="border-t border-[var(--border)] px-3.5 py-3 space-y-2.5 text-xs">
                    <ul className="space-y-1 font-mono text-[11px] text-[var(--muted)]">
                      {st.operations.map((op, i) => (
                        <li key={i}>• {op}</li>
                      ))}
                    </ul>
                    <div className="overflow-x-auto rounded-md border border-[var(--border)] bg-[var(--surface)] p-2">
                      <table className="font-mono text-[11px] tabular-nums">
                        <tbody>
                          {st.augmentedSnapshot.map((row, rr) => (
                            <tr key={rr}>
                              {row.map((cell, cc) => (
                                <td
                                  key={cc}
                                  className={`px-2 py-0.5 text-right ${
                                    cc === row.length - 1
                                      ? 'border-l border-[var(--border)] font-bold text-[var(--accent)]'
                                      : 'text-[var(--ink)]'
                                  }`}
                                >
                                  {fmt(cell, 3)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function RootFindingWidget() {
  const [method, setMethod] = useState<'newton' | 'bisection'>('newton');
  const [expr, setExpr] = useState('x^3 - 2*x - 5');
  const [x0, setX0] = useState(2.2);
  const [bracketA, setBracketA] = useState(1.5);
  const [bracketB, setBracketB] = useState(3.0);
  const [tolExp, setTolExp] = useState(-6);

  const tol = Math.pow(10, tolExp);
  const res = useMemo(() => {
    if (method === 'newton') return solveRootNewton(expr, x0, tol, 30);
    return solveRootBisection(expr, bracketA, bracketB, tol, 50);
  }, [method, expr, x0, bracketA, bracketB, tol]);

  const parsedFn = useMemo(() => parse(expr), [expr]);

  const exportCsv = () => {
    downloadCsv(
      `mathripay-root-${method}.csv`,
      ['Iterasi', 'x_k', 'f(x_k)', 'Keterangan', 'Estimasi_Error'],
      res.steps.map((s) => [s.iter, s.x, s.fx, s.aux, s.err ?? ''])
    );
  };

  return (
    <section
      data-testid="root-finding-widget"
      className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="studio-kicker">Pencarian Akar Non-Linear f(x) = 0</div>
          <h2 className="mt-1 font-display text-xl font-bold text-[var(--ink)]">
            Solver Newton–Raphson &amp; Bisection
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Newton–Raphson (konvergensi kuadratik, butuh f′(x) ≠ 0) vs Bisection (dijamin konvergen selama f(a)·f(b) &lt; 0).
          </p>
        </div>
        <div className="no-print flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1">
            {(
              [
                ['newton', 'Newton–Raphson'],
                ['bisection', 'Bisection'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMethod(id)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  method === id
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <Download size={13} />
            CSV
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-start">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {[
              ['x^3 - 2*x - 5', 'Kubik x³−2x−5'],
              ['cos(x) - x', 'Transenden cos(x)=x'],
              ['exp(-0.4*x) - 0.5', 'Peluruhan'],
              ['x*tan(x) - 1.2', 'Tekuk Kritis'],
            ].map(([fExpr, fLabel]) => (
              <button
                key={fExpr}
                type="button"
                onClick={() => {
                  setExpr(fExpr);
                  if (fExpr === 'cos(x) - x') {
                    setX0(0.8);
                    setBracketA(0);
                    setBracketB(1.5);
                  } else if (fExpr === 'exp(-0.4*x) - 0.5') {
                    setX0(1.5);
                    setBracketA(0.5);
                    setBracketB(3);
                  } else {
                    setX0(2.2);
                    setBracketA(1.5);
                    setBracketB(3);
                  }
                }}
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
              >
                {fLabel}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-xs font-semibold text-[var(--ink)] sm:col-span-2">
              <span>Persamaan f(x) = 0</span>
              <input
                type="text"
                value={expr}
                onChange={(e) => setExpr(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--ink)]"
              />
            </label>

            {method === 'newton' ? (
              <label className="block space-y-1 text-xs font-semibold text-[var(--ink)]">
                <span>Tebakan Awal x₀</span>
                <input
                  type="number"
                  step={0.1}
                  value={x0}
                  onChange={(e) => setX0(Number(e.target.value))}
                  className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--ink)]"
                />
              </label>
            ) : (
              <>
                <label className="block space-y-1 text-xs font-semibold text-[var(--ink)]">
                  <span>Batas Kiri a</span>
                  <input
                    type="number"
                    step={0.1}
                    value={bracketA}
                    onChange={(e) => setBracketA(Number(e.target.value))}
                    className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--ink)]"
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-[var(--ink)]">
                  <span>Batas Kanan b</span>
                  <input
                    type="number"
                    step={0.1}
                    value={bracketB}
                    onChange={(e) => setBracketB(Number(e.target.value))}
                    className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--ink)]"
                  />
                </label>
              </>
            )}

            <label className="block space-y-1 text-xs font-semibold text-[var(--ink)]">
              <span>Toleransi ε = 10^({tolExp})</span>
              <select
                value={tolExp}
                onChange={(e) => setTolExp(Number(e.target.value))}
                className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--ink)]"
              >
                <option value={-3}>10⁻³ (0.001)</option>
                <option value={-6}>10⁻⁶ (0.000001)</option>
                <option value={-9}>10⁻⁹ (Presisi Tinggi)</option>
              </select>
            </label>
          </div>

          <div
            className={`rounded-xl border p-3.5 text-xs ${
              res.converged
                ? 'border-[var(--success)]/40 bg-[var(--success)]/10 text-[var(--ink)]'
                : 'border-[var(--warning)]/40 bg-[var(--warning)]/10 text-[var(--ink)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 font-mono font-bold">
              <span>Akar x* = {res.root !== null ? fmt(res.root, 7) : '—'}</span>
              <span>f(x*) = {res.fxAtRoot !== null ? res.fxAtRoot.toExponential(2) : '—'}</span>
            </div>
            <p className="mt-1 text-[var(--muted)]">{res.message}</p>
          </div>

          {res.steps.length > 0 && (
            <div className="max-h-56 overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--bg)]">
              <table className="w-full text-left font-mono text-[11px] tabular-nums">
                <thead className="sticky top-0 bg-[var(--surface-subtle)] text-[var(--muted)]">
                  <tr>
                    <th className="px-3 py-2">k</th>
                    <th className="px-3 py-2">x_k</th>
                    <th className="px-3 py-2">f(x_k)</th>
                    <th className="px-3 py-2">{method === 'newton' ? 'f′(x_k)' : 'Interval'}</th>
                    <th className="px-3 py-2">|Δx|</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {res.steps.map((s) => (
                    <tr key={s.iter}>
                      <td className="px-3 py-1.5 text-[var(--muted)]">{s.iter}</td>
                      <td className="px-3 py-1.5 font-semibold text-[var(--ink)]">{fmt(s.x, 6)}</td>
                      <td className="px-3 py-1.5 text-[var(--accent)]">{s.fx.toExponential(2)}</td>
                      <td className="px-3 py-1.5 text-[var(--muted)]">{s.aux}</td>
                      <td className="px-3 py-1.5 text-[var(--muted)]">
                        {s.err !== null ? s.err.toExponential(2) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="min-w-0">
          <Graph
            height={320}
            view={{
              x: [
                Math.min(-1, (res.root ?? x0) - 3),
                Math.max(4, (res.root ?? x0) + 3),
              ],
              y: [-6, 6],
            }}
            draw={(g) => {
              if (!parsedFn) return;
              const f = (x: number) => parsedFn(x, 0);
              g.curve(f, g.col('f1'), 2.5);
              if (res.root !== null && Number.isFinite(res.root)) {
                g.dot(res.root, f(res.root), g.col('tan'), 6);
                g.label(res.root, f(res.root), `x* = ${fmt(res.root, 4)}`, g.col('tan'), 8, -12);
              }
            }}
          />
        </div>
      </div>
    </section>
  );
}

export function OdeAndRegressionWidget() {
  const [subMode, setSubMode] = useState<'ode' | 'regresi'>('ode');

  // ODE RK4 state
  const [odeExpr, setOdeExpr] = useState('-0.6*y + 3');
  const [odeX0, setOdeX0] = useState(0);
  const [odeY0, setOdeY0] = useState(1);
  const [odeXEnd, setOdeXEnd] = useState(6);
  const [odeH, setOdeH] = useState(0.2);

  // Regression & Interpolation state
  const [dataText, setDataText] = useState('0, 32.0\n2, 30.8\n4, 28.4\n6, 24.5\n8, 19.2\n10, 12.1');
  const [regDeg, setRegDeg] = useState<1 | 2>(2);
  const [evalX, setEvalX] = useState(5);

  const odeResult = useMemo(
    () => solveOdeRk4(odeExpr, odeX0, odeY0, odeXEnd, odeH),
    [odeExpr, odeX0, odeY0, odeXEnd, odeH]
  );

  const parsedPoints = useMemo(() => {
    return dataText
      .trim()
      .split(/\r?\n/)
      .map((line) => {
        const parts = line
          .trim()
          .split(/[\t,;\s]+/)
          .map((t) => Number(t.replace(',', '.')));
        if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
          return { x: parts[0], y: parts[1] };
        }
        return null;
      })
      .filter((p): p is { x: number; y: number } => p !== null);
  }, [dataText]);

  const regResult = useMemo(
    () => computeRegressionAndInterp(parsedPoints, regDeg),
    [parsedPoints, regDeg]
  );

  const odeBounds = useMemo(() => {
    if (!odeResult.steps.length) return { minY: -2, maxY: 6 };
    const ys = odeResult.steps.map((s) => s.y);
    const minY = Math.min(0, ...ys);
    const maxY = Math.max(2, ...ys);
    const pad = Math.max(0.5, (maxY - minY) * 0.2);
    return { minY: minY - pad, maxY: maxY + pad };
  }, [odeResult]);

  const regBounds = useMemo(() => {
    if (!parsedPoints.length) return { minX: 0, maxX: 10, minY: 0, maxY: 35 };
    const xs = parsedPoints.map((p) => p.x);
    const ys = parsedPoints.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(0, ...ys);
    const maxY = Math.max(...ys);
    const padX = Math.max(1, (maxX - minX) * 0.15);
    const padY = Math.max(2, (maxY - minY) * 0.2);
    return { minX: minX - padX, maxX: maxX + padX, minY: minY - padY, maxY: maxY + padY };
  }, [parsedPoints]);

  return (
    <section
      data-testid="ode-regression-widget"
      className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="studio-kicker">Persamaan Diferensial (RK4) &amp; Pencocokan Kurva</div>
          <h2 className="mt-1 font-display text-xl font-bold text-[var(--ink)]">
            {subMode === 'ode'
              ? 'Solver ODE Orde-1 (Runge–Kutta Orde 4)'
              : 'Regresi Polinomial & Interpolasi Data'}
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            {subMode === 'ode'
              ? 'Menyelesaikan dy/dx = f(x, y) secara numerik dengan akurasi lokal O(h⁵) dan global O(h⁴).'
              : 'Tempel pasangan (x, y) dari kurva pompa H–Q atau data uji laboratorium untuk regresi kuadrat terkecil & interpolasi Lagrange.'}
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1">
            {(
              [
                ['ode', 'ODE RK4'],
                ['regresi', 'Regresi & Interpolasi'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSubMode(id)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  subMode === id
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              if (subMode === 'ode') {
                downloadCsv(
                  'mathripay-ode-rk4.csv',
                  ['Langkah', 'x', 'y', 'k1', 'k2', 'k3', 'k4'],
                  odeResult.steps.map((s) => [s.step, s.x, s.y, s.k1, s.k2, s.k3, s.k4])
                );
              } else {
                downloadCsv(
                  'mathripay-regresi.csv',
                  ['x', 'y_data', 'y_regresi', 'Error'],
                  parsedPoints.map((p) => {
                    const yh = regResult.predictReg(p.x);
                    return [p.x, p.y, yh, p.y - yh];
                  })
                );
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <Download size={13} />
            CSV
          </button>
        </div>
      </div>

      {subMode === 'ode' ? (
        <div className="grid gap-6 lg:grid-cols-[1.05fr_1.2fr] lg:items-start">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {[
                ['-0.6*y + 3', 'Pendinginan / RC (y₀=1)', 0, 1, 6],
                ['0.4*y*(1 - y/10)', 'Logistik Populasi', 0, 1, 10],
                ['cos(x) - 0.3*y', 'Paksa Harmonik', 0, 0, 8],
              ].map(([eq, lbl, sx0, sy0, sxe]) => (
                <button
                  key={String(eq)}
                  type="button"
                  onClick={() => {
                    setOdeExpr(String(eq));
                    setOdeX0(Number(sx0));
                    setOdeY0(Number(sy0));
                    setOdeXEnd(Number(sxe));
                  }}
                  className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
                >
                  {lbl}
                </button>
              ))}
            </div>

            <label className="block space-y-1 text-xs font-semibold text-[var(--ink)]">
              <span>Persamaan Diferensial dy/dx = f(x, y)</span>
              <input
                type="text"
                value={odeExpr}
                onChange={(e) => setOdeExpr(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--ink)]"
              />
            </label>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <label className="block space-y-1 text-xs font-semibold text-[var(--ink)]">
                <span>x₀</span>
                <input
                  type="number"
                  step={0.5}
                  value={odeX0}
                  onChange={(e) => setOdeX0(Number(e.target.value))}
                  className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]"
                />
              </label>
              <label className="block space-y-1 text-xs font-semibold text-[var(--ink)]">
                <span>y(x₀)</span>
                <input
                  type="number"
                  step={0.5}
                  value={odeY0}
                  onChange={(e) => setOdeY0(Number(e.target.value))}
                  className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]"
                />
              </label>
              <label className="block space-y-1 text-xs font-semibold text-[var(--ink)]">
                <span>x_akhir</span>
                <input
                  type="number"
                  step={0.5}
                  value={odeXEnd}
                  onChange={(e) => setOdeXEnd(Number(e.target.value))}
                  className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]"
                />
              </label>
              <label className="block space-y-1 text-xs font-semibold text-[var(--ink)]">
                <span>Langkah h</span>
                <input
                  type="number"
                  step={0.05}
                  min={0.02}
                  value={odeH}
                  onChange={(e) => setOdeH(Number(e.target.value))}
                  className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]"
                />
              </label>
            </div>

            {!odeResult.ok ? (
              <div className="rounded-lg border border-[var(--danger)]/40 bg-[var(--danger)]/10 p-3 text-xs text-[var(--danger)]">
                {odeResult.error}
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 font-mono text-xs tabular-nums">
                  <span className="text-[var(--muted)]">
                    Nilai Akhir y({fmt(odeXEnd, 2)}) ({odeResult.steps.length - 1} langkah)
                  </span>
                  <span className="font-bold text-[var(--accent)]">
                    {fmt(odeResult.steps[odeResult.steps.length - 1].y, 6)}
                  </span>
                </div>

                <div className="max-h-52 overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--bg)]">
                  <table className="w-full text-left font-mono text-[11px] tabular-nums">
                    <thead className="sticky top-0 bg-[var(--surface-subtle)] text-[var(--muted)]">
                      <tr>
                        <th className="px-3 py-1.5">i</th>
                        <th className="px-3 py-1.5">xᵢ</th>
                        <th className="px-3 py-1.5">yᵢ</th>
                        <th className="px-3 py-1.5">k₁</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {odeResult.steps.slice(0, 40).map((s) => (
                        <tr key={s.step}>
                          <td className="px-3 py-1 text-[var(--muted)]">{s.step}</td>
                          <td className="px-3 py-1 text-[var(--ink)]">{fmt(s.x, 3)}</td>
                          <td className="px-3 py-1 font-semibold text-[var(--accent)]">{fmt(s.y, 5)}</td>
                          <td className="px-3 py-1 text-[var(--muted)]">{fmt(s.k1, 4)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          <div className="min-w-0">
            <Graph
              height={320}
              view={{
                x: [Math.min(odeX0, odeXEnd) - 0.3, Math.max(odeX0, odeXEnd) + 0.3],
                y: [odeBounds.minY, odeBounds.maxY],
              }}
              draw={(g) => {
                if (odeResult.steps.length < 2) return;
                const pts = odeResult.steps.map((s) => [s.x, s.y] as [number, number]);
                g.path(pts, g.col('f1'), 2.6);
                const first = pts[0];
                const last = pts[pts.length - 1];
                g.dot(first[0], first[1], g.col('f3'), 5);
                g.dot(last[0], last[1], g.col('tan'), 5);
                g.label(last[0], last[1], `y = ${fmt(last[1], 3)}`, g.col('tan'), -60, -10);
              }}
            />
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.05fr_1.2fr] lg:items-start">
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs font-semibold text-[var(--ink)] sm:col-span-2">
                <span>Data Titik (x, y) — Pisah koma/tab per baris (bisa tempel Excel)</span>
                <textarea
                  rows={5}
                  value={dataText}
                  onChange={(e) => setDataText(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
              <label className="block space-y-1 text-xs font-semibold text-[var(--ink)]">
                <span>Model Regresi</span>
                <select
                  value={regDeg}
                  onChange={(e) => setRegDeg(Number(e.target.value) as 1 | 2)}
                  className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs text-[var(--ink)]"
                >
                  <option value={1}>Linear (Orde 1: y = c₁x + c₀)</option>
                  <option value={2}>Kuadratik (Orde 2: y = c₂x² + c₁x + c₀)</option>
                </select>
              </label>
              <label className="block space-y-1 text-xs font-semibold text-[var(--ink)]">
                <span>Titik Uji Prediksi x_target</span>
                <input
                  type="number"
                  step={0.5}
                  value={evalX}
                  onChange={(e) => setEvalX(Number(e.target.value))}
                  className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]"
                />
              </label>
            </div>

            {!regResult.ok ? (
              <div className="rounded-lg border border-[var(--danger)]/40 bg-[var(--danger)]/10 p-3 text-xs text-[var(--danger)]">
                {regResult.error}
              </div>
            ) : (
              <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 font-mono text-xs tabular-nums">
                <div className="font-bold text-[var(--accent)] break-words">{regResult.equationText}</div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">Koefisien Determinasi R² / RMSE</span>
                  <span className="font-semibold text-[var(--ink)]">
                    {fmt(regResult.r2, 5)} / {fmt(regResult.rmse, 4)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">Prediksi Regresi y({fmt(evalX, 2)})</span>
                  <span className="font-bold text-[var(--success)]">{fmt(regResult.predictReg(evalX), 4)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">Interpolasi Linear / Lagrange</span>
                  <span className="text-[var(--ink)]">
                    {fmt(regResult.predictPiecewise(evalX), 4)} / {fmt(regResult.predictLagrange(evalX), 4)}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="min-w-0">
            <Graph
              height={320}
              view={{
                x: [regBounds.minX, regBounds.maxX],
                y: [regBounds.minY, regBounds.maxY],
              }}
              draw={(g) => {
                if (regResult.ok) {
                  g.curve(regResult.predictReg, g.col('f1'), 2.5);
                  g.curve(regResult.predictPiecewise, g.col('f2'), 1.5, [5, 4]);
                  const yPred = regResult.predictReg(evalX);
                  if (Number.isFinite(yPred)) {
                    g.dot(evalX, yPred, g.col('tan'), 6);
                    g.label(evalX, yPred, `ŷ=${fmt(yPred, 2)}`, g.col('tan'), 8, -10);
                  }
                }
                parsedPoints.forEach((p) => g.dot(p.x, p.y, g.col('f3'), 4.5));
              }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
