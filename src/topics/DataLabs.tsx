import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import Graph from '../components/Graph';
import { LabShell, Slider } from '../components/LabUI';
import { fmt } from '../lib/graph';

const DATA_PRESETS: { label: string; raw: string }[] = [
  { label: 'Simetris', raw: '4, 6, 7, 7, 8, 8, 8, 9, 10, 12' },
  { label: 'Pencilan Tinggi', raw: '4, 5, 5, 6, 6, 7, 7, 8, 22' },
  { label: 'Nilai Ujian', raw: '60, 65, 70, 75, 75, 80, 85, 85, 90, 95' },
];

export function Statistika() {
  const [raw, setRaw] = useState(DATA_PRESETS[0].raw);

  const nums = useMemo(
    () =>
      raw
        .split(/[\s,;]+/)
        .map(Number)
        .filter((n) => Number.isFinite(n))
        .sort((a, b) => a - b),
    [raw]
  );

  const n = nums.length;
  const mean = n ? nums.reduce((a, b) => a + b, 0) / n : 0;
  const median = !n
    ? 0
    : n % 2 === 1
      ? nums[(n - 1) / 2]
      : (nums[n / 2 - 1] + nums[n / 2]) / 2;
  const variance = n ? nums.reduce((a, x) => a + (x - mean) ** 2, 0) / n : 0;
  const std = Math.sqrt(variance);

  const freqMap = new Map<number, number>();
  nums.forEach((v) => freqMap.set(v, (freqMap.get(v) || 0) + 1));
  const maxFreq = Math.max(2, ...Array.from(freqMap.values()));

  let modeLabel = '—';
  if (n) {
    const topFreq = Math.max(...Array.from(freqMap.values()));
    if (topFreq > 1) {
      modeLabel = Array.from(freqMap.entries())
        .filter(([, c]) => c === topFreq)
        .map(([v]) => fmt(v))
        .join(', ');
    } else {
      modeLabel = 'Tidak ada';
    }
  }

  const minX = n ? Math.min(...nums) - 1.5 : 0;
  const maxX = n ? Math.max(...nums) + 1.5 : 15;

  return (
    <LabShell
      equation={`n = ${n} data  ·  x̄ = ${fmt(mean)}  ·  Me = ${fmt(median)}`}
      onReset={() => setRaw(DATA_PRESETS[0].raw)}
      legend={[
        { label: 'Frekuensi nilai', colorVar: '--cv-f1' },
        { label: 'Rata-rata (x̄)', colorVar: '--cv-f2', dashed: true },
        { label: 'Median (Me)', colorVar: '--cv-f3', dashed: true },
      ]}
      stage={
        <Graph
          testId="lab-graph-statistika"
          view={{ x: [minX, maxX], y: [0, maxFreq + 1.2] }}
          draw={(g) => {
            const barW = Math.max(0.25, (maxX - minX) / 36);
            freqMap.forEach((count, val) => {
              g.poly(
                [
                  [val - barW, 0],
                  [val + barW, 0],
                  [val + barW, count],
                  [val - barW, count],
                ],
                g.col('area'),
                g.col('f1'),
                1.8
              );
            });
            if (n) {
              g.line(mean, 0, mean, maxFreq + 0.8, g.col('f2'), 2.2, [5, 4]);
              g.label(mean, maxFreq + 0.5, `x̄=${fmt(mean)}`, g.col('f2'), 4, 0);
              g.line(median, 0, median, maxFreq + 0.3, g.col('f3'), 2.2, [3, 3]);
              g.label(median, maxFreq + 0.1, `Me=${fmt(median)}`, g.col('f3'), 4, 14);
            }
          }}
        />
      }
      controls={
        <div className="space-y-3">
          <div>
            <label htmlFor="stat-input" className="block text-xs font-medium text-[var(--muted)] mb-1.5">
              Daftar bilangan (pisahkan dengan koma atau spasi)
            </label>
            <textarea
              id="stat-input"
              rows={2}
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {DATA_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setRaw(p.raw)}
                className="rounded-lg border border-[var(--border)] px-2.5 py-1 text-xs font-medium text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      }
      readouts={[
        { label: 'Rata-rata (x̄)', value: fmt(mean), tone: 'warning' },
        { label: 'Median (Me)', value: fmt(median), tone: 'success' },
        { label: 'Modus', value: modeLabel },
        { label: 'Simpangan Baku (σ)', value: fmt(std, 3), tone: 'accent' },
      ]}
    />
  );
}

function comb(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - k + i)) / i;
  }
  return res;
}

