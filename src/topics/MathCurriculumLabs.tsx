import React, { useMemo, useState } from 'react';
import Graph from '../components/Graph';
import SimCanvas from '../components/SimCanvas';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import { fmt } from '../lib/graph';

// ============================================================================
// 1. ALJABAR (SMA): Pertidaksamaan Kuadrat, Rasional & Irasional
// ============================================================================
export function PertidaksamaanRasionalAkar() {
  const [mode, setMode] = useState<'kuadrat' | 'rasional' | 'irasional'>('rasional');
  const [p, setP] = useState(-1);
  const [q, setQ] = useState(2);
  const [k, setK] = useState(0);
  const [xTest, setXTest] = useState(1);

  const calc = useMemo(() => {
    const fn = (x: number): number => {
      if (mode === 'kuadrat') return (x - p) * (x - q) - k;
      if (mode === 'rasional') {
        const denom = x - q;
        if (Math.abs(denom) < 1e-4) return NaN;
        return (x - p) / denom - k;
      }
      const inside = x - p;
      if (inside < 0) return NaN;
      return Math.sqrt(inside) - (0.5 * (x - q) + k);
    };

    const yTest = fn(xTest);
    const satisfies = Number.isFinite(yTest) && yTest >= -1e-6;

    // Sample valid intervals along [-5.5, 5.5]
    const intervals: [number, number][] = [];
    const N = 220;
    const xMin = -5.5;
    const xMax = 5.5;
    let openStart: number | null = null;
    for (let i = 0; i <= N; i++) {
      const x = xMin + (i / N) * (xMax - xMin);
      const val = fn(x);
      const ok = Number.isFinite(val) && val >= -1e-4;
      if (ok && openStart === null) {
        openStart = x;
      } else if (!ok && openStart !== null) {
        intervals.push([openStart, x - (xMax - xMin) / N]);
        openStart = null;
      }
    }
    if (openStart !== null) intervals.push([openStart, xMax]);

    // Find roots of fn(x) = 0 on [-5.5, 5.5]
    const zeros: number[] = [];
    for (let i = 0; i < N; i++) {
      const x1 = xMin + (i / N) * (xMax - xMin);
      const x2 = xMin + ((i + 1) / N) * (xMax - xMin);
      const y1 = fn(x1);
      const y2 = fn(x2);
      if (!Number.isFinite(y1) || !Number.isFinite(y2)) continue;
      if (Math.abs(y1 - y2) > 8) continue; // skip asymptote jump
      if (Math.abs(y1) < 1e-3) {
        if (!zeros.some((z) => Math.abs(z - x1) < 0.12)) zeros.push(x1);
      } else if (y1 * y2 < 0) {
        let lo = x1;
        let hi = x2;
        for (let iter = 0; iter < 20; iter++) {
          const mid = 0.5 * (lo + hi);
          const ym = fn(mid);
          if (!Number.isFinite(ym)) break;
          if (fn(lo) * ym <= 0) hi = mid;
          else lo = mid;
        }
        const root = 0.5 * (lo + hi);
        if (!zeros.some((z) => Math.abs(z - root) < 0.12)) zeros.push(root);
      }
    }

    return { fn, yTest, satisfies, intervals, zeros };
  }, [mode, p, q, k, xTest]);

  const eqLabel =
    mode === 'kuadrat'
      ? `(x − ${fmt(p, 1)})(x − ${fmt(q, 1)}) − ${fmt(k, 1)} ≥ 0`
      : mode === 'rasional'
        ? `(x − ${fmt(p, 1)}) / (x − ${fmt(q, 1)}) − ${fmt(k, 1)} ≥ 0   (x ≠ ${fmt(q, 1)})`
        : `√(x − ${fmt(p, 1)}) ≥ 0,5(x − ${fmt(q, 1)}) + ${fmt(k, 1)}   (x ≥ ${fmt(p, 1)})`;

  const intervalText =
    calc.intervals.length === 0
      ? '∅ (Tidak ada solusi real di [−5,5; 5,5])'
      : calc.intervals.map(([a, b]) => `[${fmt(a, 2)}, ${fmt(b, 2)}]`).join(' ∪ ');

  return (
    <LabShell
      equation={eqLabel}
      onReset={() => {
        setMode('rasional');
        setP(-1);
        setQ(2);
        setK(0);
        setXTest(1);
      }}
      legend={[
        { label: 'Kurva Uji g(x)', colorVar: '--cv-f1' },
        { label: 'Daerah Solusi g(x) ≥ 0', colorVar: '--cv-f3' },
        { label: 'Asimtot / Batas Terlarang', colorVar: '--cv-f2', dashed: true },
      ]}
      stage={
        <Graph
          height={340}
          testId="lab-graph-pertidaksamaan"
          view={{ x: [-5.5, 5.5], y: [-6, 6] }}
          draw={(g) => {
            // Shaded solution bands along y=0 axis
            calc.intervals.forEach(([a, b]) => {
              const x1 = g.X(a);
              const x2 = g.X(b);
              const yTop = g.Y(0.35);
              const yBot = g.Y(-0.35);
              g.c.fillStyle = 'rgba(52, 211, 153, 0.26)';
              g.c.fillRect(x1, yTop, Math.max(2, x2 - x1), yBot - yTop);
              g.line(a, 0, b, 0, g.col('f3'), 4.5);
            });

            // Asymptote or domain wall
            if (mode === 'rasional') {
              g.line(q, -6, q, 6, g.col('f2'), 1.8, [6, 5]);
              g.dot(q, 0, g.col('f2'), 6, true); // hollow circle
              g.label(q, -5.2, `Asimtot x=${fmt(q, 1)}`, g.col('f2'), 6, 0);
            } else if (mode === 'irasional') {
              g.line(p, -6, p, 6, g.col('f2'), 1.6, [4, 4]);
              g.label(p, -5.2, `Syarat akar x≥${fmt(p, 1)}`, g.col('f2'), 6, 0);
            }

            // Main curve g(x)
            g.curve((x) => {
              const y = calc.fn(x);
              return Math.abs(y) > 12 ? NaN : y;
            }, g.col('f1'), 2.5);

            // Roots on x-axis
            calc.zeros.forEach((z) => {
              g.dot(z, 0, g.col('f3'), 5.5);
              g.label(z, 0, `${fmt(z, 2)}`, g.col('f3'), 4, -12);
            });

            // Test point xTest
            const yShow = Number.isFinite(calc.yTest) ? Math.max(-5.5, Math.min(5.5, calc.yTest)) : 0;
            const ptCol = calc.satisfies ? g.col('f3') : g.col('f2');
            g.line(xTest, 0, xTest, yShow, ptCol, 1.5, [3, 3]);
            g.dot(xTest, 0, ptCol, 6);
            if (Number.isFinite(calc.yTest)) {
              g.dot(xTest, yShow, ptCol, 5.5);
              g.label(xTest, yShow, `g(${fmt(xTest, 1)})=${fmt(calc.yTest, 2)}`, ptCol, 8, -10);
            } else {
              g.label(xTest, 0.5, 'Tak Terdefinisi', g.col('f2'), 8, -8);
            }
          }}
        />
      }
      controls={
        <div className="space-y-3">
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: 'kuadrat', label: 'Kuadrat' },
              { value: 'rasional', label: 'Rasional' },
              { value: 'irasional', label: 'Akar / Irasional' },
            ]}
          />
          <div className="space-y-1">
            <Slider id="ineq-p" label="Batas p" value={p} min={-4} max={4} step={0.5} onChange={setP} formatValue={(v) => fmt(v, 1)} />
            <Slider id="ineq-q" label={mode === 'rasional' ? 'Asimtot q (penyebut)' : 'Batas q'} value={q} min={-4} max={4} step={0.5} onChange={setQ} formatValue={(v) => fmt(v, 1)} />
            <Slider id="ineq-k" label="Pergeseran k" value={k} min={-2} max={2} step={0.5} onChange={setK} formatValue={(v) => fmt(v, 1)} />
            <Slider id="ineq-x" label="Titik Uji x_uji" value={xTest} min={-5} max={5} step={0.25} onChange={setXTest} formatValue={(v) => fmt(v, 2)} />
          </div>
        </div>
      }
      readouts={[
        { label: 'Himpunan Penyelesaian (g ≥ 0)', value: intervalText, tone: 'success' },
        {
          label: `Status Titik Uji x = ${fmt(xTest, 2)}`,
          value: !Number.isFinite(calc.yTest)
            ? 'Di luar domain / Asimtot'
            : calc.satisfies
              ? `Memenuhi (+${fmt(calc.yTest, 2)} ≥ 0)`
              : `Tidak memenuhi (${fmt(calc.yTest, 2)} < 0)`,
          tone: calc.satisfies ? 'success' : 'danger',
        },
        {
          label: 'Titik Pembuat Nol',
          value: calc.zeros.length ? calc.zeros.map((z) => fmt(z, 2)).join(', ') : 'Tidak ada',
          tone: 'accent',
        },
        {
          label: 'Syarat Domain Mutlak',
          value: mode === 'rasional' ? `x ≠ ${fmt(q, 1)}` : mode === 'irasional' ? `x ≥ ${fmt(p, 1)}` : 'x ∈ ℝ',
        },
      ]}
    />
  );
}

