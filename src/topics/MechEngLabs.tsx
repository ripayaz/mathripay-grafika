import React, { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import Graph from '../components/Graph';
import SimCanvas from '../components/SimCanvas';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import { fmt } from '../lib/graph';

export function SiklusOtto() {
  const [rc, setRc] = useState(9.5); // Compression ratio r = V1/V2
  const [tMax, setTMax] = useState(1900); // Peak T3 (K)
  const [rpm, setRpm] = useState(2400);
  const [playing, setPlaying] = useState(true);
  const [crankDeg, setCrankDeg] = useState(0);

  const gamma = 1.4;
  const p1 = 101.3; // kPa
  const t1 = 300; // K
  const v2 = 0.06; // L clearance
  const v1 = v2 * rc; // L

  // Otto cycle states: 1 -> 2 (comp) -> 3 (comb) -> 4 (exp) -> 1
  const p2 = p1 * Math.pow(rc, gamma);
  const t2 = t1 * Math.pow(rc, gamma - 1);
  const p3 = p2 * (tMax / t2);
  const p4 = p3 * Math.pow(1 / rc, gamma);
  const eta = 1 - Math.pow(rc, 1 - gamma);
  const qIn = 0.718 * (tMax - t2); // kJ/kg
  const wNet = eta * qIn; // kJ/kg specific work

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setCrankDeg((d) => (d + dt * (rpm / 20)) % 720);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, rpm]);

  const strokeLabel =
    crankDeg < 180
      ? '1. Hisap (Intake)'
      : crankDeg < 360
        ? '2. Kompresi'
        : crankDeg < 540
          ? '3. Usaha / Ekspansi'
          : '4. Buang (Exhaust)';

  return (
    <LabShell
      equation={`r_c = ${fmt(rc, 1)}:1 · η_Otto = ${(eta * 100).toFixed(1)}%`}
      onReset={() => {
        setRc(9.5);
        setTMax(1900);
        setRpm(2400);
      }}
      legend={[
        { label: 'Siklus Otto P–V (MPa vs Volume L)', colorVar: '--cv-f1' },
        { label: 'Ekspansi daya (3→4)', colorVar: '--cv-f2' },
        { label: 'Titik Puncak Pembakaran (T₃)', colorVar: '--cv-tan' },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={165}
            testId="lab-sim-otto-piston"
            draw={(ctx, w, h, theme) => {
              const rad = (crankDeg * Math.PI) / 180;
              const strokePos = (1 - Math.cos(rad)) / 2; // 0 (TDC) .. 1 (BDC)
              const cylX = w * 0.24;
              const topY = 24;
              const cylW = 72;
              const cylH = 104;

              // Cylinder wall
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 2.5;
              ctx.strokeRect(cylX - cylW / 2, topY, cylW, cylH);

              // Gas chamber tint
              const isPower = crankDeg >= 360 && crankDeg < 540;
              const isComp = crankDeg >= 180 && crankDeg < 360;
              const pistonY = topY + 18 + strokePos * 56;
              ctx.fillStyle = isPower
                ? 'rgba(251, 146, 60, 0.36)'
                : isComp
                  ? 'rgba(56, 189, 248, 0.28)'
                  : 'rgba(148, 163, 184, 0.16)';
              ctx.fillRect(cylX - cylW / 2 + 2, topY + 2, cylW - 4, pistonY - topY - 2);

              // Piston head
              ctx.fillStyle = theme.f1;
              ctx.fillRect(cylX - cylW / 2 + 3, pistonY, cylW - 6, 18);

              // Telemetry readout on right
              const rx = w * 0.44;
              ctx.fillStyle = theme.muted;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText('SIKLUS 4-LANGKAH OTTO', rx, 40);
              ctx.fillStyle = isPower ? theme.f2 : theme.ink;
              ctx.font = 'bold 16px "JetBrains Mono", monospace';
              ctx.fillText(strokeLabel, rx, 68);
              ctx.fillStyle = theme.ink;
              ctx.font = '12px "JetBrains Mono", monospace';
              ctx.fillText(`Putaran: ${rpm} RPM · P_maks: ${(p3 / 1000).toFixed(2)} MPa`, rx, 98);
              ctx.fillStyle = theme.success;
              ctx.fillText(`Efisiensi Termal Ideal: ${(eta * 100).toFixed(1)}%`, rx, 122);
            }}
          />
          <Graph
            height={240}
            testId="lab-graph-otto"
            view={{ x: [0, v1 * 1.15], y: [0, Math.max(4, Math.ceil((p3 / 1000) * 1.15))] }}
            draw={(g) => {
              // 1 -> 2 compression
              g.curve(
                (v) => (v >= v2 && v <= v1 ? (p1 * Math.pow(v1 / v, gamma)) / 1000 : NaN),
                g.col('f1'),
                2.8
              );
              // 2 -> 3 constant volume heat addition
              g.line(v2, p2 / 1000, v2, p3 / 1000, g.col('tan'), 2.8);
              // 3 -> 4 expansion
              g.curve(
                (v) => (v >= v2 && v <= v1 ? (p3 * Math.pow(v2 / v, gamma)) / 1000 : NaN),
                g.col('f2'),
                3
              );
              // 4 -> 1 blowdown
              g.line(v1, p4 / 1000, v1, p1 / 1000, g.col('f1'), 2.2);
              g.dot(v2, p3 / 1000, g.col('tan'), 6);
              g.label(v2, p3 / 1000, `P₃=${(p3 / 1000).toFixed(2)} MPa`, g.col('tan'), 8, 2);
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
          {playing ? 'Jeda Piston' : 'Putar Piston'}
        </button>
      }
      controls={
        <>
          <Slider id="rc" label="Rasio Kompresi (r)" value={rc} min={6} max={14} step={0.5} onChange={setRc} />
          <Slider id="tmax" label="Suhu Puncak (T₃)" value={tMax} min={1200} max={2600} step={50} unit="K" onChange={setTMax} />
          <Slider id="rpm" label="Kecepatan Mesin" value={rpm} min={800} max={6000} step={200} unit="RPM" onChange={setRpm} />
        </>
      }
      readouts={[
        { label: 'Efisiensi Termal (η)', value: `${(eta * 100).toFixed(1)}%`, tone: 'success' },
        { label: 'Tekanan Puncak P₃', value: `${(p3 / 1000).toFixed(2)} MPa`, tone: 'warning' },
        { label: 'Kerja Spesifik Netto', value: `${wNet.toFixed(0)} kJ/kg`, tone: 'accent' },
        { label: 'Suhu Kompresi T₂', value: `${t2.toFixed(0)} K` },
      ]}
    />
  );
}

export function PorosTorsi() {
  const [torque, setTorque] = useState(420); // N.m
  const [outerD, setOuterD] = useState(48); // mm
  const [innerRatio, setInnerRatio] = useState(0); // 0 = solid, up to 0.7
  const [rpm, setRpm] = useState(1500);
  const [material, setMaterial] = useState<'baja' | 'al'>('baja');

  const allowShearMPa = material === 'baja' ? 145 : 95;
  const G = material === 'baja' ? 79e3 : 26e3; // MPa

  const ro = outerD / 2; // mm
  const ri = ro * innerRatio;
  const J = (Math.PI / 2) * (Math.pow(ro, 4) - Math.pow(ri, 4)); // mm^4
  const tauMaxMPa = (torque * 1000 * ro) / J; // N.mm * mm / mm^4 = N/mm^2 = MPa
  const sf = allowShearMPa / tauMaxMPa;
  const powerKw = (torque * ((2 * Math.PI * rpm) / 60)) / 1000;
  const angleDegPerM = ((torque * 1000 * 1000) / (G * J)) * (180 / Math.PI);
  const massSavedPct = innerRatio * innerRatio * 100;

  return (
    <LabShell
      equation={`T = ${torque} N·m · D_o = ${outerD} mm · D_i/D_o = ${fmt(innerRatio, 2)}`}
      onReset={() => {
        setTorque(420);
        setOuterD(48);
        setInnerRatio(0);
        setRpm(1500);
        setMaterial('baja');
      }}
      legend={[
        { label: 'Penampang poros & distribusi tegangan geser τ(r)', colorVar: '--cv-f1' },
        { label: 'Batas aman material', colorVar: sf >= 1.5 ? '--cv-f3' : '--cv-f2' },
      ]}
      stage={
        <SimCanvas
          height={360}
          testId="lab-sim-torsion"
          draw={(ctx, w, h, theme) => {
            const cx = w * 0.34;
            const cy = h * 0.5;
            const Rpx = Math.min(w * 0.24, h * 0.36);
            const rInnerPx = Rpx * innerRatio;

            // Cross-section outer ring with stress gradient
            const grad = ctx.createRadialGradient(cx, cy, rInnerPx, cx, cy, Rpx);
            grad.addColorStop(0, 'rgba(56, 189, 248, 0.12)');
            grad.addColorStop(1, sf >= 1.5 ? 'rgba(56, 189, 248, 0.65)' : 'rgba(248, 113, 113, 0.7)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(cx, cy, Rpx, 0, Math.PI * 2);
            if (rInnerPx > 1) {
              ctx.arc(cx, cy, rInnerPx, 0, Math.PI * 2, true);
            }
            ctx.fill();

            ctx.strokeStyle = theme.f1;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(cx, cy, Rpx, 0, Math.PI * 2);
            ctx.stroke();

            if (rInnerPx > 1) {
              ctx.strokeStyle = theme.axis;
              ctx.beginPath();
              ctx.arc(cx, cy, rInnerPx, 0, Math.PI * 2);
              ctx.stroke();
            }

            // Linear shear profile along radius on right
            const px0 = w * 0.65;
            const pyTop = cy - Rpx;
            const pyBot = cy + Rpx;
            ctx.strokeStyle = theme.axis;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(px0, pyTop - 10);
            ctx.lineTo(px0, pyBot + 10);
            ctx.stroke();

            const barMax = Math.min(110, (tauMaxMPa / allowShearMPa) * 85);
            ctx.strokeStyle = sf >= 1.5 ? theme.f3 : theme.danger;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(px0 + barMax * innerRatio, cy - rInnerPx);
            ctx.lineTo(px0 + barMax, pyTop);
            ctx.lineTo(px0, pyTop);
            ctx.moveTo(px0 - barMax * innerRatio, cy + rInnerPx);
            ctx.lineTo(px0 - barMax, pyBot);
            ctx.lineTo(px0, pyBot);
            ctx.stroke();

            ctx.fillStyle = theme.ink;
            ctx.font = 'bold 12px "JetBrains Mono", monospace';
            ctx.fillText(`τ_maks = ${tauMaxMPa.toFixed(1)} MPa`, px0 - 30, 32);
            ctx.fillStyle = sf >= 1.5 ? theme.success : theme.danger;
            ctx.fillText(
              sf >= 1.5 ? `● AMAN (SF = ${sf.toFixed(2)})` : `▲ KRITIS (SF = ${sf.toFixed(2)} < 1.5)`,
              px0 - 30,
              h - 22
            );
          }}
        />
      }
      controls={
        <>
          <div className="pb-2">
            <div className="mb-1 text-xs font-medium text-[var(--muted)]">Material Poros</div>
            <Segmented
              value={material}
              onChange={setMaterial}
              options={[
                { value: 'baja', label: 'Baja (τ_izin 145 MPa)' },
                { value: 'al', label: 'Al 6061 (τ_izin 95 MPa)' },
              ]}
            />
          </div>
          <Slider id="torque" label="Torsi (T)" value={torque} min={100} max={1200} step={20} unit="N·m" onChange={setTorque} />
          <Slider id="outerD" label="Diameter Luar" value={outerD} min={24} max={80} step={2} unit="mm" onChange={setOuterD} />
          <Slider id="innerR" label="Rasio Lubang D_i/D_o" value={innerRatio} min={0} max={0.7} step={0.05} onChange={setInnerRatio} />
          <Slider id="rpm-shaft" label="Putaran Poros" value={rpm} min={300} max={3600} step={100} unit="RPM" onChange={setRpm} />
        </>
      }
      readouts={[
        { label: 'Tegangan Geser Maks', value: `${tauMaxMPa.toFixed(1)} MPa`, tone: sf >= 1.5 ? 'accent' : 'danger' },
        { label: 'Faktor Keamanan (SF)', value: sf.toFixed(2), tone: sf >= 1.5 ? 'success' : 'danger' },
        { label: 'Daya Transmisi', value: `${powerKw.toFixed(1)} kW` },
        { label: 'Puntiran / Meter · Hemat Massa', value: `${angleDegPerM.toFixed(2)}° · ${massSavedPct.toFixed(0)}%` },
      ]}
    />
  );
}

export function DinamikaFluida() {
  const [fluid, setFluid] = useState<'air' | 'oli'>('air');
  const [flowLs, setFlowLs] = useState(14); // L/s
  const [d1Mm, setD1Mm] = useState(110); // inlet diameter mm
  const [d2Mm, setD2Mm] = useState(55); // throat diameter mm
  const [p1Kpa, setP1Kpa] = useState(180); // upstream pressure kPa

  const rho = fluid === 'air' ? 1000 : 860; // kg/m3
  const mu = fluid === 'air' ? 1e-3 : 0.04; // Pa.s

  const safeD2 = Math.min(d2Mm, d1Mm - 10);
  const Q = flowLs * 1e-3; // m3/s
  const a1 = Math.PI * Math.pow((d1Mm * 1e-3) / 2, 2);
  const a2 = Math.PI * Math.pow((safeD2 * 1e-3) / 2, 2);
  const v1 = Q / a1;
  const v2 = Q / a2;
  const deltaPKpa = (0.5 * rho * (v2 * v2 - v1 * v1)) / 1000;
  const p2Kpa = p1Kpa - deltaPKpa;
  const reynolds = (rho * v2 * (safeD2 * 1e-3)) / mu;
  const flowRegime = reynolds < 2300 ? '● LAMINAR' : reynolds < 4000 ? '■ TRANSISI' : '▲ TURBULEN';

  return (
    <LabShell
      equation={`Q = ${flowLs} L/s · D₁=${d1Mm}mm → D₂=${safeD2}mm · ΔP = ${deltaPKpa.toFixed(1)} kPa`}
      onReset={() => {
        setFluid('air');
        setFlowLs(14);
        setD1Mm(110);
        setD2Mm(55);
        setP1Kpa(180);
      }}
      legend={[
        { label: 'Penampang pipa Venturi & garis arus', colorVar: '--cv-f1' },
        { label: 'Beda tekanan ΔP = ½ρ(v₂² − v₁²)', colorVar: '--cv-f2' },
      ]}
      stage={
        <SimCanvas
          height={360}
          testId="lab-sim-venturi"
          draw={(ctx, w, h, theme) => {
            const leftX = 44;
            const rightX = w - 44;
            const throatX = w * 0.52;
            const cy = h * 0.58;
            const r1 = (d1Mm / 140) * 58;
            const r2 = (safeD2 / 140) * 58;

            // Pipe walls
            ctx.fillStyle = fluid === 'air' ? 'rgba(56, 189, 248, 0.22)' : 'rgba(251, 191, 36, 0.22)';
            ctx.strokeStyle = theme.axis;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(leftX, cy - r1);
            ctx.lineTo(w * 0.34, cy - r1);
            ctx.lineTo(throatX - 18, cy - r2);
            ctx.lineTo(throatX + 18, cy - r2);
            ctx.lineTo(w * 0.72, cy - r1);
            ctx.lineTo(rightX, cy - r1);
            ctx.lineTo(rightX, cy + r1);
            ctx.lineTo(w * 0.72, cy + r1);
            ctx.lineTo(throatX + 18, cy + r2);
            ctx.lineTo(throatX - 18, cy + r2);
            ctx.lineTo(w * 0.34, cy + r1);
            ctx.lineTo(leftX, cy + r1);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Pressure piezometer columns at inlet & throat
            const drawCol = (px: number, topPipeY: number, pVal: number, col: string, lbl: string) => {
              const colH = Math.max(12, Math.min(108, (pVal / 240) * 108));
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 1.5;
              ctx.strokeRect(px - 8, topPipeY - 115, 16, 115);
              ctx.fillStyle = col;
              ctx.fillRect(px - 6, topPipeY - colH, 12, colH);
              ctx.fillStyle = theme.ink;
              ctx.font = 'bold 11px "JetBrains Mono", monospace';
              ctx.fillText(`${lbl}=${pVal.toFixed(1)}kPa`, px - 34, topPipeY - 122);
            };
            drawCol(w * 0.22, cy - r1, p1Kpa, theme.f1, 'P₁');
            drawCol(throatX, cy - r2, p2Kpa, p2Kpa < 0 ? theme.danger : theme.f2, 'P₂');

            // Velocity vectors
            ctx.fillStyle = theme.ink;
            ctx.font = '12px "JetBrains Mono", monospace';
            ctx.fillText(`v₁ = ${v1.toFixed(2)} m/s`, leftX + 12, cy + 5);
            ctx.fillStyle = theme.tan;
            ctx.font = 'bold 12px "JetBrains Mono", monospace';
            ctx.fillText(`v₂ = ${v2.toFixed(2)} m/s`, throatX - 38, cy + 5);

            ctx.fillStyle = reynolds > 4000 ? theme.f2 : theme.success;
            ctx.fillText(`Re = ${Math.round(reynolds).toLocaleString('id-ID')} · ${flowRegime}`, leftX, h - 18);
          }}
        />
      }
      controls={
        <>
          <div className="pb-2">
            <div className="mb-1 text-xs font-medium text-[var(--muted)]">Jenis Fluida</div>
            <Segmented
              value={fluid}
              onChange={setFluid}
              options={[
                { value: 'air', label: 'Air (ρ=1000 kg/m³)' },
                { value: 'oli', label: 'Oli Mesin (ρ=860)' },
              ]}
            />
          </div>
          <Slider id="fl-q" label="Debit Aliran (Q)" value={flowLs} min={4} max={36} step={1} unit="L/s" onChange={setFlowLs} />
          <Slider id="fl-d1" label="Diameter Hulu D₁" value={d1Mm} min={70} max={140} step={5} unit="mm" onChange={setD1Mm} />
          <Slider id="fl-d2" label="Diameter Leher D₂" value={safeD2} min={30} max={100} step={5} unit="mm" onChange={setD2Mm} />
          <Slider id="fl-p1" label="Tekanan Hulu P₁" value={p1Kpa} min={80} max={240} step={5} unit="kPa" onChange={setP1Kpa} />
        </>
      }
      readouts={[
        { label: 'Kecepatan Leher v₂', value: `${v2.toFixed(2)} m/s`, tone: 'accent' },
        { label: 'Penurunan Tekanan ΔP', value: `${deltaPKpa.toFixed(1)} kPa`, tone: 'warning' },
        { label: 'Tekanan Leher P₂', value: `${p2Kpa.toFixed(1)} kPa`, tone: p2Kpa < 0 ? 'danger' : 'success' },
        { label: 'Bilangan Reynolds', value: `${Math.round(reynolds)} (${flowRegime})` },
      ]}
    />
  );
}

/**
 * Teknik Mesin: Transmisi Roda Gigi (Gear Ratio, Torsi & Daya)
 */
export function RodaGigiKinematika() {
  const [z1, setZ1] = useState(18);
  const [z2, setZ2] = useState(45);
  const [rpm1, setRpm1] = useState(1200);
  const [t1, setT1] = useState(35); // N.m
  const [playing, setPlaying] = useState(true);
  const [angle1, setAngle1] = useState(0);

  const ratio = z2 / z1;
  const rpm2 = rpm1 / ratio;
  const mechEff = 0.94;
  const t2 = t1 * ratio * mechEff;
  const powerKw = (t1 * ((2 * Math.PI * rpm1) / 60)) / 1000;

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setAngle1((a) => (a + dt * Math.min(8, rpm1 / 180)) % (Math.PI * 2));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, rpm1]);

  return (
    <LabShell
      equation={`i = Z₂/Z₁ = ${ratio.toFixed(2)} · ω₂ = ${Math.round(rpm2)} RPM · T₂ = ${t2.toFixed(1)} N·m`}
      onReset={() => {
        setZ1(18);
        setZ2(45);
        setRpm1(1200);
        setT1(35);
      }}
      legend={[
        { label: 'Roda Gigi Penggerak (Pinion Z₁)', colorVar: '--cv-f1' },
        { label: 'Roda Gigi Digerakkan (Gear Z₂)', colorVar: '--cv-f2' },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={365}
            testId="lab-sim-gears"
            draw={(ctx, w, h, theme) => {
              const r1 = 22 + z1 * 1.45;
              const r2 = 22 + z2 * 1.45;
              const totalSpan = r1 + r2;
              const scale = Math.min(1, (w * 0.68) / Math.max(180, totalSpan * 2));
              const sr1 = r1 * scale;
              const sr2 = r2 * scale;
              const cy = h * 0.52;
              const c1x = w * 0.46 - sr2 * 0.45;
              const c2x = c1x + sr1 + sr2 - 4;
              const angle2 = -(angle1 * z1) / z2 + Math.PI / z2;

              const drawGear = (cx: number, r: number, teeth: number, rot: number, col: string, label: string) => {
                ctx.save();
                ctx.translate(cx, cy);
                ctx.rotate(rot);
                ctx.strokeStyle = col;
                ctx.fillStyle = `${col}26`;
                ctx.lineWidth = 2;
                ctx.beginPath();
                const outer = r + 7;
                const inner = r - 5;
                for (let i = 0; i < teeth; i++) {
                  const a0 = (i / teeth) * Math.PI * 2;
                  const a1 = ((i + 0.35) / teeth) * Math.PI * 2;
                  const a2 = ((i + 0.55) / teeth) * Math.PI * 2;
                  const a3 = ((i + 0.9) / teeth) * Math.PI * 2;
                  if (i === 0) ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
                  else ctx.lineTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
                  ctx.lineTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
                  ctx.lineTo(Math.cos(a2) * outer, Math.sin(a2) * outer);
                  ctx.lineTo(Math.cos(a3) * inner, Math.sin(a3) * inner);
                }
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Hub & spoke line
                ctx.beginPath();
                ctx.arc(0, 0, Math.max(7, r * 0.22), 0, Math.PI * 2);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(-r * 0.65, 0);
                ctx.lineTo(r * 0.65, 0);
                ctx.stroke();
                ctx.restore();

                ctx.fillStyle = theme.ink;
                ctx.font = 'bold 12px "JetBrains Mono", monospace';
                ctx.fillText(label, cx - 42, cy + r + 28);
              };

              drawGear(c1x, sr1, z1, angle1, theme.f1, `Z₁=${z1} (${rpm1} RPM)`);
              drawGear(c2x, sr2, z2, angle2, theme.f2, `Z₂=${z2} (${Math.round(rpm2)} RPM)`);

              ctx.fillStyle = theme.tan;
              ctx.font = 'bold 12px "JetBrains Mono", monospace';
              ctx.fillText(`Rasio Reduksi i = ${ratio.toFixed(2)}:1  ·  T_out = ${t2.toFixed(1)} N·m  ·  Daya P = ${powerKw.toFixed(2)} kW`, 24, 30);
            }}
          />
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
            >
              {playing ? <Pause size={13} /> : <Play size={13} />}
              {playing ? 'Jeda Putaran' : 'Putar Roda Gigi'}
            </button>
          </div>
        </div>
      }
      controls={
        <>
          <Slider id="gr-z1" label="Jumlah Gigi Pinion (Z₁)" value={z1} min={10} max={40} step={1} unit="gigi" onChange={setZ1} />
          <Slider id="gr-z2" label="Jumlah Gigi Keluaran (Z₂)" value={z2} min={15} max={72} step={1} unit="gigi" onChange={setZ2} />
          <Slider id="gr-rpm" label="Putaran Input (n₁)" value={rpm1} min={300} max={3600} step={100} unit="RPM" onChange={setRpm1} />
          <Slider id="gr-t1" label="Torsi Input (T₁)" value={t1} min={5} max={120} step={5} unit="N·m" onChange={setT1} />
        </>
      }
      readouts={[
        { label: 'Rasio Transmisi (Z₂/Z₁)', value: `${ratio.toFixed(2)} : 1`, tone: 'accent' },
        { label: 'Putaran Keluaran (n₂)', value: `${Math.round(rpm2)} RPM` },
        { label: 'Torsi Keluaran (η=94%)', value: `${t2.toFixed(1)} N·m`, tone: 'success' },
        { label: 'Daya Mekanis Poros', value: `${powerKw.toFixed(2)} kW`, tone: 'warning' },
      ]}
    />
  );
}

/**
 * Teknik Mesin & Fisika Termal: Mesin Kalor Carnot & Siklus Uap Rankine
 */
export function TermodinamikaCarnotRankine() {
  const [tHotC, setTHotC] = useState(520); // °C
  const [tColdC, setTColdC] = useState(40); // °C
  const [qHotKw, setQHotKw] = useState(500); // kW input heat
  const [turbineEff, setTurbineEff] = useState(0.82);

  const thK = tHotC + 273.15;
  const tcK = tColdC + 273.15;
  const etaCarnot = Math.max(0, 1 - tcK / thK);
  const etaRankine = etaCarnot * 0.78 * turbineEff;
  const wNetKw = qHotKw * etaRankine;
  const qColdKw = qHotKw - wNetKw;
  const copRefrig = tcK / Math.max(1, thK - tcK);

  return (
    <LabShell
      equation={`η_Carnot = 1 − T_C/T_H = ${(etaCarnot * 100).toFixed(1)}% · η_Aktual ≈ ${(etaRankine * 100).toFixed(1)}%`}
      onReset={() => {
        setTHotC(520);
        setTColdC(40);
        setQHotKw(500);
        setTurbineEff(0.82);
      }}
      legend={[
        { label: 'Kalor Masuk Boiler Q_H (kW)', colorVar: '--cv-f2' },
        { label: 'Kerja Netto Turbin W_net (kW)', colorVar: '--cv-f3' },
        { label: 'Kalor Terbuang Kondensor Q_C (kW)', colorVar: '--cv-f1' },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={165}
            testId="lab-sim-carnot"
            draw={(ctx, w, h, theme) => {
              const padL = 24;
              const barW = w - 48;
              const wFrac = wNetKw / qHotKw;
              ctx.fillStyle = theme.muted;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText(`NERACA ENERGI MESIN KALOR (T_H = ${Math.round(thK)} K → T_C = ${Math.round(tcK)} K)`, padL, 26);

              ctx.fillStyle = theme.f3;
              ctx.fillRect(padL, 42, barW * wFrac, 34);
              ctx.fillStyle = theme.f1;
              ctx.fillRect(padL + barW * wFrac, 42, barW * (1 - wFrac), 34);
              ctx.strokeStyle = theme.axis;
              ctx.strokeRect(padL, 42, barW, 34);

              ctx.fillStyle = theme.ink;
              ctx.font = 'bold 12px "JetBrains Mono", monospace';
              ctx.fillText(`W_net = ${wNetKw.toFixed(1)} kW (${(etaRankine * 100).toFixed(1)}%)   |   Q_buang = ${qColdKw.toFixed(1)} kW`, padL, 102);
              ctx.fillStyle = theme.tan;
              ctx.fillText(`Batas Maksimum Termodinamika (Carnot): ${(etaCarnot * 100).toFixed(1)}%   ·   COP Pendingin Ideal: ${copRefrig.toFixed(2)}`, padL, 130);
            }}
          />
          <Graph
            height={225}
            testId="lab-graph-carnot"
            view={{ x: [150, 900], y: [0, 90] }}
            draw={(g) => {
              g.curve((tC) => (1 - tcK / (tC + 273.15)) * 100, g.col('f1'), 2.6);
              g.curve((tC) => (1 - tcK / (tC + 273.15)) * 0.78 * turbineEff * 100, g.col('f2'), 2.4);
              g.dot(tHotC, etaCarnot * 100, g.col('f1'), 5.5);
              g.dot(tHotC, etaRankine * 100, g.col('tan'), 6);
              g.label(tHotC, etaRankine * 100, `Aktual ${(etaRankine * 100).toFixed(1)}%`, g.col('tan'), 8, 12);
            }}
          />
        </div>
      }
      controls={
        <>
          <Slider id="th-c" label="Suhu Sumber Panas T_H" value={tHotC} min={200} max={850} step={10} unit="°C" onChange={setTHotC} />
          <Slider id="tc-c" label="Suhu Kondensor T_C" value={tColdC} min={15} max={120} step={5} unit="°C" onChange={setTColdC} />
          <Slider id="qh-kw" label="Laju Kalor Masuk Q_H" value={qHotKw} min={100} max={1500} step={50} unit="kW" onChange={setQHotKw} />
          <Slider id="teff" label="Efisiensi Isentropik Turbin" value={turbineEff} min={0.6} max={0.95} step={0.01} onChange={setTurbineEff} />
        </>
      }
      readouts={[
        { label: 'Efisiensi Carnot Maks', value: `${(etaCarnot * 100).toFixed(1)}%`, tone: 'accent' },
        { label: 'Efisiensi Siklus Rankine', value: `${(etaRankine * 100).toFixed(1)}%`, tone: 'success' },
        { label: 'Daya Keluaran Turbin W_net', value: `${wNetKw.toFixed(1)} kW`, tone: 'warning' },
        { label: 'Kalor Terbuang Kondensor', value: `${qColdKw.toFixed(1)} kW` },
      ]}
    />
  );
}