export function Peluang() {
  const [n, setN] = useState(10);
  const [p, setP] = useState(0.5);
  const [kTarget, setKTarget] = useState(5);

  const clampedK = Math.min(kTarget, n);
  const probs = Array.from({ length: n + 1 }, (_, k) => comb(n, k) * p ** k * (1 - p) ** (n - k));
  const maxP = Math.max(0.25, ...probs) * 1.18;
  const pExact = probs[clampedK] ?? 0;
  const pCum = probs.slice(0, clampedK + 1).reduce((a, b) => a + b, 0);

  return (
    <LabShell
      equation={`X ~ Binomial(n = ${n}, p = ${fmt(p)})`}
      onReset={() => {
        setN(10);
        setP(0.5);
        setKTarget(5);
      }}
      legend={[
        { label: 'Wilayah kumulatif X ≤ k', colorVar: '--cv-f3' },
        { label: 'P(X = i) lainnya', colorVar: '--cv-f1' },
      ]}
      stage={
        <Graph
          testId="lab-graph-peluang"
          view={{ x: [-0.8, n + 0.8], y: [0, maxP] }}
          draw={(g) => {
            probs.forEach((prob, k) => {
              const isCum = k <= clampedK;
              g.poly(
                [
                  [k - 0.34, 0],
                  [k + 0.34, 0],
                  [k + 0.34, prob],
                  [k - 0.34, prob],
                ],
                isCum ? g.col('area2') : g.col('area'),
                isCum ? g.col('f3') : g.col('f1'),
                k === clampedK ? 2.6 : 1.5
              );
            });
            g.line(n * p, 0, n * p, maxP * 0.92, g.col('tan'), 1.8, [4, 4]);
          }}
        />
      }
      controls={
        <>
          <Slider id="n" label="Percobaan n" value={n} min={2} max={20} step={1} onChange={setN} />
          <Slider id="p" label="Peluang p" value={p} min={0.05} max={0.95} step={0.05} onChange={setP} />
          <Slider id="k" label="Batas k" value={clampedK} min={0} max={n} step={1} onChange={setKTarget} />
        </>
      }
      readouts={[
        { label: `P(X = ${clampedK})`, value: `${fmt(pExact * 100, 2)}%`, tone: 'accent' },
        { label: `Kumulatif P(X ≤ ${clampedK})`, value: `${fmt(pCum * 100, 2)}%`, tone: 'success' },
        { label: 'Nilai Harapan (np)', value: fmt(n * p) },
        { label: 'Simpangan Baku σ', value: fmt(Math.sqrt(n * p * (1 - p)), 3) },
      ]}
    />
  );
}

const DEFAULT_SCATTER: [number, number][] = [
  [-4, -2.5],
  [-2.5, -1.2],
  [-1, 0.2],
  [0.5, 1.1],
  [2, 2.3],
  [3.5, 3.0],
  [4.8, 4.4],
];