// ============================================================================
// 2. ALJABAR (SMA–Kuliah): Logika Matematika & Induksi Matematis
// ============================================================================
export function InduksiLogikaMatematika() {
  const [mode, setMode] = useState<'logika' | 'induksi'>('logika');
  const [pVal, setPVal] = useState(true);
  const [qVal, setQVal] = useState(false);
  const [op, setOp] = useState<'imp' | 'and' | 'or' | 'iff'>('imp');
  const [nStep, setNStep] = useState(4);
  const [seriesType, setSeriesType] = useState<'odd' | 'natural'>('odd');

  const evalOp = (p: boolean, q: boolean, kind: typeof op) => {
    if (kind === 'and') return p && q;
    if (kind === 'or') return p || q;
    if (kind === 'imp') return !p || q;
    return p === q;
  };

  const opSymbol = op === 'and' ? '∧' : op === 'or' ? '∨' : op === 'imp' ? '⇒' : '⇔';
  const curTruth = evalOp(pVal, qVal, op);
  const contraTruth = evalOp(!qVal, !pVal, 'imp'); // ¬q ⇒ ¬p

  const inductionSum =
    seriesType === 'odd'
      ? nStep * nStep
      : (nStep * (nStep + 1)) / 2;

  const prevSum =
    seriesType === 'odd'
      ? (nStep - 1) * (nStep - 1)
      : ((nStep - 1) * nStep) / 2;

  const addedTerm = seriesType === 'odd' ? 2 * nStep - 1 : nStep;

  return (
    <LabShell
      equation={
        mode === 'logika'
          ? `(p = ${pVal ? 'B' : 'S'}) ${opSymbol} (q = ${qVal ? 'B' : 'S'})  ≡  ${curTruth ? 'BENAR (T)' : 'SALAH (F)'}`
          : seriesType === 'odd'
            ? `P(${nStep}): 1 + 3 + … + ${2 * nStep - 1} = ${nStep}² = ${inductionSum}`
            : `P(${nStep}): 1 + 2 + … + ${nStep} = ${nStep}(${nStep}+1)/2 = ${inductionSum}`
      }
      onReset={() => {
        setMode('logika');
        setPVal(true);
        setQVal(false);
        setOp('imp');
        setNStep(4);
      }}
      legend={
        mode === 'logika'
          ? [
              { label: 'Wilayah Himpunan / Pernyataan Benar', colorVar: '--cv-f3' },
              { label: 'Baris Aktif Tabel Kebenaran', colorVar: '--cv-f1' },
            ]
          : [
              { label: `Basis Induksi P(k=${nStep - 1})`, colorVar: '--cv-f1' },
              { label: `Langkah Induksi +Suku ke-${nStep}`, colorVar: '--cv-f2' },
            ]
      }
      stage={
        <SimCanvas
          height={340}
          testId="lab-canvas-induksi-logika"
          draw={(ctx, w, h, theme) => {
            if (mode === 'logika') {
              // Left half: Venn diagram representing truth region
              const cx1 = w * 0.23;
              const cx2 = w * 0.36;
              const cy = h * 0.48;
              const rad = Math.min(72, w * 0.14);

              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 1.4;
              ctx.strokeRect(18, 22, w * 0.44, h - 44);
              ctx.fillStyle = theme.muted;
              ctx.font = '600 11px "JetBrains Mono", monospace';
              ctx.fillText('Semesta S', 28, 40);

              // Draw two circles P and Q
              const paintCircle = (cx: number, fillCol: string, borderCol: string, label: string, lblX: number) => {
                ctx.beginPath();
                ctx.arc(cx, cy, rad, 0, Math.PI * 2);
                ctx.fillStyle = fillCol;
                ctx.fill();
                ctx.strokeStyle = borderCol;
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.fillStyle = theme.ink;
                ctx.font = '700 12px "JetBrains Mono", monospace';
                ctx.fillText(label, lblX, cy - rad - 10);
              };

              paintCircle(
                cx1,
                pVal ? 'rgba(56, 189, 248, 0.25)' : 'rgba(148, 163, 184, 0.08)',
                theme.f1,
                `P (${pVal ? 'B' : 'S'})`,
                cx1 - 24
              );
              paintCircle(
                cx2,
                qVal ? 'rgba(52, 211, 153, 0.25)' : 'rgba(148, 163, 184, 0.08)',
                theme.f3,
                `Q (${qVal ? 'B' : 'S'})`,
                cx2 - 6
              );

              ctx.fillStyle = curTruth ? theme.success : theme.danger;
              ctx.font = '700 13px "JetBrains Mono", monospace';
              ctx.fillText(`Hasil ${opSymbol}: ${curTruth ? 'BENAR (T)' : 'SALAH (F)'}`, 28, h - 34);

              // Right half: Full 4-row Truth Table
              const tx = w * 0.50;
              const tw = w * 0.47;
              const ty = 26;
              const rowH = 44;

              ctx.fillStyle = theme.ink;
              ctx.font = '700 12px "JetBrains Mono", monospace';
              ctx.fillText('Tabel Kebenaran Lengkap', tx, ty + 14);

              const rows: [boolean, boolean][] = [
                [true, true],
                [true, false],
                [false, true],
                [false, false],
              ];
              const headers = ['p', 'q', `p${opSymbol}q`, '¬q⇒¬p'];
              const colW = tw / 4;

              // Header row
              ctx.fillStyle = theme.grid;
              ctx.fillRect(tx, ty + 24, tw, 30);
              ctx.fillStyle = theme.muted;
              ctx.font = '700 11px "JetBrains Mono", monospace';
              headers.forEach((hd, idx) => {
                ctx.fillText(hd, tx + idx * colW + 10, ty + 43);
              });

              rows.forEach(([rp, rq], idx) => {
                const ry = ty + 54 + idx * rowH;
                const isSelected = rp === pVal && rq === qVal;
                const res = evalOp(rp, rq, op);
                const contra = evalOp(!rq, !rp, 'imp');

                if (isSelected) {
                  ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
                  ctx.fillRect(tx, ry, tw, rowH - 2);
                  ctx.strokeStyle = theme.f1;
                  ctx.lineWidth = 1.6;
                  ctx.strokeRect(tx, ry, tw, rowH - 2);
                }

                ctx.font = isSelected ? '700 12px "JetBrains Mono", monospace' : '500 12px "JetBrains Mono", monospace';
                ctx.fillStyle = theme.ink;
                ctx.fillText(rp ? 'B' : 'S', tx + 14, ry + 26);
                ctx.fillText(rq ? 'B' : 'S', tx + colW + 14, ry + 26);

                ctx.fillStyle = res ? theme.success : theme.danger;
                ctx.fillText(res ? 'B' : 'S', tx + colW * 2 + 14, ry + 26);

                ctx.fillStyle = contra ? theme.f3 : theme.muted;
                ctx.fillText(contra ? 'B' : 'S', tx + colW * 3 + 14, ry + 26);
              });

              ctx.fillStyle = theme.muted;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText('Catatan: p⇒q selalu ekuivalen dengan ¬q⇒¬p (Kontraposisi)', tx, h - 22);
            } else {
              // Geometric Visual Proof of Mathematical Induction
              const padX = 28;
              ctx.fillStyle = theme.ink;
              ctx.font = '700 12px "JetBrains Mono", monospace';
              ctx.fillText(
                seriesType === 'odd'
                  ? `Bukti Induksi Persegi: P(${nStep - 1}) + (2·${nStep} − 1) = ${nStep - 1}² + ${addedTerm} = ${nStep}²`
                  : `Bukti Induksi Tangga: 2·P(${nStep}) membentuk persegi panjang ${nStep} × ${nStep + 1}`,
                padX,
                28
              );

              const gridSize = Math.min(220, h - 105);
              const cell = Math.floor(gridSize / (nStep + 1));
              const startX = Math.max(40, w * 0.22);
              const startY = 52;

              if (seriesType === 'odd') {
                // Draw nStep x nStep square; inner (n-1)x(n-1) is Hypothesis P(k), outer L-shape is (2k+1)
                for (let r = 0; r < nStep; r++) {
                  for (let c = 0; c < nStep; c++) {
                    const isNewLayer = r === nStep - 1 || c === nStep - 1;
                    const bx = startX + c * cell;
                    const by = startY + r * cell;
                    ctx.fillStyle = isNewLayer ? 'rgba(251, 146, 60, 0.35)' : 'rgba(56, 189, 248, 0.28)';
                    ctx.fillRect(bx + 2, by + 2, cell - 4, cell - 4);
                    ctx.strokeStyle = isNewLayer ? theme.f2 : theme.f1;
                    ctx.lineWidth = 1.6;
                    ctx.strokeRect(bx + 2, by + 2, cell - 4, cell - 4);
                  }
                }
              } else {
                // Draw triangular staircase 1+2+...+n
                for (let r = 0; r < nStep; r++) {
                  const isNewRow = r === nStep - 1;
                  for (let c = 0; c <= r; c++) {
                    const bx = startX + c * cell;
                    const by = startY + r * cell;
                    ctx.fillStyle = isNewRow ? 'rgba(251, 146, 60, 0.35)' : 'rgba(56, 189, 248, 0.28)';
                    ctx.fillRect(bx + 2, by + 2, cell - 4, cell - 4);
                    ctx.strokeStyle = isNewRow ? theme.f2 : theme.f1;
                    ctx.lineWidth = 1.6;
                    ctx.strokeRect(bx + 2, by + 2, cell - 4, cell - 4);
                  }
                }
              }

              // Right-hand induction proof checklist
              const rx = startX + nStep * cell + 34;
              if (rx < w - 120) {
                ctx.fillStyle = theme.ink;
                ctx.font = '600 12px "JetBrains Mono", monospace';
                ctx.fillText('1. Basis n = 1:', rx, startY + 22);
                ctx.fillStyle = theme.success;
                ctx.fillText('   Ruas kiri = 1 = Ruas kanan (Benar)', rx, startY + 40);
                ctx.fillStyle = theme.ink;
                ctx.fillText(`2. Hipotesis P(${nStep - 1}) = ${prevSum}`, rx, startY + 74);
                ctx.fillStyle = theme.f2;
                ctx.fillText(`3. Langkah +${addedTerm} → Total = ${inductionSum}`, rx, startY + 106);
              }
            }
          }}
        />
      }
      controls={
        <div className="space-y-3">
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: 'logika', label: 'Logika & Tabel Kebenaran' },
              { value: 'induksi', label: 'Induksi Matematis' },
            ]}
          />
          {mode === 'logika' ? (
            <div className="space-y-2.5">
              <Segmented
                value={op}
                onChange={setOp}
                options={[
                  { value: 'imp', label: 'Implikasi (⇒)' },
                  { value: 'and', label: 'Konjungsi (∧)' },
                  { value: 'or', label: 'Disjungsi (∨)' },
                  { value: 'iff', label: 'Biimplikasi (⇔)' },
                ]}
              />
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPVal((v) => !v)}
                  className="min-h-[40px] rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                >
                  Pernyataan p: {pVal ? 'BENAR (B)' : 'SALAH (S)'}
                </button>
                <button
                  type="button"
                  onClick={() => setQVal((v) => !v)}
                  className="min-h-[40px] rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                >
                  Pernyataan q: {qVal ? 'BENAR (B)' : 'SALAH (S)'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <Segmented
                value={seriesType}
                onChange={setSeriesType}
                options={[
                  { value: 'odd', label: 'Deret Ganjil = n²' },
                  { value: 'natural', label: 'Deret Bil. Asli = n(n+1)/2' },
                ]}
              />
              <Slider id="ind-n" label="Indeks Induksi n" value={nStep} min={2} max={9} step={1} onChange={setNStep} />
            </div>
          )}
        </div>
      }
      readouts={
        mode === 'logika'
          ? [
              { label: `Nilai Kebenaran p ${opSymbol} q`, value: curTruth ? 'BENAR (True)' : 'SALAH (False)', tone: curTruth ? 'success' : 'danger' },
              { label: 'Kontraposisi (¬q ⇒ ¬p)', value: contraTruth ? 'BENAR (True)' : 'SALAH (False)', tone: 'accent' },
              { label: 'Konvers (q ⇒ p)', value: evalOp(qVal, pVal, 'imp') ? 'BENAR (True)' : 'SALAH (False)' },
              { label: 'Negasi ¬(p ⇒ q)', value: pVal && !qVal ? 'BENAR (p ∧ ¬q)' : 'SALAH' },
            ]
          : [
              { label: `Jumlah Suku P(${nStep})`, value: String(inductionSum), tone: 'success' },
              { label: `Hipotesis Sebelumnya P(${nStep - 1})`, value: String(prevSum), tone: 'accent' },
              { label: `Suku Baru Ditambahkan (k=${nStep})`, value: `+${addedTerm}` },
              { label: 'Status Pembuktian', value: prevSum + addedTerm === inductionSum ? 'Terbukti ∀n ∈ ℕ' : 'Cek ulang' },
            ]
      }
    />
  );
}

