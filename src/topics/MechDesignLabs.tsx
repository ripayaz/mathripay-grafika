import React, { useMemo, useState } from 'react';
import Graph from '../components/Graph';
import SimCanvas from '../components/SimCanvas';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import { fmt } from '../lib/graph';

// ============================================================================
// 1. TEKNIK MESIN: Perancangan Poros Transmisi Lentur–Torsi (Standar ASME)
// ============================================================================
export function DesainPorosAsme() {
  const [powerKw, setPowerKw] = useState(18.5);
  const [rpm, setRpm] = useState(1450);
  const [momentNm, setMomentNm] = useState(160);
  const [kf, setKf] = useState(1.6); // faktor konsentrasi tegangan alur pasak
  const [diamMm, setDiamMm] = useState(40);

  const calc = useMemo(() => {
    const omega = (2 * Math.PI * Math.max(10, rpm)) / 60;
    const T = (powerKw * 1000) / omega; // N.m
    const d = Math.max(10, diamMm) * 1e-3;
    const sigmaB = ((32 * kf * momentNm) / (Math.PI * d ** 3)) / 1e6; // MPa
    const tauT = ((16 * T) / (Math.PI * d ** 3)) / 1e6; // MPa
    const sigmaVm = Math.sqrt(sigmaB ** 2 + 3 * tauT ** 2); // von Mises MPa

    // Baja AISI 1045 normalized: Sy = 360 MPa, Se_corrected ≈ 180 MPa
    const se = 180;
    const sy = 360;
    const mEq = Math.sqrt((kf * momentNm) ** 2 + 0.75 * (T * (se / sy)) ** 2);
    const targetSf = 2.0;
    const dMinMm = Math.pow((32 * targetSf * mEq) / (Math.PI * se * 1e6), 1 / 3) * 1e3;
    const sfActual = sigmaVm > 0.01 ? se / Math.max(1e-3, Math.sqrt(sigmaB ** 2 + 3 * (tauT * (se / sy)) ** 2)) : 99;
    const stdDiams = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 80, 90, 100];
    const recDiam = stdDiams.find((sd) => sd >= dMinMm) ?? Math.ceil(dMinMm / 10) * 10;
    const twistDegPerM = ((T * 1.0) / (79e9 * ((Math.PI * d ** 4) / 32))) * (180 / Math.PI);

    return { T, sigmaB, tauT, sigmaVm, dMinMm, sfActual, recDiam, twistDegPerM };
  }, [powerKw, rpm, momentNm, kf, diamMm]);

  return (
    <LabShell
      equation={`σ_vm = √(σ_b² + 3τ²) = ${fmt(calc.sigmaVm, 1)} MPa  ·  d_min = ${fmt(calc.dMinMm, 1)} mm`}
      onReset={() => {
        setPowerKw(18.5);
        setRpm(1450);
        setMomentNm(160);
        setKf(1.6);
        setDiamMm(40);
      }}
      legend={[
        { label: 'Poros Transmisi & Alur Pasak', colorVar: '--cv-f1' },
        { label: 'Beban Lentur M & Torsi T', colorVar: '--cv-f2' },
        { label: 'Batas Aman ASME', colorVar: '--cv-f3' },
      ]}
      stage={
        <SimCanvas
          height={330}
          testId="lab-canvas-desain-poros"
          draw={(ctx, w, h, theme) => {
            const cy = h * 0.45;
            const shaftLen = w * 0.68;
            const xStart = (w - shaftLen) / 2;
            const halfH = Math.min(54, Math.max(14, diamMm * 0.8));

            // Centerline
            ctx.save();
            ctx.setLineDash([8, 5]);
            ctx.strokeStyle = theme.axis;
            ctx.beginPath();
            ctx.moveTo(xStart - 24, cy);
            ctx.lineTo(xStart + shaftLen + 24, cy);
            ctx.stroke();
            ctx.restore();

            // Bearings at ends
            for (const bx of [xStart + 22, xStart + shaftLen - 22]) {
              ctx.strokeStyle = theme.muted;
              ctx.lineWidth = 2;
              ctx.strokeRect(bx - 12, cy - halfH - 12, 24, halfH * 2 + 24);
            }

            // Shaft body
            const ok = calc.sfActual >= 2.0;
            ctx.fillStyle = ok ? 'rgba(56, 189, 248, 0.22)' : 'rgba(248, 113, 113, 0.25)';
            ctx.strokeStyle = ok ? theme.f1 : theme.danger;
            ctx.lineWidth = 2.4;
            ctx.fillRect(xStart, cy - halfH, shaftLen, halfH * 2);
            ctx.strokeRect(xStart, cy - halfH, shaftLen, halfH * 2);

            // Keyway notch in middle
            const kw = 76;
            ctx.fillStyle = theme.tan;
            ctx.fillRect(w / 2 - kw / 2, cy - halfH, kw, 8);

            // Bending load arrow
            ctx.strokeStyle = theme.f2;
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.moveTo(w / 2, cy - halfH - 52);
            ctx.lineTo(w / 2, cy - halfH - 4);
            ctx.stroke();
            ctx.fillStyle = theme.f2;
            ctx.beginPath();
            ctx.moveTo(w / 2, cy - halfH - 2);
            ctx.lineTo(w / 2 - 6, cy - halfH - 13);
            ctx.lineTo(w / 2 + 6, cy - halfH - 13);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = theme.ink;
            ctx.font = '600 12px "JetBrains Mono", monospace';
            ctx.fillText(`M = ${momentNm} N·m · K_f = ${fmt(kf, 1)}`, w / 2 - 74, cy - halfH - 60);
            ctx.fillText(`T = ${fmt(calc.T, 1)} N·m @ ${rpm} rpm`, xStart, cy + halfH + 30);
            ctx.fillStyle = ok ? theme.success : theme.danger;
            ctx.fillText(
              `d = ${diamMm} mm · SF = ${fmt(calc.sfActual, 2)} (${ok ? 'Memenuhi Target SF≥2' : `Naikkan ≥ ${calc.recDiam} mm`})`,
              xStart,
              cy + halfH + 54
            );
          }}
        />
      }
      controls={
        <div className="space-y-1.5">
          <Slider id="sh-kw" label="Daya Transmisi P" value={powerKw} min={2} max={75} step={0.5} unit="kW" onChange={setPowerKw} formatValue={(v) => fmt(v, 1)} />
          <Slider id="sh-rpm" label="Putaran Poros n" value={rpm} min={300} max={3000} step={50} unit="rpm" onChange={setRpm} />
          <Slider id="sh-mom" label="Momen Lentur M" value={momentNm} min={20} max={600} step={10} unit="N·m" onChange={setMomentNm} />
          <Slider id="sh-kf" label="Faktor Takik Pasak K_f" value={kf} min={1.0} max={2.5} step={0.1} onChange={setKf} formatValue={(v) => fmt(v, 1)} />
          <Slider id="sh-d" label="Diameter Coba d" value={diamMm} min={18} max={90} step={1} unit="mm" onChange={setDiamMm} />
        </div>
      }
      readouts={[
        { label: 'Torsi Poros T', value: `${fmt(calc.T, 1)} N·m` },
        { label: 'Tegangan Ekuivalen σ_vm', value: `${fmt(calc.sigmaVm, 1)} MPa`, tone: calc.sfActual >= 2 ? 'accent' : 'danger' },
        { label: 'Diameter Min / Rekomendasi', value: `${fmt(calc.dMinMm, 1)} mm → Ø${calc.recDiam} mm`, tone: 'success' },
        { label: 'Faktor Keamanan / Puntir', value: `SF ${fmt(calc.sfActual, 2)} · ${fmt(calc.twistDegPerM, 2)}°/m`, tone: calc.sfActual >= 2 ? 'success' : 'danger' },
      ]}
    />
  );
}