export function Regresi() {
  const [pts, setPts] = useState<[number, number][]>(DEFAULT_SCATTER);

  const stats = useMemo(() => {
    const n = pts.length;
    if (n < 2) return { m: 0, c: 0, r: 0, r2: 0, rmse: 0 };
    const mx = pts.reduce((s, p) => s + p[0], 0) / n;
    const my = pts.reduce((s, p) => s + p[1], 0) / n;
    let num = 0;
    let dx2 = 0;
    let dy2 = 0;
    for (const [x, y] of pts) {
      num += (x - mx) * (y - my);
      dx2 += (x - mx) ** 2;
      dy2 += (y - my) ** 2;
    }
    const m = dx2 > 1e-9 ? num / dx2 : 0;
    const c = my - m * mx;
    const r = dx2 > 1e-9 && dy2 > 1e-9 ? num / Math.sqrt(dx2 * dy2) : 0;
    const sse = pts.reduce((s, [x, y]) => s + (y - (m * x + c)) ** 2, 0);
    return {
      m,
      c,
      r,
      r2: r * r,
      rmse: Math.sqrt(sse / n),
    };
  }, [pts]);

  return (
    <LabShell
      equation={`ŷ = ${fmt(stats.m)}x ${stats.c >= 0 ? '+' : '−'} ${fmt(Math.abs(stats.c))}`}
      onReset={() => setPts(DEFAULT_SCATTER)}
      legend={[
        { label: 'Titik data (klik kanvas untuk tambah)', colorVar: '--cv-f1' },
        { label: 'Garis regresi ŷ = mx + c', colorVar: '--cv-f2' },
        { label: 'Residual (y − ŷ)', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <Graph
          testId="lab-graph-regresi"
          view={{ x: [-6, 6], y: [-5, 6] }}
          onClickWorld={(pt) => {
            setPts((prev) => [...prev, [Number(pt.x.toFixed(2)), Number(pt.y.toFixed(2))]]);
          }}
          draw={(g) => {
            if (pts.length >= 2) {
              g.curve((x) => stats.m * x + stats.c, g.col('f2'), 2.6);
              pts.forEach(([x, y]) => {
                g.line(x, y, x, stats.m * x + stats.c, g.col('tan'), 1.3, [3, 3]);
              });
            }
            pts.forEach(([x, y]) => {
              g.dot(x, y, g.col('f1'), 5.5);
            });
          }}
        />
      }
      stageFooter={
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={pts.length === 0}
            onClick={() => setPts((p) => p.slice(0, -1))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-2.5 py-1 text-xs font-medium text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)] disabled:opacity-40"
          >
            <RotateCcw size={12} />
            Hapus Terakhir
          </button>
          <button
            type="button"
            onClick={() => setPts([])}
            className="rounded-lg border border-[var(--border)] px-2.5 py-1 text-xs font-medium text-[var(--muted)] hover:border-[var(--danger)] hover:text-[var(--danger)]"
          >
            Kosongkan
          </button>
        </div>
      }
      controls={
        <div className="space-y-2 text-xs text-[var(--muted)]">
          <p className="leading-relaxed">
            Klik di sembarang koordinat pada kanvas sebelah kiri untuk menambahkan titik data baru dan mengamati pengaruhnya pada garis regresi serta koefisien determinasi R².
          </p>
          <div className="pt-1 font-mono text-[var(--ink)]">Jumlah titik aktif: {pts.length}</div>
        </div>
      }
      readouts={[
        { label: 'Korelasi Pearson (r)', value: fmt(stats.r, 3), tone: 'accent' },
        { label: 'Determinasi (R²)', value: `${fmt(stats.r2 * 100, 1)}%`, tone: 'success' },
        { label: 'Galat RMSE', value: fmt(stats.rmse, 3) },
        {
          label: 'Kekuatan Hubungan',
          value: Math.abs(stats.r) > 0.8 ? 'Sangat Kuat' : Math.abs(stats.r) > 0.5 ? 'Sedang' : 'Lemah',
        },
      ]}
    />
  );
}

export function DistribusiNormal() {
  const [mu, setMu] = useState(0);
  const [sigma, setSigma] = useState(1.0);
  const [boundA, setBoundA] = useState(-1.0);
  const [boundB, setBoundB] = useState(1.5);

  const low = Math.min(boundA, boundB);
  const high = Math.max(boundA, boundB);

  const pdf = (x: number) => {
    const z = (x - mu) / sigma;
    return (1 / (sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * z * z);
  };

  // Numerical Simpson integration for P(low <= X <= high)
  const steps = 120;
  const h = (high - low) / steps;
  let prob = 0;
  if (h > 0) {
    let sum = pdf(low) + pdf(high);
    for (let i = 1; i < steps; i++) {
      sum += (i % 2 === 0 ? 2 : 4) * pdf(low + i * h);
    }
    prob = Math.min(1, Math.max(0, (sum * h) / 3));
  }

  const zLow = (low - mu) / sigma;
  const zHigh = (high - mu) / sigma;

  return (
    <LabShell
      equation={`X ~ N(${fmt(mu, 1)}, ${fmt(sigma, 1)}²) · P(${fmt(low, 1)} ≤ X ≤ ${fmt(high, 1)}) = ${(prob * 100).toFixed(2)}%`}
      onReset={() => {
        setMu(0);
        setSigma(1.0);
        setBoundA(-1.0);
        setBoundB(1.5);
      }}
      legend={[
        { label: 'Kurva Kerapatan Normal f(x)', colorVar: '--cv-f1' },
        { label: 'Luas Probabilitas P(a ≤ X ≤ b)', colorVar: '--cv-area' },
        { label: 'Rata-rata μ & batas a, b', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <Graph
          testId="lab-graph-normal"
          view={{ x: [-5, 5], y: [-0.08, 0.72] }}
          draw={(g) => {
            g.shadeBetween(pdf, () => 0, low, high, g.col('area'), 120);
            g.line(mu, 0, mu, pdf(mu), g.col('f2'), 1.6, [4, 4]);
            g.line(low, 0, low, pdf(low), g.col('tan'), 1.8, [4, 4]);
            g.line(high, 0, high, pdf(high), g.col('tan'), 1.8, [4, 4]);
            g.curve(pdf, g.col('f1'), 2.8);
            g.dot(mu, pdf(mu), g.col('f2'), 5);
            g.label(mu, pdf(mu), `μ=${fmt(mu, 1)}`, g.col('f2'), 8, -8);
          }}
        />
      }
      controls={
        <>
          <Slider id="norm-mu" label="Rata-rata (μ)" value={mu} min={-2.5} max={2.5} step={0.2} onChange={setMu} />
          <Slider id="norm-sig" label="Simpangan Baku (σ)" value={sigma} min={0.6} max={2.2} step={0.1} onChange={setSigma} />
          <Slider id="norm-a" label="Batas Bawah (a)" value={boundA} min={-4.5} max={4.5} step={0.25} onChange={setBoundA} />
          <Slider id="norm-b" label="Batas Atas (b)" value={boundB} min={-4.5} max={4.5} step={0.25} onChange={setBoundB} />
        </>
      }
      readouts={[
        { label: 'Peluang P(a ≤ X ≤ b)', value: `${(prob * 100).toFixed(2)}%`, tone: 'success' },
        { label: 'Skor Baku Z (z₁ .. z₂)', value: `${fmt(zLow, 2)} .. ${fmt(zHigh, 2)}`, tone: 'accent' },
        { label: 'Puncak Kurva f(μ)', value: fmt(pdf(mu), 3) },
        { label: 'Aturan Empiris ±1σ / ±2σ', value: '68,27% / 95,45%' },
      ]}
    />
  );
}

