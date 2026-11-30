import React, { useMemo, useState } from 'react';
import Graph from '../components/Graph';
import SimCanvas from '../components/SimCanvas';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import { fmt } from '../lib/graph';

// ============================================================================
// 1. ALJABAR (SMA–Kuliah): Polinomial, Skema Horner & Akar Real
// ============================================================================
export function PolinomialAkar() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-3);
  const [c, setC] = useState(-1);
  const [d, setD] = useState(3);
  const [xTest, setXTest] = useState(2);

  const calc = useMemo(() => {
    const f = (x: number) => a * x ** 3 + b * x ** 2 + c * x + d;
    // Horner synthetic division for (x - xTest)
    const h0 = a;
    const h1 = h0 * xTest + b;
    const h2 = h1 * xTest + c;
    const remainder = h2 * xTest + d;

    // Scan [-6, 6] for real roots with bisection
    const foundRoots: number[] = [];
    const N = 240;
    for (let i = 0; i < N; i++) {
      const x1 = -6 + (i / N) * 12;
      const x2 = -6 + ((i + 1) / N) * 12;
      const y1 = f(x1);
      const y2 = f(x2);
      if (Math.abs(y1) < 1e-4) {
        if (!foundRoots.some((r) => Math.abs(r - x1) < 0.08)) foundRoots.push(x1);
      } else if (y1 * y2 < 0) {
        let lo = x1;
        let hi = x2;
        for (let k = 0; k < 24; k++) {
          const mid = 0.5 * (lo + hi);
          if (f(lo) * f(mid) <= 0) hi = mid;
          else lo = mid;
        }
        const root = 0.5 * (lo + hi);
        if (!foundRoots.some((r) => Math.abs(r - root) < 0.08)) foundRoots.push(root);
      }
    }

    // Local extrema from f'(x) = 3a x^2 + 2b x + c = 0
    const extrema: { x: number; y: number }[] = [];
    if (Math.abs(a) > 1e-6) {
      const disc = 4 * b * b - 12 * a * c;
      if (disc >= 0) {
        const xr1 = (-2 * b - Math.sqrt(disc)) / (6 * a);
        const xr2 = (-2 * b + Math.sqrt(disc)) / (6 * a);
        extrema.push({ x: xr1, y: f(xr1) });
        if (Math.abs(xr2 - xr1) > 1e-4) extrema.push({ x: xr2, y: f(xr2) });
      }
    }

    return { f, h0, h1, h2, remainder, foundRoots, extrema };
  }, [a, b, c, d, xTest]);

  const signStr = (val: number, suffix: string) =>
    `${val >= 0 ? ' + ' : ' − '}${fmt(Math.abs(val), 1)}${suffix}`;

  return (
    <LabShell
      equation={`P(x) = ${fmt(a, 1)}x³${signStr(b, 'x²')}${signStr(c, 'x')}${signStr(d, '')}  ·  P(${fmt(xTest, 1)}) = ${fmt(calc.remainder, 2)}`}
      onReset={() => {
        setA(1);
        setB(-3);
        setC(-1);
        setD(3);
        setXTest(2);
      }}
      legend={[
        { label: 'Kurva Polinomial P(x)', colorVar: '--cv-f1' },
        { label: 'Akar Real P(x) = 0', colorVar: '--cv-f3' },
        { label: 'Evaluasi Horner x₀', colorVar: '--cv-tan' },
      ]}
      stage={
        <Graph
          height={330}
          testId="lab-graph-polinomial"
          view={{ x: [-5, 5], y: [-10, 10] }}
          draw={(g) => {
            g.curve(calc.f, g.col('f1'), 2.6);
            calc.foundRoots.forEach((r) => {
              g.dot(r, 0, g.col('f3'), 6);
              g.label(r, 0, `x=${fmt(r, 2)}`, g.col('f3'), 4, -12);
            });
            calc.extrema.forEach((ex) => {
              if (Math.abs(ex.y) <= 10 && Math.abs(ex.x) <= 5) {
                g.dot(ex.x, ex.y, g.col('f2'), 5, true);
              }
            });
            g.line(xTest, 0, xTest, calc.remainder, g.col('tan'), 1.8, [5, 4]);
            g.dot(xTest, calc.remainder, g.col('tan'), 6);
            g.label(xTest, calc.remainder, `Sisa=${fmt(calc.remainder, 2)}`, g.col('tan'), 8, -8);
          }}
        />
      }
      controls={
        <div className="space-y-1.5">
          <Slider id="poly-a" label="Koefisien a (x³)" value={a} min={-2} max={2} step={0.2} onChange={setA} formatValue={(v) => fmt(v, 1)} />
          <Slider id="poly-b" label="Koefisien b (x²)" value={b} min={-6} max={6} step={0.5} onChange={setB} formatValue={(v) => fmt(v, 1)} />
          <Slider id="poly-c" label="Koefisien c (x)" value={c} min={-8} max={8} step={0.5} onChange={setC} formatValue={(v) => fmt(v, 1)} />
          <Slider id="poly-d" label="Konstanta d" value={d} min={-6} max={6} step={0.5} onChange={setD} formatValue={(v) => fmt(v, 1)} />
          <Slider id="poly-x0" label="Uji Faktor (x − x₀)" value={xTest} min={-4} max={4} step={0.25} onChange={setXTest} formatValue={(v) => fmt(v, 2)} />
        </div>
      }
      readouts={[
        {
          label: 'Akar Real Terdeteksi',
          value: calc.foundRoots.length ? calc.foundRoots.map((r) => fmt(r, 2)).join(', ') : 'Tidak ada di [−6, 6]',
          tone: calc.foundRoots.length ? 'success' : 'warning',
        },
        {
          label: `Sisa Horner P(${fmt(xTest, 2)})`,
          value: `${fmt(calc.remainder, 3)}${Math.abs(calc.remainder) < 0.05 ? ' (Faktor Tepat!)' : ''}`,
          tone: Math.abs(calc.remainder) < 0.05 ? 'success' : 'accent',
        },
        {
          label: 'Hasil Bagi Q(x)',
          value: `${fmt(calc.h0, 1)}x² ${calc.h1 >= 0 ? '+' : '−'} ${fmt(Math.abs(calc.h1), 2)}x ${calc.h2 >= 0 ? '+' : '−'} ${fmt(Math.abs(calc.h2), 2)}`,
        },
        {
          label: 'Titik Stasioner (f′ = 0)',
          value: calc.extrema.length ? calc.extrema.map((e) => `(${fmt(e.x, 2)}, ${fmt(e.y, 1)})`).join(' · ') : 'Monoton',
        },
      ]}
    />
  );
}

