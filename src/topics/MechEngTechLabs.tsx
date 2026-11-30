import React, { useMemo, useState } from 'react';
import Graph from '../components/Graph';
import SimCanvas from '../components/SimCanvas';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import { fmt } from '../lib/graph';

/**
 * 1. Mekanika Teknik: Lingkaran Mohr 2D & Tegangan Utama
 */
export function LingkaranMohr() {
  const [sx, setSx] = useState(80); // MPa
  const [sy, setSy] = useState(-20); // MPa
  const [txy, setTxy] = useState(40); // MPa
  const [thetaDeg, setThetaDeg] = useState(25); // deg element rotation

  const avg = (sx + sy) / 2;
  const diff = (sx - sy) / 2;
  const R = Math.hypot(diff, txy);
  const s1 = avg + R;
  const s2 = avg - R;
  const tauMax = R;
  const twoThetaP = Math.atan2(txy, diff);
  const thetaPDeg = (twoThetaP * 180) / (2 * Math.PI);

  const thRad = (thetaDeg * Math.PI) / 180;
  const sxRot = avg + diff * Math.cos(2 * thRad) + txy * Math.sin(2 * thRad);
  const syRot = avg - diff * Math.cos(2 * thRad) - txy * Math.sin(2 * thRad);
  const txyRot = -diff * Math.sin(2 * thRad) + txy * Math.cos(2 * thRad);

  const bound = Math.max(120, Math.ceil((Math.max(Math.abs(s1), Math.abs(s2), R) * 1.35) / 20) * 20);

  return (
    <LabShell
      equation={`σ₁ = ${fmt(s1, 1)} MPa · σ₂ = ${fmt(s2, 1)} MPa · τ_maks = ${fmt(tauMax, 1)} MPa`}
      onReset={() => {
        setSx(80);
        setSy(-20);
        setTxy(40);
        setThetaDeg(25);
      }}
      legend={[
        { label: 'Lingkaran Mohr (σ vs −τ)', colorVar: '--cv-f1' },
        { label: 'Bidang Referensi X(σ_x, τ_xy) – Y(σ_y, −τ_xy)', colorVar: '--cv-f2' },
        { label: 'Elemen Terputar Sudut θ', colorVar: '--cv-tan' },
      ]}
      stage={
        <div className="space-y-3">
          <Graph
            height={300}
            testId="lab-graph-mohr"
            view={{ x: [-bound, bound], y: [-bound * 0.72, bound * 0.72] }}
            draw={(g) => {
              // Draw Mohr circle using parametric path
              const pts: [number, number][] = [];
              for (let i = 0; i <= 96; i++) {
                const a = (i / 96) * Math.PI * 2;
                pts.push([avg + R * Math.cos(a), R * Math.sin(a)]);
              }
              g.path(pts, g.col('f1'), 2.6, [], true);

              // Reference diameter X - Y
              g.line(sx, txy, sy, -txy, g.col('f2'), 2, [5, 4]);
              g.dot(sx, txy, g.col('f2'), 6);
              g.label(sx, txy, `X(${sx}, ${txy})`, g.col('f2'), 8, -10);
              g.dot(sy, -txy, g.col('f2'), 5);

              // Rotated diameter X' - Y'
              g.line(sxRot, txyRot, syRot, -txyRot, g.col('tan'), 2.4);
              g.dot(sxRot, txyRot, g.col('tan'), 6.5);
              g.label(sxRot, txyRot, `X′(θ=${thetaDeg}°)`, g.col('tan'), 8, 12);

              // Principal points & max shear
              g.dot(avg, 0, g.col('muted'), 4);
              g.dot(s1, 0, g.col('f3'), 6);
              g.label(s1, 0, `σ₁=${fmt(s1, 1)}`, g.col('f3'), 6, -12);
              g.dot(s2, 0, g.col('f3'), 6);
              g.label(s2, 0, `σ₂=${fmt(s2, 1)}`, g.col('f3'), -48, -12);
            }}
          />
          <SimCanvas
            height={115}
            testId="lab-sim-mohr-elem"
            draw={(ctx, w, h, theme) => {
              const cx = w * 0.2;
              const cy = h * 0.52;
              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate(-thRad);
              ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
              ctx.strokeStyle = theme.f1;
              ctx.lineWidth = 2;
              ctx.fillRect(-26, -26, 52, 52);
              ctx.strokeRect(-26, -26, 52, 52);
              ctx.restore();

              ctx.fillStyle = theme.ink;
              ctx.font = 'bold 12px "JetBrains Mono", monospace';
              ctx.fillText(`ELEMEN TERPUTAR θ = ${thetaDeg}°`, w * 0.36, 36);
              ctx.fillStyle = theme.tan;
              ctx.font = '12px "JetBrains Mono", monospace';
              ctx.fillText(`σ_x′ = ${fmt(sxRot, 2)} MPa   σ_y′ = ${fmt(syRot, 2)} MPa   τ_x′y′ = ${fmt(txyRot, 2)} MPa`, w * 0.36, 62);
              ctx.fillStyle = theme.muted;
              ctx.fillText(`Sudut Utama θ_p = ${fmt(thetaPDeg, 2)}°   Pusat Lingkaran C = (${fmt(avg, 1)}, 0)`, w * 0.36, 86);
            }}
          />
        </div>
      }
      controls={
        <>
          <Slider id="mohr-sx" label="Tegangan Normal σₓ" value={sx} min={-120} max={160} step={5} unit="MPa" onChange={setSx} />
          <Slider id="mohr-sy" label="Tegangan Normal σᵧ" value={sy} min={-120} max={160} step={5} unit="MPa" onChange={setSy} />
          <Slider id="mohr-txy" label="Tegangan Geser τₓᵧ" value={txy} min={-100} max={100} step={5} unit="MPa" onChange={setTxy} />
          <Slider id="mohr-th" label="Sudut Putar Elemen (θ)" value={thetaDeg} min={-90} max={90} step={1} unit="°" onChange={setThetaDeg} />
        </>
      }
      readouts={[
        { label: 'Tegangan Utama Maks σ₁', value: `${fmt(s1, 2)} MPa`, tone: 'success' },
        { label: 'Tegangan Utama Min σ₂', value: `${fmt(s2, 2)} MPa`, tone: 'accent' },
        { label: 'Geser Maksimum τ_maks', value: `${fmt(tauMax, 2)} MPa`, tone: 'warning' },
        { label: 'Sudut Bidang Utama θₚ', value: `${fmt(thetaPDeg, 2)}°` },
      ]}
    />
  );
}

