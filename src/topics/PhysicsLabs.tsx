import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import Graph from '../components/Graph';
import SimCanvas from '../components/SimCanvas';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import { fmt } from '../lib/graph';

export function GerakParabola() {
  const [v0, setV0] = useState(28);
  const [angleDeg, setAngleDeg] = useState(45);
  const [h0, setH0] = useState(0);
  const [g, setG] = useState(9.81);
  const [drag, setDrag] = useState(0.08);
  const [showCompare, setShowCompare] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [tSim, setTSim] = useState(0);

  const rad = (angleDeg * Math.PI) / 180;
  const vx0 = v0 * Math.cos(rad);
  const vy0 = v0 * Math.sin(rad);

  // Vacuum analytics with initial height h0
  const tFlightVac = (vy0 + Math.sqrt(vy0 * vy0 + 2 * g * h0)) / g;
  const maxHeightVac = h0 + (vy0 * vy0) / (2 * g);
  const rangeVac = vx0 * tFlightVac;

  // Numerical integration with quadratic air drag
  const dt = 0.025;
  const dragPts: { t: number; x: number; y: number; vx: number; vy: number }[] = [];
  {
    let x = 0;
    let y = h0;
    let vx = vx0;
    let vy = vy0;
    let t = 0;
    dragPts.push({ t, x, y, vx, vy });
    for (let i = 0; i < 800; i++) {
      const speed = Math.hypot(vx, vy);
      const ax = -(drag * 0.05) * speed * vx;
      const ay = -g - (drag * 0.05) * speed * vy;
      vx += ax * dt;
      vy += ay * dt;
      x += vx * dt;
      y += vy * dt;
      t += dt;
      dragPts.push({ t, x, y: Math.max(0, y), vx, vy });
      if (y <= 0 && i > 2) break;
    }
  }
  const lastDrag = dragPts[dragPts.length - 1];
  const maxHeightDrag = dragPts.reduce((m, p) => Math.max(m, p.y), h0);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const el = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTSim((prev) => {
        const next = prev + el;
        return next > lastDrag.t + 0.6 ? 0 : next;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, lastDrag.t]);

  const currentIdx = Math.min(
    dragPts.length - 1,
    Math.max(0, Math.floor(Math.min(tSim, lastDrag.t) / dt))
  );
  const curr = dragPts[currentIdx];
  const currSpeed = Math.hypot(curr.vx, curr.vy);
  const eTotal0 = 0.5 * v0 * v0 + g * h0;
  const eKRatio = eTotal0 > 0 ? Math.min(1, (0.5 * currSpeed * currSpeed) / eTotal0) : 0;
  const ePRatio = eTotal0 > 0 ? Math.min(1, (g * curr.y) / eTotal0) : 0;

  const worldW = Math.max(30, Math.ceil(rangeVac / 10) * 10 + 12);
  const worldH = Math.max(20, Math.ceil(maxHeightVac / 5) * 5 + 8);

  return (
    <LabShell
      equation={`v₀=${v0} m/s · θ=${angleDeg}° · h₀=${h0} m · g=${fmt(g, 2)} m/s²`}
      onReset={() => {
        setV0(28);
        setAngleDeg(45);
        setH0(0);
        setG(9.81);
        setDrag(0.08);
        setShowCompare(true);
        setTSim(0);
        setPlaying(true);
      }}
      legend={[
        { label: 'Lintasan vakum ideal (θ aktif)', colorVar: '--cv-f2', dashed: true },
        { label: 'Lintasan nyata (dengan hambatan udara)', colorVar: '--cv-f1' },
        { label: 'Proyektil, vektor v & pembanding 30°/60°', colorVar: '--cv-tan' },
      ]}
      stage={
        <div className="space-y-2.5">
          <SimCanvas
            testId="lab-sim-parabola"
            draw={(ctx, w, h, theme) => {
              const padL = 48;
              const padB = 38;
              const padT = 28;
              const padR = 24;
              const uw = w - padL - padR;
              const uh = h - padT - padB;
              const toX = (xm: number) => padL + (xm / worldW) * uw;
              const toY = (ym: number) => h - padB - (ym / worldH) * uh;

              // Ground & Axes
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(padL, padT);
              ctx.lineTo(padL, h - padB);
              ctx.lineTo(w - padR, h - padB);
              ctx.stroke();

              // Launch pedestal when h0 > 0
              if (h0 > 0) {
                ctx.fillStyle = theme.axis;
                ctx.globalAlpha = 0.28;
                ctx.fillRect(padL - 8, toY(h0), 16, h - padB - toY(h0));
                ctx.globalAlpha = 1;
              }

              ctx.fillStyle = theme.muted;
              ctx.font = '11px "JetBrains Mono", monospace';
              const stepX = Math.max(10, Math.round(worldW / 5));
              for (let m = 0; m <= worldW; m += stepX) {
                ctx.fillText(`${m}m`, toX(m) - 10, h - padB + 18);
              }
              const stepY = Math.max(5, Math.round(worldH / 4));
              for (let ym = 0; ym <= worldH; ym += stepY) {
                ctx.fillText(`${ym}m`, 6, toY(ym) + 4);
              }

              // Reference trajectories at 30° & 60°
              if (showCompare) {
                [30, 60].forEach((cmpDeg) => {
                  if (Math.abs(cmpDeg - angleDeg) < 2) return;
                  const cr = (cmpDeg * Math.PI) / 180;
                  const cvx = v0 * Math.cos(cr);
                  const cvy = v0 * Math.sin(cr);
                  const ctMax = (cvy + Math.sqrt(cvy * cvy + 2 * g * h0)) / g;
                  ctx.save();
                  ctx.setLineDash([3, 4]);
                  ctx.strokeStyle = theme.muted;
                  ctx.globalAlpha = 0.45;
                  ctx.lineWidth = 1.4;
                  ctx.beginPath();
                  for (let i = 0; i <= 50; i++) {
                    const tt = (i / 50) * ctMax;
                    const px = toX(cvx * tt);
                    const py = toY(Math.max(0, h0 + cvy * tt - 0.5 * g * tt * tt));
                    if (i === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                  }
                  ctx.stroke();
                  ctx.fillStyle = theme.muted;
                  ctx.fillText(`${cmpDeg}°`, toX(cvx * ctMax * 0.52), toY(h0 + (cvy * cvy) / (2 * g)) - 5);
                  ctx.restore();
                });
              }

              // Ideal vacuum curve
              ctx.save();
              ctx.setLineDash([6, 5]);
              ctx.strokeStyle = theme.f2;
              ctx.lineWidth = 2;
              ctx.beginPath();
              for (let i = 0; i <= 80; i++) {
                const tt = (i / 80) * tFlightVac;
                const px = toX(vx0 * tt);
                const py = toY(Math.max(0, h0 + vy0 * tt - 0.5 * g * tt * tt));
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.stroke();
              ctx.restore();

              // Drag trajectory
              ctx.strokeStyle = theme.f1;
              ctx.lineWidth = 3;
              ctx.beginPath();
              dragPts.forEach((p, idx) => {
                const px = toX(p.x);
                const py = toY(p.y);
                if (idx === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              });
              ctx.stroke();

              // Projectile dot + velocity vector arrow
              const cx = toX(curr.x);
              const cy = toY(curr.y);
              const scaleV = 1.5;
              ctx.strokeStyle = theme.tan;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.lineTo(cx + curr.vx * scaleV, cy - curr.vy * scaleV);
              ctx.stroke();

              ctx.fillStyle = theme.tan;
              ctx.beginPath();
              ctx.arc(cx, cy, 7, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = theme.ink;
              ctx.font = 'bold 11px "JetBrains Mono", monospace';
              ctx.fillText(
                `t=${curr.t.toFixed(2)}s  (${curr.x.toFixed(1)}m, ${curr.y.toFixed(1)}m)`,
                Math.min(w - 200, Math.max(padL + 8, cx + 12)),
                Math.max(22, cy - 12)
              );
            }}
          />
          <div className="grid grid-cols-2 gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[11px] font-mono tabular-nums">
            <div>
              <div className="flex justify-between text-[var(--muted)]">
                <span>Fraksi Energi Kinetik (Eₖ/m)</span>
                <span className="text-[var(--ink)]">{Math.round(eKRatio * 100)}%</span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface)]">
                <div className="h-full bg-[var(--accent)]" style={{ width: `${Math.round(eKRatio * 100)}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[var(--muted)]">
                <span>Fraksi Energi Potensial (U_g/m)</span>
                <span className="text-[var(--ink)]">{Math.round(ePRatio * 100)}%</span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface)]">
                <div className="h-full bg-[var(--warning)]" style={{ width: `${Math.round(ePRatio * 100)}%` }} />
              </div>
            </div>
          </div>
        </div>
      }
      stageFooter={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] whitespace-nowrap"
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
            {playing ? 'Jeda' : 'Putar'}
          </button>
          <button
            type="button"
            onClick={() => setTSim(0)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] whitespace-nowrap"
          >
            <RotateCcw size={13} />
            Ulang Tembak
          </button>
          <button
            type="button"
            onClick={() => setShowCompare((c) => !c)}
            className={`inline-flex items-center rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              showCompare
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'
            }`}
          >
            {showCompare ? 'Sembunyikan 30° / 60°' : 'Bandingkan 30° / 60°'}
          </button>
        </div>
      }
      controls={
        <>
          <Slider id="v0" label="Kecepatan Awal" value={v0} min={10} max={50} step={1} unit="m/s" onChange={(v) => { setV0(v); setTSim(0); }} />
          <Slider id="angle" label="Sudut Elevasi" value={angleDeg} min={10} max={85} step={1} unit="°" onChange={(v) => { setAngleDeg(v); setTSim(0); }} />
          <Slider id="h0" label="Ketinggian Awal (h₀)" value={h0} min={0} max={30} step={1} unit="m" onChange={(v) => { setH0(v); setTSim(0); }} />
          <Slider id="drag" label="Hambatan Udara" value={drag} min={0} max={0.4} step={0.02} onChange={(v) => { setDrag(v); setTSim(0); }} />
          <div className="pt-2">
            <div className="mb-1.5 text-xs font-medium text-[var(--muted)]">Preset Gravitasi Planet</div>
            <Segmented
              value={String(g)}
              onChange={(v) => { setG(Number(v)); setTSim(0); }}
              options={[
                { value: '9.81', label: 'Bumi (9,81)' },
                { value: '1.62', label: 'Bulan (1,62)' },
                { value: '3.71', label: 'Mars (3,71)' },
              ]}
            />
          </div>
        </>
      }
      readouts={[
        { label: 'Jangkauan Nyata', value: `${lastDrag.x.toFixed(1)} m`, tone: 'accent' },
        { label: 'Jangkauan Vakum', value: `${rangeVac.toFixed(1)} m` },
        { label: 'Tinggi Maksimum', value: `${maxHeightDrag.toFixed(1)} m` },
        { label: 'Laju Tumbuk Akhir', value: `${fmt(Math.hypot(lastDrag.vx, lastDrag.vy), 1)} m/s`, tone: 'warning' },
      ]}
    />
  );
}

export function OsilasiPegas() {
  const [m, setM] = useState(2.0);
  const [k, setK] = useState(18);
  const [c, setC] = useState(1.6);
  const [x0, setX0] = useState(1.8);
  const [playing, setPlaying] = useState(true);
  const [tAnim, setTAnim] = useState(0);

  const wn = Math.sqrt(k / m);
  const cCrit = 2 * Math.sqrt(m * k);
  const zeta = c / cCrit;

  const evalX = (t: number) => {
    if (zeta < 0.999) {
      const wd = wn * Math.sqrt(1 - zeta * zeta);
      const decay = Math.exp(-zeta * wn * t);
      return x0 * decay * (Math.cos(wd * t) + ((zeta * wn) / wd) * Math.sin(wd * t));
    }
    if (Math.abs(zeta - 1) <= 0.001) {
      return x0 * (1 + wn * t) * Math.exp(-wn * t);
    }
    const r1 = -wn * (zeta - Math.sqrt(zeta * zeta - 1));
    const r2 = -wn * (zeta + Math.sqrt(zeta * zeta - 1));
    const c1 = (r2 * x0) / (r2 - r1);
    const c2 = x0 - c1;
    return c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t);
  };

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTAnim((prev) => (prev + dt > 10 ? 0 : prev + dt));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const regime =
    zeta < 0.98
      ? 'Underdamped (Berosilasi)'
      : zeta <= 1.03
        ? 'Redaman Kritis (Tercepat)'
        : 'Overdamped (Tanpa Osilasi)';

  const currX = evalX(tAnim);

  return (
    <LabShell
      equation={`m=${fmt(m)}kg · k=${k} N/m · ζ=${fmt(zeta, 2)}`}
      onReset={() => {
        setM(2);
        setK(18);
        setC(1.6);
        setX0(1.8);
        setTAnim(0);
        setPlaying(true);
      }}
      legend={[
        { label: 'Simpangan x(t)', colorVar: '--cv-f1' },
        { label: 'Selubung eksponensial ±x₀e^(−ζωₙt)', colorVar: '--cv-f2', dashed: true },
        { label: 'Posisi massa saat t', colorVar: '--cv-tan' },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={175}
            testId="lab-sim-spring-rig"
            draw={(ctx, w, h, theme) => {
              const eqX = w * 0.5;
              const massX = Math.max(90, Math.min(w - 70, eqX + currX * (w * 0.17)));
              const cy = h * 0.52;

              // Wall on left
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(40, 28);
              ctx.lineTo(40, h - 28);
              ctx.stroke();

              // Equilibrium marker
              ctx.save();
              ctx.setLineDash([4, 4]);
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(eqX, 24);
              ctx.lineTo(eqX, h - 24);
              ctx.stroke();
              ctx.restore();

              // Spring coils
              ctx.strokeStyle = theme.f1;
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              const coils = 12;
              const startX = 40;
              const endX = massX - 28;
              ctx.moveTo(startX, cy);
              for (let i = 1; i < coils; i++) {
                const px = startX + (i / coils) * (endX - startX);
                const py = cy + (i % 2 === 0 ? -14 : 14);
                ctx.lineTo(px, py);
              }
              ctx.lineTo(endX, cy);
              ctx.stroke();

              // Damper symbol below spring
              ctx.strokeStyle = theme.f2;
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.moveTo(startX, cy + 34);
              ctx.lineTo((startX + endX) / 2, cy + 34);
              ctx.stroke();
              ctx.strokeRect((startX + endX) / 2 - 12, cy + 26, 24, 16);
              ctx.beginPath();
              ctx.moveTo((startX + endX) / 2 + 12, cy + 34);
              ctx.lineTo(endX, cy + 34);
              ctx.stroke();

              // Mass block
              ctx.fillStyle = theme.tan;
              ctx.fillRect(massX - 28, cy - 28, 56, 68);
              ctx.fillStyle = theme.bg;
              ctx.font = 'bold 12px "JetBrains Mono", monospace';
              ctx.fillText(`${m.toFixed(1)}kg`, massX - 18, cy + 6);

              ctx.fillStyle = theme.ink;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText(`t = ${tAnim.toFixed(2)}s  ·  x = ${currX.toFixed(2)} m`, 56, 24);
            }}
          />
          <Graph
            height={230}
            testId="lab-graph-spring"
            view={{ x: [0, 10], y: [-2.4, 2.4] }}
            draw={(g) => {
              if (zeta < 1) {
                g.curve((t) => (t >= 0 ? x0 * Math.exp(-zeta * wn * t) : NaN), g.col('f2'), 1.5, [5, 4]);
                g.curve((t) => (t >= 0 ? -x0 * Math.exp(-zeta * wn * t) : NaN), g.col('f2'), 1.5, [5, 4]);
              }
              g.curve((t) => (t >= 0 ? evalX(t) : NaN), g.col('f1'), 2.8);
              g.dot(tAnim, currX, g.col('tan'), 6);
            }}
          />
        </div>
      }
      stageFooter={
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
        >
          {playing ? <Pause size={13} /> : <Play size={13} />}
          {playing ? 'Jeda Animasi' : 'Putar Animasi'}
        </button>
      }
      controls={
        <>
          <Slider id="mass" label="Massa (m)" value={m} min={0.5} max={5} step={0.5} unit="kg" onChange={setM} />
          <Slider id="stiffness" label="Konstanta Pegas" value={k} min={4} max={40} step={1} unit="N/m" onChange={setK} />
          <Slider id="damping" label="Redaman (c)" value={c} min={0} max={24} step={0.4} unit="Ns/m" onChange={setC} />
          <Slider id="x0" label="Simpangan Awal" value={x0} min={0.5} max={2.2} step={0.1} unit="m" onChange={setX0} />
        </>
      }
      readouts={[
        { label: 'Frekuensi Alami ωₙ', value: `${fmt(wn, 2)} rad/s`, tone: 'accent' },
        { label: 'Rasio Redaman (ζ)', value: fmt(zeta, 2), tone: zeta < 1 ? 'warning' : 'success' },
        { label: 'Redaman Kritis c_c', value: `${fmt(cCrit, 2)} Ns/m` },
        { label: 'Rezim Getaran', value: regime },
      ]}
    />
  );
}

export function Termodinamika() {
  const [processType, setProcessType] = useState<'isotermal' | 'adiabatik' | 'isobarik'>('isotermal');
  const [nMol, setNMol] = useState(1.5);
  const [tempK, setTempK] = useState(360);
  const [v2, setV2] = useState(5.0);
  const R = 8.314;
  const gamma = 1.4;
  const v1 = 1.5;

  // P in kPa when V in Liters (10^-3 m3): P(kPa) = nRT / V(L)
  const p1 = (nMol * R * tempK) / v1;
  let workJ = 0;
  let deltaUJ = 0;
  let p2 = p1;
  let t2 = tempK;

  if (processType === 'isotermal') {
    p2 = (nMol * R * tempK) / v2;
    workJ = nMol * R * tempK * Math.log(v2 / v1);
    deltaUJ = 0;
  } else if (processType === 'adiabatik') {
    p2 = p1 * Math.pow(v1 / v2, gamma);
    t2 = tempK * Math.pow(v1 / v2, gamma - 1);
    workJ = ((p1 * v1 - p2 * v2) / (gamma - 1));
    deltaUJ = -workJ;
  } else {
    p2 = p1;
    t2 = tempK * (v2 / v1);
    workJ = p1 * (v2 - v1);
    deltaUJ = nMol * (2.5 * R) * (t2 - tempK);
  }
  const heatJ = deltaUJ + workJ;

  const evalCurve = (v: number) => {
    if (v < 0.8 || v > 8) return NaN;
    if (processType === 'isotermal') return ((nMol * R * tempK) / v) / 1000;
    if (processType === 'adiabatik') return (p1 * Math.pow(v1 / v, gamma)) / 1000;
    return p1 / 1000;
  };

  return (
    <LabShell
      equation={`n=${nMol} mol · T₁=${tempK} K · V: ${v1}L → ${fmt(v2, 1)}L`}
      onReset={() => {
        setProcessType('isotermal');
        setNMol(1.5);
        setTempK(360);
        setV2(5.0);
      }}
      legend={[
        { label: 'Kurva Proses P(V) (MPa vs Liter)', colorVar: '--cv-f1' },
        { label: 'Usaha mekanis W = ∫P dV', colorVar: '--cv-area' },
        { label: 'Keadaan Awal (1) & Akhir (2)', colorVar: '--cv-tan' },
      ]}
      stage={
        <Graph
          testId="lab-graph-termo"
          view={{ x: [0.5, 7.5], y: [0, 5] }}
          draw={(g) => {
            g.shadeBetween(evalCurve, () => 0, v1, v2, g.col('area'), 120);
            g.curve(evalCurve, g.col('f1'), 3);
            g.dot(v1, p1 / 1000, g.col('tan'), 6);
            g.label(v1, p1 / 1000, `1 (${fmt(p1 / 1000, 2)} MPa)`, g.col('tan'), 8, -10);
            g.dot(v2, p2 / 1000, g.col('f2'), 6);
            g.label(v2, p2 / 1000, `2 (${fmt(p2 / 1000, 2)} MPa)`, g.col('f2'), 8, -10);
          }}
        />
      }
      controls={
        <>
          <div className="pb-2">
            <div className="mb-1.5 text-xs font-medium text-[var(--muted)]">Jenis Proses Termodinamika</div>
            <Segmented
              value={processType}
              onChange={setProcessType}
              options={[
                { value: 'isotermal', label: 'Isotermal' },
                { value: 'adiabatik', label: 'Adiabatik (γ=1,4)' },
                { value: 'isobarik', label: 'Isobarik' },
              ]}
            />
          </div>
          <Slider id="mol" label="Jumlah Mol (n)" value={nMol} min={0.5} max={3} step={0.1} unit="mol" onChange={setNMol} />
          <Slider id="temp" label="Suhu Awal (T₁)" value={tempK} min={250} max={600} step={10} unit="K" onChange={setTempK} />
          <Slider id="v2" label="Volume Akhir V₂" value={v2} min={2} max={7} step={0.1} unit="L" onChange={setV2} />
        </>
      }
      readouts={[
        { label: 'Usaha (W)', value: `${(workJ / 1000).toFixed(2)} kJ`, tone: 'accent' },
        { label: 'Kalor (Q)', value: `${(heatJ / 1000).toFixed(2)} kJ`, tone: 'warning' },
        { label: 'Perubahan ΔU', value: `${(deltaUJ / 1000).toFixed(2)} kJ` },
        { label: 'Suhu Akhir T₂', value: `${t2.toFixed(0)} K`, tone: 'success' },
      ]}
    />
  );
}

function wavelengthToRgb(nm: number): string {
  if (nm < 450) return 'rgba(129, 140, 248, 0.92)';
  if (nm < 495) return 'rgba(56, 189, 248, 0.92)';
  if (nm < 570) return 'rgba(52, 211, 153, 0.92)';
  if (nm < 595) return 'rgba(250, 204, 21, 0.92)';
  if (nm < 625) return 'rgba(251, 146, 60, 0.92)';
  return 'rgba(248, 113, 113, 0.92)';
}

export function GelombangOptik() {
  const [lambdaNm, setLambdaNm] = useState(532); // green laser nm
  const [slitMm, setSlitMm] = useState(0.2); // slit separation d in mm
  const [screenM, setScreenM] = useState(1.5); // screen distance L in m
  const [slitWidthUm, setSlitWidthUm] = useState(40); // single slit envelope a in um

  const lambdaM = lambdaNm * 1e-9;
  const dM = slitMm * 1e-3;
  const aM = slitWidthUm * 1e-6;
  const fringeSpacingMm = ((lambdaM * screenM) / dM) * 1000;
  const beamCol = wavelengthToRgb(lambdaNm);

  const intensityAtYmm = (yMm: number) => {
    const yM = yMm * 1e-3;
    const sinTh = yM / Math.hypot(screenM, yM);
    const phi = (Math.PI * dM * sinTh) / lambdaM;
    const beta = (Math.PI * aM * sinTh) / lambdaM;
    const diffEnv = Math.abs(beta) < 1e-6 ? 1 : Math.pow(Math.sin(beta) / beta, 2);
    return diffEnv * Math.pow(Math.cos(phi), 2);
  };

  return (
    <LabShell
      equation={`λ = ${lambdaNm} nm · d = ${fmt(slitMm, 2)} mm · Δy = ${fringeSpacingMm.toFixed(2)} mm`}
      onReset={() => {
        setLambdaNm(532);
        setSlitMm(0.2);
        setScreenM(1.5);
        setSlitWidthUm(40);
      }}
      legend={[
        { label: 'Profil Intensitas I(y) / I₀', colorVar: '--cv-f1' },
        { label: 'Pita Terang Orde m = 0, ±1', colorVar: '--cv-tan' },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={165}
            testId="lab-sim-optics"
            draw={(ctx, w, h, theme) => {
              const slitX = w * 0.22;
              const scrX = w * 0.85;
              const cy = h * 0.5;
              const gapPx = 14 + slitMm * 40;

              // Barrier with two slits
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.moveTo(slitX, 18);
              ctx.lineTo(slitX, cy - gapPx / 2 - 4);
              ctx.moveTo(slitX, cy - gapPx / 2 + 4);
              ctx.lineTo(slitX, cy + gapPx / 2 - 4);
              ctx.moveTo(slitX, cy + gapPx / 2 + 4);
              ctx.lineTo(slitX, h - 18);
              ctx.stroke();

              // Wavefront arcs from both slits
              ctx.strokeStyle = beamCol;
              ctx.globalAlpha = 0.28;
              ctx.lineWidth = 1.4;
              for (let r = 18; r < scrX - slitX; r += 22) {
                ctx.beginPath();
                ctx.arc(slitX, cy - gapPx / 2, r, -0.65, 0.65);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(slitX, cy + gapPx / 2, r, -0.65, 0.65);
                ctx.stroke();
              }
              ctx.globalAlpha = 1;

              // Screen fringe strip on right
              for (let py = 20; py < h - 20; py += 2) {
                const yMm = ((py - cy) / (h * 0.4)) * 12;
                const inten = intensityAtYmm(yMm);
                ctx.fillStyle = beamCol;
                ctx.globalAlpha = Math.max(0.05, inten);
                ctx.fillRect(scrX, py, 16, 2);
              }
              ctx.globalAlpha = 1;
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 1.5;
              ctx.strokeRect(scrX, 20, 16, h - 40);

              ctx.fillStyle = theme.ink;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText(`POLA INTERFERENSI LAYAR (λ=${lambdaNm} nm)`, 16, 20);
              ctx.fillStyle = theme.muted;
              ctx.fillText(`Jarak Celah d=${fmt(slitMm, 2)}mm`, 16, h - 12);
            }}
          />
          <Graph
            height={230}
            testId="lab-graph-optics"
            view={{ x: [-12, 12], y: [-0.1, 1.15] }}
            draw={(g) => {
              g.curve((yMm) => intensityAtYmm(yMm), g.col('f1'), 2.8);
              g.dot(0, 1, g.col('tan'), 5);
              if (fringeSpacingMm <= 12) {
                g.dot(fringeSpacingMm, intensityAtYmm(fringeSpacingMm), g.col('tan'), 5);
                g.dot(-fringeSpacingMm, intensityAtYmm(-fringeSpacingMm), g.col('tan'), 5);
                g.label(fringeSpacingMm, intensityAtYmm(fringeSpacingMm), `m=1`, g.col('tan'), 6, -8);
              }
            }}
          />
        </div>
      }
      controls={
        <>
          <Slider id="opt-lam" label="Panjang Gelombang λ" value={lambdaNm} min={400} max={700} step={5} unit="nm" onChange={setLambdaNm} />
          <Slider id="opt-d" label="Jarak Antar Celah (d)" value={slitMm} min={0.08} max={0.5} step={0.02} unit="mm" onChange={setSlitMm} />
          <Slider id="opt-l" label="Jarak Layar (L)" value={screenM} min={0.5} max={3.0} step={0.1} unit="m" onChange={setScreenM} />
          <Slider id="opt-a" label="Lebar Celah (a)" value={slitWidthUm} min={15} max={100} step={5} unit="µm" onChange={setSlitWidthUm} />
        </>
      }
      readouts={[
        { label: 'Jarak Antar Pita Δy', value: `${fringeSpacingMm.toFixed(2)} mm`, tone: 'accent' },
        { label: 'Sudut Orde ke-1 θ₁', value: `${((Math.asin(Math.min(1, lambdaM / dM)) * 180) / Math.PI).toFixed(3)}°` },
        { label: 'Spektrum Cahaya', value: lambdaNm < 490 ? 'Biru–Ungu' : lambdaNm < 570 ? 'Hijau' : lambdaNm < 600 ? 'Kuning' : 'Jingga–Merah', tone: 'success' },
        { label: 'Frekuensi Gelombang', value: `${(3e8 / lambdaM / 1e12).toFixed(1)} THz` },
      ]}
    />
  );
}

export function HukumNewtonBidang() {
  const [angleDeg, setAngleDeg] = useState(28);
  const [massKg, setMassKg] = useState(5);
  const [muK, setMuK] = useState(0.2);
  const [pushF, setPushF] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [tSim, setTSim] = useState(0);

  const g = 9.81;
  const rad = (angleDeg * Math.PI) / 180;
  const W = massKg * g;
  const Wx = W * Math.sin(rad); // down-slope
  const N = W * Math.cos(rad);
  const fMax = muK * N;

  // Net force along down-slope positive direction (pushF pushes up-slope when > 0)
  const netNoFriction = Wx - pushF;
  const isStatic = Math.abs(netNoFriction) <= fMax;
  const fFriction = isStatic ? -netNoFriction : -Math.sign(netNoFriction) * fMax;
  const fNet = isStatic ? 0 : netNoFriction + fFriction;
  const accel = fNet / massKg;

  useEffect(() => {
    if (!playing || Math.abs(accel) < 1e-4) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTSim((prev) => {
        const next = prev + dt;
        const maxT = Math.min(4.5, Math.sqrt((2 * 5.0) / Math.max(0.2, Math.abs(accel))));
        return next >= maxT ? 0 : next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, accel]);

  const disp = 0.5 * accel * tSim * tSim;
  const vel = accel * tSim;

  return (
    <LabShell
      equation={`ΣF∥ = m·g·sin(${angleDeg}°) − F_dorong ± f_g = ${fmt(fNet, 2)} N  ·  a = ${fmt(accel, 2)} m/s²`}
      onReset={() => {
        setAngleDeg(28);
        setMassKg(5);
        setMuK(0.2);
        setPushF(0);
        setTSim(0);
        setPlaying(true);
      }}
      legend={[
        { label: 'Berat W & Komponen Wₓ', colorVar: '--cv-f1' },
        { label: 'Gaya Normal N & Dorong F', colorVar: '--cv-tan' },
        { label: 'Gaya Gesek f_g', colorVar: '--cv-f2' },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={330}
            testId="lab-sim-newton"
            draw={(ctx, w, h, theme) => {
              const bx0 = w * 0.14;
              const by0 = h * 0.84;
              const rampLen = w * 0.68;
              const topX = bx0 + rampLen * Math.cos(rad);
              const topY = by0 - rampLen * Math.sin(rad);

              // Ramp wedge
              ctx.beginPath();
              ctx.moveTo(bx0, by0);
              ctx.lineTo(topX, by0);
              ctx.lineTo(topX, topY);
              ctx.closePath();
              ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
              ctx.fill();
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 2;
              ctx.stroke();

              // Angle arc
              ctx.beginPath();
              ctx.arc(bx0, by0, 48, -rad, 0);
              ctx.strokeStyle = theme.tan;
              ctx.lineWidth = 1.6;
              ctx.stroke();
              ctx.fillStyle = theme.tan;
              ctx.font = '12px "JetBrains Mono", monospace';
              ctx.fillText(`θ=${angleDeg}°`, bx0 + 56, by0 - 10);

              // Block position along ramp (0.45 is mid, moves down when accel > 0 or up when accel < 0)
              const frac = Math.min(0.88, Math.max(0.12, 0.45 - disp * 0.08));
              const cx = bx0 + rampLen * frac * Math.cos(rad);
              const cy = by0 - rampLen * frac * Math.sin(rad);

              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate(-rad);

              // Block body
              const bw = 48;
              const bh = 34;
              ctx.fillStyle = theme.f1;
              ctx.globalAlpha = 0.24;
              ctx.fillRect(-bw / 2, -bh, bw, bh);
              ctx.globalAlpha = 1;
              ctx.strokeStyle = theme.f1;
              ctx.lineWidth = 2.2;
              ctx.strokeRect(-bw / 2, -bh, bw, bh);
              ctx.fillStyle = theme.ink;
              ctx.font = 'bold 11px "JetBrains Mono", monospace';
              ctx.fillText(`${massKg}kg`, -14, -13);

              // Normal force N vector (up perpendicular to ramp)
              const fScale = 1.3;
              const drawVec = (dx: number, dy: number, col: string, label: string) => {
                if (Math.hypot(dx, dy) < 4) return;
                ctx.strokeStyle = col;
                ctx.fillStyle = col;
                ctx.lineWidth = 2.4;
                ctx.beginPath();
                ctx.moveTo(0, -bh / 2);
                ctx.lineTo(dx, -bh / 2 + dy);
                ctx.stroke();
                const a = Math.atan2(dy, dx);
                ctx.beginPath();
                ctx.moveTo(dx, -bh / 2 + dy);
                ctx.lineTo(dx - 8 * Math.cos(a - 0.4), -bh / 2 + dy - 8 * Math.sin(a - 0.4));
                ctx.lineTo(dx - 8 * Math.cos(a + 0.4), -bh / 2 + dy - 8 * Math.sin(a + 0.4));
                ctx.closePath();
                ctx.fill();
                ctx.font = '11px "JetBrains Mono", monospace';
                ctx.fillText(label, dx + 6, -bh / 2 + dy + 4);
              };

              drawVec(0, -Math.min(95, N * fScale), theme.tan, `N=${fmt(N, 1)}N`);
              if (Math.abs(fFriction) > 0.2) {
                const dir = fFriction > 0 ? -1 : 1; // down-slope is -x in rotated frame! (top is +x)
                drawVec(dir * Math.min(85, Math.abs(fFriction) * fScale), 0, theme.f2, `f=${fmt(Math.abs(fFriction), 1)}N`);
              }
              if (pushF > 0.2) {
                drawVec(Math.min(90, pushF * fScale), 0, theme.f3, `F=${fmt(pushF, 0)}N`);
              }
              ctx.restore();

              // Gravity W straight down (unrotated frame)
              const bCenterX = cx - 17 * Math.sin(rad);
              const bCenterY = cy - 17 * Math.cos(rad);
              const wLen = Math.min(100, W * 1.3);
              ctx.strokeStyle = theme.f1;
              ctx.fillStyle = theme.f1;
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.moveTo(bCenterX, bCenterY);
              ctx.lineTo(bCenterX, bCenterY + wLen);
              ctx.stroke();
              ctx.beginPath();
              ctx.moveTo(bCenterX, bCenterY + wLen);
              ctx.lineTo(bCenterX - 5, bCenterY + wLen - 8);
              ctx.lineTo(bCenterX + 5, bCenterY + wLen - 8);
              ctx.closePath();
              ctx.fill();
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText(`W=${fmt(W, 1)}N`, bCenterX + 8, bCenterY + wLen - 4);

              ctx.fillStyle = theme.ink;
              ctx.font = '12px "JetBrains Mono", monospace';
              ctx.fillText(
                isStatic ? 'STATUS: DIAM (Gaya gesek statis menahan beban)' : `STATUS: MELUNCUR · a = ${fmt(accel, 2)} m/s²`,
                18,
                26
              );
            }}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-fg)]"
            >
              {playing ? <Pause size={14} /> : <Play size={14} />}
              {playing ? 'Jeda Gerak' : 'Jalankan Gerak'}
            </button>
            <button
              type="button"
              onClick={() => setTSim(0)}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
            >
              <RotateCcw size={14} />
              Ulangi Posisi
            </button>
          </div>
        </div>
      }
      controls={
        <>
          <Slider id="nb-ang" label="Sudut Kemiringan θ" value={angleDeg} min={5} max={60} step={1} unit="°" onChange={(v) => { setAngleDeg(v); setTSim(0); }} />
          <Slider id="nb-m" label="Massa Benda (m)" value={massKg} min={1} max={20} step={1} unit="kg" onChange={(v) => { setMassKg(v); setTSim(0); }} />
          <Slider id="nb-mu" label="Koefisien Gesek (μ)" value={muK} min={0} max={0.8} step={0.05} onChange={(v) => { setMuK(v); setTSim(0); }} />
          <Slider id="nb-f" label="Gaya Dorong Naik (F)" value={pushF} min={0} max={150} step={5} unit="N" onChange={(v) => { setPushF(v); setTSim(0); }} />
        </>
      }
      readouts={[
        { label: 'Percepatan (a)', value: `${fmt(accel, 2)} m/s²`, tone: isStatic ? 'warning' : 'accent' },
        { label: 'Komponen W sin θ', value: `${fmt(Wx, 2)} N` },
        { label: 'Gaya Normal (N)', value: `${fmt(N, 2)} N` },
        { label: 'Kecepatan Sesaat v(t)', value: `${fmt(Math.abs(vel), 2)} m/s`, tone: 'success' },
      ]}
    />
  );
}

export function TumbukanMomentum() {
  const [m1, setM1] = useState(4);
  const [v1Init, setV1Init] = useState(4);
  const [m2, setM2] = useState(2);
  const [v2Init, setV2Init] = useState(-2);
  const [restitution, setRestitution] = useState(1);
  const [playing, setPlaying] = useState(true);
  const [tSim, setTSim] = useState(0);

  // Initial positions at x1=-2.4, x2=+2.4 -> collision time if v1 > v2
  const relV = v1Init - v2Init;
  const tColl = relV > 0.05 ? 4.2 / relV : Infinity;

  // Post-collision velocities from momentum conservation + restitution e
  const v1Final = (m1 * v1Init + m2 * v2Init + m2 * restitution * (v2Init - v1Init)) / (m1 + m2);
  const v2Final = (m1 * v1Init + m2 * v2Init + m1 * restitution * (v1Init - v2Init)) / (m1 + m2);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTSim((prev) => (prev + dt >= 3.6 ? 0 : prev + dt));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, m1, m2, v1Init, v2Init, restitution]);

  const collided = tSim >= tColl;
  const pos1 = collided ? -0.3 + v1Final * (tSim - tColl) : -2.4 + v1Init * tSim;
  const pos2 = collided ? 0.3 + v2Final * (tSim - tColl) : 2.4 + v2Init * tSim;
  const pTotal = m1 * v1Init + m2 * v2Init;
  const keBefore = 0.5 * m1 * v1Init * v1Init + 0.5 * m2 * v2Init * v2Init;
  const keAfter = 0.5 * m1 * v1Final * v1Final + 0.5 * m2 * v2Final * v2Final;
  const keLoss = Math.max(0, keBefore - keAfter);

  return (
    <LabShell
      equation={`Σp = ${fmt(pTotal, 1)} kg·m/s  ·  e = ${fmt(restitution, 2)}  ·  v₁′ = ${fmt(v1Final, 2)} m/s, v₂′ = ${fmt(v2Final, 2)} m/s`}
      onReset={() => {
        setM1(4);
        setV1Init(4);
        setM2(2);
        setV2Init(-2);
        setRestitution(1);
        setTSim(0);
        setPlaying(true);
      }}
      legend={[
        { label: `Balok 1 (m₁=${m1} kg)`, colorVar: '--cv-f1' },
        { label: `Balok 2 (m₂=${m2} kg)`, colorVar: '--cv-f2' },
        { label: 'Vektor Kecepatan', colorVar: '--cv-tan' },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={280}
            testId="lab-sim-collision"
            draw={(ctx, w, h, theme) => {
              const midY = h * 0.68;
              const worldToPx = (xw: number) => w * 0.5 + xw * (w / 14);

              // Track floor
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(24, midY);
              ctx.lineTo(w - 24, midY);
              ctx.stroke();

              const drawCart = (xw: number, m: number, v: number, col: string, label: string) => {
                const px = Math.min(w - 40, Math.max(40, worldToPx(xw)));
                const bw = 34 + m * 3.5;
                const bh = 28 + m * 2.5;
                ctx.fillStyle = col;
                ctx.globalAlpha = 0.25;
                ctx.fillRect(px - bw / 2, midY - bh, bw, bh);
                ctx.globalAlpha = 1;
                ctx.strokeStyle = col;
                ctx.lineWidth = 2.4;
                ctx.strokeRect(px - bw / 2, midY - bh, bw, bh);

                ctx.fillStyle = theme.ink;
                ctx.font = 'bold 11px "JetBrains Mono", monospace';
                ctx.fillText(label, px - 20, midY - bh / 2 + 4);

                // Velocity arrow
                if (Math.abs(v) > 0.1) {
                  const arrLen = Math.max(-90, Math.min(90, v * 12));
                  const ay = midY - bh - 16;
                  ctx.strokeStyle = theme.tan;
                  ctx.fillStyle = theme.tan;
                  ctx.lineWidth = 2.4;
                  ctx.beginPath();
                  ctx.moveTo(px, ay);
                  ctx.lineTo(px + arrLen, ay);
                  ctx.stroke();
                  const dir = Math.sign(arrLen);
                  ctx.beginPath();
                  ctx.moveTo(px + arrLen, ay);
                  ctx.lineTo(px + arrLen - dir * 8, ay - 5);
                  ctx.lineTo(px + arrLen - dir * 8, ay + 5);
                  ctx.closePath();
                  ctx.fill();
                  ctx.fillText(`${fmt(v, 1)} m/s`, px - 18, ay - 8);
                }
              };

              const curV1 = collided ? v1Final : v1Init;
              const curV2 = collided ? v2Final : v2Init;
              drawCart(pos1, m1, curV1, theme.f1, `m₁=${m1}kg`);
              drawCart(pos2, m2, curV2, theme.f2, `m₂=${m2}kg`);

              ctx.fillStyle = theme.ink;
              ctx.font = '12px "JetBrains Mono", monospace';
              ctx.fillText(
                collided ? 'FASE: SETELAH TUMBUKAN' : 'FASE: MENDEKATI TUMBUKAN',
                18,
                26
              );
              ctx.fillStyle = theme.muted;
              ctx.fillText(
                restitution === 1 ? 'Jenis: Lenting Sempurna (ΔEk = 0)' : restitution === 0 ? 'Jenis: Tidak Lenting Sama Sekali' : 'Jenis: Lenting Sebagian',
                18,
                44
              );
            }}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-fg)]"
            >
              {playing ? <Pause size={14} /> : <Play size={14} />}
              {playing ? 'Jeda' : 'Putar'}
            </button>
            <button
              type="button"
              onClick={() => setTSim(0)}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
            >
              <RotateCcw size={14} />
              Ulangi Tumbukan
            </button>
          </div>
        </div>
      }
      controls={
        <>
          <Slider id="col-m1" label="Massa Benda 1 (m₁)" value={m1} min={1} max={10} step={0.5} unit="kg" onChange={(v) => { setM1(v); setTSim(0); }} />
          <Slider id="col-v1" label="Kecepatan Awal v₁" value={v1Init} min={0} max={8} step={0.5} unit="m/s" onChange={(v) => { setV1Init(v); setTSim(0); }} />
          <Slider id="col-m2" label="Massa Benda 2 (m₂)" value={m2} min={1} max={10} step={0.5} unit="kg" onChange={(v) => { setM2(v); setTSim(0); }} />
          <Slider id="col-v2" label="Kecepatan Awal v₂" value={v2Init} min={-6} max={3} step={0.5} unit="m/s" onChange={(v) => { setV2Init(v); setTSim(0); }} />
          <Slider id="col-e" label="Koefisien Restitusi (e)" value={restitution} min={0} max={1} step={0.05} onChange={(v) => { setRestitution(v); setTSim(0); }} />
        </>
      }
      readouts={[
        { label: 'Kecepatan Akhir (v₁′ / v₂′)', value: `${fmt(v1Final, 2)} / ${fmt(v2Final, 2)} m/s`, tone: 'accent' },
        { label: 'Total Momentum Σp', value: `${fmt(pTotal, 2)} kg·m/s` },
        { label: 'Energi Kinetik Hilang ΔEk', value: `${fmt(keLoss, 2)} J`, tone: keLoss < 0.1 ? 'success' : 'warning' },
        { label: 'Efisiensi Energi Kinetik', value: `${keBefore > 0 ? ((keAfter / keBefore) * 100).toFixed(1) : '100'}%` },
      ]}
    />
  );
}

export function MedanListrik() {
  const [q1, setQ1] = useState(4); // microCoulomb
  const [q2, setQ2] = useState(-4); // microCoulomb
  const [sep, setSep] = useState(4); // meters
  const [probeX, setProbeX] = useState(0);
  const [probeY, setProbeY] = useState(1.6);

  const kE = 8.988e9;
  const x1 = -sep / 2;
  const x2 = sep / 2;

  const fieldAt = (x: number, y: number) => {
    const dx1 = x - x1;
    const dy1 = y;
    const r1Sq = Math.max(0.18, dx1 * dx1 + dy1 * dy1);
    const r1 = Math.sqrt(r1Sq);

    const dx2 = x - x2;
    const dy2 = y;
    const r2Sq = Math.max(0.18, dx2 * dx2 + dy2 * dy2);
    const r2 = Math.sqrt(r2Sq);

    const ex = kE * 1e-6 * ((q1 * dx1) / (r1Sq * r1) + (q2 * dx2) / (r2Sq * r2));
    const ey = kE * 1e-6 * ((q1 * dy1) / (r1Sq * r1) + (q2 * dy2) / (r2Sq * r2));
    const V = kE * 1e-6 * (q1 / r1 + q2 / r2);
    return { ex, ey, mag: Math.hypot(ex, ey), V };
  };

  const probe = fieldAt(probeX, probeY);
  const coulombForce = (kE * Math.abs(q1 * q2) * 1e-12) / (sep * sep);

  return (
    <LabShell
      equation={`|E| di (${fmt(probeX, 1)}, ${fmt(probeY, 1)}) = ${(probe.mag / 1000).toFixed(2)} kN/C  ·  F₁₂ = ${(coulombForce * 1000).toFixed(2)} mN`}
      onReset={() => {
        setQ1(4);
        setQ2(-4);
        setSep(4);
        setProbeX(0);
        setProbeY(1.6);
      }}
      legend={[
        { label: 'Muatan q₁ & q₂ (+ merah / − biru)', colorVar: '--cv-f1' },
        { label: 'Vektor Medan Listrik E(x, y)', colorVar: '--cv-f3' },
        { label: 'Titik Uji Muatan (+1 µC)', colorVar: '--cv-tan' },
      ]}
      stage={
        <Graph
          testId="lab-graph-efield"
          view={{ x: [-5, 5], y: [-3.5, 3.5] }}
          draw={(g) => {
            // Vector grid
            for (let gx = -4.5; gx <= 4.5; gx += 0.75) {
              for (let gy = -3; gy <= 3; gy += 0.75) {
                if (Math.hypot(gx - x1, gy) < 0.45 || Math.hypot(gx - x2, gy) < 0.45) continue;
                const { ex, ey, mag } = fieldAt(gx, gy);
                if (mag < 1e-3) continue;
                const len = 0.28;
                const ux = (ex / mag) * len;
                const uy = (ey / mag) * len;
                g.arrow(gx - ux * 0.4, gy - uy * 0.4, gx + ux * 0.6, gy + uy * 0.6, g.col('f3'), 1.3);
              }
            }

            // Charges
            g.dot(x1, 0, q1 >= 0 ? g.col('f2') : g.col('f1'), 11);
            g.label(x1, 0, `q₁=${q1 > 0 ? `+${q1}` : q1}µC`, themeTextSafe(q1 >= 0 ? g.col('f2') : g.col('f1')), -18, -16);
            g.dot(x2, 0, q2 >= 0 ? g.col('f2') : g.col('f1'), 11);
            g.label(x2, 0, `q₂=${q2 > 0 ? `+${q2}` : q2}µC`, themeTextSafe(q2 >= 0 ? g.col('f2') : g.col('f1')), -18, -16);

            // Probe test charge & net E vector
            g.dot(probeX, probeY, g.col('tan'), 7);
            if (probe.mag > 1) {
              const pLen = Math.min(1.6, 0.4 + Math.log10(1 + probe.mag / 1000) * 0.5);
              g.arrow(
                probeX,
                probeY,
                probeX + (probe.ex / probe.mag) * pLen,
                probeY + (probe.ey / probe.mag) * pLen,
                g.col('tan'),
                2.6
              );
            }
            g.label(probeX, probeY, `P(${fmt(probeX, 1)}, ${fmt(probeY, 1)})`, g.col('tan'), 8, -10);
          }}
        />
      }
      controls={
        <>
          <Slider id="ef-q1" label="Muatan q₁" value={q1} min={-8} max={8} step={1} unit="µC" onChange={setQ1} />
          <Slider id="ef-q2" label="Muatan q₂" value={q2} min={-8} max={8} step={1} unit="µC" onChange={setQ2} />
          <Slider id="ef-sep" label="Jarak Antar Muatan (r)" value={sep} min={1.6} max={7} step={0.2} unit="m" onChange={setSep} />
          <Slider id="ef-px" label="Posisi Uji x_p" value={probeX} min={-4} max={4} step={0.2} unit="m" onChange={setProbeX} />
          <Slider id="ef-py" label="Posisi Uji y_p" value={probeY} min={-2.8} max={2.8} step={0.2} unit="m" onChange={setProbeY} />
        </>
      }
      readouts={[
        { label: 'Kuat Medan |E| di P', value: `${(probe.mag / 1000).toFixed(2)} kN/C`, tone: 'accent' },
        { label: 'Potensial Listrik V(P)', value: `${(probe.V / 1000).toFixed(2)} kV`, tone: 'warning' },
        { label: 'Gaya Coulomb F₁₂', value: `${(coulombForce * 1000).toFixed(2)} mN` },
        { label: 'Interaksi Muatan', value: q1 * q2 < 0 ? 'Tarik-Menarik' : q1 * q2 > 0 ? 'Tolak-Menolak' : 'Netral', tone: 'success' },
      ]}
    />
  );
}

function themeTextSafe(col: string): string {
  return col;
}

export function GayaLorentz() {
  const [bField, setBField] = useState(0.45); // Tesla (signed: + into page, - out)
  const [vSpeed, setVSpeed] = useState(3.2); // x10^6 m/s
  const [chargeSign, setChargeSign] = useState<'proton' | 'elektron' | 'alfa'>('proton');
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState(0);

  const qC = chargeSign === 'elektron' ? -1.602e-19 : chargeSign === 'alfa' ? 3.204e-19 : 1.602e-19;
  const mKg = chargeSign === 'elektron' ? 9.109e-31 : chargeSign === 'alfa' ? 6.644e-27 : 1.673e-27;
  const vMs = vSpeed * 1e6;
  const radiusM = (mKg * vMs) / (Math.abs(qC) * Math.max(0.05, Math.abs(bField)));
  const fLorentzN = Math.abs(qC) * vMs * Math.abs(bField);

  // Visual normalized radius in canvas pixels
  const visRadius = Math.min(130, Math.max(28, 52 * (vSpeed / Math.max(0.2, Math.abs(bField))) * (chargeSign === 'alfa' ? 1.5 : chargeSign === 'elektron' ? 0.55 : 1)));

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const omegaVis = (vSpeed * Math.max(0.2, Math.abs(bField))) / (chargeSign === 'alfa' ? 1.5 : chargeSign === 'elektron' ? 0.55 : 1);
      setPhase((p) => (p + dt * omegaVis * 1.4) % (Math.PI * 2));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, vSpeed, bField, chargeSign]);

  const spinDir = Math.sign(qC) * Math.sign(bField || 1);

  return (
    <LabShell
      equation={`F_B = |q|·v·B = ${fLorentzN.toExponential(2)} N  ·  R = mv/(|q|B) = ${radiusM < 0.01 ? `${(radiusM * 1000).toFixed(2)} mm` : `${(radiusM * 100).toFixed(2)} cm`}`}
      onReset={() => {
        setBField(0.45);
        setVSpeed(3.2);
        setChargeSign('proton');
        setPlaying(true);
      }}
      legend={[
        { label: `Medan Magnet B (${bField >= 0 ? '× Masuk Bidang' : '⊙ Keluar Bidang'})`, colorVar: '--cv-axis' },
        { label: 'Lintasan Siklotron', colorVar: '--cv-f1', dashed: true },
        { label: 'Gaya Lorentz F_B ⟂ v', colorVar: '--cv-tan' },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={320}
            testId="lab-sim-lorentz"
            draw={(ctx, w, h, theme) => {
              // Uniform magnetic field markers
              ctx.strokeStyle = theme.grid;
              ctx.fillStyle = theme.muted;
              ctx.font = '12px "JetBrains Mono", monospace';
              const step = 42;
              for (let x = 28; x < w - 20; x += step) {
                for (let y = 32; y < h - 20; y += step) {
                  if (bField >= 0) {
                    ctx.beginPath();
                    ctx.moveTo(x - 4, y - 4);
                    ctx.lineTo(x + 4, y + 4);
                    ctx.moveTo(x + 4, y - 4);
                    ctx.lineTo(x - 4, y + 4);
                    ctx.stroke();
                  } else {
                    ctx.beginPath();
                    ctx.arc(x, y, 4, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.beginPath();
                    ctx.arc(x, y, 1.4, 0, Math.PI * 2);
                    ctx.fill();
                  }
                }
              }

              const cx = w * 0.5;
              const cy = h * 0.52;

              // Cyclotron orbit circle
              ctx.strokeStyle = theme.f1;
              ctx.lineWidth = 2;
              ctx.setLineDash([6, 5]);
              ctx.beginPath();
              ctx.arc(cx, cy, visRadius, 0, Math.PI * 2);
              ctx.stroke();
              ctx.setLineDash([]);

              // Radius line
              const ang = phase * spinDir;
              const px = cx + visRadius * Math.cos(ang);
              const py = cy + visRadius * Math.sin(ang);

              ctx.strokeStyle = theme.muted;
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.lineTo(px, py);
              ctx.stroke();

              // Centripetal Lorentz force arrow toward center
              const fx = cx - px;
              const fy = cy - py;
              const fNorm = Math.hypot(fx, fy) || 1;
              const fArrow = Math.min(48, visRadius * 0.65);
              ctx.strokeStyle = theme.tan;
              ctx.fillStyle = theme.tan;
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(px + (fx / fNorm) * fArrow, py + (fy / fNorm) * fArrow);
              ctx.stroke();
              ctx.fillText('F_B', px + (fx / fNorm) * (fArrow + 8) - 8, py + (fy / fNorm) * (fArrow + 8));

              // Tangent velocity arrow
              const vxDir = -Math.sin(ang) * spinDir;
              const vyDir = Math.cos(ang) * spinDir;
              ctx.strokeStyle = theme.f2;
              ctx.fillStyle = theme.f2;
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(px + vxDir * 42, py + vyDir * 42);
              ctx.stroke();
              ctx.fillText('v', px + vxDir * 48, py + vyDir * 48);

              // Particle dot
              ctx.fillStyle = qC >= 0 ? theme.f2 : theme.f1;
              ctx.beginPath();
              ctx.arc(px, py, 8, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = theme.ink;
              ctx.font = '12px "JetBrains Mono", monospace';
              ctx.fillText(`Partikel: ${chargeSign.toUpperCase()} · Putaran: ${spinDir > 0 ? 'Searah Jarum Jam' : 'Berlawanan Jarum Jam'}`, 16, 22);
            }}
          />
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-fg)]"
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? 'Jeda Gerak' : 'Putar Gerak'}
          </button>
        </div>
      }
      controls={
        <>
          <div className="space-y-2 pb-1">
            <div className="text-xs font-medium text-[var(--muted)]">Jenis Partikel Bermuatan</div>
            <Segmented
              value={chargeSign}
              onChange={setChargeSign}
              options={[
                { value: 'proton', label: 'Proton (+)' },
                { value: 'elektron', label: 'Elektron (−)' },
                { value: 'alfa', label: 'Partikel α (+2)' },
              ]}
            />
          </div>
          <Slider id="lor-b" label="Medan Magnet B" value={bField} min={-1.0} max={1.0} step={0.05} unit="T" onChange={setBField} />
          <Slider id="lor-v" label="Laju Awal (×10⁶ m/s)" value={vSpeed} min={1.0} max={6.0} step={0.2} onChange={setVSpeed} />
        </>
      }
      readouts={[
        { label: 'Jari-jari Lintasan R', value: radiusM < 0.01 ? `${(radiusM * 1000).toFixed(3)} mm` : `${(radiusM * 100).toFixed(2)} cm`, tone: 'accent' },
        { label: 'Gaya Lorentz |F_B|', value: `${fLorentzN.toExponential(2)} N`, tone: 'warning' },
        { label: 'Frekuensi Siklotron f', value: `${((Math.abs(qC) * Math.max(0.05, Math.abs(bField))) / (2 * Math.PI * mKg) / 1e6).toFixed(2)} MHz` },
        { label: 'Arah Medan B', value: bField >= 0 ? 'Masuk Layar (×)' : 'Keluar Layar (⊙)' },
      ]}
    />
  );
}

export function ListrikDinamis() {
  const [topology, setTopology] = useState<'seri' | 'paralel'>('seri');
  const [volt, setVolt] = useState(12);
  const [r1, setR1] = useState(4);
  const [r2, setR2] = useState(6);
  const [r3, setR3] = useState(12);
  const [pulse, setPulse] = useState(0);

  const req = topology === 'seri' ? r1 + r2 + r3 : 1 / (1 / r1 + 1 / r2 + 1 / r3);
  const iTotal = volt / req;
  const pTotal = volt * iTotal;

  const v1 = topology === 'seri' ? iTotal * r1 : volt;
  const v2 = topology === 'seri' ? iTotal * r2 : volt;
  const v3 = topology === 'seri' ? iTotal * r3 : volt;

  const i1 = topology === 'seri' ? iTotal : volt / r1;
  const i2 = topology === 'seri' ? iTotal : volt / r2;
  const i3 = topology === 'seri' ? iTotal : volt / r3;

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPulse((p) => (p + dt * Math.min(4, 0.5 + iTotal * 0.25)) % 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [iTotal]);

  return (
    <LabShell
      equation={`V_s = ${volt} V  ·  R_ek = ${fmt(req, 2)} Ω  ·  I_total = ${fmt(iTotal, 2)} A  ·  P = ${fmt(pTotal, 1)} W`}
      onReset={() => {
        setTopology('seri');
        setVolt(12);
        setR1(4);
        setR2(6);
        setR3(12);
      }}
      legend={[
        { label: 'Aliran Arus Konvensional (I)', colorVar: '--cv-tan' },
        { label: 'Kabel & Sumber Tegangan', colorVar: '--cv-f1' },
      ]}
      stage={
        <SimCanvas
          height={330}
          testId="lab-sim-circuit"
          draw={(ctx, w, h, theme) => {
            const left = w * 0.14;
            const right = w * 0.86;
            const top = h * 0.24;
            const bot = h * 0.78;
            const midY = (top + bot) / 2;

            const drawRes = (cx: number, cy: number, label: string, sub: string) => {
              ctx.fillStyle = theme.bg;
              ctx.fillRect(cx - 32, cy - 16, 64, 32);
              ctx.strokeStyle = theme.f1;
              ctx.lineWidth = 2.2;
              ctx.strokeRect(cx - 32, cy - 16, 64, 32);
              ctx.fillStyle = theme.ink;
              ctx.font = 'bold 11px "JetBrains Mono", monospace';
              ctx.fillText(label, cx - 26, cy - 1);
              ctx.fillStyle = theme.tan;
              ctx.font = '10px "JetBrains Mono", monospace';
              ctx.fillText(sub, cx - 26, cy + 12);
            };

            // Wires
            ctx.strokeStyle = theme.axis;
            ctx.lineWidth = 2.5;
            if (topology === 'seri') {
              ctx.strokeRect(left, top, right - left, bot - top);
              drawRes(left + (right - left) * 0.25, top, `R₁=${r1}Ω`, `V=${fmt(v1, 1)}V`);
              drawRes(left + (right - left) * 0.55, top, `R₂=${r2}Ω`, `V=${fmt(v2, 1)}V`);
              drawRes(left + (right - left) * 0.82, top, `R₃=${r3}Ω`, `V=${fmt(v3, 1)}V`);
            } else {
              const bx1 = left + (right - left) * 0.34;
              const bx2 = left + (right - left) * 0.6;
              const bx3 = right;
              ctx.beginPath();
              ctx.moveTo(left, top);
              ctx.lineTo(bx3, top);
              ctx.moveTo(left, bot);
              ctx.lineTo(bx3, bot);
              ctx.moveTo(left, top);
              ctx.lineTo(left, bot);
              [bx1, bx2, bx3].forEach((bx) => {
                ctx.moveTo(bx, top);
                ctx.lineTo(bx, bot);
              });
              ctx.stroke();

              drawRes(bx1, midY, `R₁=${r1}Ω`, `I=${fmt(i1, 2)}A`);
              drawRes(bx2, midY, `R₂=${r2}Ω`, `I=${fmt(i2, 2)}A`);
              drawRes(bx3, midY, `R₃=${r3}Ω`, `I=${fmt(i3, 2)}A`);
            }

            // Battery on left vertical wire
            ctx.fillStyle = theme.bg;
            ctx.fillRect(left - 18, midY - 22, 36, 44);
            ctx.strokeStyle = theme.tan;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(left - 14, midY - 8);
            ctx.lineTo(left + 14, midY - 8);
            ctx.stroke();
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(left - 8, midY + 8);
            ctx.lineTo(left + 8, midY + 8);
            ctx.stroke();
            ctx.fillStyle = theme.ink;
            ctx.font = 'bold 11px "JetBrains Mono", monospace';
            ctx.fillText(`${volt}V`, left - 44, midY + 4);

            // Animated current dots along main top/bottom rails
            ctx.fillStyle = theme.tan;
            const dots = 8;
            for (let i = 0; i < dots; i++) {
              const f = (i / dots + pulse) % 1;
              const xTop = left + f * (right - left);
              const xBot = right - f * (right - left);
              ctx.beginPath();
              ctx.arc(xTop, top, 3.5, 0, Math.PI * 2);
              ctx.arc(xBot, bot, 3.5, 0, Math.PI * 2);
              ctx.fill();
            }

            ctx.fillStyle = theme.ink;
            ctx.font = '12px "JetBrains Mono", monospace';
            ctx.fillText(
              topology === 'seri' ? `RANGKAIAN SERI · Arus seragam I = ${fmt(iTotal, 2)} A` : `RANGKAIAN PARALEL · Tegangan seragam V = ${volt} V`,
              18,
              26
            );
          }}
        />
      }
      controls={
        <>
          <div className="space-y-2 pb-1">
            <div className="text-xs font-medium text-[var(--muted)]">Konfigurasi Rangkaian</div>
            <Segmented
              value={topology}
              onChange={setTopology}
              options={[
                { value: 'seri', label: 'Seri (ΣR)' },
                { value: 'paralel', label: 'Paralel (1/ΣR⁻¹)' },
              ]}
            />
          </div>
          <Slider id="cir-v" label="Tegangan Sumber (V_s)" value={volt} min={3} max={24} step={1} unit="V" onChange={setVolt} />
          <Slider id="cir-r1" label="Hambatan R₁" value={r1} min={2} max={20} step={1} unit="Ω" onChange={setR1} />
          <Slider id="cir-r2" label="Hambatan R₂" value={r2} min={2} max={20} step={1} unit="Ω" onChange={setR2} />
          <Slider id="cir-r3" label="Hambatan R₃" value={r3} min={2} max={20} step={1} unit="Ω" onChange={setR3} />
        </>
      }
      readouts={[
        { label: 'Hambatan Ekivalen R_ek', value: `${fmt(req, 2)} Ω`, tone: 'accent' },
        { label: 'Arus Total Sumber (I)', value: `${fmt(iTotal, 2)} A`, tone: 'warning' },
        { label: 'Daya Disipasi Total P', value: `${fmt(pTotal, 2)} W`, tone: 'success' },
        { label: 'Arus Cabang (I₁ / I₂ / I₃)', value: `${fmt(i1, 2)} / ${fmt(i2, 2)} / ${fmt(i3, 2)} A` },
      ]}
    />
  );
}

export function EfekDoppler() {
  const [fSource, setFSource] = useState(440); // Hz
  const [vSource, setVSource] = useState(120); // m/s
  const [vWave, setVWave] = useState(340); // speed of sound m/s
  const [playing, setPlaying] = useState(true);
  const [time, setTime] = useState(0);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTime((t) => (t + dt >= 5.2 ? 0 : t + dt));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const mach = vSource / vWave;
  const fAhead = vSource < vWave ? fSource * (vWave / (vWave - vSource)) : Infinity;
  const fBehind = fSource * (vWave / (vWave + vSource));

  return (
    <LabShell
      equation={`f₀ = ${fSource} Hz  ·  Mach = ${fmt(mach, 2)}  ·  f_depan = ${Number.isFinite(fAhead) ? `${Math.round(fAhead)} Hz` : 'Gelombang Kejut'}  ·  f_belakang = ${Math.round(fBehind)} Hz`}
      onReset={() => {
        setFSource(440);
        setVSource(120);
        setVWave(340);
        setTime(0);
        setPlaying(true);
      }}
      legend={[
        { label: 'Muka Gelombang Terkompresi / Meregang', colorVar: '--cv-f1' },
        { label: 'Sumber Bunyi Bergerak ke Kanan', colorVar: '--cv-tan' },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={320}
            testId="lab-sim-doppler"
            draw={(ctx, w, h, theme) => {
              const cy = h * 0.52;
              const pxPerSecWave = 68;
              const startX = w * 0.16;
              const srcX = startX + time * pxPerSecWave * mach;

              // Emit wavefront circles every 0.28s
              const emitDt = 0.28;
              for (let te = 0; te <= time; te += emitDt) {
                const age = time - te;
                const cx = startX + te * pxPerSecWave * mach;
                const r = age * pxPerSecWave;
                if (r > w) continue;
                ctx.strokeStyle = theme.f1;
                ctx.globalAlpha = Math.max(0.12, 1 - r / (w * 0.72));
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.arc(cx, cy, r, 0, Math.PI * 2);
                ctx.stroke();
              }
              ctx.globalAlpha = 1;

              // Moving source dot
              const clampedSrcX = Math.min(w - 28, srcX);
              ctx.fillStyle = theme.tan;
              ctx.beginPath();
              ctx.arc(clampedSrcX, cy, 8, 0, Math.PI * 2);
              ctx.fill();

              // Velocity arrow
              if (vSource > 0) {
                ctx.strokeStyle = theme.tan;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(clampedSrcX + 10, cy);
                ctx.lineTo(clampedSrcX + 36, cy);
                ctx.stroke();
              }

              // Listener markers (behind & ahead)
              ctx.fillStyle = theme.f2;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText(`Pendengar Belakang (${Math.round(fBehind)} Hz)`, 18, h - 18);
              ctx.fillStyle = theme.tan;
              ctx.fillText(
                Number.isFinite(fAhead) ? `Pendengar Depan (${Math.round(fAhead)} Hz)` : 'SUPERSONIK (Mach ≥ 1)',
                w - 220,
                h - 18
              );

              ctx.fillStyle = theme.ink;
              ctx.font = '12px "JetBrains Mono", monospace';
              ctx.fillText(`Efek Doppler · v_sumber = ${vSource} m/s · v_gelombang = ${vWave} m/s`, 18, 24);
            }}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-fg)]"
            >
              {playing ? <Pause size={14} /> : <Play size={14} />}
              {playing ? 'Jeda' : 'Putar'}
            </button>
            <button
              type="button"
              onClick={() => setTime(0)}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
            >
              <RotateCcw size={14} />
              Mulai Ulang Pancaran
            </button>
          </div>
        </div>
      }
      controls={
        <>
          <Slider id="dop-f" label="Frekuensi Sumber (f₀)" value={fSource} min={200} max={1000} step={20} unit="Hz" onChange={setFSource} />
          <Slider id="dop-vs" label="Kecepatan Sumber (v_s)" value={vSource} min={0} max={420} step={10} unit="m/s" onChange={(v) => { setVSource(v); setTime(0); }} />
          <Slider id="dop-vw" label="Cepat Rambat Gelombang (v)" value={vWave} min={250} max={450} step={10} unit="m/s" onChange={setVWave} />
        </>
      }
      readouts={[
        { label: 'Frekuensi Terdengar (Depan)', value: Number.isFinite(fAhead) ? `${Math.round(fAhead)} Hz` : 'Sonic Boom', tone: 'accent' },
        { label: 'Frekuensi Terdengar (Belakang)', value: `${Math.round(fBehind)} Hz`, tone: 'warning' },
        { label: 'Bilangan Mach (v_s / v)', value: fmt(mach, 2), tone: mach >= 1 ? 'danger' : 'success' },
        { label: 'Pergeseran Panjang Gelombang', value: mach < 1 ? `λ_depan = ${fmt((vWave - vSource) / fSource, 2)} m` : 'Kerucut Mach Aktif' },
      ]}
    />
  );
}

const METAL_WORK_FN = {
  cs: { label: 'Sesium (Cs)', phi: 2.14 },
  na: { label: 'Natrium (Na)', phi: 2.75 },
  zn: { label: 'Seng (Zn)', phi: 4.30 },
  cu: { label: 'Tembaga (Cu)', phi: 4.70 },
} as const;

export function EfekFotolistrik() {
  const [metal, setMetal] = useState<keyof typeof METAL_WORK_FN>('na');
  const [lambdaNm, setLambdaNm] = useState(320); // nm
  const [intensityPct, setIntensityPct] = useState(70); // %
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState(0);

  const phi = METAL_WORK_FN[metal].phi; // eV
  const hcEvNm = 1239.84;
  const photonEv = hcEvNm / lambdaNm;
  const freqThz = 2.998e5 / lambdaNm; // THz (10^12 Hz), 10^14 Hz = freqThz / 100
  const freq14 = freqThz / 100;
  const thresholdFreq14 = (phi * 1.60218e-19) / 6.62607e-34 / 1e14;
  const thresholdNm = hcEvNm / phi;
  const kMaxEv = Math.max(0, photonEv - phi);
  const emitted = photonEv > phi;
  const vMaxKmS = emitted ? Math.sqrt((2 * kMaxEv * 1.60218e-19) / 9.10938e-31) / 1000 : 0;

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase((p) => (p + dt * 1.8) % 100);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const photonColor =
    lambdaNm < 380 ? '#a78bfa' : lambdaNm < 490 ? '#38bdf8' : lambdaNm < 570 ? '#34d399' : '#fb923c';

  return (
    <LabShell
      equation={`E_foton = hc/λ = ${fmt(photonEv, 2)} eV  ·  Φ = ${fmt(phi, 2)} eV  ·  K_maks = ${fmt(kMaxEv, 2)} eV`}
      onReset={() => {
        setMetal('na');
        setLambdaNm(320);
        setIntensityPct(70);
        setPlaying(true);
      }}
      legend={[
        { label: `K_maks(f) untuk ${METAL_WORK_FN[metal].label}`, colorVar: '--cv-f1' },
        { label: 'Titik Operasi Foton Saat Ini', colorVar: '--cv-tan' },
        { label: 'Frekuensi Ambang f₀', colorVar: '--cv-f3', dashed: true },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={175}
            testId="lab-sim-photoelectric"
            draw={(ctx, w, h, theme) => {
              const plateX = w * 0.16;
              const anodeX = w * 0.84;

              // Target metal cathode & collector anode
              ctx.fillStyle = theme.f1;
              ctx.globalAlpha = 0.25;
              ctx.fillRect(plateX - 8, 28, 16, h - 56);
              ctx.globalAlpha = 1;
              ctx.strokeStyle = theme.f1;
              ctx.lineWidth = 2.4;
              ctx.strokeRect(plateX - 8, 28, 16, h - 56);

              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(anodeX, 32);
              ctx.lineTo(anodeX, h - 32);
              ctx.stroke();

              // Incoming photon wavelets toward plate
              const nPhotons = Math.max(2, Math.round(intensityPct / 18));
              ctx.strokeStyle = photonColor;
              ctx.lineWidth = 2;
              for (let i = 0; i < nPhotons; i++) {
                const py = 46 + (i / Math.max(1, nPhotons - 1)) * (h - 92);
                const t = (phase * 0.6 + i * 0.31) % 1;
                const px = plateX + 12 + (1 - t) * (w * 0.26);
                ctx.beginPath();
                for (let dx = -14; dx <= 14; dx += 2) {
                  const wy = py + Math.sin((dx + phase * 8) * 0.45) * 4;
                  if (dx === -14) ctx.moveTo(px + dx, wy);
                  else ctx.lineTo(px + dx, wy);
                }
                ctx.stroke();
              }

              // Ejected electrons moving from cathode to anode when E > Phi
              if (emitted) {
                const nElec = Math.max(2, Math.round(intensityPct / 15));
                const speedScale = 0.35 + Math.min(1.5, kMaxEv * 0.35);
                for (let i = 0; i < nElec; i++) {
                  const py = 42 + ((i * 37) % Math.max(40, h - 84));
                  const prog = ((phase * 0.45 * speedScale + i / nElec) % 1);
                  const ex = plateX + 12 + prog * (anodeX - plateX - 20);
                  ctx.fillStyle = theme.tan;
                  ctx.beginPath();
                  ctx.arc(ex, py, 4.5, 0, Math.PI * 2);
                  ctx.fill();
                }
              }

              ctx.fillStyle = theme.ink;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText(`Katoda ${METAL_WORK_FN[metal].label}`, plateX - 8, 20);
              ctx.fillText('Anoda', anodeX - 22, 20);
              ctx.fillStyle = emitted ? theme.success : theme.danger;
              ctx.font = 'bold 12px "JetBrains Mono", monospace';
              ctx.fillText(
                emitted
                  ? `EMISI AKTIF · v_maks = ${fmt(vMaxKmS, 0)} km/s`
                  : `TIDAK ADA EMISI (λ > λ₀ = ${fmt(thresholdNm, 0)} nm)`,
                w * 0.28,
                h - 14
              );
            }}
          />
          <Graph
            height={225}
            testId="lab-graph-photoelectric"
            view={{ x: [0, 20], y: [-1, 5.5] }}
            draw={(g) => {
              // K_max = (h/e)*f - phi ; 10^14 Hz -> 0.4136 eV per 10^14 Hz
              const slope = 0.41357;
              g.line(thresholdFreq14, -1, thresholdFreq14, 5.5, g.col('f3'), 1.5, [5, 4]);
              g.curve((f14) => (f14 >= thresholdFreq14 ? slope * f14 - phi : 0), g.col('f1'), 2.8);
              g.dot(thresholdFreq14, 0, g.col('f3'), 5);
              g.dot(freq14, kMaxEv, g.col('tan'), 6);
              g.label(freq14, kMaxEv, `(${fmt(freq14, 1)}, ${fmt(kMaxEv, 2)}eV)`, g.col('tan'), 8, -10);
            }}
          />
        </div>
      }
      stageFooter={
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
        >
          {playing ? <Pause size={13} /> : <Play size={13} />}
          {playing ? 'Jeda Foton' : 'Putar Foton'}
        </button>
      }
      controls={
        <>
          <div className="space-y-2 pb-1">
            <div className="text-xs font-medium text-[var(--muted)]">Logam Target (Fungsi Kerja Φ)</div>
            <Segmented
              value={metal}
              onChange={setMetal}
              options={[
                { value: 'cs', label: 'Cs (2,14eV)' },
                { value: 'na', label: 'Na (2,75eV)' },
                { value: 'zn', label: 'Zn (4,30eV)' },
                { value: 'cu', label: 'Cu (4,70eV)' },
              ]}
            />
          </div>
          <Slider id="pe-lam" label="Panjang Gelombang λ" value={lambdaNm} min={180} max={700} step={5} unit="nm" onChange={setLambdaNm} />
          <Slider id="pe-int" label="Intensitas Cahaya" value={intensityPct} min={20} max={100} step={5} unit="%" onChange={setIntensityPct} />
        </>
      }
      readouts={[
        { label: 'Energi Foton (E = hf)', value: `${fmt(photonEv, 2)} eV`, tone: 'accent' },
        { label: 'Energi Kinetik K_maks', value: `${fmt(kMaxEv, 2)} eV`, tone: emitted ? 'success' : 'danger' },
        { label: 'Tegangan Henti (V_s)', value: `${fmt(kMaxEv, 2)} V`, tone: 'warning' },
        { label: 'Panjang Gel. Ambang λ₀', value: `${fmt(thresholdNm, 0)} nm (${emitted ? 'Tercapai' : 'Belum'})` },
      ]}
    />
  );
}

export function OptikSnelliusLensa() {
  const [mode, setMode] = useState<'snell' | 'lensa'>('snell');
  const [n1, setN1] = useState(1.50); // glass/water
  const [n2, setN2] = useState(1.00); // air
  const [theta1Deg, setTheta1Deg] = useState(32);

  // Thin lens params
  const [lensType, setLensType] = useState<'cembung' | 'cekung'>('cembung');
  const [focalCm, setFocalCm] = useState(6);
  const [objCm, setObjCm] = useState(11);

  const th1Rad = (theta1Deg * Math.PI) / 180;
  const sinTh2 = (n1 / n2) * Math.sin(th1Rad);
  const isTir = sinTh2 >= 1;
  const th2Deg = isTir ? theta1Deg : (Math.asin(sinTh2) * 180) / Math.PI;
  const criticalDeg = n1 > n2 ? (Math.asin(n2 / n1) * 180) / Math.PI : null;

  const signedF = lensType === 'cembung' ? focalCm : -focalCm;
  const invImg = 1 / signedF - 1 / objCm;
  const imgCm = Math.abs(invImg) < 1e-5 ? Infinity : 1 / invImg;
  const mag = Number.isFinite(imgCm) ? -imgCm / objCm : Infinity;

  return (
    <LabShell
      equation={
        mode === 'snell'
          ? `${fmt(n1, 2)} sin(${theta1Deg}°) = ${fmt(n2, 2)} sin(θ₂)  ·  ${isTir ? 'PEMANTULAN INTERNAL TOTAL' : `θ₂ = ${fmt(th2Deg, 1)}°`}`
          : `1/f = 1/s + 1/s′  ·  f = ${signedF} cm, s = ${objCm} cm ⇒ s′ = ${Number.isFinite(imgCm) ? `${fmt(imgCm, 2)} cm` : '∞'}`
      }
      onReset={() => {
        setMode('snell');
        setN1(1.5);
        setN2(1.0);
        setTheta1Deg(32);
        setLensType('cembung');
        setFocalCm(6);
        setObjCm(11);
      }}
      legend={
        mode === 'snell'
          ? [
              { label: 'Sinar Datang & Pantul', colorVar: '--cv-tan' },
              { label: isTir ? 'Pemantulan Total (TIR)' : 'Sinar Bias (θ₂)', colorVar: '--cv-f1' },
            ]
          : [
              { label: 'Benda (s) & Fokus F', colorVar: '--cv-f1' },
              { label: 'Sinar Utama & Bayangan (s′)', colorVar: '--cv-tan' },
            ]
      }
      stage={
        mode === 'snell' ? (
          <SimCanvas
            height={360}
            testId="lab-sim-snell"
            draw={(ctx, w, h, theme) => {
              const cx = w * 0.5;
              const cy = h * 0.5;
              // Top medium (n1) & bottom medium (n2)
              ctx.fillStyle = n1 > 1.2 ? 'rgba(56, 189, 248, 0.14)' : 'rgba(148, 163, 184, 0.05)';
              ctx.fillRect(0, 0, w, cy);
              ctx.fillStyle = n2 > 1.2 ? 'rgba(56, 189, 248, 0.14)' : 'rgba(148, 163, 184, 0.05)';
              ctx.fillRect(0, cy, w, h - cy);

              // Interface & Normal
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(0, cy);
              ctx.lineTo(w, cy);
              ctx.stroke();

              ctx.setLineDash([5, 5]);
              ctx.beginPath();
              ctx.moveTo(cx, 18);
              ctx.lineTo(cx, h - 18);
              ctx.stroke();
              ctx.setLineDash([]);

              const rLen = Math.min(w, h) * 0.42;
              // Incident ray from top-left to (cx, cy)
              const ix = cx - rLen * Math.sin(th1Rad);
              const iy = cy - rLen * Math.cos(th1Rad);
              ctx.strokeStyle = theme.tan;
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(ix, iy);
              ctx.lineTo(cx, cy);
              ctx.stroke();

              // Partial or total reflected ray (top-right)
              const rx = cx + rLen * Math.sin(th1Rad);
              const ry = cy - rLen * Math.cos(th1Rad);
              ctx.strokeStyle = isTir ? theme.f2 : theme.tan;
              ctx.globalAlpha = isTir ? 1 : 0.4;
              ctx.lineWidth = isTir ? 3 : 1.8;
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.lineTo(rx, ry);
              ctx.stroke();
              ctx.globalAlpha = 1;

              // Refracted ray into bottom-right if not TIR
              if (!isTir) {
                const th2Rad = (th2Deg * Math.PI) / 180;
                const bx = cx + rLen * Math.sin(th2Rad);
                const by = cy + rLen * Math.cos(th2Rad);
                ctx.strokeStyle = theme.f1;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(bx, by);
                ctx.stroke();
                ctx.fillStyle = theme.f1;
                ctx.font = 'bold 12px "JetBrains Mono", monospace';
                ctx.fillText(`θ₂ = ${fmt(th2Deg, 1)}°`, bx - 24, Math.min(h - 14, by + 14));
              } else {
                ctx.fillStyle = theme.f2;
                ctx.font = 'bold 12px "JetBrains Mono", monospace';
                ctx.fillText(`TOTAL INTERNAL REFLECTION (θ₁ ≥ ${fmt(criticalDeg ?? 90, 1)}°)`, cx - 120, cy + 36);
              }

              ctx.fillStyle = theme.ink;
              ctx.font = '12px "JetBrains Mono", monospace';
              ctx.fillText(`Medium 1 (n₁ = ${fmt(n1, 2)})`, 16, 24);
              ctx.fillText(`Medium 2 (n₂ = ${fmt(n2, 2)})`, 16, cy + 22);
              ctx.fillStyle = theme.tan;
              ctx.fillText(`θ₁ = ${theta1Deg}°`, ix - 16, iy - 6);
            }}
          />
        ) : (
          <Graph
            testId="lab-graph-lens"
            view={{ x: [-24, 24], y: [-10, 10] }}
            draw={(g) => {
              // Lens vertical axis & shape hint
              g.line(0, -8, 0, 8, g.col('f3'), 3);
              g.dot(signedF, 0, g.col('f3'), 5);
              g.dot(-signedF, 0, g.col('f3'), 5);
              g.label(signedF, 0, 'F', g.col('f3'), -4, 16);
              g.label(-signedF, 0, 'F′', g.col('f3'), -6, 16);

              const objX = -objCm;
              const objH = 4.0;
              g.arrow(objX, 0, objX, objH, g.col('f1'), 2.8);
              g.label(objX, objH, 'Benda', g.col('f1'), -18, -10);

              // Principal ray 1: parallel to axis -> through focal point on right
              g.line(objX, objH, 0, objH, g.col('tan'), 1.8);
              if (lensType === 'cembung') {
                const slope1 = -objH / focalCm;
                g.line(0, objH, 24, objH + 24 * slope1, g.col('tan'), 1.8);
              } else {
                const slope1 = objH / focalCm; // diverges as if from left F at -focalCm
                g.line(0, objH, 24, objH + 24 * slope1, g.col('tan'), 1.8);
                g.line(-focalCm, 0, 0, objH, g.col('tan'), 1.4, [4, 4]);
              }

              // Principal ray 2: straight through optical center (0, 0)
              const slope2 = -objH / objX;
              g.line(objX, objH, 24, 24 * slope2, g.col('f2'), 1.8);

              if (Number.isFinite(imgCm) && Math.abs(imgCm) < 23) {
                const imgH = mag * objH;
                g.arrow(imgCm, 0, imgCm, imgH, g.col('tan'), 3);
                g.label(imgCm, imgH, 'Bayangan', g.col('tan'), 6, imgH >= 0 ? -10 : 14);
              }
            }}
          />
        )
      }
      controls={
        <>
          <div className="space-y-2 pb-1">
            <div className="text-xs font-medium text-[var(--muted)]">Mode Optik Geometris</div>
            <Segmented
              value={mode}
              onChange={setMode}
              options={[
                { value: 'snell', label: 'Pembiasan Snellius' },
                { value: 'lensa', label: 'Lensa Tipis' },
              ]}
            />
          </div>
          {mode === 'snell' ? (
            <>
              <Slider id="op-n1" label="Indeks Bias n₁" value={n1} min={1.0} max={2.4} step={0.05} onChange={setN1} />
              <Slider id="op-n2" label="Indeks Bias n₂" value={n2} min={1.0} max={2.4} step={0.05} onChange={setN2} />
              <Slider id="op-th1" label="Sudut Datang θ₁" value={theta1Deg} min={5} max={85} step={1} unit="°" onChange={setTheta1Deg} />
            </>
          ) : (
            <>
              <div className="space-y-2 pb-1">
                <div className="text-xs font-medium text-[var(--muted)]">Jenis Lensa Tipis</div>
                <Segmented
                  value={lensType}
                  onChange={setLensType}
                  options={[
                    { value: 'cembung', label: 'Positif (+ / Cembung)' },
                    { value: 'cekung', label: 'Negatif (− / Cekung)' },
                  ]}
                />
              </div>
              <Slider id="op-f" label="Jarak Fokus |f|" value={focalCm} min={3} max={12} step={0.5} unit="cm" onChange={setFocalCm} />
              <Slider id="op-s" label="Jarak Benda (s)" value={objCm} min={4} max={22} step={0.5} unit="cm" onChange={setObjCm} />
            </>
          )}
        </>
      }
      readouts={
        mode === 'snell'
          ? [
              { label: 'Sudut Bias θ₂', value: isTir ? 'Tidak Dibiaskan (TIR)' : `${fmt(th2Deg, 2)}°`, tone: isTir ? 'danger' : 'accent' },
              { label: 'Sudut Kritis θ_c', value: criticalDeg ? `${fmt(criticalDeg, 2)}°` : 'Tidak Ada (n₁ ≤ n₂)', tone: 'warning' },
              { label: 'Kelajuan v di Medium 1', value: `${fmt(300 / n1, 1)} ×10⁶ m/s` },
              { label: 'Kelajuan v di Medium 2', value: `${fmt(300 / n2, 1)} ×10⁶ m/s`, tone: 'success' },
            ]
          : [
              { label: 'Jarak Bayangan s′', value: Number.isFinite(imgCm) ? `${fmt(imgCm, 2)} cm` : 'Tak Hingga (di Fokus)', tone: 'accent' },
              { label: 'Perbesaran (M = −s′/s)', value: Number.isFinite(mag) ? `${fmt(mag, 2)}×` : '∞', tone: 'warning' },
              { label: 'Sifat Bayangan', value: !Number.isFinite(imgCm) ? 'Bayangan di ∞' : `${imgCm > 0 ? 'Nyata' : 'Maya'} · ${mag < 0 ? 'Terbalik' : 'Tegak'}`, tone: 'success' },
              { label: 'Kuat Lensa (P = 100/f)', value: `${fmt(100 / signedF, 2)} Dioptri` },
            ]
      }
    />
  );
}

// =============================================================================
// 65. Gaya Gesek Statis, Kinetis & Transisi Slip
// =============================================================================
const FRICTION_PAIRS = {
  kayu: { label: 'Kayu / Kayu', muS: 0.50, muK: 0.30 },
  baja: { label: 'Baja / Baja', muS: 0.74, muK: 0.57 },
  karet: { label: 'Karet / Aspal', muS: 0.90, muK: 0.70 },
  es: { label: 'Es / Baja', muS: 0.10, muK: 0.04 },
} as const;

export function GayaGesekStatisKinetis() {
  const [pair, setPair] = useState<keyof typeof FRICTION_PAIRS | 'custom'>('kayu');
  const [muS, setMuS] = useState(0.5);
  const [muK, setMuK] = useState(0.3);
  const [massKg, setMassKg] = useState(10);
  const [appliedF, setAppliedF] = useState(40);
  const [playing, setPlaying] = useState(true);
  const [tSim, setTSim] = useState(0);

  const g = 9.81;
  const normalN = massKg * g;
  const fsMax = muS * normalN;
  const fk = muK * normalN;
  const isSlipping = appliedF > fsMax;
  const frictionF = isSlipping ? fk : appliedF;
  const netF = isSlipping ? appliedF - fk : 0;
  const accel = netF / massKg;

  useEffect(() => {
    if (!playing || !isSlipping) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTSim((prev) => (prev + dt > 3.5 ? 0 : prev + dt));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, isSlipping, accel]);

  const selectPair = (p: keyof typeof FRICTION_PAIRS) => {
    setPair(p);
    setMuS(FRICTION_PAIRS[p].muS);
    setMuK(FRICTION_PAIRS[p].muK);
    setTSim(0);
  };

  const dispM = isSlipping ? 0.5 * accel * tSim * tSim : 0;
  const speedMs = isSlipping ? accel * tSim : 0;

  return (
    <LabShell
      equation={`f_s,maks = μ_s·N = ${fmt(fsMax, 1)} N  ·  f_k = μ_k·N = ${fmt(fk, 1)} N  ·  F_tarik = ${fmt(appliedF, 1)} N`}
      onReset={() => {
        setPair('kayu');
        setMuS(0.5);
        setMuK(0.3);
        setMassKg(10);
        setAppliedF(40);
        setTSim(0);
        setPlaying(true);
      }}
      legend={[
        { label: 'Kurva Gesek f_g terhadap Gaya Tarik F', colorVar: '--cv-f1' },
        { label: 'Ambang Slip (f_s,maks = μ_s·N)', colorVar: '--cv-f3', dashed: true },
        { label: 'Titik Kerja Sistem Sekarang', colorVar: '--cv-tan' },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={175}
            testId="lab-sim-friction"
            draw={(ctx, w, h, theme) => {
              const groundY = h * 0.72;
              // Surface track with roughness teeth
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(24, groundY);
              ctx.lineTo(w - 24, groundY);
              ctx.stroke();

              const toothSpacing = Math.max(8, Math.round(28 - muS * 20));
              ctx.strokeStyle = theme.muted;
              ctx.lineWidth = 1;
              ctx.beginPath();
              for (let x = 28; x < w - 28; x += toothSpacing) {
                ctx.moveTo(x, groundY);
                ctx.lineTo(x - 5, groundY + 7);
              }
              ctx.stroke();

              // Sliding block position
              const trackW = w - 180;
              const offsetPx = isSlipping ? Math.min(trackW, dispM * 26) : 0;
              const bx = 92 + offsetPx;
              const bw = 64;
              const bh = 46;
              const by = groundY - bh;

              ctx.fillStyle = isSlipping ? 'rgba(56, 189, 248, 0.24)' : 'rgba(245, 158, 11, 0.22)';
              ctx.fillRect(bx, by, bw, bh);
              ctx.strokeStyle = isSlipping ? theme.f1 : theme.tan;
              ctx.lineWidth = 2.2;
              ctx.strokeRect(bx, by, bw, bh);

              ctx.fillStyle = theme.ink;
              ctx.font = 'bold 12px "JetBrains Mono", monospace';
              ctx.fillText(`${massKg} kg`, bx + 13, by + 27);

              // Helper arrow
              const drawVec = (x0: number, y0: number, dx: number, dy: number, col: string, text: string) => {
                ctx.strokeStyle = col;
                ctx.fillStyle = col;
                ctx.lineWidth = 2.4;
                ctx.beginPath();
                ctx.moveTo(x0, y0);
                ctx.lineTo(x0 + dx, y0 + dy);
                ctx.stroke();
                const ang = Math.atan2(dy, dx);
                ctx.beginPath();
                ctx.moveTo(x0 + dx, y0 + dy);
                ctx.lineTo(x0 + dx - 7 * Math.cos(ang - 0.4), y0 + dy - 7 * Math.sin(ang - 0.4));
                ctx.lineTo(x0 + dx - 7 * Math.cos(ang + 0.4), y0 + dy - 7 * Math.sin(ang + 0.4));
                ctx.closePath();
                ctx.fill();
                ctx.font = '11px "JetBrains Mono", monospace';
                ctx.fillText(text, x0 + dx + (dx >= 0 ? 6 : -68), y0 + dy - 6);
              };

              const cy = by + bh * 0.5;
              const fLen = Math.min(95, appliedF * 0.65);
              if (appliedF > 0.5) {
                drawVec(bx + bw, cy, fLen, 0, theme.tan, `F=${fmt(appliedF, 0)}N`);
              }
              const fgLen = Math.min(90, frictionF * 0.65);
              if (frictionF > 0.5) {
                drawVec(bx, groundY - 12, -fgLen, 0, theme.f2, `f_g=${fmt(frictionF, 1)}N`);
              }
              // Normal & Weight
              drawVec(bx + bw / 2, by, 0, -40, theme.f1, `N=${fmt(normalN, 0)}N`);

              ctx.fillStyle = theme.ink;
              ctx.font = 'bold 11px "JetBrains Mono", monospace';
              ctx.fillText(
                isSlipping
                  ? `KINETIS (Meluncur) · a = ${fmt(accel, 2)} m/s² · v = ${fmt(speedMs, 1)} m/s`
                  : `STATIS (Tertahan Gesekan) · butuh F > ${fmt(fsMax, 1)} N untuk bergerak`,
                18,
                22
              );
            }}
          />
          <Graph
            height={220}
            testId="lab-graph-friction"
            view={{ x: [0, 160], y: [0, 140] }}
            draw={(gCtx) => {
              // Theoretical Friction curve f_g(F)
              gCtx.curve(
                (F) => {
                  if (F < 0 || F > 160) return NaN;
                  return F <= fsMax ? F : fk;
                },
                gCtx.col('f1'),
                2.8
              );
              // Threshold vertical dashed line
              gCtx.line(fsMax, 0, fsMax, fsMax, gCtx.col('f3'), 1.5, [4, 4]);
              gCtx.dot(appliedF, frictionF, gCtx.col('tan'), 6);
              gCtx.label(
                appliedF,
                frictionF,
                `(${fmt(appliedF, 0)} N, ${fmt(frictionF, 1)} N)`,
                gCtx.col('tan'),
                8,
                -10
              );
            }}
          />
        </div>
      }
      stageFooter={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] whitespace-nowrap"
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
            {playing ? 'Jeda Gerak' : 'Putar Gerak'}
          </button>
          <button
            type="button"
            onClick={() => setTSim(0)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] whitespace-nowrap"
          >
            <RotateCcw size={13} />
            Reset Posisi
          </button>
        </div>
      }
      controls={
        <>
          <div className="space-y-2 pb-1">
            <div className="text-xs font-medium text-[var(--muted)]">Pasangan Material Permukaan</div>
            <Segmented
              value={pair === 'custom' ? 'kayu' : pair}
              onChange={(v) => selectPair(v as keyof typeof FRICTION_PAIRS)}
              options={[
                { value: 'kayu', label: 'Kayu' },
                { value: 'baja', label: 'Baja' },
                { value: 'karet', label: 'Karet' },
                { value: 'es', label: 'Es' },
              ]}
            />
          </div>
          <Slider
            id="fr-f"
            label="Gaya Tarik (F)"
            value={appliedF}
            min={0}
            max={150}
            step={2}
            unit="N"
            onChange={(v) => {
              setAppliedF(v);
              setTSim(0);
            }}
          />
          <Slider
            id="fr-m"
            label="Massa Balok (m)"
            value={massKg}
            min={2}
            max={25}
            step={1}
            unit="kg"
            onChange={(v) => {
              setMassKg(v);
              setTSim(0);
            }}
          />
          <Slider
            id="fr-mus"
            label="Koefisien Statis (μ_s)"
            value={muS}
            min={0.05}
            max={1.0}
            step={0.02}
            onChange={(v) => {
              setPair('custom');
              setMuS(v);
              if (muK > v) setMuK(Math.max(0.02, Number((v - 0.05).toFixed(2))));
              setTSim(0);
            }}
          />
          <Slider
            id="fr-muk"
            label="Koefisien Kinetis (μ_k)"
            value={muK}
            min={0.02}
            max={muS}
            step={0.02}
            onChange={(v) => {
              setPair('custom');
              setMuK(v);
              setTSim(0);
            }}
          />
        </>
      }
      readouts={[
        {
          label: 'Rezim Gesekan',
          value: isSlipping ? 'KINETIS (Meluncur)' : 'STATIS (Diam)',
          tone: isSlipping ? 'accent' : 'warning',
        },
        { label: 'Batas Statis f_s,maks', value: `${fmt(fsMax, 1)} N` },
        { label: 'Gaya Gesek Aktif f_g', value: `${fmt(frictionF, 1)} N`, tone: 'success' },
        { label: 'Percepatan Bersih (a)', value: `${fmt(accel, 2)} m/s²` },
      ]}
    />
  );
}

// =============================================================================
// 66. Perpindahan Kalor: Konduksi, Konveksi & Radiasi
// =============================================================================
const CONDUCTIVE_MATERIALS = {
  cu: { label: 'Tembaga', k: 401 },
  al: { label: 'Aluminium', k: 237 },
  steel: { label: 'Baja', k: 50 },
  glass: { label: 'Kaca', k: 1.0 },
  wood: { label: 'Kayu', k: 0.15 },
} as const;

export function PerpindahanKalor() {
  const [mode, setMode] = useState<'konduksi' | 'konveksi' | 'radiasi'>('konduksi');
  const [mat, setMat] = useState<keyof typeof CONDUCTIVE_MATERIALS>('steel');
  const [tHotC, setTHotC] = useState(120);
  const [tColdC, setTColdC] = useState(25);
  const [areaM2, setAreaM2] = useState(0.5);
  const [thickCm, setThickCm] = useState(5);
  const [convH, setConvH] = useState(45); // W/(m^2 K)
  const [emissivity, setEmissivity] = useState(0.85);
  const [phase, setPhase] = useState(0);

  const kMat = CONDUCTIVE_MATERIALS[mat].k;
  const deltaT = Math.max(0, tHotC - tColdC);
  const dM = thickCm / 100;
  const sigmaSB = 5.670374e-8;
  const tHotK = tHotC + 273.15;
  const tColdK = tColdC + 273.15;

  const qCondW = kMat * areaM2 * (deltaT / dM);
  const qConvW = convH * areaM2 * deltaT;
  const qRadW = emissivity * sigmaSB * areaM2 * (Math.pow(tHotK, 4) - Math.pow(tColdK, 4));
  const activeQW = mode === 'konduksi' ? qCondW : mode === 'konveksi' ? qConvW : qRadW;
  const rThermal = mode === 'konduksi' ? dM / (kMat * areaM2) : mode === 'konveksi' ? 1 / (convH * areaM2) : deltaT / Math.max(1e-6, qRadW);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const speedScale = Math.min(4.0, Math.max(0.5, Math.log10(Math.max(10, activeQW)) * 0.7));
      setPhase((p) => (p + dt * speedScale) % 100);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [activeQW]);

  return (
    <LabShell
      equation={
        mode === 'konduksi'
          ? `Q̇_kond = k·A·ΔT / d = ${fmt(qCondW, 1)} W  ·  k = ${kMat} W/(m·K)`
          : mode === 'konveksi'
            ? `Q̇_konv = h·A·(T_s − T_∞) = ${fmt(qConvW, 1)} W  ·  h = ${convH} W/(m²·K)`
            : `Q̇_rad = ε·σ·A·(T⁴ − T_∞⁴) = ${fmt(qRadW, 1)} W  ·  ε = ${fmt(emissivity, 2)}`
      }
      onReset={() => {
        setMode('konduksi');
        setMat('steel');
        setTHotC(120);
        setTColdC(25);
        setAreaM2(0.5);
        setThickCm(5);
        setConvH(45);
        setEmissivity(0.85);
      }}
      legend={[
        { label: mode === 'konduksi' ? 'Profil suhu linier T(x)' : mode === 'konveksi' ? 'Laju Q̇_konv(T_s)' : 'Kurva Radiasi T⁴ (W)', colorVar: '--cv-f1' },
        { label: 'Referensi pembanding linier', colorVar: '--cv-f2', dashed: true },
        { label: 'Titik operasi (T_panas, Q̇)', colorVar: '--cv-tan' },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={175}
            testId="lab-sim-heat-transfer"
            draw={(ctx, w, h, theme) => {
              const boxX = w * 0.24;
              const boxW = mode === 'konduksi' ? Math.max(38, Math.min(w * 0.42, thickCm * 10)) : 28;
              const boxY = 34;
              const boxH = h - 62;

              // Left hot reservoir
              ctx.fillStyle = 'rgba(239, 68, 68, 0.20)';
              ctx.fillRect(24, boxY, boxX - 24, boxH);
              ctx.fillStyle = '#ef4444';
              ctx.font = 'bold 12px "JetBrains Mono", monospace';
              ctx.fillText(`T₁=${tHotC}°C`, 32, boxY + 24);

              // Right cold reservoir / ambient
              const rightX = boxX + boxW;
              ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
              ctx.fillRect(rightX, boxY, w - 24 - rightX, boxH);
              ctx.fillStyle = theme.f1;
              ctx.fillText(`T₂=${tColdC}°C`, w - 102, boxY + 24);

              // Medium / Wall Gradient
              const grad = ctx.createLinearGradient(boxX, 0, rightX, 0);
              grad.addColorStop(0, 'rgba(239, 68, 68, 0.72)');
              grad.addColorStop(1, 'rgba(56, 189, 248, 0.55)');
              ctx.fillStyle = grad;
              ctx.fillRect(boxX, boxY, boxW, boxH);
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 1.8;
              ctx.strokeRect(boxX, boxY, boxW, boxH);

              // Animated heat flux pulses / arrows
              const streamCount = 4;
              for (let s = 0; s < streamCount; s++) {
                const sy = boxY + 28 + (s / (streamCount - 1)) * (boxH - 56);
                const tProg = ((phase * 0.25 + s * 0.24) % 1);
                const px = 36 + tProg * (w - 84);

                ctx.strokeStyle = theme.tan;
                ctx.fillStyle = theme.tan;
                ctx.lineWidth = 2;
                ctx.beginPath();
                if (mode === 'radiasi') {
                  for (let x = px; x < px + 26; x += 2) {
                    const wy = sy + Math.sin((x - px) * 0.45) * 4;
                    if (x === px) ctx.moveTo(x, wy);
                    else ctx.lineTo(x, wy);
                  }
                } else {
                  const driftY = mode === 'konveksi' && px > rightX ? -Math.sin(tProg * Math.PI) * 18 : 0;
                  ctx.moveTo(px, sy + driftY);
                  ctx.lineTo(px + 20, sy + driftY);
                }
                ctx.stroke();

                ctx.beginPath();
                ctx.arc(px + 22, sy, 3.2, 0, Math.PI * 2);
                ctx.fill();
              }

              ctx.fillStyle = theme.ink;
              ctx.font = 'bold 11px "JetBrains Mono", monospace';
              ctx.fillText(
                `${mode.toUpperCase()} · Laju Fluks Kalor Q̇ = ${activeQW >= 1000 ? `${fmt(activeQW / 1000, 2)} kW` : `${fmt(activeQW, 1)} W`}`,
                24,
                20
              );
            }}
          />
          <Graph
            height={220}
            testId="lab-graph-heat-transfer"
            view={mode === 'konduksi' ? { x: [0, 20], y: [0, 350] } : { x: [0, 350], y: [0, Math.max(2000, activeQW * 1.4)] }}
            draw={(gCtx) => {
              if (mode === 'konduksi') {
                // Temperature profile T(x) in °C across wall thickness
                gCtx.curve(
                  (x) => (x >= 0 && x <= thickCm ? tHotC - (deltaT * x) / thickCm : NaN),
                  gCtx.col('f1'),
                  3
                );
                gCtx.dot(0, tHotC, gCtx.col('tan'), 5);
                gCtx.dot(thickCm, tColdC, gCtx.col('f2'), 5);
                gCtx.label(thickCm * 0.4, (tHotC + tColdC) / 2, `ΔT = ${deltaT}°C`, gCtx.col('tan'), 8, -10);
              } else {
                const fnQ = (tC: number) => {
                  if (tC < tColdC || tC > 350) return NaN;
                  if (mode === 'konveksi') return convH * areaM2 * (tC - tColdC);
                  const tk = tC + 273.15;
                  return emissivity * sigmaSB * areaM2 * (Math.pow(tk, 4) - Math.pow(tColdK, 4));
                };
                gCtx.curve(fnQ, gCtx.col('f1'), 2.8);
                gCtx.dot(tHotC, activeQW, gCtx.col('tan'), 6);
                gCtx.label(
                  tHotC,
                  activeQW,
                  `(${tHotC}°C, ${activeQW >= 1000 ? `${fmt(activeQW / 1000, 2)} kW` : `${fmt(activeQW, 0)} W`})`,
                  gCtx.col('tan'),
                  8,
                  -10
                );
              }
            }}
          />
        </div>
      }
      controls={
        <>
          <div className="space-y-2 pb-1">
            <div className="text-xs font-medium text-[var(--muted)]">Mekanisme Perpindahan Kalor</div>
            <Segmented
              value={mode}
              onChange={setMode}
              options={[
                { value: 'konduksi', label: 'Konduksi' },
                { value: 'konveksi', label: 'Konveksi' },
                { value: 'radiasi', label: 'Radiasi' },
              ]}
            />
          </div>
          {mode === 'konduksi' && (
            <>
              <div className="space-y-2 pb-1">
                <div className="text-xs font-medium text-[var(--muted)]">Material Dinding (Konduktivitas k)</div>
                <Segmented
                  value={mat}
                  onChange={(v) => setMat(v as keyof typeof CONDUCTIVE_MATERIALS)}
                  options={[
                    { value: 'cu', label: 'Cu (401)' },
                    { value: 'al', label: 'Al (237)' },
                    { value: 'steel', label: 'Baja (50)' },
                    { value: 'wood', label: 'Kayu' },
                  ]}
                />
              </div>
              <Slider id="ht-d" label="Tebal Dinding (d)" value={thickCm} min={1} max={20} step={0.5} unit="cm" onChange={setThickCm} />
            </>
          )}
          {mode === 'konveksi' && (
            <Slider id="ht-h" label="Koefisien Konveksi (h)" value={convH} min={5} max={500} step={5} unit="W/m²K" onChange={setConvH} />
          )}
          {mode === 'radiasi' && (
            <Slider id="ht-eps" label="Emisivitas Permukaan (ε)" value={emissivity} min={0.05} max={1.0} step={0.05} onChange={setEmissivity} />
          )}
          <Slider id="ht-th" label="Suhu Panas (T₁)" value={tHotC} min={30} max={320} step={5} unit="°C" onChange={setTHotC} />
          <Slider id="ht-tc" label="Suhu Dingin / Sekitar (T₂)" value={tColdC} min={0} max={Math.max(0, tHotC - 5)} step={5} unit="°C" onChange={setTColdC} />
          <Slider id="ht-area" label="Luas Penampang (A)" value={areaM2} min={0.1} max={3.0} step={0.1} unit="m²" onChange={setAreaM2} />
        </>
      }
      readouts={[
        {
          label: 'Laju Perpindahan Kalor (Q̇)',
          value: activeQW >= 1000 ? `${fmt(activeQW / 1000, 2)} kW` : `${fmt(activeQW, 1)} W`,
          tone: 'accent',
        },
        {
          label: 'Fluks Kalor (q″ = Q̇/A)',
          value: `${fmt(activeQW / areaM2, 1)} W/m²`,
          tone: 'warning',
        },
        { label: 'Beda Suhu (ΔT)', value: `${deltaT} K` },
        { label: 'Resistansi Termal (R_th)', value: `${fmt(rThermal, 4)} K/W`, tone: 'success' },
      ]}
    />
  );
}