// ============================================================================
// 3. DATA & PELUANG (SMA): Kaidah Pencacahan & Binomial Newton
// ============================================================================
function fact(n: number): number {
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function nCr(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  return Math.round(fact(n) / (fact(r) * fact(n - r)));
}

export function KaidahPencacahanBinomial() {
  const [mode, setMode] = useState<'binomial' | 'kombinatorika'>('binomial');
  const [n, setN] = useState(5);
  const [r, setR] = useState(2);

  const safeR = Math.min(r, n);
  const comb = nCr(n, safeR);
  const perm = Math.round(fact(n) / fact(n - safeR));
  const cyclic = fact(Math.max(0, n - 1));

  const pascalRows = useMemo(() => {
    const rows: number[][] = [];
    for (let row = 0; row <= n; row++) {
      const cur: number[] = [];
      for (let col = 0; col <= row; col++) cur.push(nCr(row, col));
      rows.push(cur);
    }
    return rows;
  }, [n]);

  const expansionStr = useMemo(() => {
    const terms: string[] = [];
    for (let k = 0; k <= n; k++) {
      const coef = nCr(n, k);
      const aPow = n - k;
      const bPow = k;
      const aStr = aPow === 0 ? '' : aPow === 1 ? 'a' : `a^${aPow}`;
      const bStr = bPow === 0 ? '' : bPow === 1 ? 'b' : `b^${bPow}`;
      terms.push(`${coef > 1 || (!aStr && !bStr) ? coef : ''}${aStr}${bStr}`);
    }
    return terms.join(' + ');
  }, [n]);

  return (
    <LabShell
      equation={
        mode === 'binomial'
          ? `(a + b)^${n} = ${expansionStr}`
          : `P(${n}, ${safeR}) = ${perm}  ·  C(${n}, ${safeR}) = ${comb}`
      }
      onReset={() => {
        setMode('binomial');
        setN(5);
        setR(2);
      }}
      legend={[
        { label: `Suku Terpilih C(${n}, ${safeR}) = ${comb}`, colorVar: '--cv-f3' },
        { label: 'Baris Segitiga Pascal ke-n', colorVar: '--cv-f1' },
      ]}
      stage={
        <SimCanvas
          height={340}
          testId="lab-canvas-pencacahan-binomial"
          draw={(ctx, w, h, theme) => {
            if (mode === 'binomial') {
              ctx.fillStyle = theme.ink;
              ctx.font = '700 12px "JetBrains Mono", monospace';
              ctx.fillText(`Segitiga Pascal (n = 0 .. ${n}) & Koefisien Suku ke-${safeR + 1}`, 22, 26);

              const rowStep = Math.min(36, (h - 60) / (n + 1));
              const cellW = Math.min(44, (w - 40) / (n + 2));

              pascalRows.forEach((row, ri) => {
                const y = 48 + ri * rowStep;
                const totalW = row.length * cellW;
                const startX = (w - totalW) / 2;
                row.forEach((val, ci) => {
                  const x = startX + ci * cellW + cellW / 2;
                  const isTarget = ri === n && ci === safeR;
                  const isRowN = ri === n;
                  ctx.beginPath();
                  ctx.roundRect(x - cellW * 0.42, y - 12, cellW * 0.84, Math.min(26, rowStep - 4), 6);
                  ctx.fillStyle = isTarget
                    ? 'rgba(52, 211, 153, 0.35)'
                    : isRowN
                      ? 'rgba(56, 189, 248, 0.22)'
                      : theme.grid;
                  ctx.fill();
                  ctx.strokeStyle = isTarget ? theme.f3 : isRowN ? theme.f1 : theme.axis;
                  ctx.lineWidth = isTarget ? 2 : 1;
                  ctx.stroke();

                  ctx.fillStyle = isTarget ? theme.f3 : theme.ink;
                  ctx.font = isTarget ? '700 11px "JetBrains Mono", monospace' : '500 11px "JetBrains Mono", monospace';
                  ctx.textAlign = 'center';
                  ctx.fillText(String(val), x, y + 4);
                });
              });
              ctx.textAlign = 'left';
            } else {
              // Bar comparison of Permutation P(n,r) vs Combination C(n,r)
              const padX = 28;
              ctx.fillStyle = theme.ink;
              ctx.font = '700 12px "JetBrains Mono", monospace';
              ctx.fillText(`Perbandingan Banyak Susunan (n = ${n}, r = ${safeR})`, padX, 28);

              const items = [
                { label: `Permutasi P(${n},${safeR}) [Urutan Penting]`, val: perm, col: theme.f1 },
                { label: `Kombinasi C(${n},${safeR}) [Urutan Abai]`, val: comb, col: theme.f3 },
                { label: `Permutasi Siklis (${n}−1)! [Melingkar]`, val: cyclic, col: theme.f2 },
              ];
              const maxVal = Math.max(1, ...items.map((it) => it.val));
              const maxBarW = w - padX * 2 - 40;

              items.forEach((it, idx) => {
                const y = 70 + idx * 78;
                ctx.fillStyle = theme.ink;
                ctx.font = '600 12px "JetBrains Mono", monospace';
                ctx.fillText(it.label, padX, y);

                const barW = Math.max(6, (it.val / maxVal) * maxBarW);
                ctx.fillStyle = it.col;
                ctx.beginPath();
                ctx.roundRect(padX, y + 10, barW, 28, 6);
                ctx.fill();

                ctx.fillStyle = theme.ink;
                ctx.fillText(`${it.val.toLocaleString('id-ID')} cara`, padX + barW + 10, y + 28);
              });
            }
          }}
        />
      }
      controls={
        <div className="space-y-3">
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: 'binomial', label: 'Segitiga Pascal & Binomial' },
              { value: 'kombinatorika', label: 'Permutasi vs Kombinasi' },
            ]}
          />
          <div className="space-y-1.5">
            <Slider id="comb-n" label="Jumlah Objek / Pangkat n" value={n} min={2} max={8} step={1} onChange={setN} />
            <Slider id="comb-r" label="Pilihan r / Suku ke-r" value={safeR} min={0} max={n} step={1} onChange={setR} />
          </div>
        </div>
      }
      readouts={[
        { label: `Kombinasi C(${n}, ${safeR})`, value: comb.toLocaleString('id-ID'), tone: 'success' },
        { label: `Permutasi P(${n}, ${safeR})`, value: perm.toLocaleString('id-ID'), tone: 'accent' },
        { label: `Jumlah Koefisien 2^${n}`, value: Math.pow(2, n).toLocaleString('id-ID') },
        { label: `Permutasi Siklis (${n}−1)!`, value: cyclic.toLocaleString('id-ID') },
      ]}
    />
  );
}