// ============================================================================
// 2. ALJABAR (SMA–Kuliah): Bilangan Kompleks, Bidang Argand & De Moivre
// ============================================================================
export function BilanganKompleksArgand() {
  const [op, setOp] = useState<'add' | 'mul' | 'pow'>('mul');
  const [r1, setR1] = useState(2.2);
  const [t1Deg, setT1Deg] = useState(35);
  const [r2, setR2] = useState(1.5);
  const [t2Deg, setT2Deg] = useState(50);
  const [powerN, setPowerN] = useState(3);

  const calc = useMemo(() => {
    const rad1 = (t1Deg * Math.PI) / 180;
    const rad2 = (t2Deg * Math.PI) / 180;
    const x1 = r1 * Math.cos(rad1);
    const y1 = r1 * Math.sin(rad1);
    const x2 = r2 * Math.cos(rad2);
    const y2 = r2 * Math.sin(rad2);

    let rx = 0;
    let ry = 0;
    let rRes = 0;
    let degRes = 0;

    if (op === 'add') {
      rx = x1 + x2;
      ry = y1 + y2;
      rRes = Math.hypot(rx, ry);
      degRes = (Math.atan2(ry, rx) * 180) / Math.PI;
    } else if (op === 'mul') {
      rRes = r1 * r2;
      degRes = t1Deg + t2Deg;
      const radR = (degRes * Math.PI) / 180;
      rx = rRes * Math.cos(radR);
      ry = rRes * Math.sin(radR);
    } else {
      rRes = Math.pow(r1, powerN);
      degRes = t1Deg * powerN;
      const radR = (degRes * Math.PI) / 180;
      rx = rRes * Math.cos(radR);
      ry = rRes * Math.sin(radR);
    }
    return { x1, y1, x2, y2, rx, ry, rRes, degRes };
  }, [op, r1, t1Deg, r2, t2Deg, powerN]);

  const maxSpan = Math.max(4.5, Math.ceil(Math.max(r1, r2, calc.rRes) * 1.25));

  return (
    <LabShell
      equation={
        op === 'add'
          ? `z₁ + z₂ = ${fmt(calc.rx, 2)} ${calc.ry >= 0 ? '+' : '−'} ${fmt(Math.abs(calc.ry), 2)}i`
          : op === 'mul'
            ? `z₁ · z₂ = (${fmt(r1, 1)}·${fmt(r2, 1)})∠(${t1Deg}° + ${t2Deg}°) = ${fmt(calc.rRes, 2)}∠${fmt(calc.degRes, 0)}°`
            : `z₁^${powerN} = ${fmt(r1, 1)}^${powerN} · e^(i·${powerN}·${t1Deg}°) = ${fmt(calc.rRes, 2)}∠${fmt(calc.degRes, 0)}°`
      }
      onReset={() => {
        setOp('mul');
        setR1(2.2);
        setT1Deg(35);
        setR2(1.5);
        setT2Deg(50);
        setPowerN(3);
      }}
      legend={[
        { label: 'Bilangan z₁', colorVar: '--cv-f1' },
        ...(op !== 'pow' ? [{ label: 'Bilangan z₂', colorVar: '--cv-f3' }] : []),
        { label: 'Hasil Operasi w', colorVar: '--cv-f2' },
      ]}
      stage={
        <Graph
          height={330}
          testId="lab-graph-kompleks"
          view={{ x: [-maxSpan, maxSpan], y: [-maxSpan * 0.78, maxSpan * 0.78] }}
          draw={(g) => {
            // Unit circle reference
            const pts: [number, number][] = [];
            for (let i = 0; i <= 60; i++) {
              const a = (i / 60) * Math.PI * 2;
              pts.push([Math.cos(a), Math.sin(a)]);
            }
            g.path(pts, g.col('axis'), 1.1, [4, 4], true);
            g.arrow(0, 0, calc.x1, calc.y1, g.col('f1'), 2.6);
            g.label(calc.x1, calc.y1, 'z₁', g.col('f1'), 6, -6);

            if (op !== 'pow') {
              g.arrow(0, 0, calc.x2, calc.y2, g.col('f3'), 2.4);
              g.label(calc.x2, calc.y2, 'z₂', g.col('f3'), 6, -6);
              if (op === 'add') {
                g.line(calc.x1, calc.y1, calc.rx, calc.ry, g.col('axis'), 1.3, [4, 4]);
                g.line(calc.x2, calc.y2, calc.rx, calc.ry, g.col('axis'), 1.3, [4, 4]);
              }
            }

            g.arrow(0, 0, calc.rx, calc.ry, g.col('f2'), 3.0);
            g.dot(calc.rx, calc.ry, g.col('tan'), 6);
            g.label(calc.rx, calc.ry, `w (${fmt(calc.rx, 1)}, ${fmt(calc.ry, 1)}i)`, g.col('tan'), 8, -8);
          }}
        />
      }
      controls={
        <div className="space-y-2.5">
          <Segmented
            value={op}
            onChange={setOp}
            options={[
              { value: 'add', label: 'Jumlah z₁ + z₂' },
              { value: 'mul', label: 'Kali z₁ · z₂' },
              { value: 'pow', label: 'De Moivre z₁ⁿ' },
            ]}
          />
          <Slider id="cx-r1" label="Modulus |z₁|" value={r1} min={0.5} max={3.5} step={0.1} onChange={setR1} formatValue={(v) => fmt(v, 1)} />
          <Slider id="cx-t1" label="Argumen θ₁" value={t1Deg} min={-180} max={180} step={5} unit="°" onChange={setT1Deg} />
          {op !== 'pow' ? (
            <>
              <Slider id="cx-r2" label="Modulus |z₂|" value={r2} min={0.5} max={3.0} step={0.1} onChange={setR2} formatValue={(v) => fmt(v, 1)} />
              <Slider id="cx-t2" label="Argumen θ₂" value={t2Deg} min={-180} max={180} step={5} unit="°" onChange={setT2Deg} />
            </>
          ) : (
            <Slider id="cx-pow" label="Pangkat n" value={powerN} min={1} max={5} step={1} onChange={setPowerN} />
          )}
        </div>
      }
      readouts={[
        { label: 'z₁ Kartesius (Re + i·Im)', value: `${fmt(calc.x1, 2)} ${calc.y1 >= 0 ? '+' : '−'} ${fmt(Math.abs(calc.y1), 2)}i` },
        { label: 'Hasil w Kartesius', value: `${fmt(calc.rx, 2)} ${calc.ry >= 0 ? '+' : '−'} ${fmt(Math.abs(calc.ry), 2)}i`, tone: 'accent' },
        { label: 'Bentuk Polar |w|∠θ', value: `${fmt(calc.rRes, 2)} ∠ ${fmt(calc.degRes, 1)}°`, tone: 'success' },
        { label: 'Bentuk Euler r·e^(iθ)', value: `${fmt(calc.rRes, 2)}·exp(${fmt((calc.degRes * Math.PI) / 180, 2)}i)` },
      ]}
    />
  );
}