/**
 * 2. Mekanika Teknik: Analisis Rangka Batang (Truss) & Kesetimbangan Gaya
 */
export function RangkaBatangTruss() {
  const [span, setSpan] = useState(8); // m total
  const [height, setHeight] = useState(3.2); // m apex
  const [loadP, setLoadP] = useState(40); // kN downward at apex B
  const [loadAngleDeg, setLoadAngleDeg] = useState(90); // 90 = straight down

  const rad = (loadAngleDeg * Math.PI) / 180;
  const px = loadP * Math.cos(rad); // positive right if <90
  const py = -loadP * Math.sin(rad); // downward negative

  // A at (0,0) pin, C at (span, 0) roller, B at (span/2, height)
  // Equilibrium:
  // sum M_A = 0 => Rcy * span + py * (span/2) - px * height = 0  (Wait: px at height h causes clockwise moment -px*h)
  // Let's write carefully: torque about A = r x F = (span/2)*py - height*px + span*Rcy = 0
  const rcy = (-py * (span / 2) + px * height) / span;
  const ray = -py - rcy;
  const rax = -px;

  // Bar lengths and angles
  const half = span / 2;
  const lenDiag = Math.hypot(half, height);
  const cosA = half / lenDiag;
  const sinA = height / lenDiag;

  // Joint A equilibrium:
  // sum Fy = 0 => ray + F_AB * sinA = 0 => F_AB = -ray / sinA (negative = compression)
  const fAB = -ray / sinA;
  // sum Fx = 0 => rax + F_AC + F_AB * cosA = 0 => F_AC = -rax - F_AB * cosA
  const fAC = -rax - fAB * cosA;
  // Joint C equilibrium (roller):
  // sum Fy = 0 => rcy + F_BC * sinA = 0 => F_BC = -rcy / sinA
  const fBC = -rcy / sinA;

  const formatMember = (f: number) => `${Math.abs(f).toFixed(1)} kN (${f >= 0.05 ? 'Tarik' : f <= -0.05 ? 'Tekan' : 'Nol'})`;

  return (
    <LabShell
      equation={`ΣFₓ = 0 · ΣFᵧ = 0 · ΣM_A = 0 · P = ${loadP} kN`}
      onReset={() => {
        setSpan(8);
        setHeight(3.2);
        setLoadP(40);
        setLoadAngleDeg(90);
      }}
      legend={[
        { label: 'Batang Tarik (Tension, F > 0)', colorVar: '--cv-f1' },
        { label: 'Batang Tekan (Compression, F < 0)', colorVar: '--cv-f2' },
        { label: 'Beban Luar P & Reaksi Tumpuan', colorVar: '--cv-tan' },
      ]}
      stage={
        <SimCanvas
          height={375}
          testId="lab-sim-truss"
          draw={(ctx, w, h, theme) => {
            const marginX = 90;
            const scale = Math.min((w - marginX * 2) / 12, (h - 130) / 5);
            const ax = w / 2 - (span / 2) * scale;
            const cx = w / 2 + (span / 2) * scale;
            const baseY = h * 0.74;
            const bx = w / 2;
            const by = baseY - height * scale;

            const drawMember = (x1: number, y1: number, x2: number, y2: number, force: number, name: string) => {
              const isTens = force > 0.05;
              const isComp = force < -0.05;
              ctx.strokeStyle = isTens ? theme.f1 : isComp ? theme.f2 : theme.muted;
              ctx.lineWidth = Math.max(3, Math.min(11, 3 + Math.abs(force) / 14));
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
              ctx.stroke();

              const mx = (x1 + x2) / 2;
              const my = (y1 + y2) / 2;
              ctx.fillStyle = theme.ink;
              ctx.font = 'bold 11px "JetBrains Mono", monospace';
              ctx.fillText(`${name}: ${Math.abs(force).toFixed(1)}kN ${isTens ? '(T)' : isComp ? '(C)' : ''}`, mx - 44, my - 8);
            };

            drawMember(ax, baseY, bx, by, fAB, 'AB');
            drawMember(bx, by, cx, baseY, fBC, 'BC');
            drawMember(ax, baseY, cx, baseY, fAC, 'AC');

            // Supports
            ctx.fillStyle = theme.axis;
            ctx.beginPath();
            ctx.moveTo(ax, baseY + 4);
            ctx.lineTo(ax - 12, baseY + 22);
            ctx.lineTo(ax + 12, baseY + 22);
            ctx.closePath();
            ctx.fill();

            ctx.beginPath();
            ctx.arc(cx, baseY + 12, 9, 0, Math.PI * 2);
            ctx.fill();

            // Nodes
            [
              [ax, baseY, 'A (Sendi)'],
              [bx, by, 'B'],
              [cx, baseY, 'C (Rol)'],
            ].forEach(([nx, ny, lbl]) => {
              ctx.fillStyle = theme.ink;
              ctx.beginPath();
              ctx.arc(Number(nx), Number(ny), 5.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText(String(lbl), Number(nx) - 18, Number(ny) + 36);
            });

            // Applied Load Arrow at Apex B
            const arrowLen = Math.max(28, Math.min(72, loadP * 0.9));
            const fx = Math.cos(rad) * arrowLen;
            const fy = Math.sin(rad) * arrowLen;
            ctx.strokeStyle = theme.tan;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(bx - fx, by - fy);
            ctx.lineTo(bx, by);
            ctx.stroke();
            ctx.fillStyle = theme.tan;
            ctx.font = 'bold 12px "JetBrains Mono", monospace';
            ctx.fillText(`P = ${loadP} kN (${loadAngleDeg}°)`, bx - fx + 8, by - fy - 6);

            // Support reaction readouts
            ctx.fillStyle = theme.f3;
            ctx.font = '12px "JetBrains Mono", monospace';
            ctx.fillText(`R_Ax = ${fmt(rax, 1)} kN  ·  R_Ay = ${fmt(ray, 1)} kN  ·  R_Cy = ${fmt(rcy, 1)} kN`, 24, 30);
          }}
        />
      }
      controls={
        <>
          <Slider id="truss-span" label="Bentang Rangka (L)" value={span} min={4} max={12} step={0.5} unit="m" onChange={setSpan} />
          <Slider id="truss-h" label="Tinggi Puncak (H)" value={height} min={1.5} max={5.0} step={0.1} unit="m" onChange={setHeight} />
          <Slider id="truss-p" label="Beban P di Puncak B" value={loadP} min={10} max={100} step={2} unit="kN" onChange={setLoadP} />
          <Slider id="truss-ang" label="Sudut Arah Beban" value={loadAngleDeg} min={45} max={135} step={5} unit="°" onChange={setLoadAngleDeg} />
        </>
      }
      readouts={[
        { label: 'Gaya Batang AB', value: formatMember(fAB), tone: fAB < 0 ? 'warning' : 'accent' },
        { label: 'Gaya Batang BC', value: formatMember(fBC), tone: fBC < 0 ? 'warning' : 'accent' },
        { label: 'Gaya Batang Bawah AC', value: formatMember(fAC), tone: 'success' },
        { label: 'Reaksi Tumpuan R_Ay / R_Cy', value: `${fmt(ray, 1)} / ${fmt(rcy, 1)} kN` },
      ]}
    />
  );
}

/**
 * 3. Mekanika Teknik: Tekuk Kolom Euler (Euler Column Buckling)
 */
export function KolomTekukEuler() {
  const [endCond, setEndCond] = useState<'pin-pin' | 'fixed-free' | 'fixed-pin' | 'fixed-fixed'>('pin-pin');
  const [lengthM, setLengthM] = useState(4.0); // m
  const [inertiaCm4, setInertiaCm4] = useState(850); // cm^4
  const [appliedKn, setAppliedKn] = useState(220); // kN

  const E = 200e9; // Pa steel 200 GPa
  const I = inertiaCm4 * 1e-8; // m^4
  const K = endCond === 'pin-pin' ? 1.0 : endCond === 'fixed-free' ? 2.0 : endCond === 'fixed-pin' ? 0.7 : 0.5;
  const leff = K * lengthM;
  const pCrN = (Math.PI * Math.PI * E * I) / (leff * leff);
  const pCrKn = pCrN / 1000;
  const safetyFactor = pCrKn / Math.max(1, appliedKn);
  const buckled = appliedKn >= pCrKn;

  return (
    <LabShell
      equation={`P_cr = π²EI / (KL)² = ${pCrKn.toFixed(1)} kN · K = ${K}`}
      onReset={() => {
        setEndCond('pin-pin');
        setLengthM(4.0);
        setInertiaCm4(850);
        setAppliedKn(220);
      }}
      legend={[
        { label: 'Sumbu Awal Kolom Vertikal', colorVar: '--cv-axis', dashed: true },
        { label: 'Kurva Modus Tekuk Kolom', colorVar: buckled ? '--cv-f2' : '--cv-f1' },
      ]}
      stage={
        <SimCanvas
          height={375}
          testId="lab-sim-buckling"
          draw={(ctx, w, h, theme) => {
            const cx = w * 0.34;
            const topY = 58;
            const botY = h - 42;
            const colPx = botY - topY;

            // Undeformed centerline
            ctx.strokeStyle = theme.axis;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.moveTo(cx, topY);
            ctx.lineTo(cx, botY);
            ctx.stroke();
            ctx.setLineDash([]);

            // Buckling mode curve
            const ratio = Math.min(1.4, appliedKn / Math.max(1, pCrKn));
            const amp = ratio < 0.7 ? 2 : 6 + Math.pow(ratio - 0.65, 1.5) * 48;
            ctx.strokeStyle = buckled ? theme.danger : ratio > 0.8 ? theme.f2 : theme.f1;
            ctx.lineWidth = 5;
            ctx.beginPath();
            for (let i = 0; i <= 60; i++) {
              const u = i / 60; // 0 top, 1 bot
              let shape = Math.sin(Math.PI * u);
              if (endCond === 'fixed-free') shape = 1 - Math.cos((Math.PI * (1 - u)) / 2);
              else if (endCond === 'fixed-fixed') shape = 0.5 * (1 - Math.cos(2 * Math.PI * u));
              else if (endCond === 'fixed-pin') shape = Math.sin(Math.PI * u) * (0.4 + 0.6 * (1 - u));
              const px = cx + shape * amp;
              const py = topY + u * colPx;
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();

            // Applied Load Arrow
            ctx.strokeStyle = theme.tan;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(cx, 12);
            ctx.lineTo(cx, topY - 4);
            ctx.stroke();
            ctx.fillStyle = theme.tan;
            ctx.font = 'bold 12px "JetBrains Mono", monospace';
            ctx.fillText(`P = ${appliedKn} kN`, cx + 14, 28);

            // Right-side status readout
            const rx = w * 0.56;
            ctx.fillStyle = theme.ink;
            ctx.font = 'bold 13px "JetBrains Mono", monospace';
            ctx.fillText(`KONDISI UJUNG: ${endCond.toUpperCase()} (K = ${K})`, rx, 76);
            ctx.fillStyle = theme.f1;
            ctx.fillText(`Beban Kritis P_cr = ${pCrKn.toFixed(1)} kN`, rx, 108);
            ctx.fillText(`Panjang Efektif KL = ${leff.toFixed(2)} m`, rx, 134);
            ctx.fillStyle = buckled ? theme.danger : safetyFactor >= 1.5 ? theme.success : theme.tan;
            ctx.fillText(
              buckled ? `STATUS: TEKUK / BUCKLING (SF=${safetyFactor.toFixed(2)})` : `STATUS: STABIL (SF = ${safetyFactor.toFixed(2)})`,
              rx,
              168
            );
          }}
        />
      }
      controls={
        <>
          <div className="pb-2">
            <div className="mb-1 text-xs font-medium text-[var(--muted)]">Tumpuan Ujung Kolom</div>
            <Segmented
              value={endCond}
              onChange={setEndCond}
              options={[
                { value: 'pin-pin', label: 'Sendi-Sendi' },
                { value: 'fixed-free', label: 'Jepit-Bebas' },
                { value: 'fixed-pin', label: 'Jepit-Sendi' },
                { value: 'fixed-fixed', label: 'Jepit-Jepit' },
              ]}
            />
          </div>
          <Slider id="eu-l" label="Panjang Kolom (L)" value={lengthM} min={2.0} max={8.0} step={0.2} unit="m" onChange={setLengthM} />
          <Slider id="eu-i" label="Momen Inersia Profil (I)" value={inertiaCm4} min={200} max={2400} step={50} unit="cm⁴" onChange={setInertiaCm4} />
          <Slider id="eu-p" label="Beban Aksial Tekan (P)" value={appliedKn} min={20} max={800} step={10} unit="kN" onChange={setAppliedKn} />
        </>
      }
      readouts={[
        { label: 'Beban Kritis Euler P_cr', value: `${pCrKn.toFixed(1)} kN`, tone: 'accent' },
        { label: 'Faktor Keamanan (P_cr / P)', value: safetyFactor.toFixed(2), tone: buckled ? 'danger' : safetyFactor < 1.5 ? 'warning' : 'success' },
        { label: 'Panjang Efektif (K·L)', value: `${leff.toFixed(2)} m` },
        { label: 'Status Struktur', value: buckled ? 'Tekuk (Gagal)' : 'Aman Elastis', tone: buckled ? 'danger' : 'success' },
      ]}
    />
  );
}

/**
 * 4. Teknik Industri: Optimasi Persediaan EOQ & Teori Antrean M/M/1
 */
export function AntreanEoqIndustri() {
  const [mode, setMode] = useState<'eoq' | 'mm1'>('eoq');
  // EOQ params
  const [demandD, setDemandD] = useState(2400); // unit/thn
  const [orderCostS, setOrderCostS] = useState(120); // ribu Rp/order
  const [holdCostH, setHoldCostH] = useState(8); // ribu Rp/unit/thn
  // M/M/1 params
  const [lambdaRate, setLambdaRate] = useState(14); // pelanggan/jam
  const [muRate, setMuRate] = useState(20); // kapasitas layan/jam

  // EOQ calc
  const qOpt = Math.sqrt((2 * demandD * orderCostS) / holdCostH);
  const tcOpt = (demandD / qOpt) * orderCostS + (qOpt / 2) * holdCostH;
  const ordersPerYear = demandD / qOpt;

  // M/M/1 calc
  const safeMu = Math.max(lambdaRate + 0.5, muRate);
  const rho = lambdaRate / safeMu;
  const lq = (rho * rho) / (1 - rho);
  const ls = rho / (1 - rho);
  const wqMin = (lq / lambdaRate) * 60;

  return (
    <LabShell
      equation={
        mode === 'eoq'
          ? `Q* = √(2DS/H) = ${Math.round(qOpt)} unit · Total Biaya Min = Rp ${Math.round(tcOpt).toLocaleString('id-ID')} rb`
          : `ρ = λ/μ = ${(rho * 100).toFixed(1)}% · L_q = ρ²/(1−ρ) = ${lq.toFixed(2)} pelanggan`
      }
      onReset={() => {
        setDemandD(2400);
        setOrderCostS(120);
        setHoldCostH(8);
        setLambdaRate(14);
        setMuRate(20);
      }}
      legend={
        mode === 'eoq'
          ? [
              { label: 'Total Biaya Persediaan TC(Q)', colorVar: '--cv-f1' },
              { label: 'Biaya Simpan (Q/2)H & Pesan (D/Q)S', colorVar: '--cv-f2', dashed: true },
              { label: 'Titik Optimal EOQ (Q*, TC*)', colorVar: '--cv-tan' },
            ]
          : [
              { label: 'Panjang Antrean L_q terhadap Utilisasi ρ', colorVar: '--cv-f1' },
              { label: 'Titik Operasi Sistem Saat Ini', colorVar: '--cv-tan' },
            ]
      }
      stage={
        mode === 'eoq' ? (
          <Graph
            height={380}
            testId="lab-graph-eoq"
            view={{ x: [0, Math.max(450, Math.ceil((qOpt * 2.2) / 100) * 100)], y: [0, Math.max(4000, Math.ceil((tcOpt * 2.4) / 500) * 500)] }}
            draw={(g) => {
              const xMax = g.view.x[1];
              g.curve((q) => (q > 15 ? (demandD / q) * orderCostS + (q / 2) * holdCostH : NaN), g.col('f1'), 2.8);
              g.curve((q) => (q > 15 ? (demandD / q) * orderCostS : NaN), g.col('f2'), 1.8, [6, 5]);
              g.curve((q) => (q > 0 ? (q / 2) * holdCostH : NaN), g.col('f3'), 1.8, [5, 4]);
              g.dot(qOpt, tcOpt, g.col('tan'), 7);
              g.line(qOpt, 0, qOpt, tcOpt, g.col('tan'), 1.5, [4, 4]);
              if (qOpt < xMax) {
                g.label(qOpt, tcOpt, `Q*=${Math.round(qOpt)}`, g.col('tan'), 8, -14);
              }
            }}
          />
        ) : (
          <Graph
            height={380}
            testId="lab-graph-mm1"
            view={{ x: [0, 1.05], y: [0, 18] }}
            draw={(g) => {
              g.curve((r) => (r >= 0 && r < 0.96 ? (r * r) / (1 - r) : NaN), g.col('f1'), 2.8);
              g.line(1, 0, 1, 18, g.col('f2'), 1.6, [5, 5]);
              g.dot(rho, Math.min(17.5, lq), g.col('tan'), 7);
              g.label(rho, Math.min(17, lq), `ρ=${(rho * 100).toFixed(0)}%, Lq=${lq.toFixed(1)}`, g.col('tan'), -95, -14);
            }}
          />
        )
      }
      controls={
        <>
          <div className="pb-2">
            <div className="mb-1 text-xs font-medium text-[var(--muted)]">Model Teknik Industri</div>
            <Segmented
              value={mode}
              onChange={setMode}
              options={[
                { value: 'eoq', label: 'Persediaan EOQ' },
                { value: 'mm1', label: 'Antrean M/M/1' },
              ]}
            />
          </div>
          {mode === 'eoq' ? (
            <>
              <Slider id="eoq-d" label="Permintaan Tahunan (D)" value={demandD} min={400} max={6000} step={200} unit="unit" onChange={setDemandD} />
              <Slider id="eoq-s" label="Biaya Pesan/Setup (S)" value={orderCostS} min={20} max={300} step={10} unit="rb Rp" onChange={setOrderCostS} />
              <Slider id="eoq-h" label="Biaya Simpan/Unit/Thn (H)" value={holdCostH} min={2} max={30} step={1} unit="rb Rp" onChange={setHoldCostH} />
            </>
          ) : (
            <>
              <Slider id="mm-l" label="Laju Kedatangan (λ)" value={lambdaRate} min={2} max={35} step={1} unit="/jam" onChange={setLambdaRate} />
              <Slider id="mm-m" label="Laju Pelayanan (μ)" value={safeMu} min={Math.max(4, lambdaRate + 1)} max={45} step={1} unit="/jam" onChange={setMuRate} />
            </>
          )}
        </>
      }
      readouts={
        mode === 'eoq'
          ? [
              { label: 'Ukuran Pesan Optimal Q*', value: `${Math.round(qOpt)} unit`, tone: 'accent' },
              { label: 'Total Biaya Minimal', value: `Rp ${Math.round(tcOpt).toLocaleString('id-ID')} rb`, tone: 'success' },
              { label: 'Frekuensi Pesan/Tahun', value: `${ordersPerYear.toFixed(1)} kali` },
              { label: 'Siklus Antar Pesanan', value: `${(365 / ordersPerYear).toFixed(1)} hari` },
            ]
          : [
              { label: 'Utilisasi Server (ρ)', value: `${(rho * 100).toFixed(1)}%`, tone: rho > 0.85 ? 'danger' : 'accent' },
              { label: 'Rata-rata Antrean L_q', value: `${lq.toFixed(2)} orang`, tone: 'warning' },
              { label: 'Total di Sistem L_s', value: `${ls.toFixed(2)} orang` },
              { label: 'Waktu Tunggu W_q', value: `${wqMin.toFixed(1)} menit`, tone: 'success' },
            ]
      }
    />
  );
}

/**
 * 5. Teknik Industri: Peta Kendali Kualitas SPC (X-bar & Cpk)
 */
export function PetaKendaliSPC() {
  const [nominal, setNominal] = useState(50.0); // mm target
  const [tolPlusMinus, setTolPlusMinus] = useState(1.2); // mm spec USL-LSL half width
  const [sigma, setSigma] = useState(0.32); // mm process std dev
  const [drift, setDrift] = useState(0.15); // mean shift mm

  const ucl = nominal + 3 * (sigma / Math.sqrt(4)); // n=4 subgroup
  const lcl = nominal - 3 * (sigma / Math.sqrt(4));
  const usl = nominal + tolPlusMinus;
  const lsl = nominal - tolPlusMinus;
  const actualMean = nominal + drift;

  const cp = (usl - lsl) / (6 * sigma);
  const cpk = Math.min((usl - actualMean) / (3 * sigma), (actualMean - lsl) / (3 * sigma));

  const samples = useMemo(() => {
    const offsets = [-0.25, 0.35, -0.1, 0.48, -0.42, 0.12, 0.55, -0.18, 0.28, -0.32, 0.62, 0.08, -0.22, 0.41, 0.72, -0.12];
    return offsets.map((o, idx) => ({
      i: idx + 1,
      val: nominal + drift + o * (sigma / Math.sqrt(4)) * 2.1,
    }));
  }, [nominal, drift, sigma]);

  const outOfControl = samples.filter((s) => s.val > ucl || s.val < lcl).length;

  return (
    <LabShell
      equation={`UCL/LCL = μ₀ ± 3σ/√n · Cₚ = ${fmt(cp, 2)} · Cₚₖ = ${fmt(cpk, 2)}`}
      onReset={() => {
        setNominal(50.0);
        setTolPlusMinus(1.2);
        setSigma(0.32);
        setDrift(0.15);
      }}
      legend={[
        { label: 'Rata-rata Sampel Subgrup X̄ᵢ', colorVar: '--cv-f1' },
        { label: 'Batas Kendali Atas/Bawah (UCL / LCL)', colorVar: '--cv-f2', dashed: true },
        { label: 'Titik Di Luar Kendali Statistik', colorVar: '--cv-tan' },
      ]}
      stage={
        <Graph
          height={380}
          testId="lab-graph-spc"
          view={{ x: [0, 17], y: [nominal - 2.0, nominal + 2.0] }}
          draw={(g) => {
            g.line(0.5, ucl, 16.5, ucl, g.col('f2'), 2, [6, 5]);
            g.line(0.5, nominal, 16.5, nominal, g.col('f3'), 1.8);
            g.line(0.5, lcl, 16.5, lcl, g.col('f2'), 2, [6, 5]);

            g.label(0.7, ucl, `UCL=${fmt(ucl, 2)}`, g.col('f2'), 2, -8);
            g.label(0.7, nominal, `CL=${fmt(nominal, 2)}`, g.col('f3'), 2, -8);
            g.label(0.7, lcl, `LCL=${fmt(lcl, 2)}`, g.col('f2'), 2, 12);

            const pts: [number, number][] = samples.map((s) => [s.i, s.val]);
            g.path(pts, g.col('f1'), 2.2);
            samples.forEach((s) => {
              const ooc = s.val > ucl || s.val < lcl;
              g.dot(s.i, s.val, ooc ? g.col('tan') : g.col('f1'), ooc ? 6.5 : 4.5);
            });
          }}
        />
      }
      controls={
        <>
          <Slider id="spc-nom" label="Target Nominal (μ₀)" value={nominal} min={40} max={60} step={0.5} unit="mm" onChange={setNominal} />
          <Slider id="spc-tol" label="Toleransi Desain (±USL/LSL)" value={tolPlusMinus} min={0.6} max={2.4} step={0.1} unit="mm" onChange={setTolPlusMinus} />
          <Slider id="spc-sig" label="Simpangan Baku Proses (σ)" value={sigma} min={0.12} max={0.75} step={0.02} unit="mm" onChange={setSigma} />
          <Slider id="spc-dr" label="Pergeseran Mean (Drift)" value={drift} min={-0.8} max={0.8} step={0.05} unit="mm" onChange={setDrift} />
        </>
      }
      readouts={[
        { label: 'Indeks Potensi Cₚ', value: fmt(cp, 2), tone: cp >= 1.33 ? 'success' : 'warning' },
        { label: 'Indeks Kapabilitas Cₚₖ', value: fmt(cpk, 2), tone: cpk >= 1.33 ? 'success' : cpk >= 1.0 ? 'warning' : 'danger' },
        { label: 'Sampel Out-of-Control', value: `${outOfControl} / ${samples.length}`, tone: outOfControl > 0 ? 'danger' : 'success' },
        { label: 'Batas Kendali (LCL – UCL)', value: `${fmt(lcl, 2)} – ${fmt(ucl, 2)} mm` },
      ]}
    />
  );
}