// ============================================================================
// 4. DATA & PELUANG (SMA–Kuliah): Distribusi Binomial, Poisson & Geometri
// ============================================================================
export function DistribusiProbabilitasDiskrit() {
  const [dist, setDist] = useState<'binomial' | 'poisson' | 'geometri'>('binomial');
  const [nTrials, setNTrials] = useState(12);
  const [probP, setProbP] = useState(0.35);
  const [lambda, setLambda] = useState(4.0);
  const [kCut, setKCut] = useState(4);

  const calc = useMemo(() => {
    const maxK = dist === 'binomial' ? nTrials : Math.min(20, Math.max(12, Math.ceil((dist === 'poisson' ? lambda : 1 / probP) * 2.5)));
    const safeCut = Math.min(kCut, maxK);
    const pmf: { k: number; p: number; cdf: number }[] = [];
    let cum = 0;

    for (let k = 0; k <= maxK; k++) {
      let p = 0;
      if (dist === 'binomial') {
        p = nCr(nTrials, k) * Math.pow(probP, k) * Math.pow(1 - probP, nTrials - k);
      } else if (dist === 'poisson') {
        p = (Math.pow(lambda, k) * Math.exp(-lambda)) / fact(k);
      } else {
        p = k === 0 ? 0 : Math.pow(1 - probP, k - 1) * probP;
      }
      cum += p;
      pmf.push({ k, p, cdf: Math.min(1, cum) });
    }

    const mean = dist === 'binomial' ? nTrials * probP : dist === 'poisson' ? lambda : 1 / probP;
    const variance =
      dist === 'binomial'
        ? nTrials * probP * (1 - probP)
        : dist === 'poisson'
          ? lambda
          : (1 - probP) / (probP * probP);

    const exactAtK = pmf.find((pt) => pt.k === safeCut)?.p ?? 0;
    const cumAtK = pmf.find((pt) => pt.k === safeCut)?.cdf ?? 0;

    return { pmf, maxK, safeCut, mean, variance, std: Math.sqrt(variance), exactAtK, cumAtK };
  }, [dist, nTrials, probP, lambda, kCut]);

  return (
    <LabShell
      equation={
        dist === 'binomial'
          ? `X ~ Bin(${nTrials}, ${fmt(probP, 2)})  ·  P(X = k) = C(n,k) p^k (1−p)^(n−k)`
          : dist === 'poisson'
            ? `X ~ Poisson(λ = ${fmt(lambda, 1)})  ·  P(X = k) = λ^k e^(−λ) / k!`
            : `X ~ Geom(p = ${fmt(probP, 2)})  ·  P(X = k) = (1−p)^(k−1) p`
      }
      onReset={() => {
        setDist('binomial');
        setNTrials(12);
        setProbP(0.35);
        setLambda(4.0);
        setKCut(4);
      }}
      legend={[
        { label: `Kumulatif k ≤ ${calc.safeCut}`, colorVar: '--cv-f3' },
        { label: 'Batang PMF P(X = k)', colorVar: '--cv-f1' },
        { label: 'Rata-rata μ & Kurva CDF', colorVar: '--cv-tan' },
      ]}
      stage={
        <SimCanvas
          height={340}
          testId="lab-canvas-distribusi-diskrit"
          draw={(ctx, w, h, theme) => {
            const padL = 42;
            const padR = 24;
            const padT = 36;
            const padB = 42;
            const plotW = w - padL - padR;
            const plotH = h - padT - padB;

            const maxP = Math.max(0.15, ...calc.pmf.map((d) => d.p)) * 1.15;
            const count = calc.pmf.length;
            const slotW = plotW / count;
            const barW = Math.max(6, slotW * 0.68);

            // Axes
            ctx.strokeStyle = theme.axis;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(padL, padT);
            ctx.lineTo(padL, padT + plotH);
            ctx.lineTo(padL + plotW, padT + plotH);
            ctx.stroke();

            // Draw PMF bars
            calc.pmf.forEach((pt, idx) => {
              const bh = (pt.p / maxP) * plotH;
              const bx = padL + idx * slotW + (slotW - barW) / 2;
              const by = padT + plotH - bh;
              const inCut = pt.k <= calc.safeCut && !(dist === 'geometri' && pt.k === 0);

              ctx.fillStyle = inCut ? 'rgba(52, 211, 153, 0.78)' : 'rgba(56, 189, 248, 0.6)';
              ctx.beginPath();
              ctx.roundRect(bx, by, barW, Math.max(1, bh), [4, 4, 0, 0]);
              ctx.fill();

              if (pt.k === calc.safeCut) {
                ctx.strokeStyle = theme.ink;
                ctx.lineWidth = 1.8;
                ctx.strokeRect(bx, by, barW, Math.max(1, bh));
              }

              if (count <= 16 || idx % 2 === 0) {
                ctx.fillStyle = theme.muted;
                ctx.font = '10px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText(String(pt.k), bx + barW / 2, padT + plotH + 16);
              }
            });
            ctx.textAlign = 'left';

            // Overlay CDF curve (scaled to full plot height = 1.0)
            ctx.strokeStyle = theme.tan;
            ctx.lineWidth = 2;
            ctx.beginPath();
            calc.pmf.forEach((pt, idx) => {
              const cx = padL + idx * slotW + slotW / 2;
              const cy = padT + plotH - pt.cdf * plotH;
              if (idx === 0) ctx.moveTo(cx, cy);
              else ctx.lineTo(cx, cy);
            });
            ctx.stroke();

            // Mean line μ
            const muX = padL + ((calc.mean + 0.5) / count) * plotW;
            if (muX >= padL && muX <= padL + plotW) {
              ctx.strokeStyle = theme.f2;
              ctx.setLineDash([5, 4]);
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(muX, padT);
              ctx.lineTo(muX, padT + plotH);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.fillStyle = theme.f2;
              ctx.font = '700 11px "JetBrains Mono", monospace';
              ctx.fillText(`μ=${fmt(calc.mean, 2)}`, Math.min(muX + 4, w - 70), padT + 14);
            }
          }}
        />
      }
      controls={
        <div className="space-y-3">
          <Segmented
            value={dist}
            onChange={setDist}
            options={[
              { value: 'binomial', label: 'Binomial' },
              { value: 'poisson', label: 'Poisson' },
              { value: 'geometri', label: 'Geometri' },
            ]}
          />
          <div className="space-y-1">
            {dist === 'binomial' && (
              <Slider id="dist-n" label="Jumlah Percobaan n" value={nTrials} min={4} max={20} step={1} onChange={setNTrials} />
            )}
            {dist !== 'poisson' ? (
              <Slider id="dist-p" label="Peluang Sukses p" value={probP} min={0.05} max={0.95} step={0.05} onChange={setProbP} formatValue={(v) => fmt(v, 2)} />
            ) : (
              <Slider id="dist-lam" label="Laju Rata-rata λ" value={lambda} min={0.5} max={12} step={0.5} onChange={setLambda} formatValue={(v) => fmt(v, 1)} />
            )}
            <Slider id="dist-k" label="Batas Uji k₀" value={calc.safeCut} min={dist === 'geometri' ? 1 : 0} max={calc.maxK} step={1} onChange={setKCut} />
          </div>
        </div>
      }
      readouts={[
        { label: `P(X = ${calc.safeCut})`, value: `${fmt(calc.exactAtK * 100, 2)}%`, tone: 'accent' },
        { label: `Kumulatif P(X ≤ ${calc.safeCut})`, value: `${fmt(calc.cumAtK * 100, 2)}%`, tone: 'success' },
        { label: 'Nilai Harapan μ = E[X]', value: fmt(calc.mean, 3) },
        { label: 'Simpangan Baku σ', value: `${fmt(calc.std, 3)} (σ²=${fmt(calc.variance, 2)})` },
      ]}
    />
  );
}

