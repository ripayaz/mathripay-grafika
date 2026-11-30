import React, { useMemo, useState } from 'react';
import Graph from '../components/Graph';
import SimCanvas from '../components/SimCanvas';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import { fmt } from '../lib/graph';

// ============================================================================
// 12. TEKNIK ELEKTRO: Daya AC, Segitiga Daya & Koreksi Faktor Daya (cos φ)
// ============================================================================
export function DayaAcFaktorDaya() {
  const [vRms, setVRms] = useState(220); // V
  const [pKw, setPKw] = useState(12); // kW beban aktif
  const [pfOld, setPfOld] = useState(0.72); // Faktor daya awal lagging
  const [pfTarget, setPfTarget] = useState(0.95); // Faktor daya target

  const calc = useMemo(() => {
    const phi1 = Math.acos(pfOld);
    const phi2 = Math.acos(Math.max(pfOld, pfTarget));
    const qOld = pKw * Math.tan(phi1); // kVAR
    const sOld = pKw / pfOld; // kVA
    const qNew = pKw * Math.tan(phi2);
    const qCap = Math.max(0, qOld - qNew); // kVAR kapasitor koreksi
    // C = Q_c / (2 * pi * f * V^2) untuk 50 Hz 1-fasa ekivalen
    const omega = 2 * Math.PI * 50;
    const capUf = ((qCap * 1000) / (omega * vRms * vRms)) * 1e6;
    const iOld = (sOld * 1000) / vRms;
    const iNew = ((pKw / pfTarget) * 1000) / vRms;
    return { qOld, sOld, qNew, qCap, capUf, iOld, iNew };
  }, [vRms, pKw, pfOld, pfTarget]);

  return (
    <LabShell
      equation={`Q_C = P(tan φ₁ − tan φ₂) = ${fmt(calc.qCap, 2)} kVAR · C = ${fmt(calc.capUf, 0)} µF (50 Hz)`}
      onReset={() => {
        setVRms(220);
        setPKw(12);
        setPfOld(0.72);
        setPfTarget(0.95);
      }}
      legend={[
        { label: 'Daya Semu Awal S₁ (kVA)', colorVar: '--cv-f2' },
        { label: 'Daya Semu Terkoreksi S₂ (kVA)', colorVar: '--cv-f3' },
        { label: 'Kompensasi Kapasitor Q_C (kVAR)', colorVar: '--cv-f1' },
      ]}
      stage={
        <SimCanvas
          height={310}
          testId="lab-sim-daya-ac"
          draw={(ctx, w, h, theme) => {
            const ox = 56;
            const oy = h - 46;
            const scale = (w * 0.42) / Math.max(15, pKw);
            const pPx = pKw * scale;
            const q1Px = Math.min(h - 90, calc.qOld * scale);
            const q2Px = Math.min(h - 90, calc.qNew * scale);

            // Active power P (horizontal)
            ctx.strokeStyle = theme.ink;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(ox, oy);
            ctx.lineTo(ox + pPx, oy);
            ctx.stroke();

            // Old Q & S1
            ctx.strokeStyle = theme.f2;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(ox, oy);
            ctx.lineTo(ox + pPx, oy - q1Px);
            ctx.lineTo(ox + pPx, oy);
            ctx.stroke();

            // New S2
            ctx.strokeStyle = theme.f3;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(ox, oy);
            ctx.lineTo(ox + pPx, oy - q2Px);
            ctx.stroke();

            // Qc segment
            ctx.strokeStyle = theme.f1;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(ox + pPx + 4, oy - q1Px);
            ctx.lineTo(ox + pPx + 4, oy - q2Px);
            ctx.stroke();

            ctx.fillStyle = theme.ink;
            ctx.font = 'bold 11px "JetBrains Mono", monospace';
            ctx.fillText(`P = ${fmt(pKw, 1)} kW`, ox + pPx * 0.35, oy + 20);
            ctx.fillStyle = theme.f1;
            ctx.fillText(`Q_C = ${fmt(calc.qCap, 1)} kVAR`, ox + pPx + 14, oy - (q1Px + q2Px) / 2);

            const rx = w * 0.62;
            ctx.fillStyle = theme.muted;
            ctx.fillText('SEGITIGA DAYA AC', rx, 52);
            ctx.fillStyle = theme.ink;
            ctx.font = 'bold 12px "JetBrains Mono", monospace';
            ctx.fillText(`S₁ awal   = ${fmt(calc.sOld, 2)} kVA`, rx, 84);
            ctx.fillText(`I₁ awal   = ${fmt(calc.iOld, 1)} A`, rx, 108);
            ctx.fillStyle = theme.f3;
            ctx.fillText(`I₂ akhir  = ${fmt(calc.iNew, 1)} A`, rx, 134);
            ctx.fillStyle = theme.f1;
            ctx.fillText(`Kapasitor = ${fmt(calc.capUf, 0)} µF`, rx, 162);
          }}
        />
      }
      controls={
        <>
          <Slider id="pkw" label="Daya Aktif P" value={pKw} min={4} max={40} step={1} unit="kW" onChange={setPKw} />
          <Slider id="pfold" label="cos φ Awal" value={pfOld} min={0.5} max={0.92} step={0.02} onChange={setPfOld} />
          <Slider id="pftarg" label="cos φ Target" value={pfTarget} min={0.85} max={0.99} step={0.01} onChange={setPfTarget} />
          <Slider id="vrms" label="Tegangan V_rms" value={vRms} min={110} max={380} step={10} unit="V" onChange={setVRms} />
        </>
      }
      readouts={[
        { label: 'Daya Reaktif Awal Q₁', value: `${fmt(calc.qOld, 2)} kVAR`, tone: 'warning' },
        { label: 'Bank Kapasitor Q_C', value: `${fmt(calc.qCap, 2)} kVAR`, tone: 'accent' },
        { label: 'Kapasitansi C (50 Hz)', value: `${fmt(calc.capUf, 0)} µF` },
        { label: 'Penurunan Arus Saluran', value: `${fmt(calc.iOld, 1)} → ${fmt(calc.iNew, 1)} A`, tone: 'success' },
      ]}
    />
  );
}

