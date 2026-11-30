import React, { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import Graph from '../components/Graph';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import { fmt } from '../lib/graph';

export function Linear() {
  const [m, setM] = useState(1.2);
  const [c, setC] = useState(1);
  const [showPerp, setShowPerp] = useState(true);

  const f = (x: number) => m * x + c;
  const xInt = Math.abs(m) > 1e-4 ? -c / m : NaN;

  return (
    <LabShell
      equation={`y = ${fmt(m)}x ${c >= 0 ? '+' : '−'} ${fmt(Math.abs(c))}`}
      onReset={() => {
        setM(1.2);
        setC(1);
        setShowPerp(true);
      }}
      legend={[
        { label: 'y = mx + c', colorVar: '--cv-f1' },
        ...(showPerp && Math.abs(m) > 0.05
          ? [{ label: 'Tegak lurus (m₂ = −1/m)', colorVar: '--cv-f2', dashed: true }]
          : []),
        { label: 'Segitiga gradien (Δx=1, Δy=m)', colorVar: '--cv-f3' },
      ]}
      stage={
        <Graph
          testId="lab-graph-linear"
          view={{ x: [-8, 8], y: [-6, 6] }}
          draw={(g) => {
            if (showPerp && Math.abs(m) > 0.05) {
              const m2 = -1 / m;
              g.curve((x) => m2 * x + c, g.col('f2'), 2, [6, 5]);
            }
            g.curve(f, g.col('f1'), 3);
            // Rise/Run triangle from x=0 to x=1
            g.line(0, c, 1, c, g.col('f3'), 2, [4, 3]);
            g.line(1, c, 1, c + m, g.col('f3'), 2.4);
            g.label(0.5, c, 'Δx = 1', g.col('f3'), -12, 16);
            g.label(1, c + m / 2, `Δy = ${fmt(m)}`, g.col('f3'), 8, 4);

            g.dot(0, c, g.col('f1'), 5.5);
            g.label(0, c, `(0, ${fmt(c)})`, g.col('f1'), 8, -10);
            if (Number.isFinite(xInt) && Math.abs(xInt) <= 8) {
              g.dot(xInt, 0, g.col('tan'), 5);
            }
          }}
        />
      }
      controls={
        <>
          <Slider id="m" label="Gradien m" value={m} min={-4} max={4} step={0.1} onChange={setM} />
          <Slider id="c" label="Potong y (c)" value={c} min={-5} max={5} step={0.2} onChange={setC} />
          <label className="mt-2 flex items-center gap-2.5 pt-2 text-xs font-medium text-[var(--muted)] cursor-pointer">
            <input
              type="checkbox"
              checked={showPerp}
              onChange={(e) => setShowPerp(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            Tampilkan garis tegak lurus melalui (0, c)
          </label>
        </>
      }
      readouts={[
        { label: 'Gradien (m)', value: fmt(m), tone: 'accent' },
        { label: 'Titik potong y', value: `(0, ${fmt(c)})` },
        { label: 'Titik potong x', value: Number.isFinite(xInt) ? `(${fmt(xInt)}, 0)` : 'Sejajar sumbu x' },
        { label: 'Arah garis', value: m > 0.01 ? 'Naik ke kanan' : m < -0.01 ? 'Turun ke kanan' : 'Mendatar' },
      ]}
    />
  );
}

export function Kuadrat() {
  const [a, setA] = useState(0.6);
  const [b, setB] = useState(-1.2);
  const [c, setC] = useState(-2);

  const safeA = Math.abs(a) < 0.05 ? 0.05 : a;
  const D = b * b - 4 * safeA * c;
  const xp = -b / (2 * safeA);
  const yp = safeA * xp * xp + b * xp + c;
  const r1 = D >= 0 ? (-b - Math.sqrt(D)) / (2 * safeA) : NaN;
  const r2 = D >= 0 ? (-b + Math.sqrt(D)) / (2 * safeA) : NaN;

  return (
    <LabShell
      equation={`f(x) = ${fmt(safeA)}x² ${b >= 0 ? '+' : '−'} ${fmt(Math.abs(b))}x ${c >= 0 ? '+' : '−'} ${fmt(Math.abs(c))}`}
      onReset={() => {
        setA(0.6);
        setB(-1.2);
        setC(-2);
      }}
      legend={[
        { label: 'f(x) = ax² + bx + c', colorVar: '--cv-f1' },
        { label: 'Sumbu simetri', colorVar: '--cv-f2', dashed: true },
        { label: 'Puncak & Akar real', colorVar: '--cv-tan' },
      ]}
      stage={
        <Graph
          testId="lab-graph-kuadrat"
          view={{ x: [-8, 8], y: [-6, 8] }}
          draw={(g) => {
            g.line(xp, -6, xp, 8, g.col('f2'), 1.5, [5, 4]);
            g.curve((x) => safeA * x * x + b * x + c, g.col('f1'), 3);
            g.dot(xp, yp, g.col('f2'), 6);
            g.label(xp, yp, `P(${fmt(xp)}, ${fmt(yp)})`, g.col('f2'), 8, safeA > 0 ? 16 : -12);
            if (D >= 0) {
              g.dot(r1, 0, g.col('tan'), 5.5);
              if (D > 1e-4) g.dot(r2, 0, g.col('tan'), 5.5);
            }
          }}
        />
      }
      controls={
        <>
          <Slider id="a" label="Koefisien a" value={a} min={-2} max={2} step={0.1} onChange={setA} />
          <Slider id="b" label="Koefisien b" value={b} min={-6} max={6} step={0.2} onChange={setB} />
          <Slider id="c" label="Konstanta c" value={c} min={-5} max={5} step={0.2} onChange={setC} />
        </>
      }
      readouts={[
        { label: 'Titik Puncak', value: `(${fmt(xp)}, ${fmt(yp)})`, tone: 'accent' },
        {
          label: 'Diskriminan (D)',
          value: fmt(D),
          tone: D > 0.01 ? 'success' : D < -0.01 ? 'warning' : 'accent',
        },
        {
          label: 'Akar Real',
          value: D > 1e-4 ? `${fmt(r1)} dan ${fmt(r2)}` : D >= -1e-4 ? `${fmt(xp)} (kembar)` : 'Tidak ada (imajiner)',
        },
        { label: 'Bukaan Parabola', value: safeA > 0 ? 'Terbuka ke atas' : 'Terbuka ke bawah' },
      ]}
    />
  );
}

export function Eksponen() {
  const [base, setBase] = useState(2);
  const [shift, setShift] = useState(0);

  return (
    <LabShell
      equation={`y = ${fmt(base)}^x ${shift === 0 ? '' : shift > 0 ? `+ ${fmt(shift)}` : `− ${fmt(Math.abs(shift))}`}`}
      onReset={() => {
        setBase(2);
        setShift(0);
      }}
      legend={[
        { label: 'y = aˣ + k', colorVar: '--cv-f1' },
        { label: 'y = logₐ(x − k)', colorVar: '--cv-f2' },
        { label: 'Cermin y = x', colorVar: '--cv-axis', dashed: true },
      ]}
      stage={
        <Graph
          testId="lab-graph-eksponen"
          view={{ x: [-6, 8], y: [-6, 8] }}
          draw={(g) => {
            g.line(-6, -6, 8, 8, g.col('axis'), 1.4, [6, 5]);
            g.line(-6, shift, 8, shift, g.col('f3'), 1.2, [3, 4]);
            g.curve((x) => Math.pow(base, x) + shift, g.col('f1'), 2.8);
            g.curve((x) => (x > shift ? Math.log(x - shift) / Math.log(base) : NaN), g.col('f2'), 2.8);
            g.dot(0, 1 + shift, g.col('f1'), 5.5);
            g.dot(1 + shift, 0, g.col('f2'), 5.5);
          }}
        />
      }
      controls={
        <>
          <Slider id="base" label="Basis (a)" value={base} min={0.3} max={4} step={0.1} onChange={(v) => setBase(Math.abs(v - 1) < 0.08 ? 1.1 : v)} />
          <Slider id="shift" label="Geser k" value={shift} min={-3} max={3} step={0.5} onChange={setShift} />
        </>
      }
      readouts={[
        { label: 'Titik potong eksponen', value: `(0, ${fmt(1 + shift)})`, tone: 'accent' },
        { label: 'Asimtot datar', value: `y = ${fmt(shift)}` },
        { label: 'Perilaku kurva', value: base > 1 ? 'Pertumbuhan eksponensial' : 'Peluruhan eksponensial' },
        { label: 'Nilai pada x = 2', value: fmt(base * base + shift) },
      ]}
    />
  );
}

export function Trigonometri() {
  const [A, setA] = useState(2);
  const [B, setB] = useState(1);
  const [C, setC] = useState(0);
  const [theta, setTheta] = useState(0.8);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setTheta((prev) => {
        const next = prev + dt * 1.4;
        return next > 6.28 ? -6.28 : next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const f = (x: number) => A * Math.sin(B * x + C);
  const period = (2 * Math.PI) / Math.max(0.1, Math.abs(B));
  const curY = f(theta);

  return (
    <LabShell
      equation={`y = ${fmt(A)} sin(${fmt(B)}x ${C >= 0 ? '+' : '−'} ${fmt(Math.abs(C))})`}
      onReset={() => {
        setA(2);
        setB(1);
        setC(0);
        setTheta(0.8);
        setPlaying(false);
      }}
      legend={[
        { label: 'y = A sin(Bx + C)', colorVar: '--cv-f1' },
        { label: 'Referensi sin(x)', colorVar: '--cv-axis', dashed: true },
        { label: 'Titik fase θ', colorVar: '--cv-tan' },
      ]}
      stage={
        <Graph
          testId="lab-graph-trigonometri"
          view={{ x: [-6.5, 6.5], y: [-4.5, 4.5] }}
          draw={(g) => {
            g.curve((x) => Math.sin(x), g.col('axis'), 1.5, [5, 4]);
            g.curve(f, g.col('f1'), 3);
            g.line(theta, 0, theta, curY, g.col('tan'), 1.8, [3, 3]);
            g.dot(theta, curY, g.col('tan'), 6);
            g.label(theta, curY, `(${fmt(theta)}, ${fmt(curY)})`, g.col('tan'), 8, -10);
          }}
        />
      }
      stageFooter={
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
        >
          {playing ? <Pause size={13} /> : <Play size={13} />}
          {playing ? 'Jeda Fase' : 'Animasi Fase'}
        </button>
      }
      controls={
        <>
          <Slider id="amp" label="Amplitudo A" value={A} min={0.5} max={4} step={0.2} onChange={setA} />
          <Slider id="freq" label="Frekuensi B" value={B} min={0.5} max={4} step={0.25} onChange={setB} />
          <Slider id="phase" label="Fase C" value={C} min={-3.14} max={3.14} step={0.1} unit="rad" onChange={setC} />
          <Slider id="theta" label="Sudut x" value={theta} min={-6.28} max={6.28} step={0.1} unit="rad" onChange={setTheta} />
        </>
      }
      readouts={[
        { label: 'Amplitudo |A|', value: fmt(Math.abs(A)), tone: 'accent' },
        { label: 'Periode (2π/B)', value: `${fmt(period)} rad` },
        { label: 'Nilai y saat x = θ', value: fmt(curY) },
        { label: 'Rentang Nilai', value: `[${fmt(-Math.abs(A))}, ${fmt(Math.abs(A))}]` },
      ]}
    />
  );
}

export function Komposisi() {
  const [a, setA] = useState(1.5);
  const [b, setB] = useState(1);
  const [d, setD] = useState(-2);
  const [x0, setX0] = useState(1.2);

  const f = (x: number) => a * x + b;
  const gFn = (x: number) => 0.4 * x * x + d;
  const fog = (x: number) => f(gFn(x));
  const invF = (x: number) => (Math.abs(a) > 0.05 ? (x - b) / a : NaN);

  return (
    <LabShell
      equation={`f(x) = ${fmt(a)}x + ${fmt(b)}  ·  g(x) = 0,4x² ${d >= 0 ? '+' : '−'} ${fmt(Math.abs(d))}`}
      onReset={() => {
        setA(1.5);
        setB(1);
        setD(-2);
        setX0(1.2);
      }}
      legend={[
        { label: 'f(x)', colorVar: '--cv-f1' },
        { label: 'g(x)', colorVar: '--cv-f2' },
        { label: '(f∘g)(x)', colorVar: '--cv-f3' },
        { label: 'f⁻¹(x)', colorVar: '--cv-f4', dashed: true },
      ]}
      stage={
        <Graph
          testId="lab-graph-komposisi"
          view={{ x: [-7, 7], y: [-6, 6] }}
          draw={(g) => {
            g.line(-7, -7, 7, 7, g.col('axis'), 1.2, [5, 5]);
            g.curve(f, g.col('f1'), 2.4);
            g.curve(gFn, g.col('f2'), 2.2);
            g.curve(fog, g.col('f3'), 2.8);
            if (Math.abs(a) > 0.05) {
              g.curve(invF, g.col('f4'), 2, [5, 4]);
            }
            const gx = gFn(x0);
            const fgx = f(gx);
            g.dot(x0, gx, g.col('f2'), 5);
            g.dot(x0, fgx, g.col('f3'), 6);
            g.line(x0, gx, x0, fgx, g.col('tan'), 1.5, [3, 3]);
          }}
        />
      }
      controls={
        <>
          <Slider id="a" label="Gradien f (a)" value={a} min={-2.5} max={2.5} step={0.1} onChange={setA} />
          <Slider id="b" label="Geser f (b)" value={b} min={-4} max={4} step={0.2} onChange={setB} />
          <Slider id="d" label="Geser g (d)" value={d} min={-4} max={4} step={0.2} onChange={setD} />
          <Slider id="x0" label="Uji x₀" value={x0} min={-4} max={4} step={0.2} onChange={setX0} />
        </>
      }
      readouts={[
        { label: `g(${fmt(x0)})`, value: fmt(gFn(x0)) },
        { label: `(f∘g)(${fmt(x0)})`, value: fmt(fog(x0)), tone: 'success' },
        { label: `(g∘f)(${fmt(x0)})`, value: fmt(gFn(f(x0))), tone: 'accent' },
        { label: 'Status Invers f⁻¹', value: Math.abs(a) > 0.05 ? `(x − ${fmt(b)}) / ${fmt(a)}` : 'Tidak ada (a = 0)', tone: Math.abs(a) > 0.05 ? 'default' : 'warning' },
      ]}
    />
  );
}

export function Barisan() {
  const [mode, setMode] = useState<'arit' | 'geo'>('arit');
  const [a, setA] = useState(2);
  const [stepVal, setStepVal] = useState(1.5);
  const [n, setN] = useState(8);

  const terms = Array.from({ length: n }, (_, i) =>
    mode === 'arit' ? a + i * stepVal : a * Math.pow(stepVal, i)
  );
  const un = terms[terms.length - 1] ?? 0;
  const sn = terms.reduce((acc, v) => acc + v, 0);
  const sinf = mode === 'geo' && Math.abs(stepVal) < 1 ? a / (1 - stepVal) : NaN;

  const maxY = Math.max(8, ...terms.map((v) => Math.abs(v) * 1.15));

  return (
    <LabShell
      equation={
        mode === 'arit'
          ? `Uₙ = ${fmt(a)} + (n − 1)·${fmt(stepVal)}`
          : `Uₙ = ${fmt(a)} · (${fmt(stepVal)})ⁿ⁻¹`
      }
      onReset={() => {
        setMode('arit');
        setA(2);
        setStepVal(1.5);
        setN(8);
      }}
      legend={[
        { label: 'Nilai suku Uᵢ', colorVar: '--cv-f1' },
        ...(Number.isFinite(sinf) ? [{ label: 'Batas S∞', colorVar: '--cv-f3', dashed: true }] : []),
      ]}
      stage={
        <Graph
          testId="lab-graph-barisan"
          view={{ x: [0, n + 1.5], y: [-Math.max(2, maxY * 0.25), maxY] }}
          draw={(g) => {
            terms.forEach((val, idx) => {
              const x = idx + 1;
              g.poly(
                [
                  [x - 0.3, 0],
                  [x + 0.3, 0],
                  [x + 0.3, val],
                  [x - 0.3, val],
                ],
                g.col('area'),
                g.col('f1'),
                1.8
              );
              g.dot(x, val, g.col('f1'), 4.5);
              if (n <= 10) {
                g.label(x, val, fmt(val, 1), g.col('text'), -10, val >= 0 ? -10 : 16);
              }
            });
          }}
        />
      }
      controls={
        <>
          <div className="pb-2">
            <Segmented
              value={mode}
              onChange={(m) => {
                setMode(m);
                setStepVal(m === 'arit' ? 1.5 : 0.7);
              }}
              options={[
                { value: 'arit', label: 'Aritmetika' },
                { value: 'geo', label: 'Geometri' },
              ]}
            />
          </div>
          <Slider id="a" label="Suku awal a" value={a} min={-4} max={6} step={0.5} onChange={setA} />
          <Slider
            id="br"
            label={mode === 'arit' ? 'Beda (b)' : 'Rasio (r)'}
            value={stepVal}
            min={mode === 'arit' ? -3 : -1.5}
            max={mode === 'arit' ? 4 : 2}
            step={0.1}
            onChange={setStepVal}
          />
          <Slider id="n" label="Banyak suku n" value={n} min={3} max={14} step={1} onChange={setN} />
        </>
      }
      readouts={[
        { label: `Suku ke-${n} (Uₙ)`, value: fmt(un), tone: 'accent' },
        { label: `Jumlah ${n} suku (Sₙ)`, value: fmt(sn), tone: 'success' },
        {
          label: 'Deret Tak Hingga (S∞)',
          value: mode === 'geo' ? (Number.isFinite(sinf) ? fmt(sinf) : 'Divergen (|r| ≥ 1)') : 'Tidak berlaku',
        },
        { label: 'Jenis Pola', value: mode === 'arit' ? 'Selisih tetap (linear)' : 'Rasio tetap (eksponensial)' },
      ]}
    />
  );
}

export function Spldv() {
  const [a1, setA1] = useState(1);
  const [b1, setB1] = useState(1);
  const [c1, setC1] = useState(4);
  const [a2, setA2] = useState(2);
  const [b2, setB2] = useState(-1);
  const [c2, setC2] = useState(2);

  const det = a1 * b2 - a2 * b1;
  const hasUnique = Math.abs(det) > 1e-5;
  const xStar = hasUnique ? (c1 * b2 - c2 * b1) / det : NaN;
  const yStar = hasUnique ? (a1 * c2 - a2 * c1) / det : NaN;
  const coincident = !hasUnique && Math.abs(a1 * c2 - a2 * c1) < 1e-5 && Math.abs(b1 * c2 - b2 * c1) < 1e-5;

  const drawImplicitLine = (a: number, b: number, c: number) => {
    if (Math.abs(b) > 0.05) {
      return (x: number) => (c - a * x) / b;
    }
    return null;
  };

  return (
    <LabShell
      equation={`${fmt(a1)}x + ${fmt(b1)}y = ${fmt(c1)}  ·  ${fmt(a2)}x + ${fmt(b2)}y = ${fmt(c2)}`}
      onReset={() => {
        setA1(1);
        setB1(1);
        setC1(4);
        setA2(2);
        setB2(-1);
        setC2(2);
      }}
      legend={[
        { label: 'Persamaan 1', colorVar: '--cv-f1' },
        { label: 'Persamaan 2', colorVar: '--cv-f2' },
        { label: 'Titik potong (solusi)', colorVar: '--cv-tan' },
      ]}
      stage={
        <Graph
          testId="lab-graph-spldv"
          view={{ x: [-8, 8], y: [-6, 6] }}
          draw={(g) => {
            const f1 = drawImplicitLine(a1, b1, c1);
            if (f1) g.curve(f1, g.col('f1'), 2.8);
            else if (Math.abs(a1) > 0.05) g.line(c1 / a1, -6, c1 / a1, 6, g.col('f1'), 2.8);

            const f2 = drawImplicitLine(a2, b2, c2);
            if (f2) g.curve(f2, g.col('f2'), 2.8);
            else if (Math.abs(a2) > 0.05) g.line(c2 / a2, -6, c2 / a2, 6, g.col('f2'), 2.8);

            if (hasUnique) {
              g.dot(xStar, yStar, g.col('tan'), 6.5);
              g.label(xStar, yStar, `(${fmt(xStar)}, ${fmt(yStar)})`, g.col('tan'), 8, -10);
            }
          }}
        />
      }
      controls={
        <>
          <Slider id="a1" label="Garis 1: a₁" value={a1} min={-4} max={4} step={0.5} onChange={setA1} />
          <Slider id="b1" label="Garis 1: b₁" value={b1} min={-4} max={4} step={0.5} onChange={setB1} />
          <Slider id="c1" label="Garis 1: c₁" value={c1} min={-8} max={8} step={0.5} onChange={setC1} />
          <div className="border-t border-[var(--border)] pt-2">
            <Slider id="a2" label="Garis 2: a₂" value={a2} min={-4} max={4} step={0.5} onChange={setA2} />
            <Slider id="b2" label="Garis 2: b₂" value={b2} min={-4} max={4} step={0.5} onChange={setB2} />
            <Slider id="c2" label="Garis 2: c₂" value={c2} min={-8} max={8} step={0.5} onChange={setC2} />
          </div>
        </>
      }
      readouts={[
        {
          label: 'Status Sistem',
          value: hasUnique ? 'Solusi Tunggal' : coincident ? 'Berimpit (Tak Berhingga)' : 'Sejajar (Tidak Ada Solusi)',
          tone: hasUnique ? 'success' : 'warning',
        },
        { label: 'Titik Potong (x, y)', value: hasUnique ? `(${fmt(xStar)}, ${fmt(yStar)})` : '—', tone: 'accent' },
        { label: 'Determinan (a₁b₂ − a₂b₁)', value: fmt(det) },
        { label: 'Gradien m₁ vs m₂', value: `${Math.abs(b1) > 0.05 ? fmt(-a1 / b1) : '∞'} vs ${Math.abs(b2) > 0.05 ? fmt(-a2 / b2) : '∞'}` },
      ]}
    />
  );
}

export function Proglin() {
  const [p, setP] = useState(8);
  const [q, setQ] = useState(9);
  const [objA, setObjA] = useState(3);
  const [objB, setObjB] = useState(2);

  // Constraints: x + 2y <= p, 3x + y <= q, x >= 0, y >= 0
  const corners: [number, number][] = [[0, 0]];
  const xMaxQ = q / 3;
  const xMaxP = p;
  corners.push([Math.min(xMaxQ, xMaxP), 0]);

  const ix = (2 * q - p) / 5;
  const iy = (3 * p - q) / 5;
  if (ix >= 0 && iy >= 0) {
    corners.push([ix, iy]);
  }
  corners.push([0, Math.min(p / 2, q)]);

  const scored = corners.map(([x, y]) => ({ x, y, z: objA * x + objB * y }));
  const best = scored.reduce((acc, cur) => (cur.z > acc.z ? cur : acc), scored[0]);

  return (
    <LabShell
      equation={`Maks Z = ${fmt(objA)}x + ${fmt(objB)}y  ·  x+2y≤${fmt(p)}, 3x+y≤${fmt(q)}`}
      onReset={() => {
        setP(8);
        setQ(9);
        setObjA(3);
        setObjB(2);
      }}
      legend={[
        { label: 'Daerah layak', colorVar: '--cv-f1' },
        { label: 'Garis selidik Z_maks', colorVar: '--cv-tan', dashed: true },
        { label: 'Titik optimum', colorVar: '--cv-f2' },
      ]}
      stage={
        <Graph
          testId="lab-graph-proglin"
          view={{ x: [-1, 10], y: [-1, 10] }}
          draw={(g) => {
            g.poly(corners, g.col('area'), g.col('f1'), 2.2);
            g.curve((x) => (p - x) / 2, g.col('f1'), 1.8);
            g.curve((x) => q - 3 * x, g.col('f3'), 1.8);
            if (objB > 0.05) {
              g.curve((x) => (best.z - objA * x) / objB, g.col('tan'), 2, [6, 4]);
            }
            scored.forEach((pt) => {
              const isBest = Math.abs(pt.x - best.x) < 1e-4 && Math.abs(pt.y - best.y) < 1e-4;
              g.dot(pt.x, pt.y, isBest ? g.col('f2') : g.col('f1'), isBest ? 6.5 : 4.5);
              g.label(pt.x, pt.y, `Z=${fmt(pt.z, 1)}`, isBest ? g.col('f2') : g.col('text'), 7, -8);
            });
          }}
        />
      }
      controls={
        <>
          <Slider id="objA" label="Bobot x (a)" value={objA} min={0.5} max={6} step={0.5} onChange={setObjA} />
          <Slider id="objB" label="Bobot y (b)" value={objB} min={0.5} max={6} step={0.5} onChange={setObjB} />
          <Slider id="p" label="Batas p" value={p} min={4} max={12} step={1} onChange={setP} />
          <Slider id="q" label="Batas q" value={q} min={4} max={14} step={1} onChange={setQ} />
        </>
      }
      readouts={[
        { label: 'Nilai Maksimum Z', value: fmt(best.z), tone: 'success' },
        { label: 'Titik Pojok Optimum', value: `(${fmt(best.x)}, ${fmt(best.y)})`, tone: 'accent' },
        { label: 'Jumlah Titik Pojok', value: String(corners.length) },
        { label: 'Titik Potong Kendala', value: ix >= 0 && iy >= 0 ? `(${fmt(ix)}, ${fmt(iy)})` : 'Di luar Kuadran I' },
      ]}
    />
  );
}

export function NilaiMutlak() {
  const [a, setA] = useState(1.2);
  const [h, setH] = useState(1.0);
  const [k, setK] = useState(-1.5);
  const [yRef, setYRef] = useState(2.1);
  const [ineqMode, setIneqMode] = useState<'le' | 'ge'>('le');

  const f = (x: number) => a * Math.abs(x - h) + k;
  const diff = yRef - k;
  const safeA = Math.abs(a) < 0.05 ? 0.05 : a;
  const ratio = diff / safeA;
  const hasIntersections = ratio >= 0;
  const xLeft = hasIntersections ? h - ratio : NaN;
  const xRight = hasIntersections ? h + ratio : NaN;

  let solText = 'Tidak ada solusi real';
  if (ineqMode === 'le') {
    if (safeA > 0) {
      solText = hasIntersections
        ? `${fmt(xLeft, 2)} ≤ x ≤ ${fmt(xRight, 2)}`
        : 'Himpunan kosong (∅)';
    } else {
      solText = hasIntersections
        ? `x ≤ ${fmt(xLeft, 2)} atau x ≥ ${fmt(xRight, 2)}`
        : 'Semua x ∈ ℝ';
    }
  } else {
    if (safeA > 0) {
      solText = hasIntersections
        ? `x ≤ ${fmt(xLeft, 2)} atau x ≥ ${fmt(xRight, 2)}`
        : 'Semua x ∈ ℝ';
    } else {
      solText = hasIntersections
        ? `${fmt(xLeft, 2)} ≤ x ≤ ${fmt(xRight, 2)}`
        : 'Himpunan kosong (∅)';
    }
  }

  return (
    <LabShell
      equation={`f(x) = ${fmt(safeA)}|x ${h >= 0 ? '−' : '+'} ${fmt(Math.abs(h))}| ${k >= 0 ? '+' : '−'} ${fmt(Math.abs(k))} ${ineqMode === 'le' ? '≤' : '≥'} ${fmt(yRef)}`}
      onReset={() => {
        setA(1.2);
        setH(1.0);
        setK(-1.5);
        setYRef(2.1);
        setIneqMode('le');
      }}
      legend={[
        { label: 'Kurva f(x) = a|x − h| + k', colorVar: '--cv-f1' },
        { label: `Batas y = ${fmt(yRef)}`, colorVar: '--cv-f2', dashed: true },
        { label: 'Daerah penyelesaian pertidaksamaan', colorVar: '--cv-area' },
      ]}
      stage={
        <Graph
          testId="lab-graph-mutlak"
          view={{ x: [-8, 8], y: [-6, 7] }}
          draw={(g) => {
            if (hasIntersections && ((ineqMode === 'le' && safeA > 0) || (ineqMode === 'ge' && safeA < 0))) {
              g.shadeBetween(f, () => yRef, Math.max(-8, xLeft), Math.min(8, xRight), g.col('area'), 100);
            } else if (hasIntersections) {
              g.shadeBetween(f, () => yRef, -8, Math.max(-8, xLeft), g.col('area'), 60);
              g.shadeBetween(f, () => yRef, Math.min(8, xRight), 8, g.col('area'), 60);
            }
            g.line(-8, yRef, 8, yRef, g.col('f2'), 2, [6, 5]);
            g.curve(f, g.col('f1'), 3);
            g.dot(h, k, g.col('f1'), 5.5);
            g.label(h, k, `P(${fmt(h)}, ${fmt(k)})`, g.col('f1'), 8, safeA > 0 ? 16 : -12);
            if (hasIntersections) {
              g.dot(xLeft, yRef, g.col('tan'), 6);
              g.dot(xRight, yRef, g.col('tan'), 6);
              g.label(xLeft, yRef, `x₁=${fmt(xLeft)}`, g.col('tan'), -36, -12);
              g.label(xRight, yRef, `x₂=${fmt(xRight)}`, g.col('tan'), 8, -12);
            }
          }}
        />
      }
      controls={
        <>
          <div className="pb-2">
            <div className="mb-1 text-xs font-medium text-[var(--muted)]">Arah Pertidaksamaan</div>
            <Segmented
              value={ineqMode}
              onChange={setIneqMode}
              options={[
                { value: 'le', label: 'f(x) ≤ batas' },
                { value: 'ge', label: 'f(x) ≥ batas' },
              ]}
            />
          </div>
          <Slider id="abs-a" label="Skala (a)" value={a} min={-2.5} max={3} step={0.2} onChange={setA} />
          <Slider id="abs-h" label="Geser x (h)" value={h} min={-4} max={4} step={0.5} onChange={setH} />
          <Slider id="abs-k" label="Geser y (k)" value={k} min={-4} max={4} step={0.5} onChange={setK} />
          <Slider id="abs-ref" label="Garis Batas" value={yRef} min={-4} max={5.5} step={0.3} onChange={setYRef} />
        </>
      }
      readouts={[
        { label: 'Himpunan Penyelesaian', value: solText, tone: 'accent' },
        { label: 'Titik Puncak V', value: `(${fmt(h)}, ${fmt(k)})` },
        { label: 'Titik Potong Batas', value: hasIntersections ? `${fmt(xLeft)} & ${fmt(xRight)}` : 'Tidak memotong', tone: 'warning' },
        { label: 'Bukaan Kurva', value: safeA > 0 ? 'Terbuka ke atas' : 'Terbuka ke bawah' },
      ]}
    />
  );
}