// ============================================================================
// 5. KALKULUS (Kuliah): Integral Lipat Dua & Volume Benda 3D
// ============================================================================
export function IntegralLipatVolume() {
  const [surface, setSurface] = useState<'paraboloid' | 'pelana' | 'gelombang'>('paraboloid');
  const [gridN, setGridN] = useState(6);
  const [sideA, setSideA] = useState(2.0);
  const [yawDeg, setYawDeg] = useState(32);

  const calc = useMemo(() => {
    const f = (x: number, y: number): number => {
      if (surface === 'paraboloid') return 0.35 * x * x + 0.25 * y * y + 0.6;
      if (surface === 'pelana') return 1.8 + 0.25 * (x * x - y * y);
      return 1.5 + 0.55 * Math.sin(1.4 * x) * Math.cos(1.4 * y);
    };

    const dx = sideA / gridN;
    const dy = sideA / gridN;
    const dA = dx * dy;
    let riemannVol = 0;

    for (let i = 0; i < gridN; i++) {
      for (let j = 0; j < gridN; j++) {
        const xm = (i + 0.5) * dx;
        const ym = (j + 0.5) * dy;
        riemannVol += Math.max(0, f(xm, ym)) * dA;
      }
    }

    // High-resolution reference integral (50x50 midpoint)
    const refN = 48;
    const rdx = sideA / refN;
    let exactVol = 0;
    for (let i = 0; i < refN; i++) {
      for (let j = 0; j < refN; j++) {
        exactVol += Math.max(0, f((i + 0.5) * rdx, (j + 0.5) * rdx)) * rdx * rdx;
      }
    }

    const relErr = exactVol > 0 ? (Math.abs(riemannVol - exactVol) / exactVol) * 100 : 0;
    return { f, dx, riemannVol, exactVol, relErr };
  }, [surface, gridN, sideA]);

  return (
    <LabShell
      equation={`V = ∬_R f(x, y) dA ≈ ΣΣ f(xᵢ*, yⱼ*) ΔxΔy = ${fmt(calc.riemannVol, 3)}`}
      onReset={() => {
        setSurface('paraboloid');
        setGridN(6);
        setSideA(2.0);
        setYawDeg(32);
      }}
      legend={[
        { label: `Balok Riemann (${gridN}×${gridN})`, colorVar: '--cv-f1' },
        { label: 'Atas Permukaan z = f(x, y)', colorVar: '--cv-f3' },
      ]}
      stage={
        <SimCanvas
          height={340}
          testId="lab-canvas-integral-lipat"
          draw={(ctx, w, h, theme) => {
            const yaw = (yawDeg * Math.PI) / 180;
            const pitch = 0.52;
            const scale = Math.min(w, h) * 0.19;
            const cx = w * 0.5;
            const cy = h * 0.72;

            const proj = (x: number, y: number, z: number): [number, number] => {
              const ux = x - sideA * 0.5;
              const uy = y - sideA * 0.5;
              const rx = ux * Math.cos(yaw) - uy * Math.sin(yaw);
              const ry = ux * Math.sin(yaw) + uy * Math.cos(yaw);
              const sx = cx + rx * scale;
              const sy = cy + ry * scale * Math.sin(pitch) - z * scale * 0.72;
              return [sx, sy];
            };

            // Draw floor axes
            const o = proj(0, 0, 0);
            const axX = proj(sideA + 0.5, 0, 0);
            const axY = proj(0, sideA + 0.5, 0);
            const axZ = proj(0, 0, 3.2);
            [
              [axX, 'x'],
              [axY, 'y'],
              [axZ, 'z'],
            ].forEach(([pt, lbl]) => {
              const [px, py] = pt as [number, number];
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(o[0], o[1]);
              ctx.lineTo(px, py);
              ctx.stroke();
              ctx.fillStyle = theme.muted;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText(lbl as string, px + 4, py);
            });

            // Painter's algorithm sort columns back-to-front
            const cols: { i: number; j: number; depth: number; z: number }[] = [];
            for (let i = 0; i < gridN; i++) {
              for (let j = 0; j < gridN; j++) {
                const xm = (i + 0.5) * calc.dx;
                const ym = (j + 0.5) * calc.dx;
                const ux = xm - sideA * 0.5;
                const uy = ym - sideA * 0.5;
                const depth = ux * Math.sin(yaw) + uy * Math.cos(yaw);
                cols.push({ i, j, depth, z: Math.max(0.05, calc.f(xm, ym)) });
              }
            }
            cols.sort((a, b) => a.depth - b.depth);

            cols.forEach(({ i, j, z }) => {
              const x0 = i * calc.dx;
              const x1 = (i + 1) * calc.dx;
              const y0 = j * calc.dx;
              const y1 = (j + 1) * calc.dx;

              const top = [proj(x0, y0, z), proj(x1, y0, z), proj(x1, y1, z), proj(x0, y1, z)];
              const bot = [proj(x0, y0, 0), proj(x1, y0, 0), proj(x1, y1, 0), proj(x0, y1, 0)];

              // Front-facing side panels
              const drawPoly = (pts: [number, number][], fill: string, stroke: string) => {
                ctx.beginPath();
                pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
                ctx.closePath();
                ctx.fillStyle = fill;
                ctx.fill();
                ctx.strokeStyle = stroke;
                ctx.lineWidth = 0.9;
                ctx.stroke();
              };

              drawPoly([top[1], top[2], bot[2], bot[1]], 'rgba(56, 189, 248, 0.22)', theme.f1);
              drawPoly([top[2], top[3], bot[3], bot[2]], 'rgba(56, 189, 248, 0.14)', theme.f1);
              drawPoly(top, 'rgba(52, 211, 153, 0.34)', theme.f3);
            });
          }}
        />
      }
      controls={
        <div className="space-y-3">
          <Segmented
            value={surface}
            onChange={setSurface}
            options={[
              { value: 'paraboloid', label: 'Paraboloid' },
              { value: 'pelana', label: 'Pelana' },
              { value: 'gelombang', label: 'Gelombang' },
            ]}
          />
          <div className="space-y-1">
            <Slider id="dbl-n" label="Resolusi Grid N×N" value={gridN} min={2} max={10} step={1} onChange={setGridN} />
            <Slider id="dbl-a" label="Batas Daerah [0, a]²" value={sideA} min={1.0} max={2.6} step={0.2} onChange={setSideA} formatValue={(v) => fmt(v, 1)} />
            <Slider id="dbl-yaw" label="Sudut Putar Kamera" value={yawDeg} min={-45} max={75} step={5} unit="°" onChange={setYawDeg} />
          </div>
        </div>
      }
      readouts={[
        { label: `Volume Riemann (${gridN}×${gridN})`, value: `${fmt(calc.riemannVol, 3)} satuan³`, tone: 'accent' },
        { label: 'Volume Referensi Halus', value: `${fmt(calc.exactVol, 3)} satuan³`, tone: 'success' },
        { label: 'Galat Relatif Diskretisasi', value: `${fmt(calc.relErr, 2)}%` },
        { label: 'Luas Elemen dA = Δx·Δy', value: `${fmt(calc.dx * calc.dx, 4)} satuan²` },
      ]}
    />
  );
}