// ============================================================================
// 13. TEKNIK ELEKTRO: Sistem Kendali Umpan Balik PID & Respons Transien
// ============================================================================
export function KontrolPidRespon() {
  const [kp, setKp] = useState(3.2);
  const [ki, setKi] = useState(1.4);
  const [kd, setKd] = useState(0.9);
  const [wnPlant, setWnPlant] = useState(2.0);

  const sim = useMemo(() => {
    const dt = 0.04;
    const totalT = 8;
    const steps = Math.round(totalT / dt);
    const pts: number[] = [];
    let y = 0;
    let yDot = 0;
    let integ = 0;
    let prevErr = 1;
    let peak = 0;
    let settleT = totalT;

    for (let i = 0; i <= steps; i++) {
      const t = i * dt;
      const err = 1 - y;
      integ = Math.max(-5, Math.min(5, integ + err * dt));
      const deriv = i === 0 ? 0 : (err - prevErr) / dt;
      prevErr = err;
      const u = kp * err + ki * integ + kd * deriv;
      // Second order plant: y'' + 1.2 y' + wn^2 y = wn^2 * u
      const yDDot = wnPlant * wnPlant * u - 1.2 * yDot - wnPlant * wnPlant * 0.25 * y;
      yDot += yDDot * dt;
      y += yDot * dt;
      if (y > peak) peak = y;
      if (Math.abs(y - 1) > 0.02) settleT = t;
      pts.push(y);
    }
    const overshoot = Math.max(0, (peak - 1) * 100);
    const ssError = Math.abs(1 - pts[pts.length - 1]) * 100;
    return { pts, dt, totalT, overshoot, settleT, ssError };
  }, [kp, ki, kd, wnPlant]);

  return (
    <LabShell
      equation={`u(t) = ${fmt(kp, 1)}e(t) + ${fmt(ki, 1)}∫e dt + ${fmt(kd, 1)}ė(t) · Overshoot = ${fmt(sim.overshoot, 1)}%`}
      onReset={() => {
        setKp(3.2);
        setKi(1.4);
        setKd(0.9);
        setWnPlant(2.0);
      }}
      legend={[
        { label: 'Respons Step Keluaran y(t)', colorVar: '--cv-f1' },
        { label: 'Referensi Setpoint r(t) = 1,0', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <Graph
          view={{ x: [0, 8], y: [-0.1, 1.8] }}
          testId="lab-graph-pid"
          draw={(g) => {
            g.line(0, 1, 8, 1, g.col('tan'), 1.5, [6, 4]);
            g.curve((t: number) => {
              if (t < 0 || t > sim.totalT) return NaN;
              const idx = Math.min(sim.pts.length - 1, Math.floor(t / sim.dt));
              return sim.pts[idx];
            }, g.col('f1'), 2.6);
          }}
        />
      }
      controls={
        <>
          <Slider id="kp" label="Proporsional Kₚ" value={kp} min={0.2} max={8.0} step={0.2} onChange={setKp} />
          <Slider id="ki" label="Integral Kᵢ" value={ki} min={0.0} max={5.0} step={0.1} onChange={setKi} />
          <Slider id="kd" label="Derivatif K_d" value={kd} min={0.0} max={3.0} step={0.1} onChange={setKd} />
          <Slider id="wn" label="Frekuensi Plant ωₙ" value={wnPlant} min={1.0} max={4.0} step={0.2} unit="rad/s" onChange={setWnPlant} />
        </>
      }
      readouts={[
        { label: 'Maximum Overshoot %OS', value: `${fmt(sim.overshoot, 1)} %`, tone: sim.overshoot < 15 ? 'success' : 'warning' },
        { label: 'Settling Time (±2%)', value: `${fmt(sim.settleT, 2)} s`, tone: 'accent' },
        { label: 'Steady-State Error', value: `${fmt(sim.ssError, 2)} %`, tone: sim.ssError < 2 ? 'success' : 'danger' },
        { label: 'Karakteristik Loop', value: ki > 0.1 ? 'Zero Offset (PI/PID)' : 'Offset Proporsional' },
      ]}
    />
  );
}

// ============================================================================
// 14. TEKNIK ELEKTRO: Filter Pasif RC & Diagram Bode Frekuensi Potong
// ============================================================================
export function FilterBodeFrekuensi() {
  const [mode, setMode] = useState<'lpf' | 'hpf'>('lpf');
  const [rOhm, setROhm] = useState(1600); // Ohm
  const [cNf, setCNf] = useState(100); // nF
  const [fTest, setFTest] = useState(1000); // Hz probe

  const res = useMemo(() => {
    const C = cNf * 1e-9;
    const fc = 1 / (2 * Math.PI * rOhm * C);
    const ratio = fTest / fc;
    const mag = mode === 'lpf' ? 1 / Math.sqrt(1 + ratio * ratio) : ratio / Math.sqrt(1 + ratio * ratio);
    const db = 20 * Math.log10(Math.max(1e-5, mag));
    const phaseDeg =
      mode === 'lpf'
        ? (-Math.atan(ratio) * 180) / Math.PI
        : (Math.atan(1 / Math.max(1e-5, ratio)) * 180) / Math.PI;
    return { fc, mag, db, phaseDeg };
  }, [mode, rOhm, cNf, fTest]);

  return (
    <LabShell
      equation={`f_c = 1 / (2π R C) = ${fmt(res.fc, 0)} Hz · |H(f)| = ${fmt(res.db, 1)} dB`}
      onReset={() => {
        setMode('lpf');
        setROhm(1600);
        setCNf(100);
        setFTest(1000);
      }}
      legend={[
        { label: 'Bode Magnitude 20 log₁₀|H(f)| [dB] vs log₁₀(f)', colorVar: '--cv-f1' },
        { label: 'Garis Cutoff −3,01 dB', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <Graph
          view={{ x: [1, 5], y: [-35, 5] }}
          testId="lab-graph-bode"
          draw={(g) => {
            g.line(1, -3.01, 5, -3.01, g.col('tan'), 1.4, [6, 4]);
            g.curve((logF: number) => {
              if (logF < 1 || logF > 5) return NaN;
              const f = Math.pow(10, logF);
              const r = f / res.fc;
              const m = mode === 'lpf' ? 1 / Math.sqrt(1 + r * r) : r / Math.sqrt(1 + r * r);
              return 20 * Math.log10(Math.max(1e-4, m));
            }, g.col('f1'), 2.6);
            const fcX = Math.log10(Math.max(10, res.fc));
            g.dot(fcX, -3.01, g.col('tan'), 5);
            g.label(fcX, -3.01, `f_c=${fmt(res.fc, 0)}Hz`, g.col('tan'), 6, -8);
            const fTestX = Math.log10(fTest);
            const fTestY = Math.max(-34, res.db);
            g.dot(fTestX, fTestY, g.col('f2'), 5.5);
            g.label(fTestX, fTestY, `f=${fTest}Hz`, g.col('f2'), 6, 12);
          }}
        />
      }
      controls={
        <>
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: 'lpf', label: 'Low-Pass Filter (RC)' },
              { value: 'hpf', label: 'High-Pass Filter (CR)' },
            ]}
          />
          <Slider id="res" label="Resistor R" value={rOhm} min={200} max={10000} step={100} unit="Ω" onChange={setROhm} />
          <Slider id="cap" label="Kapasitor C" value={cNf} min={10} max={500} step={10} unit="nF" onChange={setCNf} />
          <Slider id="ftest" label="Frekuensi Uji f" value={fTest} min={20} max={20000} step={20} unit="Hz" onChange={setFTest} />
        </>
      }
      readouts={[
        { label: 'Frekuensi Potong (−3 dB)', value: `${fmt(res.fc, 1)} Hz`, tone: 'warning' },
        { label: 'Penguatan pada f_uji', value: `${fmt(res.db, 2)} dB`, tone: 'accent' },
        { label: 'Rasio Tegangan V_out/V_in', value: fmt(res.mag, 3), tone: 'success' },
        { label: 'Pergeseran Fasa φ', value: `${fmt(res.phaseDeg, 1)}°` },
      ]}
    />
  );
}

// ============================================================================
// 15. KIMIA: Stoikiometri Reaksi, Pereaksi Pembatas & Persen Hasil
// ============================================================================
export function StoikiometriPereaksiPembatas() {
  const [rxn, setRxn] = useState<'amonia' | 'metanol' | 'air' | 'semen'>('amonia');
  const [massA, setMassA] = useState(56); // g Reaktan 1
  const [massB, setMassB] = useState(15); // g Reaktan 2
  const [actualYieldG, setActualYieldG] = useState(54); // g produk aktual

  const cfg = {
    amonia: {
      eq: 'N₂ + 3H₂ → 2NH₃ (Haber–Bosch)',
      lblA: 'N₂', mrA: 28, cA: 1,
      lblB: 'H₂', mrB: 2, cB: 3,
      lblP: 'NH₃', mrP: 17, cP: 2,
      minA: 14, maxA: 140, stepA: 7,
      minB: 2, maxB: 30, stepB: 1,
      gasProduct: true,
    },
    metanol: {
      eq: 'CO + 2H₂ → CH₃OH (Sintesis Metanol)',
      lblA: 'CO', mrA: 28, cA: 1,
      lblB: 'H₂', mrB: 2, cB: 2,
      lblP: 'CH₃OH', mrP: 32, cP: 1,
      minA: 14, maxA: 140, stepA: 7,
      minB: 2, maxB: 24, stepB: 1,
      gasProduct: false,
    },
    air: {
      eq: '2H₂ + O₂ → 2H₂O (Pembentukan Air)',
      lblA: 'H₂', mrA: 2, cA: 2,
      lblB: 'O₂', mrB: 32, cB: 1,
      lblP: 'H₂O', mrP: 18, cP: 2,
      minA: 2, maxA: 24, stepA: 2,
      minB: 16, maxB: 160, stepB: 8,
      gasProduct: false,
    },
    semen: {
      eq: 'CaCO₃ → CaO + CO₂↑ (Kalsinasi Semen)',
      lblA: 'CaCO₃', mrA: 100, cA: 1,
      lblB: 'Panas (Δ)', mrB: 1, cB: 0,
      lblP: 'CaO', mrP: 56, cP: 1,
      minA: 50, maxA: 500, stepA: 25,
      minB: 1, maxB: 10, stepB: 1,
      gasProduct: true,
    },
  }[rxn];

  const res = useMemo(() => {
    const nA = massA / cfg.mrA;
    const nB = cfg.cB === 0 ? Infinity : massB / cfg.mrB;
    const pFromA = (nA / cfg.cA) * cfg.cP;
    const pFromB = cfg.cB === 0 ? Infinity : (nB / cfg.cB) * cfg.cP;
    const limiting = pFromA <= pFromB ? cfg.lblA : cfg.lblB;
    const maxProdMol = Math.min(pFromA, pFromB);
    const theoMass = maxProdMol * cfg.mrP;
    const remA = (nA - (maxProdMol / cfg.cP) * cfg.cA) * cfg.mrA;
    const remB = cfg.cB === 0 ? 0 : (nB - (maxProdMol / cfg.cP) * cfg.cB) * cfg.mrB;
    const pctYield = Math.min(100, (actualYieldG / Math.max(0.1, theoMass)) * 100);
    const molecules = maxProdMol * 6.022e23;
    const stpVolL = maxProdMol * 22.4;
    return { nA, nB, limiting, maxProdMol, theoMass, remA, remB, pctYield, molecules, stpVolL };
  }, [cfg, massA, massB, actualYieldG]);

  return (
    <LabShell
      equation={`${cfg.eq} · Pembatas: ${res.limiting} · Teoretis = ${fmt(res.theoMass, 1)} g · %Yield = ${fmt(res.pctYield, 1)}%`}
      onReset={() => {
        setRxn('amonia');
        setMassA(56);
        setMassB(15);
        setActualYieldG(54);
      }}
      legend={[
        { label: 'Mol Pereaksi Awal', colorVar: '--cv-f1' },
        { label: `Massa Produk ${cfg.lblP} (g)`, colorVar: '--cv-f3' },
      ]}
      stage={
        <SimCanvas
          height={310}
          testId="lab-sim-stoikiometri"
          draw={(ctx, w, h, theme) => {
            const bars = [
              { lbl: `n(${cfg.lblA}) awal`, val: res.nA, max: 6, color: theme.f1, unit: 'mol' },
              ...(cfg.cB > 0
                ? [{ lbl: `n(${cfg.lblB}) awal`, val: res.nB, max: 18, color: theme.f2, unit: 'mol' }]
                : [{ lbl: `n(CO₂ gas) hasil`, val: res.maxProdMol, max: 6, color: theme.f2, unit: 'mol' }]),
              { lbl: `${cfg.lblP} Teoretis`, val: res.theoMass, max: 280, color: theme.f3, unit: 'g' },
              { lbl: `${cfg.lblP} Aktual`, val: Math.min(res.theoMass, actualYieldG), max: 280, color: theme.tan, unit: 'g' },
            ];
            bars.forEach((b, i) => {
              const y = 44 + i * 62;
              ctx.fillStyle = theme.ink;
              ctx.font = '12px "JetBrains Mono", monospace';
              ctx.fillText(`${b.lbl}: ${fmt(b.val, 2)} ${b.unit}`, 42, y);
              const barW = w - 90;
              ctx.fillStyle = theme.grid;
              ctx.fillRect(42, y + 8, barW, 16);
              ctx.fillStyle = b.color;
              ctx.fillRect(42, y + 8, Math.min(barW, (b.val / b.max) * barW), 16);
            });
          }}
        />
      }
      controls={
        <>
          <div className="space-y-2 pb-1">
            <div className="text-xs font-medium text-[var(--muted)]">Reaksi Kimia Industri</div>
            <Segmented
              value={rxn}
              onChange={(next) => {
                setRxn(next);
                if (next === 'amonia') {
                  setMassA(56);
                  setMassB(15);
                  setActualYieldG(54);
                } else if (next === 'metanol') {
                  setMassA(56);
                  setMassB(10);
                  setActualYieldG(52);
                } else if (next === 'air') {
                  setMassA(8);
                  setMassB(32);
                  setActualYieldG(32);
                } else {
                  setMassA(200);
                  setMassB(1);
                  setActualYieldG(96);
                }
              }}
              options={[
                { value: 'amonia', label: 'Amonia (NH₃)' },
                { value: 'metanol', label: 'Metanol' },
                { value: 'air', label: 'Air (H₂O)' },
                { value: 'semen', label: 'Semen CaCO₃' },
              ]}
            />
          </div>
          <Slider id="mn2" label={`Massa ${cfg.lblA} (Mr ${cfg.mrA})`} value={massA} min={cfg.minA} max={cfg.maxA} step={cfg.stepA} unit="g" onChange={setMassA} />
          {cfg.cB > 0 && (
            <Slider id="mh2" label={`Massa ${cfg.lblB} (Mr ${cfg.mrB})`} value={massB} min={cfg.minB} max={cfg.maxB} step={cfg.stepB} unit="g" onChange={setMassB} />
          )}
          <Slider id="acty" label={`Hasil Aktual ${cfg.lblP}`} value={actualYieldG} min={5} max={250} step={2} unit="g" onChange={setActualYieldG} />
        </>
      }
      readouts={[
        { label: 'Pereaksi Pembatas', value: res.limiting, tone: 'warning' },
        { label: `Massa ${cfg.lblP} Teoretis`, value: `${fmt(res.theoMass, 2)} g (${fmt(res.maxProdMol, 2)} mol)`, tone: 'success' },
        { label: cfg.cB > 0 ? `Sisa ${cfg.lblA} / ${cfg.lblB}` : 'Gas CO₂ Terlepas (STP)', value: cfg.cB > 0 ? `${fmt(res.remA, 1)} g / ${fmt(res.remB, 1)} g` : `${fmt(res.stpVolL, 1)} L CO₂` },
        { label: 'Partikel N = n·N_A · % Yield', value: `${res.molecules.toExponential(2)} · ${fmt(res.pctYield, 1)}%`, tone: 'accent' },
      ]}
    />
  );
}

// ============================================================================
// 16. KIMIA: Sifat Koligatif Larutan & Tekanan Osmotik (van 't Hoff)
// ============================================================================
export function SifatKoligatifLarutan() {
  const [solute, setSolute] = useState<'glukosa' | 'nacl' | 'cacl2'>('nacl');
  const [molality, setMolality] = useState(1.2); // mol/kg air
  const [tempC, setTempC] = useState(25); // C

  const iMap = { glukosa: 1, nacl: 2, cacl2: 3 };
  const calc = useMemo(() => {
    const i = iMap[solute];
    const kb = 0.512; // air
    const kf = 1.86; // air
    const dTb = kb * molality * i;
    const dTf = kf * molality * i;
    const tb = 100 + dTb;
    const tf = 0 - dTf;
    const piAtm = molality * 0.08206 * (tempC + 273.15) * i;
    return { i, dTb, dTf, tb, tf, piAtm };
  }, [solute, molality, tempC]);

  return (
    <LabShell
      equation={`ΔT_b = K_b·m·i = +${fmt(calc.dTb, 2)}°C · ΔT_f = −${fmt(calc.dTf, 2)}°C · π = ${fmt(calc.piAtm, 1)} atm`}
      onReset={() => {
        setSolute('nacl');
        setMolality(1.2);
        setTempC(25);
      }}
      legend={[
        { label: 'Titik Didih Larutan T_b (°C)', colorVar: '--cv-f2' },
        { label: 'Titik Beku Larutan T_f (°C)', colorVar: '--cv-f1' },
      ]}
      stage={
        <Graph
          view={{ x: [0, 3], y: [-20, 110] }}
          testId="lab-graph-koligatif"
          draw={(g) => {
            g.curve((m: number) => (m < 0 || m > 3 ? NaN : 100 + 0.512 * m * calc.i), g.col('f2'), 2.5);
            g.curve((m: number) => (m < 0 || m > 3 ? NaN : 0 - 1.86 * m * calc.i), g.col('f1'), 2.5);
            g.dot(molality, calc.tb, g.col('f2'), 5);
            g.label(molality, calc.tb, `T_b=${fmt(calc.tb, 2)}°C`, g.col('f2'), 6, -8);
            g.dot(molality, calc.tf, g.col('f1'), 5);
            g.label(molality, calc.tf, `T_f=${fmt(calc.tf, 2)}°C`, g.col('f1'), 6, 12);
          }}
        />
      }
      controls={
        <>
          <Segmented
            value={solute}
            onChange={setSolute}
            options={[
              { value: 'glukosa', label: 'Glukosa (i=1)' },
              { value: 'nacl', label: 'NaCl (i=2)' },
              { value: 'cacl2', label: 'CaCl₂ (i=3)' },
            ]}
          />
          <Slider id="molal" label="Molalitas m" value={molality} min={0.1} max={3.0} step={0.1} unit="mol/kg" onChange={setMolality} />
          <Slider id="tc" label="Suhu T (Osmosis)" value={tempC} min={0} max={80} step={5} unit="°C" onChange={setTempC} />
        </>
      }
      readouts={[
        { label: 'Faktor van ’t Hoff (i)', value: String(calc.i) },
        { label: 'Titik Didih Larutan', value: `${fmt(calc.tb, 2)} °C`, tone: 'warning' },
        { label: 'Titik Beku Larutan', value: `${fmt(calc.tf, 2)} °C`, tone: 'accent' },
        { label: 'Tekanan Osmotik π', value: `${fmt(calc.piAtm, 2)} atm`, tone: 'success' },
      ]}
    />
  );
}

// ============================================================================
// 17. KIMIA: Persamaan Arrhenius, Energi Aktivasi & Katalis
// ============================================================================
export function HukumLajuArrhenius() {
  const [eaKj, setEaKj] = useState(55); // kJ/mol
  const [tempC, setTempC] = useState(35); // C
  const [catalyst, setCatalyst] = useState(false);

  const calc = useMemo(() => {
    const R = 8.3145;
    const A = 1e8; // s^-1
    const effEa = catalyst ? eaKj * 0.72 : eaKj;
    const T = tempC + 273.15;
    const k = A * Math.exp((-effEa * 1000) / (R * T));
    const kBase = A * Math.exp((-eaKj * 1000) / (R * (25 + 273.15)));
    const speedup = k / Math.max(1e-20, kBase);
    return { effEa, T, k, speedup };
  }, [eaKj, tempC, catalyst]);

  return (
    <LabShell
      equation={`k = A·exp(−Eₐ/(RT)) · Eₐ,efektif = ${fmt(calc.effEa, 1)} kJ/mol · T = ${fmt(calc.T, 1)} K`}
      onReset={() => {
        setEaKj(55);
        setTempC(35);
        setCatalyst(false);
      }}
      legend={[
        { label: 'Plot Arrhenius ln(k) terhadap 1000/T [K⁻¹]', colorVar: '--cv-f1' },
      ]}
      stage={
        <Graph
          view={{ x: [2.4, 3.6], y: [-15, 5] }}
          testId="lab-graph-arrhenius"
          draw={(g) => {
            g.curve((invT1000: number) => {
              if (invT1000 < 2.4 || invT1000 > 3.6) return NaN;
              const T = 1000 / invT1000;
              return Math.log(1e8) - (calc.effEa * 1000) / (8.3145 * T);
            }, g.col('f1'), 2.6);
            const ptX = 1000 / calc.T;
            const ptY = Math.log(calc.k);
            g.dot(ptX, ptY, g.col('f2'), 5.5);
            g.label(ptX, ptY, `T=${tempC}°C`, g.col('f2'), 6, -8);
          }}
        />
      }
      controls={
        <>
          <Slider id="ea" label="Energi Aktivasi Eₐ" value={eaKj} min={25} max={90} step={2} unit="kJ/mol" onChange={setEaKj} />
          <Slider id="tc" label="Suhu Reaksi T" value={tempC} min={10} max={130} step={5} unit="°C" onChange={setTempC} />
          <Segmented
            value={catalyst ? 'on' : 'off'}
            onChange={(v) => setCatalyst(v === 'on')}
            options={[
              { value: 'off', label: 'Tanpa Katalis' },
              { value: 'on', label: 'Dengan Katalis (−28% Eₐ)' },
            ]}
          />
        </>
      }
      readouts={[
        { label: 'Eₐ Efektif', value: `${fmt(calc.effEa, 1)} kJ/mol`, tone: catalyst ? 'success' : 'default' },
        { label: 'Konstanta Laju k', value: `${calc.k.toExponential(2)} s⁻¹`, tone: 'accent' },
        { label: 'Percepatan vs 25°C', value: `${fmt(calc.speedup, 1)} × lebih cepat`, tone: 'warning' },
        { label: 'Gradien (−Eₐ/R)', value: `${fmt((-calc.effEa * 1000) / 8.3145, 0)} K` },
      ]}
    />
  );
}

// ============================================================================
// 18. FISIKA: Induksi Elektromagnetik Faraday & Transformator
// ============================================================================
export function InduksiFaradayTransformator() {
  const [nPrimary, setNPrimary] = useState(400); // lilitan primer
  const [nSecondary, setNSecondary] = useState(100); // lilitan sekunder
  const [vPrimary, setVPrimary] = useState(220); // V_rms primer
  const [rLoad, setRLoad] = useState(22); // beban sekunder Ohm

  const res = useMemo(() => {
    const ratio = nSecondary / nPrimary;
    const vSecondary = vPrimary * ratio;
    const iSecondary = vSecondary / rLoad;
    const iPrimary = iSecondary * ratio;
    const power = vSecondary * iSecondary;
    const type = nSecondary > nPrimary ? 'Step-Up (Penaik Tegangan)' : nSecondary < nPrimary ? 'Step-Down (Penurun Tegangan)' : 'Isolasi (1:1)';
    return { ratio, vSecondary, iSecondary, iPrimary, power, type };
  }, [nPrimary, nSecondary, vPrimary, rLoad]);

  return (
    <LabShell
      equation={`V_s / V_p = N_s / N_p = ${fmt(res.ratio, 2)} · V_s = ${fmt(res.vSecondary, 1)} V · I_s = ${fmt(res.iSecondary, 2)} A`}
      onReset={() => {
        setNPrimary(400);
        setNSecondary(100);
        setVPrimary(220);
        setRLoad(22);
      }}
      legend={[
        { label: 'Tegangan Primer v_p(t)', colorVar: '--cv-f1' },
        { label: 'Tegangan Sekunder v_s(t)', colorVar: '--cv-f3' },
      ]}
      stage={
        <Graph
          view={{ x: [0, 40], y: [-350, 350] }}
          testId="lab-graph-trafo"
          draw={(g) => {
            g.curve((tMs: number) => (tMs < 0 || tMs > 40 ? NaN : vPrimary * Math.SQRT2 * Math.sin(2 * Math.PI * 0.05 * tMs)), g.col('f1'), 2.2);
            g.curve((tMs: number) => (tMs < 0 || tMs > 40 ? NaN : res.vSecondary * Math.SQRT2 * Math.sin(2 * Math.PI * 0.05 * tMs)), g.col('f3'), 2.5);
          }}
        />
      }
      controls={
        <>
          <Slider id="vp" label="V_primer (RMS)" value={vPrimary} min={24} max={240} step={4} unit="V" onChange={setVPrimary} />
          <Slider id="np" label="Lilitan N_p" value={nPrimary} min={50} max={800} step={25} unit="lilit" onChange={setNPrimary} />
          <Slider id="ns" label="Lilitan N_s" value={nSecondary} min={25} max={800} step={25} unit="lilit" onChange={setNSecondary} />
          <Slider id="rl" label="Beban R_L" value={rLoad} min={5} max={100} step={1} unit="Ω" onChange={setRLoad} />
        </>
      }
      readouts={[
        { label: 'Jenis Transformator', value: res.type, tone: 'warning' },
        { label: 'Tegangan Sekunder V_s', value: `${fmt(res.vSecondary, 1)} V`, tone: 'success' },
        { label: 'Arus Sekunder / Primer', value: `${fmt(res.iSecondary, 2)} A / ${fmt(res.iPrimary, 2)} A`, tone: 'accent' },
        { label: 'Daya Beban P_out', value: `${fmt(res.power, 1)} W` },
      ]}
    />
  );
}

// ============================================================================
// 19. FISIKA: Gravitasi Newton, Kecepatan Lepas & Hukum III Kepler
// ============================================================================
export function GravitasiOrbitKepler() {
  const [altKm, setAltKm] = useState(400); // ketinggian satelit km (ISS ~400 km)
  const [planetMassEarth, setPlanetMassEarth] = useState(1.0); // kelipatan massa Bumi

  const calc = useMemo(() => {
    const Re = 6371e3; // m
    const Me = 5.972e24; // kg
    const G = 6.674e-11;
    const M = planetMassEarth * Me;
    const r = Re + altKm * 1000;
    const gLocal = (G * M) / (r * r);
    const vOrb = Math.sqrt((G * M) / r) / 1000; // km/s
    const vEsc = Math.sqrt((2 * G * M) / r) / 1000; // km/s
    const periodMin = (2 * Math.PI * Math.sqrt((r * r * r) / (G * M))) / 60;
    return { gLocal, vOrb, vEsc, periodMin, rKm: r / 1000 };
  }, [altKm, planetMassEarth]);

  return (
    <LabShell
      equation={`v_orb = √(GM/r) = ${fmt(calc.vOrb, 2)} km/s · v_lepas = √2·v_orb = ${fmt(calc.vEsc, 2)} km/s`}
      onReset={() => {
        setAltKm(400);
        setPlanetMassEarth(1.0);
      }}
      legend={[
        { label: 'Lintasan Orbit Satelit', colorVar: '--cv-f1' },
        { label: 'Planet & Jari-jari r', colorVar: '--cv-tan' },
      ]}
      stage={
        <SimCanvas
          height={310}
          testId="lab-sim-kepler"
          draw={(ctx, w, h, theme) => {
            const cx = w * 0.34;
            const cy = h * 0.5;
            const planetR = 38;
            const orbitR = Math.min(122, planetR + (altKm / 36000) * 80 + 18);

            // Orbit circle
            ctx.save();
            ctx.setLineDash([5, 4]);
            ctx.strokeStyle = theme.f1;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();

            // Planet
            ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
            ctx.strokeStyle = theme.f1;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, planetR, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Satellite & tangent velocity vector
            const sx = cx + orbitR;
            const sy = cy;
            ctx.fillStyle = theme.tan;
            ctx.beginPath();
            ctx.arc(sx, sy, 6, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = theme.f3;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx, sy - 42);
            ctx.stroke();
            ctx.fillStyle = theme.f3;
            ctx.font = 'bold 11px "JetBrains Mono", monospace';
            ctx.fillText('v_orb', sx + 8, sy - 24);

            const rx = w * 0.62;
            ctx.fillStyle = theme.muted;
            ctx.fillText('MEKANIKA ORBIT KEPLER', rx, 52);
            ctx.fillStyle = theme.ink;
            ctx.font = 'bold 12px "JetBrains Mono", monospace';
            ctx.fillText(`Jarak r  = ${fmt(calc.rKm, 0)} km`, rx, 84);
            ctx.fillText(`g lokal  = ${fmt(calc.gLocal, 2)} m/s²`, rx, 110);
            ctx.fillStyle = theme.f1;
            ctx.fillText(`v_orbit  = ${fmt(calc.vOrb, 2)} km/s`, rx, 138);
            ctx.fillStyle = theme.tan;
            ctx.fillText(`v_lepas  = ${fmt(calc.vEsc, 2)} km/s`, rx, 164);
            ctx.fillStyle = theme.f3;
            ctx.fillText(`Periode  = ${fmt(calc.periodMin, 1)} mnt`, rx, 190);
          }}
        />
      }
      controls={
        <>
          <Slider id="alt" label="Ketinggian h" value={altKm} min={200} max={36000} step={200} unit="km" onChange={setAltKm} />
          <Slider id="pmass" label="Massa (× M_Bumi)" value={planetMassEarth} min={0.3} max={3.0} step={0.1} unit="M⊕" onChange={setPlanetMassEarth} />
        </>
      }
      readouts={[
        { label: 'Kecepatan Orbit v_orb', value: `${fmt(calc.vOrb, 2)} km/s`, tone: 'accent' },
        { label: 'Kecepatan Lepas v_esc', value: `${fmt(calc.vEsc, 2)} km/s`, tone: 'warning' },
        { label: 'Periode Orbit (Kepler III)', value: `${fmt(calc.periodMin / 60, 2)} jam`, tone: 'success' },
        { label: 'Gravitasi Lokal g(r)', value: `${fmt(calc.gLocal, 2)} m/s²` },
      ]}
    />
  );
}

// ============================================================================
// 20. TEKNIK KIMIA & SISTEM: Kolom Distilasi Biner McCabe–Thiele
// ============================================================================
export function DistilasiMcCabeThiele() {
  const [alpha, setAlpha] = useState(2.6); // volatilitas relatif
  const [refluxR, setRefluxR] = useState(2.2); // rasio refluks L/D
  const [xd, setXd] = useState(0.92); // kemurnian distilat
  const [xb, setXb] = useState(0.08); // sisa bawah

  const stages = useMemo(() => {
    const eq = (x: number) => (alpha * x) / (1 + (alpha - 1) * x);
    const invEq = (y: number) => y / (alpha - (alpha - 1) * y);
    const rectSlope = refluxR / (refluxR + 1);
    const rectIntercept = xd / (refluxR + 1);
    // Approximate feed at xF = 0.50 (q = 1)
    const xq = 0.5;
    const yq = rectSlope * xq + rectIntercept;

    let count = 0;
    let x = xd;
    let y = xd;
    const steps: { x1: number; y1: number; x2: number; y2: number }[] = [];
    while (x > xb && count < 20) {
      const xEq = invEq(y);
      steps.push({ x1: x, y1: y, x2: xEq, y2: y });
      count++;
      if (xEq <= xb) break;
      const yNext =
        xEq >= xq
          ? rectSlope * xEq + rectIntercept
          : xb + ((yq - xb) / (xq - xb)) * (xEq - xb);
      steps.push({ x1: xEq, y1: y, x2: xEq, y2: yNext });
      x = xEq;
      y = yNext;
    }
    return { eq, rectSlope, rectIntercept, xq, yq, count, steps };
  }, [alpha, refluxR, xd, xb]);

  return (
    <LabShell
      equation={`y = αx / [1 + (α−1)x] (α=${fmt(alpha, 1)}) · R = ${fmt(refluxR, 1)} · Stage Teoretis = ${stages.count}`}
      onReset={() => {
        setAlpha(2.6);
        setRefluxR(2.2);
        setXd(0.92);
        setXb(0.08);
      }}
      legend={[
        { label: 'Kurva Kesetimbangan Uap–Cair y*(x)', colorVar: '--cv-f1' },
        { label: 'Garis Operasi Seksi Pengayaan & Pelucutan', colorVar: '--cv-f3' },
        { label: 'Garis Diagonal y = x', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <Graph
          view={{ x: [0, 1], y: [0, 1] }}
          testId="lab-graph-distilasi"
          draw={(g) => {
            g.line(0, 0, 1, 1, g.col('tan'), 1.4, [6, 4]);
            g.curve((x: number) => (x < 0 || x > 1 ? NaN : stages.eq(x)), g.col('f1'), 2.6);
            g.curve((x: number) => {
              if (x < xb || x > xd) return NaN;
              if (x >= stages.xq) return stages.rectSlope * x + stages.rectIntercept;
              return xb + ((stages.yq - xb) / (stages.xq - xb)) * (x - xb);
            }, g.col('f3'), 2.2);
            for (const st of stages.steps) {
              g.line(st.x1, st.y1, st.x2, st.y2, g.col('f2'), 1.5);
            }
            g.dot(xd, xd, g.col('f2'), 5);
            g.label(xd, xd, `x_D=${fmt(xd, 2)}`, g.col('f2'), -64, 14);
            g.dot(xb, xb, g.col('f2'), 5);
            g.label(xb, xb, `x_B=${fmt(xb, 2)}`, g.col('f2'), 6, -8);
          }}
        />
      }
      controls={
        <>
          <Slider id="alp" label="Volatilitas α" value={alpha} min={1.4} max={4.5} step={0.1} onChange={setAlpha} />
          <Slider id="ref" label="Rasio Refluks R" value={refluxR} min={0.8} max={5.0} step={0.1} onChange={setRefluxR} />
          <Slider id="xd" label="Kemurnian x_D" value={xd} min={0.75} max={0.98} step={0.01} onChange={setXd} />
          <Slider id="xb" label="Fraksi Bawah x_B" value={xb} min={0.02} max={0.25} step={0.01} onChange={setXb} />
        </>
      }
      readouts={[
        { label: 'Jumlah Stage Teoretis', value: `${stages.count} stage`, tone: 'accent' },
        { label: 'Slope Garis Pengayaan', value: fmt(stages.rectSlope, 3) },
        { label: 'Titik Potong x_F', value: '0,50 (cair jenuh)' },
        { label: 'Kemurnian Distilat', value: `${fmt(xd * 100, 1)} %`, tone: 'success' },
      ]}
    />
  );
}