// ============================================================================
// 2. TEKNIK MESIN: Pemilihan Bantalan Gelinding & Umur L10 (ISO 281)
// ============================================================================
export function BantalanGelindingUmur() {
  const [bearingType, setBearingType] = useState<'ball' | 'roller'>('ball');
  const [frKn, setFrKn] = useState(5.2);
  const [faKn, setFaKn] = useState(1.4);
  const [cDynKn, setCDynKn] = useState(32);
  const [rpm, setRpm] = useState(1450);

  const calc = useMemo(() => {
    const pExp = bearingType === 'ball' ? 3.0 : 10 / 3;
    const ratio = faKn / Math.max(0.1, frKn);
    // Simplified ISO 281 X, Y factors for deep-groove ball vs cylindrical/tapered roller
    const X = ratio > 0.28 ? (bearingType === 'ball' ? 0.56 : 0.4) : 1.0;
    const Y = ratio > 0.28 ? (bearingType === 'ball' ? 1.45 : 1.6) : 0;
    const P_eq = X * frKn + Y * faKn;
    const l10RevM = Math.pow(cDynKn / Math.max(0.1, P_eq), pExp);
    const l10Hours = (l10RevM * 1e6) / (60 * Math.max(1, rpm));
    return { pExp, X, Y, P_eq, l10RevM, l10Hours };
  }, [bearingType, frKn, faKn, cDynKn, rpm]);

  return (
    <LabShell
      equation={`L₁₀ = (C / P)^${bearingType === 'ball' ? '3' : '10/3'} = ${fmt(calc.l10RevM, 1)} juta putaran (${fmt(calc.l10Hours, 0)} jam)`}
      onReset={() => {
        setBearingType('ball');
        setFrKn(5.2);
        setFaKn(1.4);
        setCDynKn(32);
        setRpm(1450);
      }}
      legend={[
        { label: 'Kurva Umur L₁₀h (jam) vs Beban P', colorVar: '--cv-f1' },
        { label: 'Target Industri 20.000 jam', colorVar: '--cv-f3', dashed: true },
        { label: 'Titik Desain Saat Ini', colorVar: '--cv-tan' },
      ]}
      stage={
        <Graph
          height={330}
          testId="lab-graph-bantalan-iso"
          view={{ x: [0, Math.max(15, calc.P_eq * 2.1)], y: [0, 45000] }}
          draw={(g) => {
            const pExp = calc.pExp;
            g.line(0, 20000, Math.max(15, calc.P_eq * 2.1), 20000, g.col('f3'), 1.8, [6, 5]);
            g.curve((p) => {
              if (p < 0.8) return NaN;
              const hrs = (Math.pow(cDynKn / p, pExp) * 1e6) / (60 * rpm);
              return Math.min(44000, hrs);
            }, g.col('f1'), 2.8);
            const plotY = Math.min(43000, calc.l10Hours);
            g.dot(calc.P_eq, plotY, calc.l10Hours >= 20000 ? g.col('tan') : g.col('f2'), 7);
            g.label(calc.P_eq, plotY, `P=${fmt(calc.P_eq, 1)} kN → ${fmt(calc.l10Hours, 0)} jam`, g.col('tan'), 8, -10);
          }}
        />
      }
      controls={
        <div className="space-y-2">
          <Segmented
            value={bearingType}
            onChange={setBearingType}
            options={[
              { value: 'ball', label: 'Ball Bearing (p = 3)' },
              { value: 'roller', label: 'Roller Bearing (p = 10/3)' },
            ]}
          />
          <Slider id="br-fr" label="Beban Radial F_r" value={frKn} min={1} max={18} step={0.2} unit="kN" onChange={setFrKn} formatValue={(v) => fmt(v, 1)} />
          <Slider id="br-fa" label="Beban Aksial F_a" value={faKn} min={0} max={8} step={0.2} unit="kN" onChange={setFaKn} formatValue={(v) => fmt(v, 1)} />
          <Slider id="br-c" label="Kapasitas Dinamis C" value={cDynKn} min={10} max={90} step={1} unit="kN" onChange={setCDynKn} />
          <Slider id="br-rpm" label="Putaran Poros n" value={rpm} min={300} max={3000} step={50} unit="rpm" onChange={setRpm} />
        </div>
      }
      readouts={[
        { label: 'Beban Ekuivalen P = X·F_r + Y·F_a', value: `${fmt(calc.P_eq, 2)} kN (X=${calc.X}, Y=${calc.Y})` },
        { label: 'Umur Nominal L₁₀', value: `${fmt(calc.l10RevM, 2)} × 10⁶ putaran`, tone: 'accent' },
        { label: 'Umur Jam Operasi L₁₀h', value: `${fmt(calc.l10Hours, 0)} jam`, tone: calc.l10Hours >= 20000 ? 'success' : 'warning' },
        { label: 'Kesesuaian 8 jam/hari (8 tahun)', value: calc.l10Hours >= 20000 ? 'Memenuhi (≥ 20.000 jam)' : 'Perlu C lebih besar', tone: calc.l10Hours >= 20000 ? 'success' : 'danger' },
      ]}
    />
  );
}