// ============================================================================
// 3. KALKULUS (Kuliah): Multivariabel Kontur f(x,y), Turunan Parsial & Gradien
// ============================================================================
export function KalkulusMultivariabelGradien() {
  const [surface, setSurface] = useState<'bowl' | 'saddle' | 'peak'>('bowl');
  const [x0, setX0] = useState(1.4);
  const [y0, setY0] = useState(1.0);

  const calc = useMemo(() => {
    const evalSurf = (x: number, y: number) => {
      if (surface === 'bowl') return 0.5 * x * x + y * y;
      if (surface === 'saddle') return 0.6 * x * x - 0.6 * y * y;
      return 4 * Math.exp(-0.35 * (x * x + y * y));
    };
    const grad = (x: number, y: number): [number, number] => {
      if (surface === 'bowl') return [x, 2 * y];
      if (surface === 'saddle') return [1.2 * x, -1.2 * y];
      const v = 4 * Math.exp(-0.35 * (x * x + y * y));
      return [-0.7 * x * v, -0.7 * y * v];
    };
    const z0 = evalSurf(x0, y0);
    const [fx, fy] = grad(x0, y0);
    const mag = Math.hypot(fx, fy);
    return { evalSurf, fx, fy, z0, mag };
  }, [surface, x0, y0]);

  return (
    <LabShell
      equation={`∇f(${fmt(x0, 1)}, ${fmt(y0, 1)}) = ⟨${fmt(calc.fx, 2)}, ${fmt(calc.fy, 2)}⟩  ·  ‖∇f‖ = ${fmt(calc.mag, 2)}`}
      onReset={() => {
        setSurface('bowl');
        setX0(1.4);
        setY0(1.0);
      }}
      legend={[
        { label: 'Garis Kontur f(x, y) = C', colorVar: '--cv-f1' },
        { label: 'Vektor Gradien ∇f (Arah Naik Tercuram)', colorVar: '--cv-f2' },
        { label: 'Garis Singgung Kontur (Tegak Lurus ∇f)', colorVar: '--cv-f3', dashed: true },
      ]}
      stage={
        <SimCanvas
          height={330}
          testId="lab-canvas-multivariabel"
          draw={(ctx, w, h, theme) => {
            const scale = Math.min(w, h) / 7.5;
            const cx = w / 2;
            const cy = h / 2;
            const toX = (x: number) => cx + x * scale;
            const toY = (y: number) => cy - y * scale;

            // Sample scalar field background shading
            const step = 10;
            for (let px = 0; px < w; px += step) {
              for (let py = 0; py < h; py += step) {
                const wx = (px + step / 2 - cx) / scale;
                const wy = -(py + step / 2 - cy) / scale;
                const val = calc.evalSurf(wx, wy);
                const norm =
                  surface === 'saddle'
                    ? Math.max(-1, Math.min(1, val / 4))
                    : Math.max(0, Math.min(1, val / 6));
                if (surface === 'saddle') {
                  ctx.fillStyle =
                    norm >= 0
                      ? `rgba(56, 189, 248, ${(norm * 0.25).toFixed(3)})`
                      : `rgba(251, 146, 60, ${(Math.abs(norm) * 0.25).toFixed(3)})`;
                } else {
                  ctx.fillStyle = `rgba(56, 189, 248, ${(norm * 0.28).toFixed(3)})`;
                }
                ctx.fillRect(px, py, step, step);
              }
            }

            // Axes
            ctx.strokeStyle = theme.axis;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(0, cy);
            ctx.lineTo(w, cy);
            ctx.moveTo(cx, 0);
            ctx.lineTo(cx, h);
            ctx.stroke();

            // Contour curves for level sets
            const levels = surface === 'saddle' ? [-2, -1, 0.5, 1, 2, 3] : [0.5, 1.2, 2.2, 3.5, 5.2];
            ctx.strokeStyle = theme.f1;
            ctx.lineWidth = 1.4;
            if (surface === 'bowl') {
              for (const L of levels) {
                const rx = Math.sqrt(2 * L) * scale;
                const ry = Math.sqrt(L) * scale;
                ctx.beginPath();
                ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
                ctx.stroke();
              }
            } else if (surface === 'peak') {
              for (const L of [0.8, 1.5, 2.4, 3.3]) {
                const r = Math.sqrt(Math.max(0, -Math.log(L / 4) / 0.35)) * scale;
                ctx.beginPath();
                ctx.arc(cx, cy, r, 0, Math.PI * 2);
                ctx.stroke();
              }
            } else {
              // Hyperbola branches for saddle
              for (const k of [-2.4, -1.2, 1.2, 2.4]) {
                ctx.beginPath();
                let started = false;
                for (let x = -3.4; x <= 3.4; x += 0.08) {
                  const ySq = x * x - k / 0.6;
                  if (ySq < 0) {
                    started = false;
                    continue;
                  }
                  const y = Math.sqrt(ySq);
                  if (!started) {
                    ctx.moveTo(toX(x), toY(y));
                    started = true;
                  } else {
                    ctx.lineTo(toX(x), toY(y));
                  }
                }
                ctx.stroke();
                ctx.beginPath();
                started = false;
                for (let x = -3.4; x <= 3.4; x += 0.08) {
                  const ySq = x * x - k / 0.6;
                  if (ySq < 0) {
                    started = false;
                    continue;
                  }
                  const y = -Math.sqrt(ySq);
                  if (!started) {
                    ctx.moveTo(toX(x), toY(y));
                    started = true;
                  } else {
                    ctx.lineTo(toX(x), toY(y));
                  }
                }
                ctx.stroke();
              }
            }

            // Tangent to level curve (perpendicular to gradient)
            const px0 = toX(x0);
            const py0 = toY(y0);
            if (calc.mag > 0.05) {
              const tx = -calc.fy / calc.mag;
              const ty = calc.fx / calc.mag;
              ctx.save();
              ctx.setLineDash([5, 4]);
              ctx.strokeStyle = theme.f3;
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.moveTo(px0 - tx * 55, py0 + ty * 55);
              ctx.lineTo(px0 + tx * 55, py0 - ty * 55);
              ctx.stroke();
              ctx.restore();

              // Gradient vector arrow
              const gLen = Math.min(95, calc.mag * 28);
              const gx = px0 + (calc.fx / calc.mag) * gLen;
              const gy = py0 - (calc.fy / calc.mag) * gLen;
              ctx.strokeStyle = theme.f2;
              ctx.lineWidth = 2.8;
              ctx.beginPath();
              ctx.moveTo(px0, py0);
              ctx.lineTo(gx, gy);
              ctx.stroke();
              const ang = Math.atan2(gy - py0, gx - px0);
              ctx.fillStyle = theme.f2;
              ctx.beginPath();
              ctx.moveTo(gx, gy);
              ctx.lineTo(gx - 10 * Math.cos(ang - 0.35), gy - 10 * Math.sin(ang - 0.35));
              ctx.lineTo(gx - 10 * Math.cos(ang + 0.35), gy - 10 * Math.sin(ang + 0.35));
              ctx.closePath();
              ctx.fill();
            }

            // Point P(x0, y0)
            ctx.fillStyle = theme.tan;
            ctx.beginPath();
            ctx.arc(px0, py0, 6, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = theme.ink;
            ctx.font = '600 12px "JetBrains Mono", monospace';
            ctx.fillText(`P(${fmt(x0, 1)}, ${fmt(y0, 1)}) · z=${fmt(calc.z0, 2)}`, px0 + 10, py0 - 10);
          }}
        />
      }
      controls={
        <div className="space-y-2.5">
          <Segmented
            value={surface}
            onChange={setSurface}
            options={[
              { value: 'bowl', label: 'Elipsoid 0.5x² + y²' },
              { value: 'saddle', label: 'Pelana 0.6(x² − y²)' },
              { value: 'peak', label: 'Puncak Gaussian' },
            ]}
          />
          <Slider id="mv-x" label="Koordinat x₀" value={x0} min={-2.5} max={2.5} step={0.1} onChange={setX0} formatValue={(v) => fmt(v, 1)} />
          <Slider id="mv-y" label="Koordinat y₀" value={y0} min={-2.2} max={2.2} step={0.1} onChange={setY0} formatValue={(v) => fmt(v, 1)} />
        </div>
      }
      readouts={[
        { label: 'Nilai Fungsi z = f(x₀, y₀)', value: fmt(calc.z0, 3) },
        { label: 'Turunan Parsial ∂f/∂x', value: fmt(calc.fx, 3), tone: 'accent' },
        { label: 'Turunan Parsial ∂f/∂y', value: fmt(calc.fy, 3), tone: 'accent' },
        { label: 'Laju Kenaikan Maks ‖∇f‖', value: `${fmt(calc.mag, 3)} / satuan`, tone: 'success' },
      ]}
    />
  );
}

// ============================================================================
// 4. KALKULUS (Kuliah Teknik): Transformasi Laplace, Bidang-s & Respons ODE Orde-2
// ============================================================================
export function TransformasiLaplaceOde() {
  const [zeta, setZeta] = useState(0.35);
  const [wn, setWn] = useState(3.0);

  const calc = useMemo(() => {
    const regime =
      zeta < 0.99
        ? 'Underdamped (Kutub Konjugat Kompleks)'
        : Math.abs(zeta - 1) <= 0.02
          ? 'Critically Damped (Kutub Kembar Real)'
          : 'Overdamped (Dua Kutub Real Berbeda)';

    const sigma = -zeta * wn;
    const wd = zeta < 1 ? wn * Math.sqrt(1 - zeta * zeta) : 0;
    const overshootPct = zeta < 1 && zeta > 0 ? Math.exp((-Math.PI * zeta) / Math.sqrt(1 - zeta * zeta)) * 100 : 0;
    const settlingTime = zeta > 0.02 ? 4 / (zeta * wn) : Infinity;

    const stepResponse = (t: number) => {
      if (t < 0) return NaN;
      if (zeta < 0.999) {
        const wdLoc = wn * Math.sqrt(1 - zeta * zeta);
        return 1 - Math.exp(-zeta * wn * t) * (Math.cos(wdLoc * t) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(wdLoc * t));
      }
      if (Math.abs(zeta - 1) <= 0.015) {
        return 1 - Math.exp(-wn * t) * (1 + wn * t);
      }
      const root = Math.sqrt(zeta * zeta - 1);
      const s1 = -wn * (zeta - root);
      const s2 = -wn * (zeta + root);
      return 1 - (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s2 - s1);
    };

    return { regime, sigma, wd, overshootPct, settlingTime, stepResponse };
  }, [zeta, wn]);

  return (
    <LabShell
      equation={`G(s) = ${fmt(wn * wn, 1)} / (s² + ${fmt(2 * zeta * wn, 2)}s + ${fmt(wn * wn, 1)})`}
      onReset={() => {
        setZeta(0.35);
        setWn(3.0);
      }}
      legend={[
        { label: 'Respons Step y(t) = L⁻¹{G(s)/s}', colorVar: '--cv-f1' },
        { label: 'Set-point Akhir y = 1', colorVar: '--cv-f3', dashed: true },
        { label: 'Amplop Peluruhan e^(−ζωₙt)', colorVar: '--cv-f2', dashed: true },
      ]}
      stage={
        <Graph
          height={330}
          testId="lab-graph-laplace"
          view={{ x: [-0.2, 8], y: [-0.1, 1.85] }}
          draw={(g) => {
            g.line(0, 1, 8, 1, g.col('f3'), 1.6, [6, 5]);
            if (zeta < 1 && zeta > 0.02) {
              g.curve((t) => (t < 0 ? NaN : 1 + Math.exp(-zeta * wn * t)), g.col('f2'), 1.3, [4, 4]);
              g.curve((t) => (t < 0 ? NaN : 1 - Math.exp(-zeta * wn * t)), g.col('f2'), 1.3, [4, 4]);
            }
            g.curve(calc.stepResponse, g.col('f1'), 2.8);
            const peakT = zeta < 1 && calc.wd > 0 ? Math.PI / calc.wd : 2;
            const peakY = calc.stepResponse(peakT);
            if (peakT <= 8 && Number.isFinite(peakY)) {
              g.dot(peakT, peakY, g.col('tan'), 5.5);
              g.label(peakT, peakY, `y_max=${fmt(peakY, 2)}`, g.col('tan'), 6, -10);
            }
          }}
        />
      }
      controls={
        <div className="space-y-2">
          <Slider id="lap-zeta" label="Rasio Redaman ζ" value={zeta} min={0.05} max={1.8} step={0.05} onChange={setZeta} formatValue={(v) => fmt(v, 2)} />
          <Slider id="lap-wn" label="Frekuensi Alami ωₙ" value={wn} min={1.0} max={6.0} step={0.2} unit="rad/s" onChange={setWn} formatValue={(v) => fmt(v, 1)} />
        </div>
      }
      readouts={[
        { label: 'Klasifikasi Kutub Bidang-s', value: calc.regime, tone: zeta >= 0.7 ? 'success' : 'accent' },
        {
          label: 'Letak Pole s₁,₂',
          value:
            zeta < 1
              ? `${fmt(calc.sigma, 2)} ± j${fmt(calc.wd, 2)}`
              : `${fmt(-wn * (zeta - Math.sqrt(Math.max(0, zeta * zeta - 1))), 2)}, ${fmt(-wn * (zeta + Math.sqrt(Math.max(0, zeta * zeta - 1))), 2)}`,
        },
        { label: 'Overshoot Puncak (%OS)', value: `${fmt(calc.overshootPct, 1)}%`, tone: calc.overshootPct > 25 ? 'warning' : 'default' },
        { label: 'Waktu Penetapan t_s (2%)', value: Number.isFinite(calc.settlingTime) ? `${fmt(calc.settlingTime, 2)} s` : '∞' },
      ]}
    />
  );
}

// ============================================================================
// 5. KALKULUS (Kuliah): Integrasi Numerik Trapesium vs Simpson 1/3 & Galat
// ============================================================================
export function IntegrasiNumerikGalat() {
  const [fnMode, setFnMode] = useState<'poly' | 'trig' | 'gauss'>('poly');
  const [nSub, setNSub] = useState(4); // harus genap untuk Simpson 1/3

  const calc = useMemo(() => {
    const a = 0;
    const b = fnMode === 'trig' ? Math.PI : 2;
    const f =
      fnMode === 'poly'
        ? (x: number) => 0.4 * x ** 3 + 0.5
        : fnMode === 'trig'
          ? (x: number) => Math.sin(x) + 0.4
          : (x: number) => 2.2 * Math.exp(-0.5 * x * x);

    const exact =
      fnMode === 'poly'
        ? 0.1 * (b ** 4 - a ** 4) + 0.5 * (b - a)
        : fnMode === 'trig'
          ? 2 + 0.4 * Math.PI
          : 2.2 * Math.sqrt(Math.PI / 2) * 0.9544997361036416; // erf(sqrt(2))

    const n = Math.max(2, nSub % 2 === 0 ? nSub : nSub + 1);
    const h = (b - a) / n;

    let trapSum = 0.5 * (f(a) + f(b));
    for (let i = 1; i < n; i++) trapSum += f(a + i * h);
    const trap = h * trapSum;

    let simpSum = f(a) + f(b);
    for (let i = 1; i < n; i++) simpSum += (i % 2 === 1 ? 4 : 2) * f(a + i * h);
    const simp = (h / 3) * simpSum;

    const errTrap = Math.abs(trap - exact);
    const errSimp = Math.abs(simp - exact);

    return { a, b, f, exact, n, h, trap, simp, errTrap, errSimp };
  }, [fnMode, nSub]);

  return (
    <LabShell
      equation={`h = ${fmt(calc.h, 3)}  ·  Trapesium = ${fmt(calc.trap, 4)}  ·  Simpson 1/3 = ${fmt(calc.simp, 4)}`}
      onReset={() => {
        setFnMode('poly');
        setNSub(4);
      }}
      legend={[
        { label: 'Kurva Asli f(x)', colorVar: '--cv-f1' },
        { label: 'Pias Trapesium Linear', colorVar: '--cv-f2' },
        { label: 'Luas Eksak', colorVar: '--cv-f3' },
      ]}
      stage={
        <Graph
          height={330}
          testId="lab-graph-integrasi-numerik"
          view={{ x: [-0.3, calc.b + 0.4], y: [-0.3, 4.2] }}
          draw={(g) => {
            g.shadeBetween(calc.f, () => 0, calc.a, calc.b, g.col('area'), 60);
            for (let i = 0; i < calc.n; i++) {
              const x0 = calc.a + i * calc.h;
              const x1 = x0 + calc.h;
              const y0 = calc.f(x0);
              const y1 = calc.f(x1);
              g.path(
                [
                  [x0, 0],
                  [x0, y0],
                  [x1, y1],
                  [x1, 0],
                ],
                g.col('f2'),
                1.8
              );
              g.dot(x0, y0, g.col('tan'), 4);
            }
            g.dot(calc.b, calc.f(calc.b), g.col('tan'), 4);
            g.curve(calc.f, g.col('f1'), 2.8);
          }}
        />
      }
      controls={
        <div className="space-y-2.5">
          <Segmented
            value={fnMode}
            onChange={setFnMode}
            options={[
              { value: 'poly', label: '0,4x³ + 0,5' },
              { value: 'trig', label: 'sin(x) + 0,4' },
              { value: 'gauss', label: '2,2 e^(−0,5x²)' },
            ]}
          />
          <Slider id="num-n" label="Jumlah Pias Genap n" value={nSub} min={2} max={24} step={2} onChange={setNSub} />
        </div>
      }
      readouts={[
        { label: 'Nilai Integral Eksak', value: fmt(calc.exact, 5), tone: 'success' },
        { label: 'Trapesium / Galat O(h²)', value: `${fmt(calc.trap, 5)} (±${fmt(calc.errTrap, 5)})`, tone: 'warning' },
        { label: 'Simpson 1/3 / Galat O(h⁴)', value: `${fmt(calc.simp, 5)} (±${fmt(calc.errSimp, 6)})`, tone: 'accent' },
        { label: 'Lebar Langkah h = (b−a)/n', value: fmt(calc.h, 4) },
      ]}
    />
  );
}

// ============================================================================
// 6. GEOMETRI (Kuliah): Aljabar Linear Nilai Eigen, Vektor Eigen & Transformasi
// ============================================================================
export function AljabarLinearEigen() {
  const [a11, setA11] = useState(2.2);
  const [a12, setA12] = useState(0.8);
  const [a21, setA21] = useState(0.4);
  const [a22, setA22] = useState(1.4);

  const calc = useMemo(() => {
    const trace = a11 + a22;
    const det = a11 * a22 - a12 * a21;
    const disc = trace * trace - 4 * det;
    const isReal = disc >= 0;

    let eigStr = '';
    const eigVecs: { x: number; y: number; lambda: number }[] = [];

    if (isReal) {
      const sq = Math.sqrt(disc);
      const l1 = 0.5 * (trace + sq);
      const l2 = 0.5 * (trace - sq);
      eigStr = `λ₁ = ${fmt(l1, 2)}, λ₂ = ${fmt(l2, 2)}`;

      for (const lam of [l1, l2]) {
        let vx = 1;
        let vy = 0;
        if (Math.abs(a12) > 1e-4) {
          vx = a12;
          vy = lam - a11;
        } else if (Math.abs(a21) > 1e-4) {
          vx = lam - a22;
          vy = a21;
        } else {
          vx = Math.abs(lam - a11) < 1e-4 ? 1 : 0;
          vy = vx === 1 ? 0 : 1;
        }
        const nrm = Math.hypot(vx, vy) || 1;
        eigVecs.push({ x: vx / nrm, y: vy / nrm, lambda: lam });
      }
    } else {
      const im = Math.sqrt(-disc) / 2;
      eigStr = `${fmt(trace / 2, 2)} ± ${fmt(im, 2)}i (Rotasi)`;
    }

    return { trace, det, disc, isReal, eigStr, eigVecs };
  }, [a11, a12, a21, a22]);

  return (
    <LabShell
      equation={`det(A) = ${fmt(calc.det, 2)}  ·  tr(A) = ${fmt(calc.trace, 2)}  ·  ${calc.eigStr}`}
      onReset={() => {
        setA11(2.2);
        setA12(0.8);
        setA21(0.4);
        setA22(1.4);
      }}
      legend={[
        { label: 'Lingkaran Satuan Asal', colorVar: '--cv-axis', dashed: true },
        { label: 'Elips Hasil Transformasi A', colorVar: '--cv-f1' },
        { label: 'Arah Vektor Eigen Invarian', colorVar: '--cv-f2' },
      ]}
      stage={
        <Graph
          height={330}
          testId="lab-graph-eigen"
          view={{ x: [-4, 4], y: [-3.2, 3.2] }}
          draw={(g) => {
            const unitPts: [number, number][] = [];
            const transPts: [number, number][] = [];
            for (let i = 0; i <= 72; i++) {
              const t = (i / 72) * Math.PI * 2;
              const ux = Math.cos(t);
              const uy = Math.sin(t);
              unitPts.push([ux, uy]);
              transPts.push([a11 * ux + a12 * uy, a21 * ux + a22 * uy]);
            }
            g.path(unitPts, g.col('axis'), 1.4, [4, 4], true);
            g.path(transPts, g.col('f1'), 2.6, undefined, true);

            // Standard basis transformed
            g.arrow(0, 0, a11, a21, g.col('f3'), 2.0);
            g.arrow(0, 0, a12, a22, g.col('f3'), 2.0);

            if (calc.isReal) {
              calc.eigVecs.forEach((ev, idx) => {
                const tx = ev.x * ev.lambda;
                const ty = ev.y * ev.lambda;
                g.line(-ev.x * 3.5, -ev.y * 3.5, ev.x * 3.5, ev.y * 3.5, g.col('f2'), 1.3, [5, 5]);
                g.arrow(0, 0, tx, ty, g.col('tan'), 2.8);
                g.label(tx, ty, `λ${idx + 1}v${idx + 1}`, g.col('tan'), 6, -6);
              });
            }
          }}
        />
      }
      controls={
        <div className="space-y-1.5">
          <Slider id="eig-a11" label="Elemen a₁₁" value={a11} min={-2.5} max={3.0} step={0.1} onChange={setA11} formatValue={(v) => fmt(v, 1)} />
          <Slider id="eig-a12" label="Elemen a₁₂" value={a12} min={-2.0} max={2.0} step={0.1} onChange={setA12} formatValue={(v) => fmt(v, 1)} />
          <Slider id="eig-a21" label="Elemen a₂₁" value={a21} min={-2.0} max={2.0} step={0.1} onChange={setA21} formatValue={(v) => fmt(v, 1)} />
          <Slider id="eig-a22" label="Elemen a₂₂" value={a22} min={-2.5} max={3.0} step={0.1} onChange={setA22} formatValue={(v) => fmt(v, 1)} />
        </div>
      }
      readouts={[
        { label: 'Nilai Eigen (Eigenvalues)', value: calc.eigStr, tone: calc.isReal ? 'accent' : 'warning' },
        { label: 'Determinan (Skala Luas)', value: `${fmt(calc.det, 3)}${calc.det < 0 ? ' (Membalik Orientasi)' : ''}` },
        { label: 'Trace (λ₁ + λ₂)', value: fmt(calc.trace, 3) },
        { label: 'Diskriminan (tr² − 4det)', value: `${fmt(calc.disc, 2)} (${calc.isReal ? 'Real' : 'Kompleks'})`, tone: calc.isReal ? 'success' : 'warning' },
      ]}
    />
  );
}

// ============================================================================
// 7. GEOMETRI (SMA–Kuliah): Vektor 3D, Hasil Kali Silang & Jarak Titik ke Bidang
// ============================================================================
export function GeometriAnalitik3d() {
  const [ux, setUx] = useState(2.2);
  const [uy, setUy] = useState(0.6);
  const [vx, setVx] = useState(0.5);
  const [vy, setVy] = useState(2.0);
  const [uz, setUz] = useState(0.6);
  const [yawDeg, setYawDeg] = useState(32);

  const calc = useMemo(() => {
    const vz = 0.4;
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const crossMag = Math.hypot(nx, ny, nz);
    const dot = ux * vx + uy * vy + uz * vz;
    const uMag = Math.hypot(ux, uy, uz);
    const vMag = Math.hypot(vx, vy, vz);
    const angleDeg = (Math.acos(Math.max(-1, Math.min(1, dot / Math.max(1e-6, uMag * vMag)))) * 180) / Math.PI;
    // Test point P(2, 2, 3) distance to plane through origin with normal n
    const distP = crossMag > 1e-4 ? Math.abs(nx * 2 + ny * 2 + nz * 3) / crossMag : 0;
    return { vz, nx, ny, nz, crossMag, dot, angleDeg, distP };
  }, [ux, uy, uz, vx, vy]);

  return (
    <LabShell
      equation={`u × v = ⟨${fmt(calc.nx, 2)}, ${fmt(calc.ny, 2)}, ${fmt(calc.nz, 2)}⟩  ·  Luas = ${fmt(calc.crossMag, 2)}`}
      onReset={() => {
        setUx(2.2);
        setUy(0.6);
        setUz(0.6);
        setVx(0.5);
        setVy(2.0);
        setYawDeg(32);
      }}
      legend={[
        { label: 'Vektor u & v (Pembentuk Bidang)', colorVar: '--cv-f1' },
        { label: 'Normal Tegak Lurus n = u × v', colorVar: '--cv-f2' },
        { label: 'Proyeksi Jajar Genjang Luas |u × v|', colorVar: '--cv-f3' },
      ]}
      stage={
        <SimCanvas
          height={330}
          testId="lab-canvas-vektor3d"
          draw={(ctx, w, h, theme) => {
            const yaw = (yawDeg * Math.PI) / 180;
            const pitch = 0.42;
            const s = Math.min(w, h) / 7.5;
            const cx = w * 0.48;
            const cy = h * 0.58;

            const proj = (x: number, y: number, z: number): [number, number] => {
              const rx = x * Math.cos(yaw) - y * Math.sin(yaw);
              const ry = x * Math.sin(yaw) + y * Math.cos(yaw);
              const px = cx + rx * s;
              const py = cy - (z * Math.cos(pitch) + ry * Math.sin(pitch)) * s;
              return [px, py];
            };

            const drawVec = (x: number, y: number, z: number, col: string, label: string, lw = 2.6) => {
              const [x0, y0] = proj(0, 0, 0);
              const [x1, y1] = proj(x, y, z);
              ctx.strokeStyle = col;
              ctx.lineWidth = lw;
              ctx.beginPath();
              ctx.moveTo(x0, y0);
              ctx.lineTo(x1, y1);
              ctx.stroke();
              const a = Math.atan2(y1 - y0, x1 - x0);
              ctx.fillStyle = col;
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(x1 - 9 * Math.cos(a - 0.38), y1 - 9 * Math.sin(a - 0.38));
              ctx.lineTo(x1 - 9 * Math.cos(a + 0.38), y1 - 9 * Math.sin(a + 0.38));
              ctx.closePath();
              ctx.fill();
              ctx.font = '600 12px "JetBrains Mono", monospace';
              ctx.fillText(label, x1 + 6, y1 - 6);
            };

            // 3D Axes
            const [ox, oy] = proj(0, 0, 0);
            for (const [ax, ay, az, lbl] of [
              [3, 0, 0, 'X'],
              [0, 3, 0, 'Y'],
              [0, 0, 3, 'Z'],
            ] as const) {
              const [px, py] = proj(ax, ay, az);
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(ox, oy);
              ctx.lineTo(px, py);
              ctx.stroke();
              ctx.fillStyle = theme.muted;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText(lbl, px + 4, py);
            }

            // Parallelogram spanned by u and v
            const p0 = proj(0, 0, 0);
            const pu = proj(ux, uy, uz);
            const puv = proj(ux + vx, uy + vy, uz + calc.vz);
            const pv = proj(vx, vy, calc.vz);
            ctx.fillStyle = 'rgba(52, 211, 153, 0.16)';
            ctx.strokeStyle = theme.f3;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(p0[0], p0[1]);
            ctx.lineTo(pu[0], pu[1]);
            ctx.lineTo(puv[0], puv[1]);
            ctx.lineTo(pv[0], pv[1]);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            drawVec(ux, uy, uz, theme.f1, 'u');
            drawVec(vx, vy, calc.vz, theme.f3, 'v');
            // Scale normal vector nicely into view
            const nScale = calc.crossMag > 2.6 ? 2.5 / calc.crossMag : 1;
            drawVec(calc.nx * nScale, calc.ny * nScale, calc.nz * nScale, theme.f2, 'n = u×v', 2.8);
          }}
        />
      }
      controls={
        <div className="space-y-1.5">
          <Slider id="v3-ux" label="Komponen u_x" value={ux} min={-2.5} max={2.8} step={0.2} onChange={setUx} formatValue={(v) => fmt(v, 1)} />
          <Slider id="v3-uy" label="Komponen u_y" value={uy} min={-2.5} max={2.8} step={0.2} onChange={setUy} formatValue={(v) => fmt(v, 1)} />
          <Slider id="v3-uz" label="Komponen u_z" value={uz} min={-1.5} max={2.0} step={0.2} onChange={setUz} formatValue={(v) => fmt(v, 1)} />
          <Slider id="v3-vx" label="Komponen v_x" value={vx} min={-2.5} max={2.8} step={0.2} onChange={setVx} formatValue={(v) => fmt(v, 1)} />
          <Slider id="v3-vy" label="Komponen v_y" value={vy} min={-2.5} max={2.8} step={0.2} onChange={setVy} formatValue={(v) => fmt(v, 1)} />
          <Slider id="v3-yaw" label="Sudut Kamera 3D" value={yawDeg} min={-60} max={90} step={4} unit="°" onChange={setYawDeg} />
        </div>
      }
      readouts={[
        { label: 'Normal Bidang n = u × v', value: `⟨${fmt(calc.nx, 2)}, ${fmt(calc.ny, 2)}, ${fmt(calc.nz, 2)}⟩`, tone: 'accent' },
        { label: 'Luas Jajar Genjang ‖u × v‖', value: `${fmt(calc.crossMag, 2)} satuan²`, tone: 'success' },
        { label: 'Dot Product u · v / Sudut', value: `${fmt(calc.dot, 2)}  (${fmt(calc.angleDeg, 1)}°)` },
        { label: 'Jarak Titik P(2,2,3) ke Bidang', value: `${fmt(calc.distP, 2)} satuan` },
      ]}
    />
  );
}

// ============================================================================
// 8. DATA & PELUANG (SMA–Kuliah): Peluang Bersyarat, Teorema Bayes & QC
// ============================================================================
export function KombinatorikaBayes() {
  const [priorPct, setPriorPct] = useState(5); // P(A) % cacat / kejadian
  const [sensPct, setSensPct] = useState(95); // P(Pos|A)
  const [specPct, setSpecPct] = useState(92); // P(Neg|A')

  const calc = useMemo(() => {
    const pA = priorPct / 100;
    const pNotA = 1 - pA;
    const pPosGivenA = sensPct / 100;
    const pPosGivenNotA = 1 - specPct / 100;

    const truePos = pA * pPosGivenA;
    const falsePos = pNotA * pPosGivenNotA;
    const falseNeg = pA * (1 - pPosGivenA);
    const trueNeg = pNotA * (specPct / 100);

    const pPos = truePos + falsePos;
    const posterior = pPos > 0 ? truePos / pPos : 0; // P(A | Pos)
    const npv = trueNeg + falseNeg > 0 ? trueNeg / (trueNeg + falseNeg) : 0;

    return { pA, truePos, falsePos, falseNeg, trueNeg, pPos, posterior, npv };
  }, [priorPct, sensPct, specPct]);

  return (
    <LabShell
      equation={`P(A | +) = [P(+|A)·P(A)] / P(+) = ${fmt(calc.posterior * 100, 1)}%`}
      onReset={() => {
        setPriorPct(5);
        setSensPct(95);
        setSpecPct(92);
      }}
      legend={[
        { label: 'Positif Benar (True Positive)', colorVar: '--cv-f3' },
        { label: 'Alarm Palsu (False Positive)', colorVar: '--cv-f2' },
        { label: 'Negatif Benar (True Negative)', colorVar: '--cv-f1' },
      ]}
      stage={
        <SimCanvas
          height={330}
          testId="lab-canvas-bayes"
          draw={(ctx, w, h, theme) => {
            const padX = 28;
            const barW = w - padX * 2;
            const totalY = 64;
            const barH = 44;

            // Bar 1: Prior Population (A vs A')
            ctx.fillStyle = theme.ink;
            ctx.font = '600 12px "JetBrains Mono", monospace';
            ctx.fillText(`Populasi Awal: P(A) = ${priorPct}% vs P(A') = ${100 - priorPct}%`, padX, totalY - 12);

            const wA = barW * calc.pA;
            ctx.fillStyle = theme.f2;
            ctx.fillRect(padX, totalY, Math.max(2, wA), barH);
            ctx.fillStyle = theme.f1;
            ctx.fillRect(padX + wA, totalY, barW - wA, barH);

            // Bar 2: All Positive Test Results breakdown (Bayes denominator)
            const y2 = 165;
            ctx.fillStyle = theme.ink;
            ctx.fillText(
              `Semua Hasil Uji Positif P(+) = ${fmt(calc.pPos * 100, 2)}% → Posterior P(A|+) = ${fmt(calc.posterior * 100, 1)}%`,
              padX,
              y2 - 12
            );
            const tpShare = calc.pPos > 0 ? calc.truePos / calc.pPos : 0;
            const wTP = barW * tpShare;
            ctx.fillStyle = theme.f3;
            ctx.fillRect(padX, y2, wTP, barH);
            ctx.fillStyle = theme.f2;
            ctx.fillRect(padX + wTP, y2, barW - wTP, barH);

            ctx.fillStyle = theme.ink;
            ctx.font = '600 11px "JetBrains Mono", monospace';
            if (wTP > 68) ctx.fillText(`TP ${fmt(tpShare * 100, 1)}%`, padX + 8, y2 + 26);
            if (barW - wTP > 68) ctx.fillText(`FP ${fmt((1 - tpShare) * 100, 1)}%`, padX + wTP + 8, y2 + 26);

            // Bar 3: Matrix Summary counts per 1,000 samples
            const y3 = 262;
            ctx.fillStyle = theme.muted;
            ctx.font = '12px "JetBrains Mono", monospace';
            ctx.fillText(
              `Simulasi 1.000 sampel: TP = ${Math.round(calc.truePos * 1000)} · FP = ${Math.round(calc.falsePos * 1000)} · FN = ${Math.round(calc.falseNeg * 1000)} · TN = ${Math.round(calc.trueNeg * 1000)}`,
              padX,
              y3
            );
          }}
        />
      }
      controls={
        <div className="space-y-2">
          <Slider id="bay-prior" label="Prevalensi Prior P(A)" value={priorPct} min={1} max={50} step={1} unit="%" onChange={setPriorPct} />
          <Slider id="bay-sens" label="Sensitivitas P(+|A)" value={sensPct} min={60} max={99} step={1} unit="%" onChange={setSensPct} />
          <Slider id="bay-spec" label="Spesifisitas P(−|A′)" value={specPct} min={60} max={99} step={1} unit="%" onChange={setSpecPct} />
        </div>
      }
      readouts={[
        { label: 'Posterior Bayes P(A|+)', value: `${fmt(calc.posterior * 100, 2)}%`, tone: calc.posterior >= 0.5 ? 'success' : 'warning' },
        { label: 'Total Uji Positif P(+)', value: `${fmt(calc.pPos * 100, 2)}%` },
        { label: 'Nilai Prediksi Negatif P(A′|−)', value: `${fmt(calc.npv * 100, 2)}%`, tone: 'accent' },
        { label: 'Rasio Alarm Palsu (1 − Spec)', value: `${100 - specPct}%` },
      ]}
    />
  );
}
