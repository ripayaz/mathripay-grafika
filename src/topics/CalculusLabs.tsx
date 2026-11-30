import React, { useState } from 'react';
import Graph from '../components/Graph';
import SimCanvas from '../components/SimCanvas';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import { fmt, simpsonIntegral } from '../lib/graph';

export function Limit() {
  const [delta, setDelta] = useState(0.7);
  const c = 1;
  const f = (x: number) => (Math.abs(x - 1) < 1e-5 ? NaN : (x * x - 1) / (x - 1));
  const leftX = c - delta;
  const rightX = c + delta;
  const leftY = f(leftX);
  const rightY = f(rightX);

  return (
    <LabShell
      equation="lim x→1 (x² − 1) / (x − 1) = 2"
      onReset={() => setDelta(0.7)}
      legend={[
        { label: 'f(x) = (x² − 1)/(x − 1)', colorVar: '--cv-f1' },
        { label: 'Pendekatan kiri & kanan', colorVar: '--cv-tan' },
        { label: 'Lubang diskontinu x = 1', colorVar: '--cv-f2' },
      ]}
      stage={
        <Graph
          testId="lab-graph-limit"
          view={{ x: [-2.5, 4.5], y: [-1, 5.5] }}
          draw={(g) => {
            g.line(1, -1, 1, 2, g.col('axis'), 1.3, [4, 4]);
            g.line(-2.5, 2, 1, 2, g.col('axis'), 1.3, [4, 4]);
            g.curve((x) => x + 1, g.col('f1'), 2.8);
            // Removable discontinuity hole at (1, 2)
            g.dot(1, 2, g.col('f2'), 6.5, true);

            // Approach points
            g.dot(leftX, leftY, g.col('tan'), 5.5);
            g.label(leftX, leftY, `(${fmt(leftX)}, ${fmt(leftY)})`, g.col('tan'), -80, -10);
            g.dot(rightX, rightY, g.col('f3'), 5.5);
            g.label(rightX, rightY, `(${fmt(rightX)}, ${fmt(rightY)})`, g.col('f3'), 8, 14);
          }}
        />
      }
      controls={
        <Slider
          id="delta"
          label="Jarak δ"
          value={delta}
          min={0.02}
          max={2}
          step={0.02}
          onChange={setDelta}
        />
      }
      readouts={[
        { label: `Kiri f(1 − ${fmt(delta)})`, value: fmt(leftY, 3), tone: 'warning' },
        { label: `Kanan f(1 + ${fmt(delta)})`, value: fmt(rightY, 3), tone: 'success' },
        { label: 'Nilai di x = 1', value: 'Tak terdefinisi (0/0)', tone: 'danger' },
        { label: 'Nilai Limit (L)', value: '2', tone: 'accent' },
      ]}
    />
  );
}