// ============================================================================
// 3. TEKNIK MESIN: Perancangan Transmisi Sabuk-V (V-Belt) & Pulley
// ============================================================================
export function TransmisiSabukV() {
  const [powerKw, setPowerKw] = useState(11);
  const [n1, setN1] = useState(1450);
  const [d1Mm, setD1Mm] = useState(140);
  const [d2Mm, setD2Mm] = useState(355);
  const [centerMm, setCenterMm] = useState(550);

  const calc = useMemo(() => {
    const ratio = d2Mm / Math.max(40, d1Mm);
    const n2 = n1 / ratio;
    const v = (Math.PI * (d1Mm / 1000) * n1) / 60; // m/s
    const c = Math.max((d1Mm + d2Mm) * 0.65, centerMm);
    const theta1 = Math.PI - (d2Mm - d1Mm) / c; // rad
    const theta1Deg = (theta1 * 180) / Math.PI;
    const lp = 2 * c + (Math.PI / 2) * (d1Mm + d2Mm) + ((d2Mm - d1Mm) ** 2) / (4 * c);
    // V-belt groove factor: mu / sin(beta/2) with mu=0.28, beta=36° -> sin(18°)=0.309 -> f_eff ≈ 0.906
    const fEff = 0.28 / Math.sin((18 * Math.PI) / 180);
    const expRatio = Math.exp(fEff * theta1);
    const fNet = (powerKw * 1000) / Math.max(0.5, v); // T1 - T2
    const t2 = fNet / Math.max(0.2, expRatio - 1);
    const t1 = t2 + fNet;
    const radialPull = Math.sqrt(t1 * t1 + t2 * t2 + 2 * t1 * t2 * Math.cos(Math.PI - theta1));
    // Standard SPB V-belt rated roughly ~4.5 kW per belt @ 1450 rpm
    const kwPerBelt = Math.max(1.2, 0.34 * v * (theta1Deg / 180));
    const beltsNeeded = Math.max(1, Math.ceil((powerKw * 1.2) / kwPerBelt));

    return { ratio, n2, v, c, theta1Deg, lp, expRatio, t1, t2, radialPull, beltsNeeded };
  }, [powerKw, n1, d1Mm, d2Mm, centerMm]);

  return (
    <LabShell
      equation={`T₁/T₂ = e^(μθ/sin18°) = ${fmt(calc.expRatio, 2)}  ·  v = ${fmt(calc.v, 1)} m/s  ·  ${calc.beltsNeeded} Sabuk`}
      onReset={() => {
        setPowerKw(11);
        setN1(1450);
        setD1Mm(140);
        setD2Mm(355);
        setCenterMm(550);
      }}
      legend={[
        { label: 'Pulley Penggerak D₁ & D₂', colorVar: '--cv-f1' },
        { label: 'Sisi Tarik Kencang (T₁)', colorVar: '--cv-f2' },
        { label: 'Sisi Kendor (T₂)', colorVar: '--cv-f3' },
      ]}
      stage={
        <SimCanvas
          height={330}
          testId="lab-canvas-vbelt"
          draw={(ctx, w, h, theme) => {
            const cy = h * 0.48;
            const scale = Math.min((w * 0.6) / calc.c, (h * 0.62) / Math.max(d2Mm, 260));
            const r1 = (d1Mm / 2) * scale;
            const r2 = (d2Mm / 2) * scale;
            const cPx = calc.c * scale;
            const x1 = (w - cPx) / 2;
            const x2 = x1 + cPx;

            // Belt tight & slack tangent approximations
            const alpha = Math.asin(Math.max(-0.9, Math.min(0.9, (r2 - r1) / Math.max(20, cPx))));
            ctx.strokeStyle = theme.f2;
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.moveTo(x1 - r1 * Math.sin(alpha), cy - r1 * Math.cos(alpha));
            ctx.lineTo(x2 - r2 * Math.sin(alpha), cy - r2 * Math.cos(alpha));
            ctx.stroke();

            ctx.strokeStyle = theme.f3;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(x1 - r1 * Math.sin(alpha), cy + r1 * Math.cos(alpha));
            ctx.lineTo(x2 - r2 * Math.sin(alpha), cy + r2 * Math.cos(alpha));
            ctx.stroke();

            // Pulleys
            for (const [px, pr, lbl] of [
              [x1, r1, `D₁=${d1Mm}`],
              [x2, r2, `D₂=${d2Mm}`],
            ] as const) {
              ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
              ctx.strokeStyle = theme.f1;
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.arc(px, cy, pr, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = theme.ink;
              ctx.font = '600 11px "JetBrains Mono", monospace';
              ctx.fillText(lbl, px - 22, cy + 4);
            }

            ctx.fillStyle = theme.ink;
            ctx.font = '600 12px "JetBrains Mono", monospace';
            ctx.fillText(`T₁ = ${fmt(calc.t1, 0)} N (Kencang)`, w * 0.36, Math.max(24, cy - r2 - 14));
            ctx.fillText(`T₂ = ${fmt(calc.t2, 0)} N (Kendor) · L_p = ${fmt(calc.lp, 0)} mm`, w * 0.28, Math.min(h - 14, cy + r2 + 28));
          }}
        />
      }
      controls={
        <div className="space-y-1.5">
          <Slider id="vb-kw" label="Daya Motor P" value={powerKw} min={1.5} max={45} step={0.5} unit="kW" onChange={setPowerKw} formatValue={(v) => fmt(v, 1)} />
          <Slider id="vb-n1" label="Putaran Driver n₁" value={n1} min={720} max={2900} step={50} unit="rpm" onChange={setN1} />
          <Slider id="vb-d1" label="Diameter Pulley D₁" value={d1Mm} min={90} max={250} step={5} unit="mm" onChange={setD1Mm} />
          <Slider id="vb-d2" label="Diameter Pulley D₂" value={d2Mm} min={160} max={600} step={5} unit="mm" onChange={setD2Mm} />
          <Slider id="vb-c" label="Jarak Sumbu C" value={centerMm} min={300} max={1100} step={25} unit="mm" onChange={setCenterMm} />
        </div>
      }
      readouts={[
        { label: 'Rasio & Putaran Output n₂', value: `i = ${fmt(calc.ratio, 2)} → ${fmt(calc.n2, 0)} rpm` },
        { label: 'Kecepatan Sabuk & Sudut θ₁', value: `${fmt(calc.v, 1)} m/s · ${fmt(calc.theta1Deg, 1)}°`, tone: calc.v <= 30 ? 'success' : 'warning' },
        { label: 'Gaya Tarik T₁ / T₂ / Beban Poros', value: `${fmt(calc.t1, 0)} / ${fmt(calc.t2, 0)} / ${fmt(calc.radialPull, 0)} N` },
        { label: 'Panjang Pitch & Jumlah Sabuk', value: `${fmt(calc.lp, 0)} mm · ${calc.beltsNeeded} buah (SF 1,2)`, tone: 'accent' },
      ]}
    />
  );
}

// ============================================================================
// 4. TEKNIK MESIN: Desain Sambungan Las Fillet (Geser Primer & Torsi Sekunder)
// ============================================================================
export function SambunganLasStruktur() {
  const [loadKn, setLoadKn] = useState(28);
  const [eccMm, setEccMm] = useState(140);
  const [weldLenMm, setWeldLenMm] = useState(120);
  const [legMm, setLegMm] = useState(8);

  const calc = useMemo(() => {
    const throat = 0.707 * legMm; // mm
    const L = weldLenMm; // two parallel horizontal welds each length L, vertical spacing d = 100 mm
    const d = 100;
    const totalLen = 2 * L;
    const areaAw = throat * totalLen; // mm^2
    // Unit polar moment of inertia Ju for 2 parallel horizontal lines of length L separated by d
    const Ju = 2 * ((L ** 3) / 12 + L * (d / 2) ** 2); // mm^3
    const J = throat * Ju; // mm^4

    const F = loadKn * 1000; // N
    const M = F * eccMm; // N.mm (torsion about centroid of weld group)
    const tauPrimeY = F / areaAw; // MPa
    // Worst corner at (+L/2, -d/2)
    const rx = L / 2;
    const ry = d / 2;
    const tauSecX = (M * ry) / J;
    const tauSecY = (M * rx) / J;
    const tauRes = Math.sqrt(tauSecX ** 2 + (tauPrimeY + tauSecY) ** 2);
    // Allowable shear stress AWS D1.1 E70xx electrode: 0.30 * Fu = 0.30 * 482 MPa = 144.6 MPa
    const tauAllow = 144.6;
    const sf = tauAllow / Math.max(0.1, tauRes);

    return { throat, areaAw, tauPrimeY, tauSecX, tauSecY, tauRes, tauAllow, sf, d };
  }, [loadKn, eccMm, weldLenMm, legMm]);

  return (
    <LabShell
      equation={`τ_R = √[τ″_x² + (τ′ + τ″_y)²] = ${fmt(calc.tauRes, 1)} MPa  (Izin E70xx: 144,6 MPa)`}
      onReset={() => {
        setLoadKn(28);
        setEccMm(140);
        setWeldLenMm(120);
        setLegMm(8);
      }}
      legend={[
        { label: 'Jalur Las Fillet (h mm)', colorVar: '--cv-f2' },
        { label: 'Beban Eksentrik F (Lengan e)', colorVar: '--cv-f1' },
        { label: 'Titik Kritis Tegangan Maks', colorVar: '--cv-tan' },
      ]}
      stage={
        <SimCanvas
          height={330}
          testId="lab-canvas-sambungan-las"
          draw={(ctx, w, h, theme) => {
            const cx = w * 0.32;
            const cy = h * 0.5;
            const Lpx = Math.min(180, weldLenMm * 0.95);
            const dPx = 95;
            const ePx = Math.min(w * 0.42, eccMm * 0.9);

            // Bracket plate
            ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
            ctx.strokeStyle = theme.axis;
            ctx.lineWidth = 2;
            ctx.fillRect(cx - Lpx / 2, cy - dPx / 2 - 14, Lpx / 2 + ePx + 24, dPx + 28);
            ctx.strokeRect(cx - Lpx / 2, cy - dPx / 2 - 14, Lpx / 2 + ePx + 24, dPx + 28);

            // Two horizontal fillet welds
            const ok = calc.sf >= 1.0;
            ctx.strokeStyle = ok ? theme.f2 : theme.danger;
            ctx.lineWidth = Math.max(4, legMm * 0.7);
            ctx.beginPath();
            ctx.moveTo(cx - Lpx / 2, cy - dPx / 2);
            ctx.lineTo(cx + Lpx / 2, cy - dPx / 2);
            ctx.moveTo(cx - Lpx / 2, cy + dPx / 2);
            ctx.lineTo(cx + Lpx / 2, cy + dPx / 2);
            ctx.stroke();

            // Centroid G
            ctx.fillStyle = theme.f3;
            ctx.beginPath();
            ctx.arc(cx, cy, 5, 0, Math.PI * 2);
            ctx.fill();

            // Critical corner
            ctx.fillStyle = theme.tan;
            ctx.beginPath();
            ctx.arc(cx + Lpx / 2, cy - dPx / 2, 6, 0, Math.PI * 2);
            ctx.fill();

            // Eccentric Force arrow
            const fx = cx + ePx;
            ctx.strokeStyle = theme.f1;
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.moveTo(fx, cy - 10);
            ctx.lineTo(fx, cy + 58);
            ctx.stroke();
            ctx.fillStyle = theme.f1;
            ctx.beginPath();
            ctx.moveTo(fx, cy + 62);
            ctx.lineTo(fx - 6, cy + 50);
            ctx.lineTo(fx + 6, cy + 50);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = theme.ink;
            ctx.font = '600 12px "JetBrains Mono", monospace';
            ctx.fillText(`F = ${loadKn} kN (e=${eccMm} mm)`, fx - 40, cy - 20);
            ctx.fillStyle = ok ? theme.success : theme.danger;
            ctx.fillText(
              `τ_R = ${fmt(calc.tauRes, 1)} MPa · SF = ${fmt(calc.sf, 2)} (${ok ? 'AMAN' : 'PERBESAR LAS'})`,
              24,
              h - 20
            );
          }}
        />
      }
      controls={
        <div className="space-y-1.5">
          <Slider id="wld-f" label="Gaya Geser F" value={loadKn} min={5} max={80} step={1} unit="kN" onChange={setLoadKn} />
          <Slider id="wld-e" label="Eksentrisitas e" value={eccMm} min={0} max={300} step={10} unit="mm" onChange={setEccMm} />
          <Slider id="wld-l" label="Panjang Las L" value={weldLenMm} min={50} max={240} step={10} unit="mm" onChange={setWeldLenMm} />
          <Slider id="wld-h" label="Ukuran Kaki Las h" value={legMm} min={3} max={16} step={1} unit="mm" onChange={setLegMm} />
        </div>
      }
      readouts={[
        { label: 'Leher Efektif a = 0,707h & Luas A_w', value: `${fmt(calc.throat, 2)} mm · ${fmt(calc.areaAw, 0)} mm²` },
        { label: 'Geser Primer τ′ = F / A_w', value: `${fmt(calc.tauPrimeY, 1)} MPa` },
        { label: 'Tegangan Resultan Maks τ_R', value: `${fmt(calc.tauRes, 1)} MPa`, tone: calc.sf >= 1 ? 'accent' : 'danger' },
        { label: 'Faktor Aman vs AWS E70xx', value: `SF = ${fmt(calc.sf, 2)} (${calc.sf >= 1 ? 'Aman' : 'Kritis'})`, tone: calc.sf >= 1 ? 'success' : 'danger' },
      ]}
    />
  );
}

// ============================================================================
// 5. TEKNIK MESIN: Perancangan Kopling Pelat & Rem Gesek (Uniform Wear)
// ============================================================================
export function KoplingRemGesek() {
  const [roMm, setRoMm] = useState(140);
  const [riMm, setRiMm] = useState(80);
  const [faN, setFaN] = useState(4200);
  const [mu, setMu] = useState(0.32);
  const [nFaces, setNFaces] = useState(2);

  const calc = useMemo(() => {
    const ri = Math.min(riMm, roMm - 15) * 1e-3;
    const ro = roMm * 1e-3;
    const rfWear = 0.5 * (ro + ri);
    const rfPress = (2 / 3) * ((ro ** 3 - ri ** 3) / Math.max(1e-9, ro ** 2 - ri ** 2));
    const torqueWear = nFaces * mu * faN * rfWear;
    const torquePress = nFaces * mu * faN * rfPress;
    const pMaxMpa = faN / (2 * Math.PI * ri * Math.max(1e-4, ro - ri)) / 1e6;
    const pAvgMpa = faN / (Math.PI * Math.max(1e-5, ro ** 2 - ri ** 2)) / 1e6;
    const powerAt1450 = (torqueWear * ((2 * Math.PI * 1450) / 60)) / 1000;
    return { rfWear, rfPress, torqueWear, torquePress, pMaxMpa, pAvgMpa, powerAt1450 };
  }, [roMm, riMm, faN, mu, nFaces]);

  return (
    <LabShell
      equation={`T = n·μ·Fₐ·(rₒ+rᵢ)/2 = ${fmt(calc.torqueWear, 1)} N·m  ·  p_maks = ${fmt(calc.pMaxMpa, 2)} MPa`}
      onReset={() => {
        setRoMm(140);
        setRiMm(80);
        setFaN(4200);
        setMu(0.32);
        setNFaces(2);
      }}
      legend={[
        { label: 'Cincin Kampas Gesek (rᵢ → rₒ)', colorVar: '--cv-f1' },
        { label: 'Jari-Jari Gesek Efektif r_f', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <SimCanvas
          height={330}
          testId="lab-canvas-kopling"
          draw={(ctx, w, h, theme) => {
            const cx = w * 0.5;
            const cy = h * 0.5;
            const scale = Math.min(w, h) / 360;
            const roPx = roMm * scale;
            const riEff = Math.min(riMm, roMm - 15);
            const riPx = riEff * scale;
            const rfPx = ((roMm + riEff) / 2) * scale;

            // Annular lining
            ctx.fillStyle = 'rgba(251, 146, 60, 0.22)';
            ctx.strokeStyle = theme.f2;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(cx, cy, roPx, 0, Math.PI * 2);
            ctx.arc(cx, cy, riPx, 0, Math.PI * 2, true);
            ctx.fill();
            ctx.stroke();

            // Effective friction radius
            ctx.save();
            ctx.setLineDash([6, 5]);
            ctx.strokeStyle = theme.tan;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, rfPx, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();

            ctx.fillStyle = theme.ink;
            ctx.font = '600 12px "JetBrains Mono", monospace';
            ctx.fillText(`rᵢ=${riEff}mm`, cx - 26, cy + 4);
            ctx.fillText(`r_f=${fmt(calc.rfWear * 1000, 1)}mm · T=${fmt(calc.torqueWear, 1)} N·m`, 22, 28);
            ctx.fillText(`p_maks = ${fmt(calc.pMaxMpa, 2)} MPa (${nFaces} bidang gesek)`, 22, h - 20);
          }}
        />
      }
      controls={
        <div className="space-y-1.5">
          <Slider id="cl-ro" label="Radius Luar rₒ" value={roMm} min={80} max={200} step={5} unit="mm" onChange={setRoMm} />
          <Slider id="cl-ri" label="Radius Dalam rᵢ" value={riMm} min={35} max={150} step={5} unit="mm" onChange={setRiMm} />
          <Slider id="cl-fa" label="Gaya Tekan Aksial Fₐ" value={faN} min={1000} max={12000} step={200} unit="N" onChange={setFaN} />
          <Slider id="cl-mu" label="Koefisien Gesek μ" value={mu} min={0.15} max={0.5} step={0.01} onChange={setMu} formatValue={(v) => fmt(v, 2)} />
          <Slider id="cl-nf" label="Jumlah Bidang Gesek n" value={nFaces} min={1} max={6} step={1} onChange={setNFaces} />
        </div>
      }
      readouts={[
        { label: 'Torsi Uniform Wear / Pressure', value: `${fmt(calc.torqueWear, 1)} / ${fmt(calc.torquePress, 1)} N·m`, tone: 'accent' },
        { label: 'Kapasitas Daya @ 1.450 rpm', value: `${fmt(calc.powerAt1450, 1)} kW`, tone: 'success' },
        { label: 'Tekanan Maks p_maks (di rᵢ)', value: `${fmt(calc.pMaxMpa, 3)} MPa`, tone: calc.pMaxMpa <= 1.2 ? 'success' : 'warning' },
        { label: 'Radius Efektif r_f', value: `${fmt(calc.rfWear * 1000, 1)} mm` },
      ]}
    />
  );
}

// ============================================================================
// 6. TEKNIK MESIN: Perancangan Pegas Heliks Tekan (Wahl & Buckling)
// ============================================================================
export function PegasHeliksTekan() {
  const [loadN, setLoadN] = useState(450);
  const [meanDMm, setMeanDMm] = useState(36);
  const [wireDMm, setWireDMm] = useState(4.5);
  const [activeCoils, setActiveCoils] = useState(10);

  const calc = useMemo(() => {
    const C = meanDMm / Math.max(1, wireDMm);
    const kw = (4 * C - 1) / Math.max(0.2, 4 * C - 4) + 0.615 / C;
    const tauMaxMpa = kw * ((8 * loadN * meanDMm) / (Math.PI * wireDMm ** 3));
    const G_MPa = 79300; // Music wire / Chrome-Vanadium steel
    const kNPerMm = (G_MPa * wireDMm ** 4) / (8 * meanDMm ** 3 * activeCoils);
    const deflMm = loadN / Math.max(0.01, kNPerMm);
    const solidLen = (activeCoils + 2) * wireDMm;
    const freeLen = solidLen + deflMm + 12;
    const slenderness = freeLen / meanDMm;
    const ssyMpa = 720; // spring wire allowable shear estimate
    const sf = ssyMpa / Math.max(1, tauMaxMpa);
    return { C, kw, tauMaxMpa, kNPerMm, deflMm, solidLen, freeLen, slenderness, sf };
  }, [loadN, meanDMm, wireDMm, activeCoils]);

  return (
    <LabShell
      equation={`K_w = ${fmt(calc.kw, 2)}  ·  τ_maks = ${fmt(calc.tauMaxMpa, 0)} MPa  ·  k = ${fmt(calc.kNPerMm, 1)} N/mm`}
      onReset={() => {
        setLoadN(450);
        setMeanDMm(36);
        setWireDMm(4.5);
        setActiveCoils(10);
      }}
      legend={[
        { label: 'Profil Pegas Heliks Terkompresi', colorVar: '--cv-f1' },
        { label: 'Batas Tegangan Geser Pegas', colorVar: '--cv-f3' },
      ]}
      stage={
        <SimCanvas
          height={330}
          testId="lab-canvas-pegas"
          draw={(ctx, w, h, theme) => {
            const cx = w * 0.5;
            const topY = 42;
            const maxDrawH = h - 90;
            const compRatio = Math.min(0.65, calc.deflMm / Math.max(20, calc.freeLen));
            const curH = maxDrawH * (1 - compRatio * 0.7);
            const coilW = Math.min(180, meanDMm * 3.2);
            const nDraw = Math.min(16, activeCoils);
            const ok = calc.sf >= 1.2 && calc.C >= 4 && calc.C <= 12;

            // Top plate
            ctx.fillStyle = theme.muted;
            ctx.fillRect(cx - coilW * 0.7, topY - 8, coilW * 1.4, 8);
            // Bottom plate
            ctx.fillRect(cx - coilW * 0.7, topY + curH, coilW * 1.4, 10);

            // Helix coils
            ctx.strokeStyle = ok ? theme.f1 : theme.danger;
            ctx.lineWidth = Math.max(2, Math.min(7, wireDMm * 0.9));
            ctx.lineJoin = 'round';
            ctx.beginPath();
            for (let i = 0; i <= nDraw * 2; i++) {
              const x = cx + (i % 2 === 0 ? -coilW / 2 : coilW / 2);
              const y = topY + (i / (nDraw * 2)) * curH;
              if (i === 0) ctx.moveTo(cx, topY);
              else ctx.lineTo(x, y);
            }
            ctx.lineTo(cx, topY + curH);
            ctx.stroke();

            ctx.fillStyle = theme.ink;
            ctx.font = '600 12px "JetBrains Mono", monospace';
            ctx.fillText(`F = ${loadN} N → δ = ${fmt(calc.deflMm, 1)} mm`, 24, 28);
            ctx.fillStyle = ok ? theme.success : theme.danger;
            ctx.fillText(
              `Indeks C = ${fmt(calc.C, 1)} · SF = ${fmt(calc.sf, 2)} · L₀/D = ${fmt(calc.slenderness, 2)}`,
              24,
              h - 18
            );
          }}
        />
      }
      controls={
        <div className="space-y-1.5">
          <Slider id="sp-f" label="Beban Tekan F" value={loadN} min={50} max={1800} step={25} unit="N" onChange={setLoadN} />
          <Slider id="sp-dm" label="Diameter Rata-rata D" value={meanDMm} min={16} max={80} step={2} unit="mm" onChange={setMeanDMm} />
          <Slider id="sp-dw" label="Diameter Kawat d" value={wireDMm} min={2.0} max={10.0} step={0.5} unit="mm" onChange={setWireDMm} formatValue={(v) => fmt(v, 1)} />
          <Slider id="sp-na" label="Lilitan Aktif N_a" value={activeCoils} min={4} max={20} step={1} onChange={setActiveCoils} />
        </div>
      }
      readouts={[
        { label: 'Indeks C & Faktor Wahl K_w', value: `C = ${fmt(calc.C, 2)} · K_w = ${fmt(calc.kw, 3)}`, tone: calc.C >= 4 && calc.C <= 12 ? 'success' : 'warning' },
        { label: 'Tegangan Geser Pegas τ_maks', value: `${fmt(calc.tauMaxMpa, 1)} MPa (SF ${fmt(calc.sf, 2)})`, tone: calc.sf >= 1.2 ? 'accent' : 'danger' },
        { label: 'Kekakuan k & Defleksi δ', value: `${fmt(calc.kNPerMm, 2)} N/mm · ${fmt(calc.deflMm, 1)} mm` },
        { label: 'Stabilitas Tekuk (L₀ / D)', value: `${fmt(calc.slenderness, 2)} ${calc.slenderness <= 4 ? '(Stabil)' : '(Perlu Selongsong)'}`, tone: calc.slenderness <= 4 ? 'success' : 'warning' },
      ]}
    />
  );
}

// ============================================================================
// 7. TEKNIK MESIN: Kekuatan Roda Gigi Lurus (Persamaan Lewis & AGMA)
// ============================================================================
export function RodaGigiLurusLewis() {
  const [powerKw, setPowerKw] = useState(12);
  const [rpm1, setRpm1] = useState(1200);
  const [modMm, setModMm] = useState(3);
  const [z1, setZ1] = useState(20);
  const [faceMm, setFaceMm] = useState(36);

  const calc = useMemo(() => {
    const d1Mm = modMm * z1;
    const omega1 = (2 * Math.PI * Math.max(10, rpm1)) / 60;
    const T1 = (powerKw * 1000) / omega1;
    const ft = (2 * T1) / (d1Mm * 1e-3); // N
    const fr = ft * Math.tan((20 * Math.PI) / 180);
    const vPitch = (Math.PI * (d1Mm / 1000) * rpm1) / 60;
    const kv = 6.1 / (6.1 + vPitch); // Barth dynamic factor (cast/hobbed)
    // Lewis form factor approximation for 20 deg full depth: Y ≈ 0.484 - 2.87 / z
    const lewisY = Math.max(0.22, 0.484 - 2.87 / z1);
    const sigmaB = ft / (Math.max(1, faceMm) * modMm * lewisY * kv);
    const allowBending = 210; // MPa medium carbon steel gear
    const sf = allowBending / Math.max(0.1, sigmaB);
    return { d1Mm, T1, ft, fr, vPitch, kv, lewisY, sigmaB, sf };
  }, [powerKw, rpm1, modMm, z1, faceMm]);

  return (
    <LabShell
      equation={`σ_b = F_t / (b · m · Y · K_v) = ${fmt(calc.sigmaB, 1)} MPa  (SF = ${fmt(calc.sf, 2)})`}
      onReset={() => {
        setPowerKw(12);
        setRpm1(1200);
        setModMm(3);
        setZ1(20);
        setFaceMm(36);
      }}
      legend={[
        { label: 'Tegangan Lentur Gigi σ_b vs Lebar Muka b', colorVar: '--cv-f1' },
        { label: 'Batas Tegangan Izin Material (210 MPa)', colorVar: '--cv-f3', dashed: true },
        { label: 'Titik Desain Saat Ini', colorVar: '--cv-tan' },
      ]}
      stage={
        <Graph
          height={330}
          testId="lab-graph-lewis-gear"
          view={{ x: [8, 85], y: [0, 380] }}
          draw={(g) => {
            g.line(8, 210, 85, 210, g.col('f3'), 1.8, [6, 5]);
            g.curve(
              (b) => (b < 8 ? NaN : Math.min(370, calc.ft / (b * modMm * calc.lewisY * calc.kv))),
              g.col('f1'),
              2.8
            );
            const plotY = Math.min(365, calc.sigmaB);
            g.dot(faceMm, plotY, calc.sf >= 1.5 ? g.col('tan') : g.col('f2'), 7);
            g.label(faceMm, plotY, `b=${faceMm}mm → ${fmt(calc.sigmaB, 1)} MPa`, g.col('tan'), 8, -10);
          }}
        />
      }
      controls={
        <div className="space-y-1.5">
          <Slider id="gr-kw" label="Daya Pinion P" value={powerKw} min={2} max={60} step={1} unit="kW" onChange={setPowerKw} />
          <Slider id="gr-rpm" label="Putaran Pinion n₁" value={rpm1} min={400} max={2400} step={50} unit="rpm" onChange={setRpm1} />
          <Slider id="gr-m" label="Modul Metrik m" value={modMm} min={1.5} max={8} step={0.5} unit="mm" onChange={setModMm} formatValue={(v) => fmt(v, 1)} />
          <Slider id="gr-z" label="Jumlah Gigi z₁" value={z1} min={16} max={45} step={1} onChange={setZ1} />
          <Slider id="gr-b" label="Lebar Muka Gigi b" value={faceMm} min={12} max={80} step={2} unit="mm" onChange={setFaceMm} />
        </div>
      }
      readouts={[
        { label: 'Diameter Pitch d₁ & Gaya Tangensial F_t', value: `Ø${fmt(calc.d1Mm, 0)} mm · ${fmt(calc.ft, 0)} N` },
        { label: 'Kecepatan Pitch v & Faktor K_v', value: `${fmt(calc.vPitch, 2)} m/s · K_v = ${fmt(calc.kv, 3)}` },
        { label: 'Faktor Bentuk Lewis Y', value: fmt(calc.lewisY, 3) },
        { label: 'Tegangan Lentur Akar σ_b / SF', value: `${fmt(calc.sigmaB, 1)} MPa (SF ${fmt(calc.sf, 2)})`, tone: calc.sf >= 1.5 ? 'success' : 'danger' },
      ]}
    />
  );
}

// ============================================================================
// 8. TEKNIK MESIN: Desain Tebal Bejana Tekan Silinder (ASME Sec. VIII Div. 1)
// ============================================================================
export function BejanaTekanAsme() {
  const [pBar, setPBar] = useState(16); // bar gauge internal
  const [diMm, setDiMm] = useState(1200);
  const [effE, setEffE] = useState(0.85);
  const [caMm, setCaMm] = useState(3.0);

  const calc = useMemo(() => {
    const P = pBar * 0.1; // MPa
    const R = diMm / 2; // mm
    const S = 138; // MPa SA-516 Gr.70 allowable stress @ ambient-moderate
    const tShellReq = (P * R) / Math.max(1, S * effE - 0.6 * P) + caMm;
    const tHeadReq = (P * diMm) / Math.max(1, 2 * S * effE - 0.2 * P) + caMm;
    const stdPlates = [6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32, 36, 40];
    const plateShell = stdPlates.find((t) => t >= tShellReq) ?? Math.ceil(tShellReq);
    const plateHead = stdPlates.find((t) => t >= tHeadReq) ?? Math.ceil(tHeadReq);
    const tNet = Math.max(0.5, plateShell - caMm);
    const mawpMpa = (S * effE * tNet) / (R + 0.6 * tNet);
    const mawpBar = mawpMpa * 10;
    return { P, R, S, tShellReq, tHeadReq, plateShell, plateHead, mawpBar };
  }, [pBar, diMm, effE, caMm]);

  return (
    <LabShell
      equation={`t_shell = P·R / (S·E − 0,6P) + CA = ${fmt(calc.tShellReq, 2)} mm → Pelat ${calc.plateShell} mm`}
      onReset={() => {
        setPBar(16);
        setDiMm(1200);
        setEffE(0.85);
        setCaMm(3.0);
      }}
      legend={[
        { label: 'Dinding Shell Silinder & Tutup Ellipsoidal', colorVar: '--cv-f1' },
        { label: 'Tekanan Desain Internal P', colorVar: '--cv-f2' },
        { label: 'Lapisan Korosi CA', colorVar: '--cv-tan' },
      ]}
      stage={
        <SimCanvas
          height={330}
          testId="lab-canvas-bejana-asme"
          draw={(ctx, w, h, theme) => {
            const cx = w * 0.5;
            const cy = h * 0.48;
            const bodyW = 240;
            const bodyH = Math.min(130, Math.max(70, diMm * 0.065));
            const wallPx = Math.max(4, Math.min(18, calc.plateShell * 0.6));

            // Outer shell + ellipsoidal heads
            ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
            ctx.strokeStyle = theme.f1;
            ctx.lineWidth = wallPx;
            ctx.beginPath();
            ctx.ellipse(cx - bodyW / 2, cy, 34, bodyH / 2, 0, Math.PI / 2, (Math.PI * 3) / 2);
            ctx.lineTo(cx + bodyW / 2, cy - bodyH / 2);
            ctx.ellipse(cx + bodyW / 2, cy, 34, bodyH / 2, 0, -Math.PI / 2, Math.PI / 2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Internal pressure arrows
            ctx.strokeStyle = theme.f2;
            ctx.lineWidth = 2;
            for (const dx of [-70, 0, 70]) {
              ctx.beginPath();
              ctx.moveTo(cx + dx, cy);
              ctx.lineTo(cx + dx, cy - bodyH * 0.34);
              ctx.moveTo(cx + dx, cy);
              ctx.lineTo(cx + dx, cy + bodyH * 0.34);
              ctx.stroke();
            }

            ctx.fillStyle = theme.ink;
            ctx.font = '600 12px "JetBrains Mono", monospace';
            ctx.fillText(`P = ${pBar} bar · Dᵢ = ${diMm} mm · E = ${fmt(effE, 2)}`, 24, 28);
            ctx.fillStyle = theme.success;
            ctx.fillText(
              `Pelat Shell: ${calc.plateShell} mm · Head 2:1: ${calc.plateHead} mm · MAWP: ${fmt(calc.mawpBar, 1)} bar`,
              24,
              h - 20
            );
          }}
        />
      }
      controls={
        <div className="space-y-1.5">
          <Slider id="pv-p" label="Tekanan Desain P" value={pBar} min={4} max={45} step={1} unit="bar" onChange={setPBar} />
          <Slider id="pv-d" label="Diameter Dalam Dᵢ" value={diMm} min={500} max={2400} step={50} unit="mm" onChange={setDiMm} />
          <Slider id="pv-e" label="Efisiensi Las E" value={effE} min={0.7} max={1.0} step={0.05} onChange={setEffE} formatValue={(v) => fmt(v, 2)} />
          <Slider id="pv-ca" label="Toleransi Korosi CA" value={caMm} min={0} max={6} step={0.5} unit="mm" onChange={setCaMm} formatValue={(v) => fmt(v, 1)} />
        </div>
      }
      readouts={[
        { label: 'Tebal Min Shell Silinder', value: `${fmt(calc.tShellReq, 2)} mm → Pelat ${calc.plateShell} mm`, tone: 'accent' },
        { label: 'Tebal Min Head Ellipsoidal 2:1', value: `${fmt(calc.tHeadReq, 2)} mm → Pelat ${calc.plateHead} mm` },
        { label: 'MAWP Pelat Terpilih', value: `${fmt(calc.mawpBar, 1)} bar (≥ ${pBar} bar)`, tone: 'success' },
        { label: 'Tegangan Izin SA-516 Gr.70', value: `${calc.S} MPa (ASME VIII Div. 1)` },
      ]}
    />
  );
}