// ============================================================================
// 6. KALKULUS (Kuliah): Persamaan Diferensial Biasa (ODE) Orde-2
// ============================================================================
export function PersamaanDiferensialOrde2() {
  const [bCoef, setBCoef] = useState(1.2);
  const [cCoef, setCCoef] = useState(4.0);
  const [fAmp, setFAmp] = useState(0.0);
  const [omega, setOmega] = useState(2.0);
  const [y0, setY0] = useState(2.5);

  const calc = useMemo(() => {
    const a = 1;
    const disc = bCoef * bCoef - 4 * a * cCoef;
    const wn = Math.sqrt(Math.max(0.001, cCoef / a));
    const zeta = bCoef / (2 * Math.sqrt(a * Math.max(0.001, cCoef)));

    let regime = 'Teredam Kritis (ζ = 1)';
    if (disc > 0.05) regime = '2 Akar Real (Overdamped, ζ > 1)';
    else if (disc < -0.05) regime = 'Kompleks Konjugat (Underdamped, ζ < 1)';

    // RK4 integration over t in [0, 10]
    const dt = 0.025;
    const steps = 400;
    const ts: number[] = [];
    const ys: number[] = [];
    let y = y0;
    let v = 0;

    for (let i = 0; i <= steps; i++) {
      const t = i * dt;
      ts.push(t);
      ys.push(y);

      const acc = (tt: number, yy: number, vv: number) =>
        (fAmp * Math.cos(omega * tt) - bCoef * vv - cCoef * yy) / a;

      const k1y = v;
      const k1v = acc(t, y, v);
      const k2y = v + 0.5 * dt * k1v;
      const k2v = acc(t + 0.5 * dt, y + 0.5 * dt * k1y, k2y);
      const k3y = v + 0.5 * dt * k2v;
      const k3v = acc(t + 0.5 * dt, y + 0.5 * dt * k2y, k3y);
      const k4y = v + dt * k3v;
      const k4v = acc(t + dt, y + dt * k3y, k4y);

      y += (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
      v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    }

    const rootsDesc =
      disc >= 0
        ? `r₁=${fmt((-bCoef + Math.sqrt(disc)) / 2, 2)}, r₂=${fmt((-bCoef - Math.sqrt(disc)) / 2, 2)}`
        : `r = ${fmt(-bCoef / 2, 2)} ± ${fmt(Math.sqrt(-disc) / 2, 2)}i`;

    return { ts, ys, disc, wn, zeta, regime, rootsDesc };
  }, [bCoef, cCoef, fAmp, omega, y0]);

  return (
    <LabShell
      equation={`y″ + ${fmt(bCoef, 1)}y′ + ${fmt(cCoef, 1)}y = ${fAmp > 0 ? `${fmt(fAmp, 1)}cos(${fmt(omega, 1)}t)` : '0'}`}
      onReset={() => {
        setBCoef(1.2);
        setCCoef(4.0);
        setFAmp(0.0);
        setOmega(2.0);
        setY0(2.5);
      }}
      legend={[
        { label: 'Solusi ODE y(t) [RK4]', colorVar: '--cv-f1' },
        { label: 'Selubung Peluruhan Eksponensial', colorVar: '--cv-f2', dashed: true },
      ]}
      stage={
        <Graph
          height={340}
          testId="lab-graph-ode-orde2"
          view={{ x: [0, 10], y: [-4, 4] }}
          draw={(g) => {
            // Envelope for underdamped free response
            if (fAmp === 0 && calc.disc < 0) {
              g.curve((t) => (t >= 0 ? y0 * Math.exp(-0.5 * bCoef * t) : NaN), g.col('f2'), 1.3, [4, 4]);
              g.curve((t) => (t >= 0 ? -y0 * Math.exp(-0.5 * bCoef * t) : NaN), g.col('f2'), 1.3, [4, 4]);
            }

            // Plot polyline from RK4 samples
            for (let i = 0; i < calc.ts.length - 1; i++) {
              g.line(calc.ts[i], calc.ys[i], calc.ts[i + 1], calc.ys[i + 1], g.col('f1'), 2.5);
            }
            g.dot(0, y0, g.col('f3'), 6);
            g.label(0, y0, `y(0)=${fmt(y0, 1)}`, g.col('f3'), 8, -8);
          }}
        />
      }
      controls={
        <div className="space-y-1.5">
          <Slider id="ode2-b" label="Koefisien Redaman b" value={bCoef} min={0} max={8} step={0.2} onChange={setBCoef} formatValue={(v) => fmt(v, 1)} />
          <Slider id="ode2-c" label="Kekakuan / Konstanta c" value={cCoef} min={0.5} max={12} step={0.5} onChange={setCCoef} formatValue={(v) => fmt(v, 1)} />
          <Slider id="ode2-y0" label="Simpangan Awal y(0)" value={y0} min={0.5} max={3.5} step={0.5} onChange={setY0} formatValue={(v) => fmt(v, 1)} />
          <Slider id="ode2-f" label="Gaya Paksa F₀" value={fAmp} min={0} max={4} step={0.5} onChange={setFAmp} formatValue={(v) => fmt(v, 1)} />
          {fAmp > 0 && (
            <Slider id="ode2-w" label="Frekuensi Paksa ω" value={omega} min={0.5} max={5.0} step={0.1} unit="rad/s" onChange={setOmega} formatValue={(v) => fmt(v, 1)} />
          )}
        </div>
      }
      readouts={[
        { label: 'Rezim Akar Karakteristik', value: calc.regime, tone: calc.disc < 0 ? 'accent' : 'success' },
        { label: 'Akar Persamaan ar²+br+c=0', value: calc.rootsDesc },
        { label: 'Rasio Redaman ζ & ωₙ', value: `ζ = ${fmt(calc.zeta, 2)}  ·  ωₙ = ${fmt(calc.wn, 2)} rad/s`, tone: 'accent' },
        { label: 'Kondisi Resonansi', value: fAmp > 0 && Math.abs(omega - calc.wn) < 0.35 ? 'Mendekati Resonansi!' : 'Normal', tone: fAmp > 0 && Math.abs(omega - calc.wn) < 0.35 ? 'warning' : 'default' },
      ]}
    />
  );
}

// ============================================================================
// 7. KALKULUS (Kuliah): Transformasi Fourier & Dualitas Waktu–Frekuensi
// ============================================================================
export function TransformasiFourierFft() {
  const [signal, setSignal] = useState<'dualtone' | 'rect' | 'gaussian'>('rect');
  const [widthParam, setWidthParam] = useState(1.2); // tau for pulse OR f1 for dualtone
  const [freq2, setFreq2] = useState(3.0);

  return (
    <LabShell
      equation={
        signal === 'rect'
          ? `x(t) = rect(t/${fmt(widthParam, 1)})   ↔   X(f) = ${fmt(widthParam, 1)}·sinc(π·${fmt(widthParam, 1)}·f)`
          : signal === 'gaussian'
            ? `x(t) = exp(−t²/(2σ²))   ↔   |X(f)| ∝ exp(−2π²σ²f²)`
            : `x(t) = cos(2π·${fmt(widthParam, 1)}t) + 0,6cos(2π·${fmt(freq2, 1)}t)`
      }
      onReset={() => {
        setSignal('rect');
        setWidthParam(1.2);
        setFreq2(3.0);
      }}
      legend={[
        { label: 'Domain Waktu x(t)', colorVar: '--cv-f1' },
        { label: 'Spektrum Frekuensi |X(f)|', colorVar: '--cv-f2' },
      ]}
      stage={
        <SimCanvas
          height={340}
          testId="lab-canvas-fourier-fft"
          draw={(ctx, w, h, theme) => {
            const padX = 44;
            const plotW = w - padX - 24;
            const topMidY = 86;
            const botBaseY = h - 38;
            const botH = 112;

            // Section labels
            ctx.fillStyle = theme.ink;
            ctx.font = '700 11px "JetBrains Mono", monospace';
            ctx.fillText('1. Domain Waktu x(t)', padX, 22);
            ctx.fillText('2. Domain Frekuensi |X(f)|  [Dualitas: Pulsa Sempit ↔ Spektrum Lebar]', padX, 178);

            // Time axis
            ctx.strokeStyle = theme.axis;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(padX, topMidY);
            ctx.lineTo(padX + plotW, topMidY);
            ctx.moveTo(padX + plotW / 2, 32);
            ctx.lineTo(padX + plotW / 2, 140);
            ctx.stroke();

            // Plot x(t) for t in [-3, 3]
            ctx.strokeStyle = theme.f1;
            ctx.lineWidth = 2.3;
            ctx.beginPath();
            const N = 220;
            for (let i = 0; i <= N; i++) {
              const t = -3 + (i / N) * 6;
              let xt = 0;
              if (signal === 'rect') {
                xt = Math.abs(t) <= widthParam * 0.5 ? 1 : 0;
              } else if (signal === 'gaussian') {
                const sig = Math.max(0.2, widthParam * 0.45);
                xt = Math.exp(-(t * t) / (2 * sig * sig));
              } else {
                xt = 0.65 * Math.cos(2 * Math.PI * widthParam * t * 0.45) + 0.45 * Math.cos(2 * Math.PI * freq2 * t * 0.45);
              }
              const px = padX + (i / N) * plotW;
              const py = topMidY - xt * 46;
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();

            // Frequency axis f in [-5, 5] Hz
            ctx.strokeStyle = theme.axis;
            ctx.beginPath();
            ctx.moveTo(padX, botBaseY);
            ctx.lineTo(padX + plotW, botBaseY);
            ctx.moveTo(padX + plotW / 2, botBaseY - botH);
            ctx.lineTo(padX + plotW / 2, botBaseY);
            ctx.stroke();

            if (signal === 'dualtone') {
              const spikes = [
                { f: -widthParam, mag: 0.65 },
                { f: widthParam, mag: 0.65 },
                { f: -freq2, mag: 0.45 },
                { f: freq2, mag: 0.45 },
              ];
              spikes.forEach((sp) => {
                const px = padX + ((sp.f + 5) / 10) * plotW;
                const py = botBaseY - sp.mag * (botH - 12);
                ctx.strokeStyle = theme.f2;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(px, botBaseY);
                ctx.lineTo(px, py);
                ctx.stroke();
                ctx.fillStyle = theme.f2;
                ctx.beginPath();
                ctx.arc(px, py, 4.5, 0, Math.PI * 2);
                ctx.fill();
              });
            } else {
              ctx.strokeStyle = theme.f2;
              ctx.lineWidth = 2.3;
              ctx.beginPath();
              for (let i = 0; i <= N; i++) {
                const f = -5 + (i / N) * 10;
                let mag = 0;
                if (signal === 'rect') {
                  const arg = Math.PI * f * widthParam;
                  mag = Math.abs(arg) < 1e-4 ? 1 : Math.abs(Math.sin(arg) / arg);
                } else {
                  const sig = Math.max(0.2, widthParam * 0.45);
                  mag = Math.exp(-2 * Math.PI * Math.PI * sig * sig * (f * 0.35) * (f * 0.35));
                }
                const px = padX + (i / N) * plotW;
                const py = botBaseY - mag * (botH - 16);
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.stroke();
            }

            ctx.fillStyle = theme.muted;
            ctx.font = '10px "JetBrains Mono", monospace';
            ctx.fillText('−5 Hz', padX, botBaseY + 15);
            ctx.fillText('0 Hz', padX + plotW / 2 - 12, botBaseY + 15);
            ctx.fillText('+5 Hz', padX + plotW - 32, botBaseY + 15);
          }}
        />
      }
      controls={
        <div className="space-y-3">
          <Segmented
            value={signal}
            onChange={setSignal}
            options={[
              { value: 'rect', label: 'Pulsa Persegi ↔ Sinc' },
              { value: 'gaussian', label: 'Gaussian' },
              { value: 'dualtone', label: 'Dual-Tone' },
            ]}
          />
          <div className="space-y-1.5">
            <Slider
              id="fft-p1"
              label={signal === 'dualtone' ? 'Frekuensi f₁' : 'Lebar Pulsa τ'}
              value={widthParam}
              min={0.4}
              max={3.5}
              step={0.1}
              unit={signal === 'dualtone' ? 'Hz' : 's'}
              onChange={setWidthParam}
              formatValue={(v) => fmt(v, 1)}
            />
            {signal === 'dualtone' && (
              <Slider id="fft-p2" label="Frekuensi f₂" value={freq2} min={1.0} max={4.5} step={0.2} unit="Hz" onChange={setFreq2} formatValue={(v) => fmt(v, 1)} />
            )}
          </div>
        </div>
      }
      readouts={
        signal === 'rect'
          ? [
              { label: 'Lebar Pulsa Waktu τ', value: `${fmt(widthParam, 2)} s`, tone: 'accent' },
              { label: 'Nol Pertama Sinc f = 1/τ', value: `${fmt(1 / widthParam, 2)} Hz`, tone: 'success' },
              { label: 'Lebar Lobe Utama (2/τ)', value: `${fmt(2 / widthParam, 2)} Hz` },
              { label: 'Produk Waktu × Lebar Pita', value: 'τ · Δf = 1 (Konstan)' },
            ]
          : signal === 'gaussian'
            ? [
                { label: 'Simpangan Waktu σ_t', value: `${fmt(widthParam * 0.45, 2)} s`, tone: 'accent' },
                { label: 'Lebar Spektrum σ_f = 1/(2πσ_t)', value: `${fmt(1 / (2 * Math.PI * widthParam * 0.45), 2)} Hz`, tone: 'success' },
                { label: 'Bentuk Transformasi', value: 'Gaussian tetap Gaussian' },
                { label: 'Batas Heisenberg', value: 'σ_t · σ_f = 1/(2π) (Minimum)' },
              ]
            : [
                { label: 'Frekuensi Dominan f₁', value: `${fmt(widthParam, 1)} Hz`, tone: 'accent' },
                { label: 'Frekuensi Sekunder f₂', value: `${fmt(freq2, 1)} Hz`, tone: 'success' },
                { label: 'Puncak Spektrum |X(f)|', value: `±${fmt(widthParam, 1)} Hz & ±${fmt(freq2, 1)} Hz` },
                { label: 'Bandwidth Sinyal', value: `${fmt(Math.max(widthParam, freq2), 1)} Hz` },
              ]
      }
    />
  );
}

// ============================================================================
// 8. GEOMETRI (Kuliah Aljabar Linear): Gram–Schmidt & Proyeksi Ortogonal
// ============================================================================
export function RuangVektorOrthogonality() {
  const [ux, setUx] = useState(3.0);
  const [uy, setUy] = useState(1.0);
  const [wx, setWx] = useState(1.5);
  const [wy, setWy] = useState(3.0);

  const calc = useMemo(() => {
    const uDotU = ux * ux + uy * uy;
    const wDotU = wx * ux + wy * uy;
    const scalarProj = uDotU > 1e-6 ? wDotU / uDotU : 0;

    // Orthogonal projection vector p = proj_u(w)
    const px = scalarProj * ux;
    const py = scalarProj * uy;

    // Orthogonal residual v2 = w - proj_u(w)
    const vx = wx - px;
    const vy = wy - py;

    const uMag = Math.hypot(ux, uy);
    const vMag = Math.hypot(vx, vy);
    const angleDeg = uMag > 1e-4 && Math.hypot(wx, wy) > 1e-4
      ? (Math.acos(Math.max(-1, Math.min(1, wDotU / (uMag * Math.hypot(wx, wy))))) * 180) / Math.PI
      : 0;

    return { px, py, vx, vy, uMag, vMag, scalarProj, wDotU, angleDeg };
  }, [ux, uy, wx, wy]);

  return (
    <LabShell
      equation={`proj_u(w) = [(w·u)/(u·u)] u = ⟨${fmt(calc.px, 2)}, ${fmt(calc.py, 2)}⟩   ·   v₂ ⊥ u`}
      onReset={() => {
        setUx(3.0);
        setUy(1.0);
        setWx(1.5);
        setWy(3.0);
      }}
      legend={[
        { label: 'Basis Pertama u₁', colorVar: '--cv-f1' },
        { label: 'Vektor Asal w', colorVar: '--cv-tan' },
        { label: 'Proyeksi p = proj_u(w)', colorVar: '--cv-f3' },
        { label: 'Komponen Ortogonal v₂ = w − p', colorVar: '--cv-f2' },
      ]}
      stage={
        <Graph
          height={340}
          testId="lab-graph-orthogonality"
          view={{ x: [-4.5, 4.5], y: [-4.5, 4.5] }}
          draw={(g) => {
            // Span line along u
            if (calc.uMag > 0.05) {
              const s = 6 / calc.uMag;
              g.line(-ux * s, -uy * s, ux * s, uy * s, g.col('f1'), 1, [5, 5]);
            }

            // Vectors
            g.arrow(0, 0, ux, uy, g.col('f1'), 2.6);
            g.label(ux, uy, 'u₁', g.col('f1'), 6, -6);
            g.arrow(0, 0, wx, wy, g.col('tan'), 2.3);
            g.label(wx, wy, 'w', g.col('tan'), 6, -6);
            g.arrow(0, 0, calc.px, calc.py, g.col('f3'), 2.8);
            g.label(calc.px, calc.py, 'proj', g.col('f3'), 6, 10);
            g.arrow(0, 0, calc.vx, calc.vy, g.col('f2'), 2.4);
            g.label(calc.vx, calc.vy, 'v₂⊥u₁', g.col('f2'), 6, -6);

            // Residual segment from proj to w (dashed)
            g.line(calc.px, calc.py, wx, wy, g.col('f2'), 1.8, [4, 4]);
          }}
        />
      }
      controls={
        <div className="space-y-1.5">
          <Slider id="ort-ux" label="Komponen u₁ₓ" value={ux} min={-3.5} max={3.5} step={0.5} onChange={setUx} formatValue={(v) => fmt(v, 1)} />
          <Slider id="ort-uy" label="Komponen u₁ᵧ" value={uy} min={-3.5} max={3.5} step={0.5} onChange={setUy} formatValue={(v) => fmt(v, 1)} />
          <Slider id="ort-wx" label="Komponen wₓ" value={wx} min={-3.5} max={3.5} step={0.5} onChange={setWx} formatValue={(v) => fmt(v, 1)} />
          <Slider id="ort-wy" label="Komponen wᵧ" value={wy} min={-3.5} max={3.5} step={0.5} onChange={setWy} formatValue={(v) => fmt(v, 1)} />
        </div>
      }
      readouts={[
        { label: 'Vektor Proyeksi p = proj_u(w)', value: `⟨${fmt(calc.px, 2)}, ${fmt(calc.py, 2)}⟩`, tone: 'success' },
        { label: 'Basis Ortogonal v₂ = w − p', value: `⟨${fmt(calc.vx, 2)}, ${fmt(calc.vy, 2)}⟩`, tone: 'accent' },
        { label: 'Cek Ortogonalitas (u₁ · v₂)', value: `${fmt(ux * calc.vx + uy * calc.vy, 4)} (≈ 0)` },
        { label: 'Sudut Awal (u₁, w) & Jarak Galat', value: `${fmt(calc.angleDeg, 1)}°  ·  ‖v₂‖=${fmt(calc.vMag, 2)}` },
      ]}
    />
  );
}