export function Turunan() {
  const [x0, setX0] = useState(0.8);
  const [h, setH] = useState(1.0);
  const [showSecant, setShowSecant] = useState(true);

  const f = (x: number) => 0.25 * x * x * x - 1.2 * x;
  const df = (x: number) => 0.75 * x * x - 1.2;

  const y0 = f(x0);
  const slope = df(x0);
  const secSlope = (f(x0 + h) - y0) / h;

  return (
    <LabShell
      equation={`f(x) = 0,25x³ − 1,2x  ·  f′(${fmt(x0)}) = ${fmt(slope)}`}
      onReset={() => {
        setX0(0.8);
        setH(1.0);
        setShowSecant(true);
      }}
      legend={[
        { label: 'f(x)', colorVar: '--cv-f1' },
        { label: 'f′(x) turunan', colorVar: '--cv-f2', dashed: true },
        { label: 'Garis singgung', colorVar: '--cv-tan' },
        ...(showSecant ? [{ label: 'Garis sekan (h)', colorVar: '--cv-f3' }] : []),
      ]}
      stage={
        <Graph
          testId="lab-graph-turunan"
          view={{ x: [-4.5, 4.5], y: [-4, 4] }}
          draw={(g) => {
            g.curve(df, g.col('f2'), 1.8, [5, 4]);
            g.curve(f, g.col('f1'), 2.8);
            // Tangent line
            g.line(x0 - 2.8, y0 - 2.8 * slope, x0 + 2.8, y0 + 2.8 * slope, g.col('tan'), 2.4);
            if (showSecant) {
              const x1 = x0 + h;
              const y1 = f(x1);
              g.line(x0 - 2, y0 - 2 * secSlope, x1 + 2, y1 + 2 * secSlope, g.col('f3'), 1.8);
              g.dot(x1, y1, g.col('f3'), 5);
            }
            g.dot(x0, y0, g.col('tan'), 6);
            g.dot(x0, slope, g.col('f2'), 4.5);
          }}
        />
      }
      controls={
        <>
          <Slider id="x0" label="Titik x₀" value={x0} min={-3.5} max={3.5} step={0.1} onChange={setX0} />
          <Slider id="h" label="Selisih h" value={h} min={0.05} max={2.5} step={0.05} onChange={setH} />
          <label className="mt-2 flex items-center gap-2.5 pt-2 text-xs font-medium text-[var(--muted)] cursor-pointer">
            <input
              type="checkbox"
              checked={showSecant}
              onChange={(e) => setShowSecant(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            Tampilkan garis sekan antara x₀ dan x₀ + h
          </label>
        </>
      }
      readouts={[
        { label: 'Kemiringan Singgung f′(x₀)', value: fmt(slope, 3), tone: 'accent' },
        { label: 'Kemiringan Sekan', value: fmt(secSlope, 3), tone: 'success' },
        { label: 'Koordinat Titik', value: `(${fmt(x0)}, ${fmt(y0)})` },
        { label: 'Keadaan Garis', value: Math.abs(slope) < 0.08 ? 'Mendatar (Stasioner)' : slope > 0 ? 'Fungsi Naik' : 'Fungsi Turun' },
      ]}
    />
  );
}

export function Integral() {
  const [b, setB] = useState(3);
  const [n, setN] = useState(6);
  const [method, setMethod] = useState<'left' | 'mid' | 'right' | 'trap'>('mid');

  const a = 0;
  const f = (x: number) => 0.35 * x * x + 0.4;
  const exact = (0.35 / 3) * (b ** 3 - a ** 3) + 0.4 * (b - a);

  const dx = (b - a) / n;
  let approx = 0;
  for (let i = 0; i < n; i++) {
    const xL = a + i * dx;
    const xR = xL + dx;
    if (method === 'left') approx += f(xL) * dx;
    else if (method === 'right') approx += f(xR) * dx;
    else if (method === 'mid') approx += f((xL + xR) / 2) * dx;
    else approx += ((f(xL) + f(xR)) / 2) * dx;
  }

  return (
    <LabShell
      equation={`∫₀^${fmt(b)} (0,35x² + 0,4) dx`}
      onReset={() => {
        setB(3);
        setN(6);
        setMethod('mid');
      }}
      legend={[
        { label: 'f(x) = 0,35x² + 0,4', colorVar: '--cv-f1' },
        { label: 'Pias aproksimasi', colorVar: '--cv-f3' },
      ]}
      stage={
        <Graph
          testId="lab-graph-integral"
          view={{ x: [-0.8, 5], y: [-0.5, 5.5] }}
          draw={(g) => {
            for (let i = 0; i < n; i++) {
              const xL = a + i * dx;
              const xR = xL + dx;
              if (method === 'trap') {
                g.poly(
                  [
                    [xL, 0],
                    [xR, 0],
                    [xR, f(xR)],
                    [xL, f(xL)],
                  ],
                  g.col('area2'),
                  g.col('f3'),
                  1.4
                );
              } else {
                const sampleX = method === 'left' ? xL : method === 'right' ? xR : (xL + xR) / 2;
                const hRect = f(sampleX);
                g.poly(
                  [
                    [xL, 0],
                    [xR, 0],
                    [xR, hRect],
                    [xL, hRect],
                  ],
                  g.col('area2'),
                  g.col('f3'),
                  1.4
                );
              }
            }
            g.curve(f, g.col('f1'), 2.8);
            g.dot(b, f(b), g.col('tan'), 5.5);
          }}
        />
      }
      controls={
        <>
          <div className="pb-2">
            <Segmented
              value={method}
              onChange={setMethod}
              options={[
                { value: 'left', label: 'Kiri' },
                { value: 'mid', label: 'Tengah' },
                { value: 'right', label: 'Kanan' },
                { value: 'trap', label: 'Trapesium' },
              ]}
            />
          </div>
          <Slider id="b" label="Batas atas b" value={b} min={1} max={4.2} step={0.2} onChange={setB} />
          <Slider id="n" label="Jumlah pias n" value={n} min={2} max={32} step={1} onChange={setN} />
        </>
      }
      readouts={[
        { label: 'Luas Aproksimasi', value: fmt(approx, 4), tone: 'success' },
        { label: 'Luas Eksak (Analitik)', value: fmt(exact, 4), tone: 'accent' },
        { label: 'Galat |Δ|', value: fmt(Math.abs(exact - approx), 4), tone: Math.abs(exact - approx) < 0.05 ? 'success' : 'warning' },
        { label: 'Lebar pias Δx', value: fmt(dx, 3) },
      ]}
    />
  );
}

export function Maksmin() {
  const [mode, setMode] = useState<'polinom' | 'interval' | 'optimasi'>('polinom');
  const [a, setA] = useState(0.3);
  const [b, setB] = useState(0);
  const [c, setC] = useState(-1.8);
  const [xLeft, setXLeft] = useState(0);
  const [xRight, setXRight] = useState(6);
  const [unitPrice, setUnitPrice] = useState(150);

  const safeA = Math.abs(a) < 0.05 ? 0.05 : a;
  const f = (x: number) => safeA * x * x * x + b * x * x + c * x;
  const df = (x: number) => 3 * safeA * x * x + 2 * b * x + c;
  const d2f = (x: number) => 6 * safeA * x + 2 * b;

  const disc = 4 * b * b - 12 * safeA * c;
  const crit: number[] =
    disc >= 0
      ? [
          (-2 * b - Math.sqrt(disc)) / (6 * safeA),
          (-2 * b + Math.sqrt(disc)) / (6 * safeA),
        ]
      : [];
  const xInf = -b / (3 * safeA);

  // Mode Interval Tertutup [xLeft, xRight] untuk f_int(x) = x^3 - 6x^2 - 15x + 20 (dari Materi 7 PDF)
  const fInt = (x: number) => x * x * x - 6 * x * x - 15 * x + 20;
  const intCandidates = [xLeft, xRight, ...[-1, 5].filter((xc) => xc > xLeft && xc < xRight)];
  const intEval = intCandidates.map((x) => ({ x, y: fInt(x) }));
  const intMax = intEval.reduce((best, cur) => (cur.y > best.y ? cur : best), intEval[0]);
  const intMin = intEval.reduce((best, cur) => (cur.y < best.y ? cur : best), intEval[0]);

  // Mode Optimasi Keuntungan Industri Stamping: R(x)=unitPrice*x, C(x)=x^2 + 30x + 50 => K(x) = -x^2 + (unitPrice-30)x - 50
  const kLin = unitPrice - 30;
  const revFn = (x: number) => unitPrice * x;
  const costFn = (x: number) => x * x + 30 * x + 50;
  const profitFn = (x: number) => revFn(x) - costFn(x);
  const xOpt = Math.max(0, kLin / 2);
  const kOpt = profitFn(xOpt);

  return (
    <LabShell
      equation={
        mode === 'polinom'
          ? `f(x) = ${fmt(safeA)}x³ + ${fmt(b)}x² ${c >= 0 ? '+' : '−'} ${fmt(Math.abs(c))}x`
          : mode === 'interval'
            ? `f(x) = x³ − 6x² − 15x + 20 pada [${fmt(xLeft, 1)}, ${fmt(xRight, 1)}] · Maks = ${fmt(intMax.y, 1)}, Min = ${fmt(intMin.y, 1)}`
            : `K(x) = R(x) − C(x) = −x² + ${kLin}x − 50 · Produksi Optimal x* = ${fmt(xOpt, 1)} unit (K* = ${fmt(kOpt, 0)} jt)`
      }
      onReset={() => {
        setMode('polinom');
        setA(0.3);
        setB(0);
        setC(-1.8);
        setXLeft(0);
        setXRight(6);
        setUnitPrice(150);
      }}
      legend={
        mode === 'polinom'
          ? [
              { label: 'f(x)', colorVar: '--cv-f1' },
              { label: 'f′(x)', colorVar: '--cv-f2', dashed: true },
              { label: 'Titik Ekstrem', colorVar: '--cv-tan' },
              { label: 'Titik Belok', colorVar: '--cv-f4' },
            ]
          : mode === 'interval'
            ? [
                { label: 'f(x) = x³ − 6x² − 15x + 20', colorVar: '--cv-f1' },
                { label: 'Titik Ujung & Stasioner dalam [a, b]', colorVar: '--cv-tan' },
              ]
            : [
                { label: 'Keuntungan K(x) = R(x) − C(x)', colorVar: '--cv-f3' },
                { label: 'Pendapatan R(x) & Biaya C(x)', colorVar: '--cv-f1', dashed: true },
                { label: 'Titik Laba Maksimum (K′=0, K″<0)', colorVar: '--cv-tan' },
              ]
      }
      stage={
        <Graph
          testId="lab-graph-maksmin"
          view={
            mode === 'polinom'
              ? { x: [-5, 5], y: [-5, 5] }
              : mode === 'interval'
                ? { x: [-2.5, 7], y: [-100, 60] }
                : { x: [0, 130], y: [-500, 12000] }
          }
          draw={(g) => {
            if (mode === 'polinom') {
              g.curve(df, g.col('f2'), 1.6, [5, 4]);
              g.curve(f, g.col('f1'), 2.8);
              g.dot(xInf, f(xInf), g.col('f4'), 5);
              crit.forEach((xc) => {
                const yc = f(xc);
                const kind = d2f(xc) < 0 ? 'Maks' : 'Min';
                g.dot(xc, yc, g.col('tan'), 6);
                g.label(xc, yc, `${kind}(${fmt(xc, 1)}, ${fmt(yc, 1)})`, g.col('tan'), 8, d2f(xc) < 0 ? -12 : 16);
              });
              return;
            }
            if (mode === 'interval') {
              g.line(xLeft, -100, xLeft, 60, g.col('f2'), 1.3, [4, 4]);
              g.line(xRight, -100, xRight, 60, g.col('f2'), 1.3, [4, 4]);
              g.curve((x) => (x >= xLeft && x <= xRight ? fInt(x) : NaN), g.col('f1'), 3);
              intEval.forEach((pt) => {
                const isMax = Math.abs(pt.x - intMax.x) < 1e-6;
                const isMin = Math.abs(pt.x - intMin.x) < 1e-6;
                g.dot(pt.x, pt.y, isMax ? g.col('f3') : isMin ? g.col('f2') : g.col('tan'), 5.5);
                g.label(
                  pt.x,
                  pt.y,
                  `${isMax ? 'MAKS ' : isMin ? 'MIN ' : ''}(${fmt(pt.x, 1)}, ${fmt(pt.y, 0)})`,
                  isMax ? g.col('f3') : isMin ? g.col('f2') : g.col('tan'),
                  6,
                  pt.y >= 0 ? -12 : 16
                );
              });
              return;
            }
            g.curve((x) => (x >= 0 && x <= 130 ? revFn(x) : NaN), g.col('f1'), 1.8, [5, 4]);
            g.curve((x) => (x >= 0 && x <= 130 ? costFn(x) : NaN), g.col('f2'), 1.8, [5, 4]);
            g.curve((x) => (x >= 0 && x <= 130 ? profitFn(x) : NaN), g.col('f3'), 3);
            g.dot(xOpt, kOpt, g.col('tan'), 6.5);
            g.label(xOpt, kOpt, `Optimal (${fmt(xOpt, 0)}, ${fmt(kOpt, 0)})`, g.col('tan'), 8, -14);
          }}
        />
      }
      controls={
        <>
          <div className="space-y-2 pb-1">
            <div className="text-xs font-medium text-[var(--muted)]">Mode Aplikasi Turunan</div>
            <Segmented
              value={mode}
              onChange={setMode}
              options={[
                { value: 'polinom', label: 'Kurva Polinomial' },
                { value: 'interval', label: 'Interval [a, b]' },
                { value: 'optimasi', label: 'Optimasi Industri' },
              ]}
            />
          </div>
          {mode === 'polinom' && (
            <>
              <Slider id="a" label="Koefisien a" value={a} min={-0.8} max={0.8} step={0.05} onChange={setA} />
              <Slider id="b" label="Koefisien b" value={b} min={-2} max={2} step={0.1} onChange={setB} />
              <Slider id="c" label="Koefisien c" value={c} min={-3} max={3} step={0.2} onChange={setC} />
            </>
          )}
          {mode === 'interval' && (
            <>
              <Slider id="xl" label="Batas Kiri (a)" value={xLeft} min={-2} max={3} step={0.5} onChange={(v) => setXLeft(Math.min(v, xRight - 0.5))} />
              <Slider id="xr" label="Batas Kanan (b)" value={xRight} min={1} max={6.5} step={0.5} onChange={(v) => setXRight(Math.max(v, xLeft + 0.5))} />
            </>
          )}
          {mode === 'optimasi' && (
            <Slider id="price" label="Harga Jual Produk (R)" value={unitPrice} min={60} max={220} step={10} unit="jt/unit" onChange={setUnitPrice} />
          )}
        </>
      }
      readouts={
        mode === 'polinom'
          ? [
              { label: 'Titik Stasioner', value: crit.length ? `${crit.map((x) => fmt(x, 2)).join(' , ')}` : 'Tidak ada' },
              { label: 'Titik Belok (f″=0)', value: `(${fmt(xInf)}, ${fmt(f(xInf))})`, tone: 'accent' },
              { label: 'Diskriminan f′(x)', value: fmt(disc) },
              { label: 'Status Ekstrem', value: disc > 1e-3 ? '1 Maksimum & 1 Minimum' : disc >= -1e-3 ? 'Titik Pelana' : 'Monoton' },
            ]
          : mode === 'interval'
            ? [
                { label: 'Maksimum Global', value: `f(${fmt(intMax.x, 1)}) = ${fmt(intMax.y, 1)}`, tone: 'success' },
                { label: 'Minimum Global', value: `f(${fmt(intMin.x, 1)}) = ${fmt(intMin.y, 1)}`, tone: 'warning' },
                { label: 'Kandidat Diuji', value: `${intCandidates.map((x) => fmt(x, 1)).join(', ')}` },
                { label: 'Turunan f′(x)', value: '3x² − 12x − 15 = 0 ⇒ x = 5, −1', tone: 'accent' },
              ]
            : [
                { label: 'Produksi Optimal x*', value: `${fmt(xOpt, 1)} unit`, tone: 'accent' },
                { label: 'Laba Maksimum K(x*)', value: `Rp ${fmt(kOpt, 0)} juta`, tone: 'success' },
                { label: 'Uji Turunan Kedua K″', value: '−2 < 0 (Terbukti Maksimum)', tone: 'warning' },
                { label: 'Biaya & Pendapatan di x*', value: `R = ${fmt(revFn(xOpt), 0)} · C = ${fmt(costFn(xOpt), 0)}` },
              ]
      }
    />
  );
}

function fact(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

export function DeretTaylor() {
  const [fnType, setFnType] = useState<'sin' | 'cos' | 'exp'>('sin');
  const [order, setOrder] = useState(5);
  const [aCenter, setACenter] = useState(0);
  const [xProbe, setXProbe] = useState(2.2);

  const exactF = (x: number) => {
    if (fnType === 'sin') return Math.sin(x);
    if (fnType === 'cos') return Math.cos(x);
    return Math.exp(x);
  };

  const derivAtA = (n: number, a: number) => {
    if (fnType === 'exp') return Math.exp(a);
    const mod = n % 4;
    if (fnType === 'sin') {
      if (mod === 0) return Math.sin(a);
      if (mod === 1) return Math.cos(a);
      if (mod === 2) return -Math.sin(a);
      return -Math.cos(a);
    }
    if (mod === 0) return Math.cos(a);
    if (mod === 1) return -Math.sin(a);
    if (mod === 2) return -Math.cos(a);
    return Math.sin(a);
  };

  const taylorPoly = (x: number) => {
    let sum = 0;
    const dx = x - aCenter;
    for (let n = 0; n <= order; n++) {
      sum += (derivAtA(n, aCenter) / fact(n)) * Math.pow(dx, n);
    }
    return sum;
  };

  const exactVal = exactF(xProbe);
  const approxVal = taylorPoly(xProbe);
  const absError = Math.abs(exactVal - approxVal);

  return (
    <LabShell
      equation={`P_${order}(x) untuk ${fnType === 'exp' ? 'eˣ' : `${fnType}(x)`} di sekitar a = ${fmt(aCenter, 1)}`}
      onReset={() => {
        setFnType('sin');
        setOrder(5);
        setACenter(0);
        setXProbe(2.2);
      }}
      legend={[
        { label: 'Fungsi eksak f(x)', colorVar: '--cv-f1' },
        { label: `Polinomial Taylor P_${order}(x)`, colorVar: '--cv-f2', dashed: true },
        { label: 'Pusat ekspansi a & titik uji x₀', colorVar: '--cv-tan' },
      ]}
      stage={
        <Graph
          testId="lab-graph-taylor"
          view={{ x: [-6, 6], y: [-4, 5] }}
          draw={(g) => {
            g.curve(exactF, g.col('f1'), 3);
            g.curve(taylorPoly, g.col('f2'), 2.4, [6, 4]);
            g.dot(aCenter, exactF(aCenter), g.col('f3'), 6);
            g.label(aCenter, exactF(aCenter), `pusat a=${fmt(aCenter, 1)}`, g.col('f3'), 8, 16);
            g.line(xProbe, exactVal, xProbe, approxVal, g.col('tan'), 2);
            g.dot(xProbe, exactVal, g.col('f1'), 5);
            g.dot(xProbe, approxVal, g.col('tan'), 5.5);
            g.label(xProbe, approxVal, `P=${fmt(approxVal, 3)}`, g.col('tan'), 8, -10);
          }}
        />
      }
      controls={
        <>
          <div className="pb-2">
            <div className="mb-1 text-xs font-medium text-[var(--muted)]">Fungsi Target</div>
            <Segmented
              value={fnType}
              onChange={setFnType}
              options={[
                { value: 'sin', label: 'sin(x)' },
                { value: 'cos', label: 'cos(x)' },
                { value: 'exp', label: 'eˣ' },
              ]}
            />
          </div>
          <Slider id="taylor-n" label="Orde Polinomial (n)" value={order} min={1} max={11} step={1} onChange={setOrder} />
          <Slider id="taylor-a" label="Titik Ekspansi (a)" value={aCenter} min={-2.5} max={2.5} step={0.5} onChange={setACenter} />
          <Slider id="taylor-x" label="Titik Uji (x₀)" value={xProbe} min={-4.5} max={4.5} step={0.2} onChange={setXProbe} />
        </>
      }
      readouts={[
        { label: `Eksak f(${fmt(xProbe, 1)})`, value: fmt(exactVal, 5), tone: 'accent' },
        { label: `Taylor P_${order}(${fmt(xProbe, 1)})`, value: fmt(approxVal, 5), tone: 'warning' },
        {
          label: 'Galat Mutlak |f − P|',
          value: absError < 0.0001 ? absError.toExponential(2) : fmt(absError, 5),
          tone: absError < 0.05 ? 'success' : 'danger',
        },
        { label: 'Jenis Deret', value: Math.abs(aCenter) < 1e-6 ? 'Deret Maclaurin (a=0)' : `Deret Taylor (a=${fmt(aCenter, 1)})` },
      ]}
    />
  );
}

export function BendaPutar() {
  const [preset, setPreset] = useState<'sqrt' | 'parabola' | 'wave'>('sqrt');
  const [method, setMethod] = useState<'disk' | 'washer'>('disk');
  const [bMax, setBMax] = useState(3.2);
  const [sliceX, setSliceX] = useState(1.8);
  const [sweepDeg, setSweepDeg] = useState(360);

  const aMin = 0.2;
  const clampedSlice = Math.min(bMax, Math.max(aMin, sliceX));

  const outerR = (x: number) => {
    if (preset === 'sqrt') return Math.sqrt(Math.max(0, x)) * 1.25;
    if (preset === 'parabola') return 0.22 * x * x + 0.55;
    return 1.35 + 0.45 * Math.sin(x * 1.6);
  };

  const innerR = (x: number) => {
    if (method === 'disk') return 0;
    return preset === 'parabola' ? 0.45 : Math.min(outerR(x) * 0.65, 0.22 * x + 0.35);
  };

  const R0 = outerR(clampedSlice);
  const r0 = innerR(clampedSlice);
  const areaSlice = Math.PI * Math.max(0, R0 * R0 - r0 * r0);
  const volume = Math.PI * simpsonIntegral((x) => {
    const Ro = outerR(x);
    const ri = innerR(x);
    return Math.max(0, Ro * Ro - ri * ri);
  }, aMin, bMax, 120);

  const formulaLabel =
    preset === 'sqrt'
      ? 'R(x) = 1,25√x'
      : preset === 'parabola'
        ? 'R(x) = 0,22x² + 0,55'
        : 'R(x) = 1,35 + 0,45 sin(1,6x)';

  return (
    <LabShell
      equation={`V = π ∫[${fmt(aMin, 1)}..${fmt(bMax, 1)}] (${method === 'washer' ? 'R² − r²' : 'R²'}) dx = ${fmt(volume, 2)} satuan³`}
      onReset={() => {
        setPreset('sqrt');
        setMethod('disk');
        setBMax(3.2);
        setSliceX(1.8);
        setSweepDeg(360);
      }}
      legend={[
        { label: 'Profil Kurva Luar R(x)', colorVar: '--cv-f1' },
        { label: method === 'washer' ? 'Lubang Dalam r(x)' : 'Sumbu Putar (sumbu-x)', colorVar: '--cv-f2', dashed: true },
        { label: 'Irisan Cakram/Cincin pada x₀', colorVar: '--cv-tan' },
      ]}
      stage={
        <SimCanvas
          height={400}
          testId="lab-sim-revolution"
          draw={(ctx, w, h, theme) => {
            const ox = w * 0.16;
            const oy = h * 0.52;
            const scaleX = (w * 0.68) / 4.2;
            const scaleY = h * 0.16;
            const tiltX = 0.28; // foreshortening for 3D ellipse perspective
            const sweepRad = (sweepDeg * Math.PI) / 180;

            // Grid & Axis
            ctx.strokeStyle = theme.grid;
            ctx.lineWidth = 1;
            for (let gx = 0; gx <= 4; gx += 0.5) {
              const px = ox + gx * scaleX;
              ctx.beginPath();
              ctx.moveTo(px, 32);
              ctx.lineTo(px, h - 32);
              ctx.stroke();
            }

            ctx.strokeStyle = theme.axis;
            ctx.lineWidth = 1.6;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.moveTo(ox - 16, oy);
            ctx.lineTo(ox + 4.1 * scaleX, oy);
            ctx.stroke();
            ctx.setLineDash([]);

            const drawRing = (x: number, radius: number, stroke: string, fill: string | null, lw = 1.4) => {
              const cx = ox + x * scaleX;
              const ry = Math.max(1, radius * scaleY);
              const rx = ry * tiltX;
              ctx.beginPath();
              ctx.ellipse(cx, oy, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + sweepRad);
              if (fill && sweepDeg >= 355) {
                ctx.fillStyle = fill;
                ctx.fill();
              }
              ctx.strokeStyle = stroke;
              ctx.lineWidth = lw;
              ctx.stroke();
            };

            // Ribbed 3D shell rings along [aMin, bMax]
            const numRings = 16;
            for (let i = 0; i <= numRings; i++) {
              const x = aMin + (i / numRings) * (bMax - aMin);
              const Ro = outerR(x);
              drawRing(x, Ro, 'rgba(56, 189, 248, 0.35)', i === 0 || i === numRings ? 'rgba(56, 189, 248, 0.08)' : null, 1.2);
              if (method === 'washer') {
                drawRing(x, innerR(x), 'rgba(244, 114, 182, 0.32)', null, 1);
              }
            }

            // Upper & lower bounding meridian profiles
            ctx.strokeStyle = theme.f1;
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            for (let i = 0; i <= 80; i++) {
              const x = aMin + (i / 80) * (bMax - aMin);
              const px = ox + x * scaleX;
              const py = oy - outerR(x) * scaleY;
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();

            if (sweepDeg >= 180) {
              ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
              ctx.lineWidth = 2;
              ctx.beginPath();
              for (let i = 0; i <= 80; i++) {
                const x = aMin + (i / 80) * (bMax - aMin);
                const px = ox + x * scaleX;
                const py = oy + outerR(x) * scaleY;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.stroke();
            }

            if (method === 'washer') {
              ctx.strokeStyle = theme.f2;
              ctx.lineWidth = 2;
              ctx.setLineDash([4, 3]);
              ctx.beginPath();
              for (let i = 0; i <= 60; i++) {
                const x = aMin + (i / 60) * (bMax - aMin);
                const px = ox + x * scaleX;
                const py = oy - innerR(x) * scaleY;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.stroke();
              ctx.setLineDash([]);
            }

            // Highlighted slice at sliceX
            drawRing(clampedSlice, R0, theme.tan, 'rgba(250, 204, 21, 0.28)', 2.8);
            if (method === 'washer' && r0 > 0) {
              drawRing(clampedSlice, r0, theme.f2, 'rgba(15, 23, 42, 0.55)', 2);
            }

            const sx = ox + clampedSlice * scaleX;
            ctx.strokeStyle = theme.tan;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(sx, oy);
            ctx.lineTo(sx, oy - R0 * scaleY);
            ctx.stroke();

            ctx.fillStyle = theme.ink;
            ctx.font = '12px "JetBrains Mono", monospace';
            ctx.fillText(`${formulaLabel} · Putaran ${sweepDeg}°`, 16, 24);
            ctx.fillStyle = theme.tan;
            ctx.fillText(`x₀=${fmt(clampedSlice, 2)} · R=${fmt(R0, 2)}${method === 'washer' ? ` · r=${fmt(r0, 2)}` : ''}`, sx - 40, Math.max(44, oy - R0 * scaleY - 10));
          }}
        />
      }
      controls={
        <>
          <div className="space-y-2 pb-1">
            <div className="text-xs font-medium text-[var(--muted)]">Kurva Pembentuk</div>
            <Segmented
              value={preset}
              onChange={setPreset}
              options={[
                { value: 'sqrt', label: 'Akar √x' },
                { value: 'parabola', label: 'Parabola' },
                { value: 'wave', label: 'Gelombang' },
              ]}
            />
          </div>
          <div className="space-y-2 pb-1">
            <div className="text-xs font-medium text-[var(--muted)]">Metode Irisan</div>
            <Segmented
              value={method}
              onChange={setMethod}
              options={[
                { value: 'disk', label: 'Cakram (Disk)' },
                { value: 'washer', label: 'Cincin (Washer)' },
              ]}
            />
          </div>
          <Slider id="rev-b" label="Batas Atas (b)" value={bMax} min={1.2} max={4.0} step={0.1} onChange={setBMax} />
          <Slider id="rev-x" label="Posisi Irisan (x₀)" value={clampedSlice} min={0.2} max={bMax} step={0.1} onChange={setSliceX} />
          <Slider id="rev-deg" label="Sudut Putaran 3D" value={sweepDeg} min={45} max={360} step={15} unit="°" onChange={setSweepDeg} />
        </>
      }
      readouts={[
        { label: 'Volume Benda Putar V', value: `${fmt(volume, 3)} sat³`, tone: 'accent' },
        { label: 'Luas Irisan A(x₀)', value: `${fmt(areaSlice, 3)} sat²`, tone: 'warning' },
        { label: 'Jari-jari Luar R(x₀)', value: fmt(R0, 3) },
        { label: method === 'washer' ? 'Jari-jari Dalam r(x₀)' : 'Rumus Elemen', value: method === 'washer' ? fmt(r0, 3) : 'dV = π[R(x)]² dx' },
      ]}
    />
  );
}

export function MedanArahODE() {
  const [odeType, setOdeType] = useState<'linear' | 'circle' | 'logistic' | 'wave'>('linear');
  const [x0, setX0] = useState(0);
  const [y0, setY0] = useState(1.2);
  const [eulerStep, setEulerStep] = useState(0.5);

  const dydx = (x: number, y: number): number => {
    if (odeType === 'linear') return x - y;
    if (odeType === 'circle') return Math.abs(y) < 0.08 ? 0 : -x / y;
    if (odeType === 'logistic') return 0.7 * y * (1 - y / 2.5);
    return Math.sin(x) * Math.cos(y);
  };

  // RK4 path forward & backward from (x0, y0)
  const buildRk4Curve = () => {
    const h = 0.05;
    const pts: [number, number][] = [[x0, y0]];
    let cx = x0;
    let cy = y0;
    for (let i = 0; i < 140 && cx <= 5.5; i++) {
      if (Math.abs(cy) > 12) break;
      const k1 = dydx(cx, cy);
      const k2 = dydx(cx + h / 2, cy + (h / 2) * k1);
      const k3 = dydx(cx + h / 2, cy + (h / 2) * k2);
      const k4 = dydx(cx + h, cy + h * k3);
      cy += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
      cx += h;
      pts.push([cx, cy]);
    }
    cx = x0;
    cy = y0;
    const back: [number, number][] = [];
    for (let i = 0; i < 140 && cx >= -5.5; i++) {
      if (Math.abs(cy) > 12) break;
      const hb = -h;
      const k1 = dydx(cx, cy);
      const k2 = dydx(cx + hb / 2, cy + (hb / 2) * k1);
      const k3 = dydx(cx + hb / 2, cy + (hb / 2) * k2);
      const k4 = dydx(cx + hb, cy + hb * k3);
      cy += (hb / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
      cx += hb;
      back.push([cx, cy]);
    }
    return [...back.reverse(), ...pts];
  };

  const buildEulerForward = () => {
    const pts: [number, number][] = [[x0, y0]];
    let cx = x0;
    let cy = y0;
    for (let i = 0; i < 16 && cx < 5.5; i++) {
      if (Math.abs(cy) > 12) break;
      cy += eulerStep * dydx(cx, cy);
      cx += eulerStep;
      pts.push([cx, cy]);
    }
    return pts;
  };

  const rk4Pts = buildRk4Curve();
  const eulerPts = buildEulerForward();
  const slopeAt0 = dydx(x0, y0);
  const eqLabel =
    odeType === 'linear'
      ? 'dy/dx = x − y'
      : odeType === 'circle'
        ? 'dy/dx = −x / y'
        : odeType === 'logistic'
          ? 'dy/dx = 0,7y(1 − y/2,5)'
          : 'dy/dx = sin(x)·cos(y)';

  return (
    <LabShell
      equation={`${eqLabel} · Kondisi Awal (${fmt(x0, 1)}, ${fmt(y0, 1)})`}
      onReset={() => {
        setOdeType('linear');
        setX0(0);
        setY0(1.2);
        setEulerStep(0.5);
      }}
      legend={[
        { label: 'Medan Arah (Slope Field)', colorVar: '--cv-axis' },
        { label: 'Kurva Solusi Eksak (RK4)', colorVar: '--cv-f1' },
        { label: `Aproksimasi Euler (h=${fmt(eulerStep, 2)})`, colorVar: '--cv-f2', dashed: true },
      ]}
      stage={
        <Graph
          testId="lab-graph-ode"
          view={{ x: [-5, 5], y: [-4, 4] }}
          draw={(g) => {
            // Slope field segments
            for (let gx = -4.5; gx <= 4.5; gx += 0.65) {
              for (let gy = -3.5; gy <= 3.5; gy += 0.6) {
                const m = dydx(gx, gy);
                if (!Number.isFinite(m)) continue;
                const ang = Math.atan(m);
                const len = 0.2;
                const dx = len * Math.cos(ang);
                const dy = len * Math.sin(ang);
                g.line(gx - dx, gy - dy, gx + dx, gy + dy, g.col('f3'), 1.3);
              }
            }

            // RK4 exact curve
            for (let i = 1; i < rk4Pts.length; i++) {
              g.line(rk4Pts[i - 1][0], rk4Pts[i - 1][1], rk4Pts[i][0], rk4Pts[i][1], g.col('f1'), 2.8);
            }

            // Euler polygonal forward steps
            for (let i = 1; i < eulerPts.length; i++) {
              g.line(eulerPts[i - 1][0], eulerPts[i - 1][1], eulerPts[i][0], eulerPts[i][1], g.col('f2'), 2, [5, 4]);
              g.dot(eulerPts[i][0], eulerPts[i][1], g.col('f2'), 3.5);
            }

            g.dot(x0, y0, g.col('tan'), 6);
            g.label(x0, y0, `(${fmt(x0, 1)}, ${fmt(y0, 1)})`, g.col('tan'), 8, -10);
          }}
        />
      }
      controls={
        <>
          <div className="space-y-2 pb-1">
            <div className="text-xs font-medium text-[var(--muted)]">Persamaan Diferensial</div>
            <Segmented
              value={odeType}
              onChange={setOdeType}
              options={[
                { value: 'linear', label: 'x − y' },
                { value: 'circle', label: '−x / y' },
                { value: 'logistic', label: 'Logistik' },
                { value: 'wave', label: 'sin x·cos y' },
              ]}
            />
          </div>
          <Slider id="ode-x0" label="Titik Awal x₀" value={x0} min={-3} max={3} step={0.2} onChange={setX0} />
          <Slider id="ode-y0" label="Nilai Awal y₀" value={y0} min={-3} max={3} step={0.2} onChange={setY0} />
          <Slider id="ode-h" label="Langkah Euler (Δx)" value={eulerStep} min={0.15} max={1.2} step={0.05} onChange={setEulerStep} />
        </>
      }
      readouts={[
        { label: 'Gradien di (x₀, y₀)', value: Number.isFinite(slopeAt0) ? fmt(slopeAt0, 3) : 'Tak hingga', tone: 'accent' },
        { label: 'Sudut Garis Singgung', value: `${fmt((Math.atan(slopeAt0) * 180) / Math.PI, 1)}°` },
        {
          label: 'Euler di Langkah Akhir',
          value: eulerPts.length > 1 ? `(${fmt(eulerPts[eulerPts.length - 1][0], 1)}, ${fmt(eulerPts[eulerPts.length - 1][1], 2)})` : '—',
          tone: 'warning',
        },
        { label: 'Tipe Medan', value: odeType === 'logistic' ? 'Pertumbuhan Terbatas (K=2,5)' : odeType === 'circle' ? 'Lingkaran Konsentris' : 'Medan Non-Otonom' },
      ]}
    />
  );
}

export function IntegralSubstitusiParsial() {
  const [tech, setTech] = useState<'substitusi' | 'parsial'>('substitusi');
  const [bLimit, setBLimit] = useState(1.6);
  const [kParam, setKParam] = useState(1.0);

  // Mode 1: Substitusi-u: int_0^b (2*k*x) * exp(-k*x^2) dx  --> u = k*x^2, exact = 1 - exp(-k*b^2)
  // Mode 2: Parsial: int_0^b x * exp(-k*x) dx  --> u = x, dv = e^-kx dx, exact = (1 - (1 + k*b)*e^(-k*b)) / k^2
  const f = (x: number) => {
    if (x < 0) return 0;
    return tech === 'substitusi'
      ? 2 * kParam * x * Math.exp(-kParam * x * x)
      : x * Math.exp(-kParam * x);
  };

  const antideriv = (x: number) => {
    if (tech === 'substitusi') {
      return 1 - Math.exp(-kParam * x * x);
    }
    return (1 - (1 + kParam * x) * Math.exp(-kParam * x)) / (kParam * kParam);
  };

  const exactVal = antideriv(bLimit);
  const simpsonVal = simpsonIntegral(f, 0, bLimit, 120);

  return (
    <LabShell
      equation={
        tech === 'substitusi'
          ? `∫₀^${fmt(bLimit)} 2(${fmt(kParam, 1)})x·e^(−${fmt(kParam, 1)}x²) dx  [u = ${fmt(kParam, 1)}x², du = ${fmt(2 * kParam, 1)}x dx]`
          : `∫₀^${fmt(bLimit)} x·e^(−${fmt(kParam, 1)}x) dx  [u = x, dv = e^(−kx)dx]`
      }
      onReset={() => {
        setTech('substitusi');
        setBLimit(1.6);
        setKParam(1.0);
      }}
      legend={[
        { label: 'Integran f(x)', colorVar: '--cv-f1' },
        { label: 'Antiturunan F(x) = ∫₀ˣ f(t)dt', colorVar: '--cv-f3', dashed: true },
        { label: 'Luas Integral [0, b]', colorVar: '--cv-tan' },
      ]}
      stage={
        <Graph
          testId="lab-graph-int-tech"
          view={{ x: [-0.3, 3.6], y: [-0.2, 2.2] }}
          draw={(g) => {
            g.shadeBetween((x) => (x >= 0 && x <= bLimit ? f(x) : 0), () => 0, 0, bLimit, g.col('area'), 100);
            g.curve((x) => (x >= 0 ? f(x) : NaN), g.col('f1'), 2.8);
            g.curve((x) => (x >= 0 ? antideriv(x) : NaN), g.col('f3'), 2.0, [5, 4]);
            g.line(bLimit, 0, bLimit, Math.max(f(bLimit), antideriv(bLimit)), g.col('tan'), 1.8, [4, 4]);
            g.dot(bLimit, exactVal, g.col('tan'), 6);
            g.label(bLimit, exactVal, `F(${fmt(bLimit)})=${fmt(exactVal, 3)}`, g.col('tan'), 8, -10);
          }}
        />
      }
      controls={
        <>
          <div className="space-y-2 pb-1">
            <div className="text-xs font-medium text-[var(--muted)]">Teknik Pengintegralan</div>
            <Segmented
              value={tech}
              onChange={setTech}
              options={[
                { value: 'substitusi', label: 'Substitusi-u' },
                { value: 'parsial', label: 'Integral Parsial' },
              ]}
            />
          </div>
          <Slider id="it-b" label="Batas Atas b" value={bLimit} min={0.2} max={3.2} step={0.1} onChange={setBLimit} />
          <Slider id="it-k" label="Parameter Laju k" value={kParam} min={0.5} max={2.5} step={0.1} onChange={setKParam} />
        </>
      }
      readouts={[
        { label: 'Nilai Integral Eksak', value: fmt(exactVal, 4), tone: 'accent' },
        { label: 'Verifikasi Numerik Simpson', value: fmt(simpsonVal, 4), tone: 'success' },
        {
          label: tech === 'substitusi' ? 'Batas Baru [u(0), u(b)]' : 'Suku Batas [uv]₀ᵇ',
          value:
            tech === 'substitusi'
              ? `[0 , ${fmt(kParam * bLimit * bLimit, 3)}]`
              : fmt((-bLimit / kParam) * Math.exp(-kParam * bLimit), 4),
          tone: 'warning',
        },
        {
          label: 'Bentuk Antiturunan F(x)',
          value: tech === 'substitusi' ? `1 − exp(−${fmt(kParam, 1)}x²)` : `[1 − (1+kx)e^(−kx)]/k²`,
        },
      ]}
    />
  );
}

export function KurvaPolarParametrik() {
  const [shape, setShape] = useState<'mawar' | 'kardioid' | 'lissajous'>('mawar');
  const [amp, setAmp] = useState(2.8);
  const [nPetal, setNPetal] = useState(3);
  const [thetaDeg, setThetaDeg] = useState(120);

  const thetaMax = (thetaDeg * Math.PI) / 180;

  const evalPt = (t: number): [number, number] => {
    if (shape === 'mawar') {
      const r = amp * Math.cos(nPetal * t);
      return [r * Math.cos(t), r * Math.sin(t)];
    }
    if (shape === 'kardioid') {
      const r = (amp * 0.55) * (1 + Math.cos(t));
      return [r * Math.cos(t), r * Math.sin(t)];
    }
    return [amp * Math.sin(nPetal * t), amp * 0.85 * Math.sin(2 * t)];
  };

  const dt = 0.001;
  const [px, py] = evalPt(thetaMax);
  const [px2, py2] = evalPt(thetaMax + dt);
  const vx = (px2 - px) / dt;
  const vy = (py2 - py) / dt;
  const speed = Math.hypot(vx, vy);

  const polarArea =
    shape === 'lissajous'
      ? NaN
      : 0.5 *
        simpsonIntegral((t) => {
          const r =
            shape === 'mawar'
              ? amp * Math.cos(nPetal * t)
              : amp * 0.55 * (1 + Math.cos(t));
          return r * r;
        }, 0, thetaMax, 120);

  return (
    <LabShell
      equation={
        shape === 'mawar'
          ? `r(θ) = ${fmt(amp, 1)} cos(${nPetal}θ)  ·  A(θ) = ½∫₀^θ r² dθ`
          : shape === 'kardioid'
            ? `r(θ) = ${fmt(amp * 0.55, 2)}(1 + cos θ)  ·  θ = ${thetaDeg}°`
            : `x(t) = ${fmt(amp, 1)} sin(${nPetal}t),  y(t) = ${fmt(amp * 0.85, 2)} sin(2t)`
      }
      onReset={() => {
        setShape('mawar');
        setAmp(2.8);
        setNPetal(3);
        setThetaDeg(120);
      }}
      legend={[
        { label: 'Kurva Penuh [0, 2π]', colorVar: '--cv-f1' },
        { label: 'Jejak Aktif [0, θ₀]', colorVar: '--cv-tan' },
        { label: 'Vektor Kecepatan Singgung v(t)', colorVar: '--cv-f3' },
      ]}
      stage={
        <Graph
          testId="lab-graph-polar"
          view={{ x: [-4.2, 4.2], y: [-3.8, 3.8] }}
          draw={(g) => {
            const fullPts: [number, number][] = [];
            const steps = 260;
            for (let i = 0; i <= steps; i++) {
              fullPts.push(evalPt((i / steps) * Math.PI * 2));
            }
            g.path(fullPts, g.col('f1'), 1.8, [5, 4]);

            const activePts: [number, number][] = [];
            const aSteps = Math.max(8, Math.round((thetaMax / (Math.PI * 2)) * steps));
            for (let i = 0; i <= aSteps; i++) {
              activePts.push(evalPt((i / aSteps) * thetaMax));
            }
            g.path(activePts, g.col('tan'), 2.8);

            if (shape !== 'lissajous') {
              g.line(0, 0, px, py, g.col('f2'), 1.8);
            }
            g.dot(px, py, g.col('tan'), 6);
            if (speed > 0.05) {
              const scaleV = 0.9 / Math.max(1, speed);
              g.arrow(px, py, px + vx * scaleV, py + vy * scaleV, g.col('f3'), 2.4);
            }
            g.label(px, py, `(${fmt(px, 2)}, ${fmt(py, 2)})`, g.col('tan'), 8, -10);
          }}
        />
      }
      controls={
        <>
          <div className="space-y-2 pb-1">
            <div className="text-xs font-medium text-[var(--muted)]">Bentuk Kurva Polar / Parametrik</div>
            <Segmented
              value={shape}
              onChange={setShape}
              options={[
                { value: 'mawar', label: 'Mawar Polar' },
                { value: 'kardioid', label: 'Kardioid' },
                { value: 'lissajous', label: 'Lissajous' },
              ]}
            />
          </div>
          <Slider id="pol-a" label="Amplitudo a" value={amp} min={1.0} max={3.5} step={0.1} onChange={setAmp} />
          {shape !== 'kardioid' && (
            <Slider id="pol-n" label={shape === 'mawar' ? 'Frekuensi Daun n' : 'Rasio Frekuensi n'} value={nPetal} min={1} max={6} step={1} onChange={setNPetal} />
          )}
          <Slider id="pol-th" label="Sudut / Parameter θ₀" value={thetaDeg} min={15} max={360} step={5} unit="°" onChange={setThetaDeg} />
        </>
      }
      readouts={[
        { label: 'Posisi (x, y) Saat Ini', value: `(${fmt(px, 2)}, ${fmt(py, 2)})`, tone: 'accent' },
        { label: 'Kelajuan Kurva |r′(t)|', value: fmt(speed, 2), tone: 'success' },
        {
          label: shape === 'lissajous' ? 'Gradien dy/dx' : 'Luas Sektor Polar A(θ₀)',
          value:
            shape === 'lissajous'
              ? Math.abs(vx) < 1e-4 ? 'Vertikal (∞)' : fmt(vy / vx, 2)
              : fmt(polarArea, 3),
          tone: 'warning',
        },
        {
          label: shape === 'mawar' ? 'Jumlah Kelopak Mawar' : shape === 'kardioid' ? 'Jari-jari r(θ₀)' : 'Kecepatan (x′, y′)',
          value:
            shape === 'mawar'
              ? `${nPetal % 2 === 1 ? nPetal : 2 * nPetal} kelopak`
              : shape === 'kardioid'
                ? fmt(Math.hypot(px, py), 2)
                : `(${fmt(vx, 1)}, ${fmt(vy, 1)})`,
        },
      ]}
    />
  );
}

export function DiferensiasiImplisit() {
  const [mode, setMode] = useState<'lingkaran' | 'elips' | 'pneumatik'>('lingkaran');
  const [radius, setRadius] = useState(5);
  const [angleDeg, setAngleDeg] = useState(53); // cos(53.13°)*5 ≈ 3, sin(53.13°)*5 ≈ 4
  const [elipA, setElipA] = useState(1);
  const [elipB, setElipB] = useState(2.2);
  const [constC, setConstC] = useState(16000); // kPa * Liter (800 * 20)
  const [volL, setVolL] = useState(20); // Liter

  const rad = (angleDeg * Math.PI) / 180;
  const cx = mode === 'lingkaran' ? radius * Math.cos(rad) : Math.sqrt(12 / elipA) * Math.cos(rad);
  const cy = mode === 'lingkaran' ? radius * Math.sin(rad) : Math.sqrt(12 / elipB) * Math.sin(rad);
  const slopeCircle = Math.abs(cy) < 1e-3 ? NaN : mode === 'lingkaran' ? -cx / cy : -(elipA * cx) / (elipB * cy);

  const presKpa = constC / volL;
  const dPdV = -presKpa / volL;

  return (
    <LabShell
      equation={
        mode === 'lingkaran'
          ? `x² + y² = ${fmt(radius * radius, 0)}  ·  dy/dx = −x/y = ${Number.isFinite(slopeCircle) ? fmt(slopeCircle, 3) : '∞'}`
          : mode === 'elips'
            ? `${fmt(elipA, 1)}x² + ${fmt(elipB, 1)}y² = 12  ·  dy/dx = −ax/(by) = ${Number.isFinite(slopeCircle) ? fmt(slopeCircle, 3) : '∞'}`
            : `P·V = ${constC} kPa·L  ·  dP/dV = −P/V = ${fmt(dPdV, 1)} kPa/liter`
      }
      onReset={() => {
        setMode('lingkaran');
        setRadius(5);
        setAngleDeg(53);
        setElipA(1);
        setElipB(2.2);
        setConstC(16000);
        setVolL(20);
      }}
      legend={
        mode === 'pneumatik'
          ? [
              { label: 'Kurva Isothermal P(V) = C / V', colorVar: '--cv-f1' },
              { label: 'Garis Singgung Sensitivitas dP/dV', colorVar: '--cv-tan' },
            ]
          : [
              { label: 'Kurva Implisit F(x, y) = 0', colorVar: '--cv-f1' },
              { label: 'Garis Singgung y − y₁ = m(x − x₁)', colorVar: '--cv-tan' },
              { label: 'Jari-jari / Vektor Normal', colorVar: '--cv-f2', dashed: true },
            ]
      }
      stage={
        <Graph
          testId="lab-graph-implisit"
          view={mode === 'pneumatik' ? { x: [2, 60], y: [0, 2200] } : { x: [-7, 7], y: [-7, 7] }}
          draw={(g) => {
            if (mode === 'pneumatik') {
              g.curve((v) => (v > 2 ? constC / v : NaN), g.col('f1'), 2.8);
              g.curve((v) => (v > 2 ? presKpa + dPdV * (v - volL) : NaN), g.col('tan'), 2.2);
              g.dot(volL, presKpa, g.col('tan'), 6);
              g.label(volL, presKpa, `(${volL}L, ${fmt(presKpa, 0)}kPa)`, g.col('tan'), 8, -14);
              return;
            }
            const pts: [number, number][] = [];
            const rx = mode === 'lingkaran' ? radius : Math.sqrt(12 / elipA);
            const ry = mode === 'lingkaran' ? radius : Math.sqrt(12 / elipB);
            for (let i = 0; i <= 140; i++) {
              const t = (i / 140) * Math.PI * 2;
              pts.push([rx * Math.cos(t), ry * Math.sin(t)]);
            }
            g.path(pts, g.col('f1'), 2.8, undefined, true);
            g.line(0, 0, cx, cy, g.col('f2'), 1.5, [5, 4]);
            if (Number.isFinite(slopeCircle)) {
              g.curve((x) => cy + slopeCircle * (x - cx), g.col('tan'), 2.2);
            } else {
              g.line(cx, -7, cx, 7, g.col('tan'), 2.2);
            }
            g.dot(cx, cy, g.col('tan'), 6);
            g.label(cx, cy, `(${fmt(cx, 1)}, ${fmt(cy, 1)})`, g.col('tan'), 8, cy >= 0 ? -12 : 16);
          }}
        />
      }
      controls={
        <>
          <div className="space-y-2 pb-1">
            <div className="text-xs font-medium text-[var(--muted)]">Model Kurva Implisit</div>
            <Segmented
              value={mode}
              onChange={setMode}
              options={[
                { value: 'lingkaran', label: 'Lingkaran / Stamping' },
                { value: 'elips', label: 'Elips ax²+by²' },
                { value: 'pneumatik', label: 'Pneumatik PV=C' },
              ]}
            />
          </div>
          {mode === 'lingkaran' && (
            <>
              <Slider id="imp-r" label="Jari-jari R" value={radius} min={2} max={6} step={0.5} onChange={setRadius} />
              <Slider id="imp-ang" label="Sudut Titik Singgung θ" value={angleDeg} min={10} max={350} step={1} unit="°" onChange={setAngleDeg} />
            </>
          )}
          {mode === 'elips' && (
            <>
              <Slider id="imp-a" label="Koefisien a" value={elipA} min={0.5} max={3.5} step={0.25} onChange={setElipA} />
              <Slider id="imp-b" label="Koefisien b" value={elipB} min={0.5} max={3.5} step={0.25} onChange={setElipB} />
              <Slider id="imp-ang2" label="Sudut Titik Singgung θ" value={angleDeg} min={10} max={350} step={1} unit="°" onChange={setAngleDeg} />
            </>
          )}
          {mode === 'pneumatik' && (
            <>
              <Slider id="imp-c" label="Konstanta Gas C = P·V" value={constC} min={4000} max={24000} step={1000} unit="kPa·L" onChange={setConstC} />
              <Slider id="imp-v" label="Volume Silinder V" value={volL} min={6} max={50} step={1} unit="L" onChange={setVolL} />
            </>
          )}
        </>
      }
      readouts={
        mode === 'pneumatik'
          ? [
              { label: 'Tekanan Kerja P', value: `${fmt(presKpa, 1)} kPa`, tone: 'accent' },
              { label: 'Sensitivitas dP/dV', value: `${fmt(dPdV, 2)} kPa/L`, tone: 'warning' },
              { label: 'Interpretasi +1 Liter', value: `Tekanan turun ≈ ${fmt(Math.abs(dPdV), 1)} kPa`, tone: 'success' },
              { label: 'Rumus Turunan Implisit', value: 'P + V(dP/dV) = 0 ⇒ dP/dV = −P/V' },
            ]
          : [
              { label: 'Titik Singgung (x₁, y₁)', value: `(${fmt(cx, 2)}, ${fmt(cy, 2)})`, tone: 'accent' },
              { label: 'Gradien m = dy/dx', value: Number.isFinite(slopeCircle) ? fmt(slopeCircle, 3) : 'Tak Terdefinisi (Vertikal)', tone: 'warning' },
              {
                label: 'Persamaan Garis Singgung',
                value: Number.isFinite(slopeCircle)
                  ? `y = ${fmt(slopeCircle, 2)}x ${cy - slopeCircle * cx >= 0 ? '+' : '−'} ${fmt(Math.abs(cy - slopeCircle * cx), 2)}`
                  : `x = ${fmt(cx, 2)}`,
                tone: 'success',
              },
              { label: 'Skala Stamping (×10 mm)', value: `(${fmt(cx * 10, 0)} mm, ${fmt(cy * 10, 0)} mm)` },
            ]
      }
    />
  );
}



