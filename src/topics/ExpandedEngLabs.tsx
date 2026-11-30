import React, { useMemo, useState } from 'react';
import Graph from '../components/Graph';
import SimCanvas from '../components/SimCanvas';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import { fmt } from '../lib/graph';

// ============================================================================
// 1. MEKANIKA TEKNIK: Sentroid, Momen Inersia & Sumbu Sejajar (Profil-T)
// ============================================================================
export function MomenInersiaSentroid() {
  const [bf, setBf] = useState(180); // lebar flens mm
  const [tf, setTf] = useState(25); // tebal flens mm
  const [hw, setHw] = useState(140); // tinggi web mm
  const [tw, setTw] = useState(20); // tebal web mm

  const calc = useMemo(() => {
    const A1 = tw * hw;
    const y1 = hw / 2;
    const A2 = bf * tf;
    const y2 = hw + tf / 2;
    const Atot = A1 + A2;
    const yBar = (A1 * y1 + A2 * y2) / Atot;

    const I1 = (tw * Math.pow(hw, 3)) / 12 + A1 * Math.pow(y1 - yBar, 2);
    const I2 = (bf * Math.pow(tf, 3)) / 12 + A2 * Math.pow(y2 - yBar, 2);
    const Ix = I1 + I2; // mm^4
    const rx = Math.sqrt(Ix / Atot);
    const SxTop = Ix / (hw + tf - yBar);
    const SxBot = Ix / yBar;

    return { Atot, yBar, Ix, rx, SxTop, SxBot };
  }, [bf, tf, hw, tw]);

  return (
    <LabShell
      equation={`Iₓ = Σ(Ī + A·d²) = ${fmt(calc.Ix / 1e6, 2)}×10⁶ mm⁴ · ȳ = ${fmt(calc.yBar, 1)} mm`}
      onReset={() => {
        setBf(180);
        setTf(25);
        setHw(140);
        setTw(20);
      }}
      legend={[
        { label: 'Penampang Profil-T (Flens + Web)', colorVar: '--cv-f1' },
        { label: 'Garis Sumbu Netral / Sentroid ȳ', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <SimCanvas
          height={330}
          testId="lab-sim-sentroid"
          draw={(ctx, w, h, theme) => {
            const totalH = hw + tf;
            const scale = Math.min((h - 76) / totalH, (w * 0.45) / Math.max(bf, 120));
            const cx = w * 0.34;
            const botY = h - 38;

            const webW = tw * scale;
            const webH = hw * scale;
            const flW = bf * scale;
            const flH = tf * scale;

            // Web
            ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
            ctx.strokeStyle = theme.f1;
            ctx.lineWidth = 2;
            ctx.fillRect(cx - webW / 2, botY - webH, webW, webH);
            ctx.strokeRect(cx - webW / 2, botY - webH, webW, webH);

            // Flange
            ctx.fillStyle = 'rgba(251, 146, 60, 0.22)';
            ctx.strokeStyle = theme.f2;
            ctx.fillRect(cx - flW / 2, botY - webH - flH, flW, flH);
            ctx.strokeRect(cx - flW / 2, botY - webH - flH, flW, flH);

            // Centroid line
            const cyBar = botY - calc.yBar * scale;
            ctx.save();
            ctx.setLineDash([6, 4]);
            ctx.strokeStyle = theme.tan;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cx - flW * 0.72, cyBar);
            ctx.lineTo(cx + flW * 0.72, cyBar);
            ctx.stroke();
            ctx.restore();

            ctx.fillStyle = theme.tan;
            ctx.beginPath();
            ctx.arc(cx, cyBar, 5, 0, Math.PI * 2);
            ctx.fill();

            ctx.font = 'bold 11px "JetBrains Mono", monospace';
            ctx.fillText(`ȳ = ${fmt(calc.yBar, 1)} mm`, cx + flW * 0.56 + 10, cyBar + 4);

            // Right readout summary
            const rx = w * 0.62;
            ctx.fillStyle = theme.muted;
            ctx.font = '11px "JetBrains Mono", monospace';
            ctx.fillText('TEOREMA SUMBU SEJAJAR', rx, 48);
            ctx.fillStyle = theme.ink;
            ctx.font = 'bold 13px "JetBrains Mono", monospace';
            ctx.fillText(`Luas Total A  = ${fmt(calc.Atot, 0)} mm²`, rx, 82);
            ctx.fillText(`Iₓ (×10⁶)     = ${fmt(calc.Ix / 1e6, 2)} mm⁴`, rx, 108);
            ctx.fillText(`Radius Girasi = ${fmt(calc.rx, 1)} mm`, rx, 134);
            ctx.fillStyle = theme.f1;
            ctx.fillText(`S_atas        = ${fmt(calc.SxTop / 1e3, 1)} cm³`, rx, 166);
            ctx.fillStyle = theme.f3;
            ctx.fillText(`S_bawah       = ${fmt(calc.SxBot / 1e3, 1)} cm³`, rx, 190);
          }}
        />
      }
      controls={
        <>
          <Slider id="bf" label="Lebar Flens b_f" value={bf} min={80} max={260} step={5} unit="mm" onChange={setBf} />
          <Slider id="tf" label="Tebal Flens t_f" value={tf} min={10} max={45} step={1} unit="mm" onChange={setTf} />
          <Slider id="hw" label="Tinggi Web h_w" value={hw} min={60} max={240} step={5} unit="mm" onChange={setHw} />
          <Slider id="tw" label="Tebal Web t_w" value={tw} min={8} max={40} step={1} unit="mm" onChange={setTw} />
        </>
      }
      readouts={[
        { label: 'Luas Penampang A', value: `${fmt(calc.Atot / 100, 1)} cm²`, tone: 'accent' },
        { label: 'Sentroid ȳ (dari bawah)', value: `${fmt(calc.yBar, 1)} mm`, tone: 'warning' },
        { label: 'Momen Inersia Iₓ', value: `${fmt(calc.Ix / 1e4, 0)} cm⁴`, tone: 'success' },
        { label: 'Modulus Penampang S_min', value: `${fmt(Math.min(calc.SxTop, calc.SxBot) / 1e3, 1)} cm³` },
      ]}
    />
  );
}

// ============================================================================
// 2. MEKANIKA TEKNIK: Bejana Tekan Dinding Tipis & Tegangan Gabungan
// ============================================================================
export function TeganganGabunganBejana() {
  const [pMPa, setPMPa] = useState(2.4); // Tekanan internal MPa
  const [diameter, setDiameter] = useState(800); // mm
  const [tebal, setTebal] = useState(8); // mm
  const [torsiKNm, setTorsiKNm] = useState(18); // kN.m torsi eksternal

  const res = useMemo(() => {
    const r = diameter / 2;
    const ratio = r / tebal;
    const isThinWall = ratio >= 10;
    const sigHoop = (pMPa * r) / tebal; // MPa
    const sigLong = (pMPa * r) / (2 * tebal); // MPa
    // Shear stress from torsion on thin-walled cylinder: tau = T / (2 * pi * r^2 * t)
    const tauTorsion = (torsiKNm * 1e6) / (2 * Math.PI * r * r * tebal);
    const sigAvg = (sigHoop + sigLong) / 2;
    const radiusMohr = Math.hypot((sigHoop - sigLong) / 2, tauTorsion);
    const sig1 = sigAvg + radiusMohr;
    const sig2 = sigAvg - radiusMohr;
    const sigVM = Math.sqrt(sig1 * sig1 - sig1 * sig2 + sig2 * sig2);
    const sfBaja250 = 250 / Math.max(0.1, sigVM);

    return { ratio, isThinWall, sigHoop, sigLong, tauTorsion, sig1, sig2, sigVM, sfBaja250 };
  }, [pMPa, diameter, tebal, torsiKNm]);

  return (
    <LabShell
      equation={`σ_θ = Pr/t = ${fmt(res.sigHoop, 1)} MPa · σ_z = Pr/(2t) = ${fmt(res.sigLong, 1)} MPa`}
      onReset={() => {
        setPMPa(2.4);
        setDiameter(800);
        setTebal(8);
        setTorsiKNm(18);
      }}
      legend={[
        { label: 'Tegangan Keliling (Hoop σ_θ)', colorVar: '--cv-f1' },
        { label: 'Tegangan Aksial (Longitudinal σ_z)', colorVar: '--cv-f3' },
        { label: 'Tegangan Ekivalen von Mises σ_v', colorVar: '--cv-tan' },
      ]}
      stage={
        <SimCanvas
          height={330}
          testId="lab-sim-bejana"
          draw={(ctx, w, h, theme) => {
            const cx = w * 0.28;
            const cy = h * 0.52;
            const rPx = 72;

            // Cylindrical vessel cross-section
            ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
            ctx.strokeStyle = theme.f1;
            ctx.lineWidth = Math.max(3, Math.min(14, tebal * 0.65));
            ctx.beginPath();
            ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Internal pressure radial arrows
            ctx.strokeStyle = theme.f2;
            ctx.lineWidth = 2;
            for (let a = 0; a < 8; a++) {
              const ang = (a * Math.PI) / 4;
              const x1 = cx + Math.cos(ang) * 20;
              const y1 = cy + Math.sin(ang) * 20;
              const x2 = cx + Math.cos(ang) * (rPx - 12);
              const y2 = cy + Math.sin(ang) * (rPx - 12);
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
              ctx.stroke();
            }

            ctx.fillStyle = theme.ink;
            ctx.font = 'bold 12px "JetBrains Mono", monospace';
            ctx.fillText(`P = ${fmt(pMPa, 1)} MPa`, cx - 38, cy + 4);
            ctx.fillStyle = res.isThinWall ? theme.success : theme.tan;
            ctx.font = '11px "JetBrains Mono", monospace';
            ctx.fillText(`r/t = ${fmt(res.ratio, 1)} (${res.isThinWall ? 'Dinding Tipis ≥ 10' : 'Tebal < 10'})`, cx - 72, h - 20);

            // Stress bars
            const rx = w * 0.56;
            const maxBar = Math.max(280, res.sigVM * 1.15);
            const barW = w * 0.36;
            const bars = [
              { label: 'σ_hoop (Pr/t)', val: res.sigHoop, color: theme.f1 },
              { label: 'σ_long (Pr/2t)', val: res.sigLong, color: theme.f3 },
              { label: 'τ_puntir', val: res.tauTorsion, color: theme.f2 },
              { label: 'σ_vonMises', val: res.sigVM, color: theme.tan },
            ];
            bars.forEach((b, i) => {
              const y = 55 + i * 62;
              ctx.fillStyle = theme.muted;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText(`${b.label}: ${fmt(b.val, 1)} MPa`, rx, y);
              ctx.fillStyle = theme.grid;
              ctx.fillRect(rx, y + 8, barW, 14);
              ctx.fillStyle = b.color;
              ctx.fillRect(rx, y + 8, Math.min(barW, (b.val / maxBar) * barW), 14);
            });
          }}
        />
      }
      controls={
        <>
          <Slider id="pres" label="Tekanan P" value={pMPa} min={0.4} max={6.0} step={0.1} unit="MPa" onChange={setPMPa} />
          <Slider id="diam" label="Diameter D" value={diameter} min={300} max={1500} step={20} unit="mm" onChange={setDiameter} />
          <Slider id="tebal" label="Tebal Dinding t" value={tebal} min={3} max={30} step={0.5} unit="mm" onChange={setTebal} />
          <Slider id="torsi" label="Torsi Luar T" value={torsiKNm} min={0} max={60} step={1} unit="kN·m" onChange={setTorsiKNm} />
        </>
      }
      readouts={[
        { label: 'Tegangan Hoop σ_θ', value: `${fmt(res.sigHoop, 1)} MPa`, tone: 'accent' },
        { label: 'Tegangan Aksial σ_z', value: `${fmt(res.sigLong, 1)} MPa`, tone: 'success' },
        { label: 'Tegangan von Mises σ_v', value: `${fmt(res.sigVM, 1)} MPa`, tone: 'warning' },
        { label: 'Faktor Keamanan (σ_y 250)', value: `${fmt(res.sfBaja250, 2)} ×`, tone: res.sfBaja250 >= 1.5 ? 'success' : 'danger' },
      ]}
    />
  );
}

// ============================================================================
// 3. TEKNIK MESIN: Getaran Mekanis 1-DOF, Redaman & Transmisibilitas
// ============================================================================
export function GetaranMekanisMesin() {
  const [mass, setMass] = useState(40); // kg
  const [stiffness, setStiffness] = useState(16); // kN/m
  const [zeta, setZeta] = useState(0.2); // damping ratio
  const [omegaRatio, setOmegaRatio] = useState(0.85); // r = w / wn

  const calc = useMemo(() => {
    const k = stiffness * 1000;
    const wn = Math.sqrt(k / mass);
    const fn = wn / (2 * Math.PI);
    const wd = wn * Math.sqrt(Math.max(0, 1 - zeta * zeta));
    const num = 1 + Math.pow(2 * zeta * omegaRatio, 2);
    const den = Math.pow(1 - omegaRatio * omegaRatio, 2) + Math.pow(2 * zeta * omegaRatio, 2);
    const tr = Math.sqrt(num / Math.max(1e-6, den));
    const isolatedPct = (1 - tr) * 100;
    return { wn, fn, wd, tr, isolatedPct };
  }, [mass, stiffness, zeta, omegaRatio]);

  const evalTR = (r: number) => {
    if (r < 0 || r > 3.2) return NaN;
    const num = 1 + Math.pow(2 * zeta * r, 2);
    const den = Math.pow(1 - r * r, 2) + Math.pow(2 * zeta * r, 2);
    return Math.sqrt(num / Math.max(1e-4, den));
  };

  return (
    <LabShell
      equation={`fₙ = ${fmt(calc.fn, 2)} Hz · r = ω/ωₙ = ${fmt(omegaRatio, 2)} · TR = ${fmt(calc.tr, 2)}`}
      onReset={() => {
        setMass(40);
        setStiffness(16);
        setZeta(0.2);
        setOmegaRatio(0.85);
      }}
      legend={[
        { label: 'Kurva Transmisibilitas TR(r)', colorVar: '--cv-f1' },
        { label: 'Batas Isolasi TR = 1 (r = √2)', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <Graph
          view={{ x: [0, 3.2], y: [0, 5] }}
          testId="lab-graph-getaran"
          draw={(g) => {
            g.line(0, 1, 3.2, 1, g.col('tan'), 1.6, [6, 4]);
            g.curve(evalTR, g.col('f1'), 2.6);
            g.dot(Math.SQRT2, 1, g.col('tan'), 5);
            g.label(Math.SQRT2, 1, 'r = √2', g.col('tan'), 6, -8);
            const yOp = Math.min(4.8, calc.tr);
            g.dot(omegaRatio, yOp, g.col('f2'), 5.5);
            g.label(omegaRatio, yOp, `Operasi (${fmt(omegaRatio, 2)}, ${fmt(calc.tr, 2)})`, g.col('f2'), 6, -8);
          }}
        />
      }
      controls={
        <>
          <Slider id="mass" label="Massa Mesin m" value={mass} min={10} max={200} step={5} unit="kg" onChange={setMass} />
          <Slider id="k" label="Kekakuan k" value={stiffness} min={2} max={60} step={1} unit="kN/m" onChange={setStiffness} />
          <Slider id="zeta" label="Redaman ζ" value={zeta} min={0.05} max={1.0} step={0.02} onChange={setZeta} />
          <Slider id="rratio" label="Rasio ω/ωₙ" value={omegaRatio} min={0.2} max={3.0} step={0.05} onChange={setOmegaRatio} />
        </>
      }
      readouts={[
        { label: 'Frekuensi Alami fₙ', value: `${fmt(calc.fn, 2)} Hz`, tone: 'accent' },
        { label: 'Frekuensi Teredam ω_d', value: `${fmt(calc.wd, 1)} rad/s` },
        { label: 'Transmisibilitas TR', value: `${fmt(calc.tr, 2)} ×`, tone: calc.tr < 1 ? 'success' : 'danger' },
        { label: 'Status Isolasi', value: calc.tr < 1 ? `Teredam ${fmt(calc.isolatedPct, 0)}%` : 'Resonansi / Amplifikasi', tone: calc.tr < 1 ? 'success' : 'warning' },
      ]}
    />
  );
}

// ============================================================================
// 4. TEKNIK MESIN: Perpindahan Panas Sirip Pendingin (Heat Sink Fin)
// ============================================================================
export function KonduksiSiripPendingin() {
  const [mat, setMat] = useState<'al' | 'cu' | 'steel'>('al');
  const [lengthMm, setLengthMm] = useState(40); // panjang sirip mm
  const [thickMm, setThickMm] = useState(3); // tebal sirip mm
  const [hConv, setHConv] = useState(45); // W/(m2.K)
  const [deltaT, setDeltaT] = useState(50); // T_base - T_inf (K)

  const kMap = { al: 205, cu: 398, steel: 45 };
  const fin = useMemo(() => {
    const k = kMap[mat];
    const L = lengthMm / 1000;
    const t = thickMm / 1000;
    const W = 0.05; // lebar sirip 50 mm per batang
    const P = 2 * (W + t);
    const Ac = W * t;
    const m = Math.sqrt((hConv * P) / (k * Ac));
    const mL = m * L;
    const eta = Math.tanh(mL) / Math.max(1e-6, mL);
    const qIdeal = hConv * (P * L) * deltaT;
    const qFin = eta * qIdeal;
    return { k, m, L, eta, qFin };
  }, [mat, lengthMm, thickMm, hConv, deltaT]);

  return (
    <LabShell
      equation={`m = √(hP/kA_c) = ${fmt(fin.m, 1)} m⁻¹ · η_f = tanh(mL)/(mL) = ${fmt(fin.eta * 100, 1)}%`}
      onReset={() => {
        setMat('al');
        setLengthMm(40);
        setThickMm(3);
        setHConv(45);
        setDeltaT(50);
      }}
      legend={[
        { label: 'Distribusi Suhu Sepanjang Sirip θ(x)/θ_b', colorVar: '--cv-f1' },
      ]}
      stage={
        <Graph
          view={{ x: [0, 1], y: [0, 1.1] }}
          testId="lab-graph-fin"
          draw={(g) => {
            g.curve((u: number) => {
              if (u < 0 || u > 1) return NaN;
              const mL = fin.m * fin.L;
              return Math.cosh(mL * (1 - u)) / Math.cosh(mL);
            }, g.col('f1'), 2.8);
            const tipY = 1 / Math.cosh(fin.m * fin.L);
            g.dot(0, 1, g.col('f2'), 5);
            g.label(0, 1, 'Pangkal Sirip (θ_b)', g.col('f2'), 6, -8);
            g.dot(1, tipY, g.col('tan'), 5);
            g.label(1, tipY, 'Ujung Sirip (x=L)', g.col('tan'), -96, -8);
          }}
        />
      }
      controls={
        <>
          <Segmented
            value={mat}
            onChange={setMat}
            options={[
              { value: 'al', label: 'Aluminium (205)' },
              { value: 'cu', label: 'Tembaga (398)' },
              { value: 'steel', label: 'Baja Karbon (45)' },
            ]}
          />
          <Slider id="len" label="Panjang L" value={lengthMm} min={10} max={100} step={2} unit="mm" onChange={setLengthMm} />
          <Slider id="thk" label="Tebal Sirip t" value={thickMm} min={1} max={10} step={0.5} unit="mm" onChange={setThickMm} />
          <Slider id="h" label="Konveksi h" value={hConv} min={10} max={150} step={5} unit="W/m²K" onChange={setHConv} />
          <Slider id="dt" label="Beda Suhu ΔT" value={deltaT} min={15} max={100} step={5} unit="K" onChange={setDeltaT} />
        </>
      }
      readouts={[
        { label: 'Efisiensi Sirip η_f', value: `${fmt(fin.eta * 100, 1)} %`, tone: fin.eta > 0.7 ? 'success' : 'warning' },
        { label: 'Kalor per Sirip (50mm)', value: `${fmt(fin.qFin, 2)} W`, tone: 'accent' },
        { label: 'Parameter Sirip m·L', value: fmt(fin.m * fin.L, 2) },
        { label: 'Konduktivitas k', value: `${fin.k} W/(m·K)` },
      ]}
    />
  );
}

// ============================================================================
// 5. TEKNIK MESIN: Elemen Mesin (Umur Bantalan L10 & Torsi Baut)
// ============================================================================
export function ElemenMesinBautPegas() {
  const [bearingType, setBearingType] = useState<'ball' | 'roller'>('ball');
  const [dynCap, setDynCap] = useState(32); // C dalam kN
  const [loadP, setLoadP] = useState(6.5); // P dalam kN
  const [rpm, setRpm] = useState(1450); // RPM poros
  const [boltD, setBoltD] = useState(16); // Baut M16 (mm)
  const [preloadKN, setPreloadKN] = useState(45); // Gaya pratarik baut kN

  const res = useMemo(() => {
    const exp = bearingType === 'ball' ? 3 : 10 / 3;
    const l10RevMil = Math.pow(dynCap / Math.max(0.5, loadP), exp);
    const l10Hours = (l10RevMil * 1e6) / (60 * Math.max(10, rpm));
    // Torsi pengencangan baut T = K * d * Fi (K = 0.20 dry/lightly oiled)
    const torqueNm = 0.2 * (boltD / 1000) * (preloadKN * 1000);
    return { exp, l10RevMil, l10Hours, torqueNm };
  }, [bearingType, dynCap, loadP, rpm, boltD, preloadKN]);

  return (
    <LabShell
      equation={`L₁₀ = (C/P)^p = ${fmt(res.l10RevMil, 1)} juta putaran · T_baut = K·d·Fᵢ = ${fmt(res.torqueNm, 1)} N·m`}
      onReset={() => {
        setBearingType('ball');
        setDynCap(32);
        setLoadP(6.5);
        setRpm(1450);
        setBoltD(16);
        setPreloadKN(45);
      }}
      legend={[
        { label: 'Kurva Umur Bantalan L₁₀(P)', colorVar: '--cv-f1' },
      ]}
      stage={
        <Graph
          view={{ x: [2, 16], y: [0, 40000] }}
          testId="lab-graph-elemen-mesin"
          draw={(g) => {
            g.curve((p: number) => {
              if (p < 2 || p > 16) return NaN;
              const mil = Math.pow(dynCap / p, res.exp);
              return Math.min(45000, (mil * 1e6) / (60 * rpm));
            }, g.col('f1'), 2.6);
            const yPt = Math.min(39000, res.l10Hours);
            g.dot(loadP, yPt, g.col('f2'), 5.5);
            g.label(loadP, yPt, `Kerja (${fmt(loadP, 1)} kN, ${fmt(res.l10Hours, 0)} jam)`, g.col('f2'), 8, -8);
          }}
        />
      }
      controls={
        <>
          <Segmented
            value={bearingType}
            onChange={setBearingType}
            options={[
              { value: 'ball', label: 'Ball Bearing (p=3)' },
              { value: 'roller', label: 'Roller Bearing (p=10/3)' },
            ]}
          />
          <Slider id="c" label="Kapasitas C" value={dynCap} min={10} max={80} step={2} unit="kN" onChange={setDynCap} />
          <Slider id="p" label="Beban Ekiv. P" value={loadP} min={2} max={15} step={0.5} unit="kN" onChange={setLoadP} />
          <Slider id="rpm" label="Putaran n" value={rpm} min={300} max={3000} step={50} unit="RPM" onChange={setRpm} />
          <Slider id="bd" label="Diameter Baut" value={boltD} min={8} max={30} step={2} unit="mm" onChange={setBoltD} />
          <Slider id="fi" label="Pratarik Baut" value={preloadKN} min={10} max={120} step={5} unit="kN" onChange={setPreloadKN} />
        </>
      }
      readouts={[
        { label: 'Umur L₁₀ (Juta Putaran)', value: `${fmt(res.l10RevMil, 1)} M-rev`, tone: 'accent' },
        { label: 'Umur Operasi L₁₀h', value: `${fmt(res.l10Hours, 0)} jam`, tone: res.l10Hours >= 10000 ? 'success' : 'warning' },
        { label: 'Torsi Kunci Momen (K=0,2)', value: `${fmt(res.torqueNm, 1)} N·m`, tone: 'accent' },
        { label: 'Pangkat Umur Bantalan', value: bearingType === 'ball' ? 'p = 3,00' : 'p = 3,33' },
      ]}
    />
  );
}

// ============================================================================
// 6. TEKNIK INDUSTRI: Perencanaan MRP, Safety Stock, ROP & Kanban
// ============================================================================
export function PerencanaanAgregatMrp() {
  const [demandDay, setDemandDay] = useState(120); // unit/hari
  const [leadDays, setLeadDays] = useState(4); // hari
  const [sigmaDay, setSigmaDay] = useState(18); // std dev permintaan harian
  const [serviceLvl, setServiceLvl] = useState<'95' | '99'>('95');
  const [capContainer, setCapContainer] = useState(50); // kapasitas 1 kontainer Kanban

  const calc = useMemo(() => {
    const z = serviceLvl === '99' ? 2.33 : 1.645;
    const safetyStock = Math.ceil(z * sigmaDay * Math.sqrt(leadDays));
    const rop = demandDay * leadDays + safetyStock;
    const alpha = 0.15; // faktor pengaman kanban 15%
    const kanbanCards = Math.ceil((demandDay * leadDays * (1 + alpha)) / capContainer);
    return { z, safetyStock, rop, kanbanCards };
  }, [demandDay, leadDays, sigmaDay, serviceLvl, capContainer]);

  return (
    <LabShell
      equation={`ROP = d·L + SS = ${calc.rop} unit · Kartu Kanban N = ⌈d·L(1+α)/C⌉ = ${calc.kanbanCards} kartu`}
      onReset={() => {
        setDemandDay(120);
        setLeadDays(4);
        setSigmaDay(18);
        setServiceLvl('95');
        setCapContainer(50);
      }}
      legend={[
        { label: 'Stok Persediaan Siklus & Lead Time', colorVar: '--cv-f1' },
        { label: 'Safety Stock (SS)', colorVar: '--cv-f2', dashed: true },
        { label: 'Titik Reorder Point (ROP)', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <SimCanvas
          height={320}
          testId="lab-sim-mrp"
          draw={(ctx, w, h, theme) => {
            const left = 52;
            const right = w - 28;
            const top = 34;
            const bot = h - 42;
            const spanW = right - left;
            const maxInv = demandDay * 10 + calc.safetyStock;

            // Sawtooth inventory curve across 20 days
            ctx.strokeStyle = theme.axis;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(left, top);
            ctx.lineTo(left, bot);
            ctx.lineTo(right, bot);
            ctx.stroke();

            const yVal = (q: number) => bot - (q / maxInv) * (bot - top);

            // Safety stock band
            const ySS = yVal(calc.safetyStock);
            ctx.fillStyle = 'rgba(251, 146, 60, 0.14)';
            ctx.fillRect(left, ySS, spanW, bot - ySS);
            ctx.save();
            ctx.setLineDash([5, 4]);
            ctx.strokeStyle = theme.f2;
            ctx.beginPath();
            ctx.moveTo(left, ySS);
            ctx.lineTo(right, ySS);
            ctx.stroke();

            // ROP line
            const yROP = yVal(calc.rop);
            ctx.strokeStyle = theme.tan;
            ctx.beginPath();
            ctx.moveTo(left, yROP);
            ctx.lineTo(right, yROP);
            ctx.stroke();
            ctx.restore();

            // Sawtooth cycles (order cycle 10 days)
            ctx.strokeStyle = theme.f1;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (let c = 0; c < 2; c++) {
              const x0 = left + c * (spanW / 2);
              const x1 = left + (c + 1) * (spanW / 2);
              ctx.moveTo(x0, yVal(maxInv));
              ctx.lineTo(x1, ySS);
              if (c < 1) ctx.lineTo(x1, yVal(maxInv));
            }
            ctx.stroke();

            ctx.fillStyle = theme.tan;
            ctx.font = 'bold 11px "JetBrains Mono", monospace';
            ctx.fillText(`ROP = ${calc.rop}`, left + 8, yROP - 6);
            ctx.fillStyle = theme.f2;
            ctx.fillText(`SS = ${calc.safetyStock}`, left + 8, ySS - 6);
            ctx.fillStyle = theme.muted;
            ctx.fillText(`Waktu Tunggu L = ${leadDays} hari · Tingkat Layanan ${serviceLvl}%`, left + 8, bot + 22);
          }}
        />
      }
      controls={
        <>
          <Segmented
            value={serviceLvl}
            onChange={setServiceLvl}
            options={[
              { value: '95', label: 'Service Level 95% (z=1,65)' },
              { value: '99', label: 'Service Level 99% (z=2,33)' },
            ]}
          />
          <Slider id="dem" label="Demand/hari d" value={demandDay} min={40} max={300} step={10} unit="unit" onChange={setDemandDay} />
          <Slider id="lt" label="Lead Time L" value={leadDays} min={1} max={10} step={1} unit="hari" onChange={setLeadDays} />
          <Slider id="sig" label="Std Dev σ_d" value={sigmaDay} min={5} max={45} step={1} unit="unit" onChange={setSigmaDay} />
          <Slider id="cap" label="Kontainer C" value={capContainer} min={20} max={150} step={5} unit="unit" onChange={setCapContainer} />
        </>
      }
      readouts={[
        { label: 'Safety Stock (SS)', value: `${calc.safetyStock} unit`, tone: 'warning' },
        { label: 'Reorder Point (ROP)', value: `${calc.rop} unit`, tone: 'accent' },
        { label: 'Kebutuhan Selama L', value: `${demandDay * leadDays} unit` },
        { label: 'Jumlah Kartu Kanban', value: `${calc.kanbanCards} kartu`, tone: 'success' },
      ]}
    />
  );
}

// ============================================================================
// 7. TEKNIK INDUSTRI: Ergonomi NIOSH RWL & Waktu Baku Pengukuran Kerja
// ============================================================================
export function ErgonomiBebanNiosh() {
  const [loadKg, setLoadKg] = useState(14); // Berat beban aktual (kg)
  const [hCm, setHCm] = useState(35); // Jarak horizontal tangan ke tulang belakang (cm)
  const [vCm, setVCm] = useState(75); // Tinggi awal beban dari lantai (cm)
  const [angleDeg, setAngleDeg] = useState(30); // Sudut asimetri putar (°)
  const [obsMin, setObsMin] = useState(2.4); // Waktu siklus observasi (menit)

  const res = useMemo(() => {
    const LC = 23; // Load Constant 23 kg
    const HM = Math.min(1, 25 / Math.max(25, hCm));
    const VM = Math.max(0, 1 - 0.003 * Math.abs(vCm - 75));
    const DM = 0.88; // jarak angkat standar ~40 cm
    const AM = Math.max(0, 1 - 0.0032 * angleDeg);
    const FM = 0.91; // frekuensi moderat 1 angkat/menit
    const CM = 0.95; // pegangan cukup baik
    const rwl = LC * HM * VM * DM * AM * FM * CM;
    const li = loadKg / Math.max(0.5, rwl);
    const rating = 1.05; // 105%
    const allowance = li > 1 ? 0.18 : 0.12;
    const normalTime = obsMin * rating;
    const stdTime = normalTime * (1 + allowance);
    return { HM, VM, AM, rwl, li, normalTime, stdTime, allowance };
  }, [loadKg, hCm, vCm, angleDeg, obsMin]);

  const riskStatus = res.li <= 1 ? 'AMAN (LI ≤ 1,0)' : res.li <= 3 ? 'PERHATIAN (1 < LI ≤ 3)' : 'RISIKO CEDERA TINGGI (LI > 3)';

  return (
    <LabShell
      equation={`RWL = 23·HM·VM·DM·AM·FM·CM = ${fmt(res.rwl, 1)} kg · LI = ${fmt(res.li, 2)}`}
      onReset={() => {
        setLoadKg(14);
        setHCm(35);
        setVCm(75);
        setAngleDeg(30);
        setObsMin(2.4);
      }}
      legend={[
        { label: 'Beban Rekomendasi NIOSH (RWL)', colorVar: '--cv-f3' },
        { label: 'Beban Aktual Diangkat', colorVar: '--cv-f2' },
      ]}
      stage={
        <SimCanvas
          height={320}
          testId="lab-sim-ergonomi"
          draw={(ctx, w, h, theme) => {
            const fx = 60;
            const fy = h - 42;
            const scale = 1.6;
            // Floor
            ctx.strokeStyle = theme.axis;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(28, fy);
            ctx.lineTo(w * 0.48, fy);
            ctx.stroke();

            // Worker silhouette
            const bodyX = fx + 24;
            ctx.strokeStyle = theme.ink;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(bodyX, fy);
            ctx.lineTo(bodyX, fy - 125); // spine
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(bodyX, fy - 140, 12, 0, Math.PI * 2);
            ctx.stroke();

            // Load box at (H, V)
            const boxX = bodyX + hCm * scale;
            const boxY = fy - vCm * scale;
            ctx.strokeStyle = theme.f1;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(bodyX, fy - 110);
            ctx.lineTo(boxX, boxY);
            ctx.stroke();

            ctx.fillStyle = res.li <= 1 ? 'rgba(52, 211, 153, 0.25)' : 'rgba(248, 113, 113, 0.25)';
            ctx.strokeStyle = res.li <= 1 ? theme.success : theme.danger;
            ctx.fillRect(boxX - 18, boxY - 18, 36, 36);
            ctx.strokeRect(boxX - 18, boxY - 18, 36, 36);

            ctx.fillStyle = theme.ink;
            ctx.font = 'bold 11px "JetBrains Mono", monospace';
            ctx.fillText(`${loadKg}kg`, boxX - 14, boxY + 4);

            // Right analytics
            const rx = w * 0.54;
            ctx.fillStyle = theme.muted;
            ctx.fillText('ANALISIS ERGONOMI & WAKTU BAKU', rx, 48);
            ctx.fillStyle = res.li <= 1 ? theme.success : res.li <= 3 ? theme.tan : theme.danger;
            ctx.font = 'bold 13px "JetBrains Mono", monospace';
            ctx.fillText(riskStatus, rx, 76);

            ctx.fillStyle = theme.ink;
            ctx.font = '12px "JetBrains Mono", monospace';
            ctx.fillText(`HM = ${fmt(res.HM, 2)} · VM = ${fmt(res.VM, 2)} · AM = ${fmt(res.AM, 2)}`, rx, 110);
            ctx.fillText(`Batas RWL Aman = ${fmt(res.rwl, 1)} kg`, rx, 138);
            ctx.fillText(`Waktu Normal   = ${fmt(res.normalTime, 2)} mnt`, rx, 174);
            ctx.fillStyle = theme.f1;
            ctx.font = 'bold 13px "JetBrains Mono", monospace';
            ctx.fillText(`Waktu Baku W_b = ${fmt(res.stdTime, 2)} mnt/unit`, rx, 200);
          }}
        />
      }
      controls={
        <>
          <Slider id="load" label="Berat Beban" value={loadKg} min={3} max={35} step={1} unit="kg" onChange={setLoadKg} />
          <Slider id="hcm" label="Jarak Horiz. H" value={hCm} min={25} max={65} step={1} unit="cm" onChange={setHCm} />
          <Slider id="vcm" label="Tinggi Vert. V" value={vCm} min={20} max={135} step={5} unit="cm" onChange={setVCm} />
          <Slider id="ang" label="Sudut Putar A" value={angleDeg} min={0} max={90} step={5} unit="°" onChange={setAngleDeg} />
          <Slider id="obs" label="Waktu Siklus" value={obsMin} min={0.5} max={6.0} step={0.1} unit="mnt" onChange={setObsMin} />
        </>
      }
      readouts={[
        { label: 'Batas Angkat RWL', value: `${fmt(res.rwl, 1)} kg`, tone: 'success' },
        { label: 'Lifting Index (LI)', value: fmt(res.li, 2), tone: res.li <= 1 ? 'success' : res.li <= 3 ? 'warning' : 'danger' },
        { label: 'Waktu Baku W_b', value: `${fmt(res.stdTime, 2)} menit`, tone: 'accent' },
        { label: 'Output Standar / Jam', value: `${fmt(60 / res.stdTime, 1)} unit/jam` },
      ]}
    />
  );
}

// ============================================================================
// 8. TEKNIK INDUSTRI: Manajemen Proyek PERT/CPM & Penyeimbangan Lini
// ============================================================================
export function LintasanKritisCpmPert() {
  const [aDur, setADur] = useState(4); // Aktivitas A (Fondasi)
  const [bDur, setBDur] = useState(6); // Jalur Atas B setelah A
  const [cDur, setCDur] = useState(3); // Jalur Bawah C setelah A
  const [pessB, setPessB] = useState(10); // Waktu pesimistis PERT untuk B

  const calc = useMemo(() => {
    // PERT expected for critical candidate B: opt = bDur*0.7, most = bDur, pess = pessB
    const optB = Math.max(1, bDur * 0.65);
    const teB = (optB + 4 * bDur + Math.max(bDur, pessB)) / 6;
    const sigmaB = (Math.max(bDur, pessB) - optB) / 6;
    const pathUpper = aDur + teB;
    const pathLower = aDur + cDur;
    const finish = Math.max(pathUpper, pathLower);
    const critical = pathUpper >= pathLower ? 'A → B → D' : 'A → C → D';
    const slackC = Math.max(0, finish - pathLower);
    const slackB = Math.max(0, finish - pathUpper);
    return { teB, sigmaB, pathUpper, pathLower, finish, critical, slackC, slackB };
  }, [aDur, bDur, cDur, pessB]);

  return (
    <LabShell
      equation={`tₑ(B) = (a+4m+b)/6 = ${fmt(calc.teB, 1)} mg · Jalur Kritis: ${calc.critical} (${fmt(calc.finish, 1)} mg)`}
      onReset={() => {
        setADur(4);
        setBDur(6);
        setCDur(3);
        setPessB(10);
      }}
      legend={[
        { label: 'Jalur Kritis (Slack = 0)', colorVar: '--cv-f2' },
        { label: 'Jalur Non-Kritis (Memiliki Slack)', colorVar: '--cv-f1' },
      ]}
      stage={
        <SimCanvas
          height={310}
          testId="lab-sim-cpm"
          draw={(ctx, w, h, theme) => {
            const topIsCrit = calc.pathUpper >= calc.pathLower;
            const xA = 64, yM = h * 0.48;
            const xB = w * 0.44, yTop = h * 0.28, yBot = h * 0.68;
            const xEnd = w * 0.72;

            // Edges
            const drawEdge = (x1: number, y1: number, x2: number, y2: number, crit: boolean, lbl: string) => {
              ctx.strokeStyle = crit ? theme.f2 : theme.f1;
              ctx.lineWidth = crit ? 3.5 : 2;
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
              ctx.stroke();
              ctx.fillStyle = crit ? theme.f2 : theme.muted;
              ctx.font = 'bold 11px "JetBrains Mono", monospace';
              ctx.fillText(lbl, (x1 + x2) / 2 - 20, (y1 + y2) / 2 - 8);
            };

            drawEdge(xA, yM, xB, yTop, topIsCrit, `B: ${fmt(calc.teB, 1)}mg`);
            drawEdge(xA, yM, xB, yBot, !topIsCrit, `C: ${fmt(cDur, 1)}mg`);
            drawEdge(xB, yTop, xEnd, yM, topIsCrit, '0');
            drawEdge(xB, yBot, xEnd, yM, !topIsCrit, `Slack=${fmt(calc.slackC, 1)}`);

            // Nodes
            const nodes = [
              { x: xA, y: yM, t: `A (${aDur}mg)`, crit: true },
              { x: xB, y: yTop, t: 'B', crit: topIsCrit },
              { x: xB, y: yBot, t: 'C', crit: !topIsCrit },
              { x: xEnd, y: yM, t: `End (${fmt(calc.finish, 1)})`, crit: true },
            ];
            nodes.forEach((n) => {
              ctx.fillStyle = theme.bg;
              ctx.strokeStyle = n.crit ? theme.f2 : theme.f1;
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.arc(n.x, n.y, 24, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = theme.ink;
              ctx.font = 'bold 11px "JetBrains Mono", monospace';
              ctx.textAlign = 'center';
              ctx.fillText(n.t, n.x, n.y + 4);
              ctx.textAlign = 'left';
            });
          }}
        />
      }
      controls={
        <>
          <Slider id="adur" label="Durasi A" value={aDur} min={1} max={12} step={1} unit="mg" onChange={setADur} />
          <Slider id="bdur" label="Normal B (m)" value={bDur} min={2} max={15} step={1} unit="mg" onChange={setBDur} />
          <Slider id="pessb" label="Pesimis B (b)" value={pessB} min={4} max={24} step={1} unit="mg" onChange={setPessB} />
          <Slider id="cdur" label="Durasi C" value={cDur} min={1} max={15} step={1} unit="mg" onChange={setCDur} />
        </>
      }
      readouts={[
        { label: 'Durasi Proyek Total', value: `${fmt(calc.finish, 1)} minggu`, tone: 'accent' },
        { label: 'Jalur Kritis', value: calc.critical, tone: 'danger' },
        { label: 'Slack Jalur C / B', value: `${fmt(calc.slackC, 1)} / ${fmt(calc.slackB, 1)} mg`, tone: 'success' },
        { label: 'Std Dev PERT σ(B)', value: `${fmt(calc.sigmaB, 2)} minggu` },
      ]}
    />
  );
}

// ============================================================================
// 9. TEKNIK SIPIL: Hidrolika Saluran Terbuka (Manning) & Aliran Banjir
// ============================================================================
export function HidrologiSaluranManning() {
  const [widthB, setWidthB] = useState(3.0); // lebar saluran m
  const [depthY, setDepthY] = useState(1.4); // kedalaman aliran m
  const [slopeS, setSlopeS] = useState(0.0025); // kemiringan dasar S
  const [manningN, setManningN] = useState(0.015); // kekasaran beton halus

  const res = useMemo(() => {
    const area = widthB * depthY;
    const wettedP = widthB + 2 * depthY;
    const rh = area / wettedP;
    const v = (1 / manningN) * Math.pow(rh, 2 / 3) * Math.sqrt(slopeS);
    const Q = area * v;
    const froude = v / Math.sqrt(9.81 * depthY);
    return { area, wettedP, rh, v, Q, froude };
  }, [widthB, depthY, slopeS, manningN]);

  return (
    <LabShell
      equation={`v = (1/n) R_h^(2/3) S^(1/2) = ${fmt(res.v, 2)} m/s · Q = ${fmt(res.Q, 2)} m³/s`}
      onReset={() => {
        setWidthB(3.0);
        setDepthY(1.4);
        setSlopeS(0.0025);
        setManningN(0.015);
      }}
      legend={[
        { label: 'Penampang Basah Aliran Saluran Persegi', colorVar: '--cv-f1' },
      ]}
      stage={
        <SimCanvas
          height={310}
          testId="lab-sim-manning"
          draw={(ctx, w, h, theme) => {
            const cx = w * 0.34;
            const botY = h - 48;
            const scale = 34;
            const bw = widthB * scale;
            const dh = depthY * scale;
            const wallH = Math.max(dh + 24, 120);

            // Water fill
            ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
            ctx.fillRect(cx - bw / 2, botY - dh, bw, dh);
            ctx.strokeStyle = theme.f1;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cx - bw / 2, botY - dh);
            ctx.lineTo(cx + bw / 2, botY - dh);
            ctx.stroke();

            // Concrete channel U-section
            ctx.strokeStyle = theme.ink;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(cx - bw / 2, botY - wallH);
            ctx.lineTo(cx - bw / 2, botY);
            ctx.lineTo(cx + bw / 2, botY);
            ctx.lineTo(cx + bw / 2, botY - wallH);
            ctx.stroke();

            ctx.fillStyle = theme.ink;
            ctx.font = 'bold 12px "JetBrains Mono", monospace';
            ctx.fillText(`b = ${fmt(widthB, 1)} m`, cx - 28, botY + 22);
            ctx.fillStyle = theme.f1;
            ctx.fillText(`y = ${fmt(depthY, 2)} m`, cx + bw / 2 + 12, botY - dh / 2);

            const rx = w * 0.62;
            ctx.fillStyle = theme.muted;
            ctx.font = '11px "JetBrains Mono", monospace';
            ctx.fillText('HIDROLIKA MANNING', rx, 52);
            ctx.fillStyle = theme.ink;
            ctx.font = 'bold 13px "JetBrains Mono", monospace';
            ctx.fillText(`Debit Q   = ${fmt(res.Q, 2)} m³/s`, rx, 84);
            ctx.fillText(`Kec. v    = ${fmt(res.v, 2)} m/s`, rx, 110);
            ctx.fillText(`Radius Rh = ${fmt(res.rh, 2)} m`, rx, 136);
            ctx.fillStyle = res.froude < 1 ? theme.success : theme.f2;
            ctx.fillText(
              `Fr = ${fmt(res.froude, 2)} (${res.froude < 1 ? 'Subkritis' : 'Superkritis'})`,
              rx,
              168
            );
          }}
        />
      }
      controls={
        <>
          <Slider id="wchan" label="Lebar b" value={widthB} min={1.0} max={8.0} step={0.2} unit="m" onChange={setWidthB} />
          <Slider id="ychan" label="Kedalaman y" value={depthY} min={0.3} max={4.0} step={0.1} unit="m" onChange={setDepthY} />
          <Slider id="slope" label="Kemiringan S" value={slopeS} min={0.0005} max={0.015} step={0.0005} onChange={setSlopeS} formatValue={(v) => v.toFixed(4)} />
          <Slider id="mann" label="Koef. Manning n" value={manningN} min={0.011} max={0.04} step={0.001} onChange={setManningN} formatValue={(v) => v.toFixed(3)} />
        </>
      }
      readouts={[
        { label: 'Debit Aliran Q', value: `${fmt(res.Q, 2)} m³/s`, tone: 'accent' },
        { label: 'Kecepatan Rata-rata v', value: `${fmt(res.v, 2)} m/s`, tone: 'success' },
        { label: 'Jari-jari Hidrolik R_h', value: `${fmt(res.rh, 2)} m` },
        { label: 'Bilangan Froude Fr', value: fmt(res.froude, 2), tone: res.froude < 1 ? 'success' : 'warning' },
      ]}
    />
  );
}

// ============================================================================
// 10. TEKNIK SIPIL: Fondasi Dangkal & Daya Dukung Tanah Terzaghi
// ============================================================================
export function FondasiDayaDukungTerzaghi() {
  const [phiDeg, setPhiDeg] = useState(28); // sudut geser tanah
  const [cohesion, setCohesion] = useState(18); // c dalam kPa
  const [widthB, setWidthB] = useState(2.2); // lebar fondasi telapak B (m)
  const [depthDf, setDepthDf] = useState(1.5); // kedalaman tanam Df (m)
  const [gamma, setGamma] = useState(18); // berat isi tanah kN/m3

  const calc = useMemo(() => {
    const rad = (phiDeg * Math.PI) / 180;
    const nq = Math.exp(Math.PI * Math.tan(rad)) * Math.pow(Math.tan(Math.PI / 4 + rad / 2), 2);
    const nc = phiDeg === 0 ? 5.14 : (nq - 1) / Math.tan(rad);
    const ny = 2 * (nq + 1) * Math.tan(rad);
    const qOverburden = gamma * depthDf;
    // Persegi (Meyerhof / Terzaghi square footing factors: 1.3 c Nc + q Nq + 0.4 gamma B Ngamma)
    const qu = 1.3 * cohesion * nc + qOverburden * nq + 0.4 * gamma * widthB * ny;
    const qAllow = qu / 3; // SF = 3 standar fondasi
    const maxColLoad = qAllow * widthB * widthB;
    return { nc, nq, ny, qu, qAllow, maxColLoad };
  }, [phiDeg, cohesion, widthB, depthDf, gamma]);

  return (
    <LabShell
      equation={`q_u = 1,3cN_c + qN_q + 0,4γBN_γ = ${fmt(calc.qu, 0)} kPa · P_maks = ${fmt(calc.maxColLoad, 0)} kN`}
      onReset={() => {
        setPhiDeg(28);
        setCohesion(18);
        setWidthB(2.2);
        setDepthDf(1.5);
        setGamma(18);
      }}
      legend={[
        { label: 'Kapasitas Daya Dukung Izin q_izin (SF=3) terhadap Lebar B', colorVar: '--cv-f3' },
      ]}
      stage={
        <Graph
          view={{ x: [0.8, 5.0], y: [0, 1200] }}
          testId="lab-graph-terzaghi"
          draw={(g) => {
            g.curve((b: number) => {
              if (b < 0.8 || b > 5.0) return NaN;
              const q = gamma * depthDf;
              const quB = 1.3 * cohesion * calc.nc + q * calc.nq + 0.4 * gamma * b * calc.ny;
              return quB / 3;
            }, g.col('f3'), 2.6);
            const yPt = Math.min(1180, calc.qAllow);
            g.dot(widthB, yPt, g.col('f2'), 5.5);
            g.label(widthB, yPt, `B=${fmt(widthB, 1)}m (${fmt(calc.qAllow, 0)} kPa)`, g.col('f2'), 8, -8);
          }}
        />
      }
      controls={
        <>
          <Slider id="phi" label="Sudut Geser φ" value={phiDeg} min={0} max={40} step={1} unit="°" onChange={setPhiDeg} />
          <Slider id="coh" label="Kohesi c" value={cohesion} min={0} max={60} step={2} unit="kPa" onChange={setCohesion} />
          <Slider id="wb" label="Lebar Fondasi B" value={widthB} min={1.0} max={4.5} step={0.1} unit="m" onChange={setWidthB} />
          <Slider id="df" label="Kedalaman D_f" value={depthDf} min={0.5} max={3.5} step={0.1} unit="m" onChange={setDepthDf} />
          <Slider id="gam" label="Berat Isi γ" value={gamma} min={14} max={22} step={0.5} unit="kN/m³" onChange={setGamma} />
        </>
      }
      readouts={[
        { label: 'Daya Dukung Ultimit q_u', value: `${fmt(calc.qu, 1)} kPa`, tone: 'accent' },
        { label: 'Daya Dukung Izin (SF=3)', value: `${fmt(calc.qAllow, 1)} kPa`, tone: 'success' },
        { label: 'Beban Kolom Izin Total', value: `${fmt(calc.maxColLoad, 0)} kN`, tone: 'warning' },
        { label: 'Faktor N_c / N_q / N_γ', value: `${fmt(calc.nc, 1)} / ${fmt(calc.nq, 1)} / ${fmt(calc.ny, 1)}` },
      ]}
    />
  );
}

// ============================================================================
// 11. TEKNIK SIPIL: Rekayasa Jalan (Tikungan Horizontal, Superelevasi & SSD)
// ============================================================================
export function GeometrikJalanSuperelevasi() {
  const [speedKmh, setSpeedKmh] = useState(80); // V_rencana km/jam
  const [eMax, setEMax] = useState(0.08); // superelevasi maksimum 8%
  const [fsLat, setFsLat] = useState(0.14); // gesek melintang izin
  const [actualR, setActualR] = useState(260); // jari-jari desain m

  const calc = useMemo(() => {
    const rMin = (speedKmh * speedKmh) / (127 * (eMax + fsLat));
    const eReq = Math.max(0.02, (speedKmh * speedKmh) / (127 * actualR) - fsLat);
    // Jarak Pandang Henti (Stopping Sight Distance) tp = 2.5 s, f = 0.35
    const ssd = 0.278 * speedKmh * 2.5 + (speedKmh * speedKmh) / (254 * 0.35);
    const isSafe = actualR >= rMin;
    return { rMin, eReq, ssd, isSafe };
  }, [speedKmh, eMax, fsLat, actualR]);

  return (
    <LabShell
      equation={`R_min = V² / [127(e_max + f_s)] = ${fmt(calc.rMin, 1)} m · SSD = ${fmt(calc.ssd, 1)} m`}
      onReset={() => {
        setSpeedKmh(80);
        setEMax(0.08);
        setFsLat(0.14);
        setActualR(260);
      }}
      legend={[
        { label: 'Lengkung Tikungan Desain', colorVar: '--cv-f1' },
        { label: 'Batas Jari-jari Minimum R_min', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <SimCanvas
          height={310}
          testId="lab-sim-jalan"
          draw={(ctx, w, h, theme) => {
            const cx = w * 0.36;
            const cy = h + 20;
            const rPx = Math.min(180, actualR * 0.45);
            const rMinPx = Math.min(180, calc.rMin * 0.45);

            // Minimum safe curve
            ctx.save();
            ctx.setLineDash([6, 4]);
            ctx.strokeStyle = theme.tan;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, rMinPx, Math.PI * 1.15, Math.PI * 1.85);
            ctx.stroke();
            ctx.restore();

            // Actual highway curve
            ctx.strokeStyle = calc.isSafe ? theme.f1 : theme.danger;
            ctx.lineWidth = 14;
            ctx.beginPath();
            ctx.arc(cx, cy, rPx, Math.PI * 1.15, Math.PI * 1.85);
            ctx.stroke();

            // Right readout panel
            const rx = w * 0.60;
            ctx.fillStyle = theme.muted;
            ctx.font = '11px "JetBrains Mono", monospace';
            ctx.fillText('ALINYEMEN HORIZONTAL AASHTO', rx, 52);
            ctx.fillStyle = calc.isSafe ? theme.success : theme.danger;
            ctx.font = 'bold 13px "JetBrains Mono", monospace';
            ctx.fillText(calc.isSafe ? '✓ TIKUNGAN AMAN (R ≥ R_min)' : '✕ TERLALU TAJAM (R < R_min)', rx, 80);

            ctx.fillStyle = theme.ink;
            ctx.font = '12px "JetBrains Mono", monospace';
            ctx.fillText(`R_minimum  = ${fmt(calc.rMin, 1)} m`, rx, 114);
            ctx.fillText(`R_desain   = ${fmt(actualR, 0)} m`, rx, 138);
            ctx.fillText(`Superelev. = ${fmt(calc.eReq * 100, 1)}%`, rx, 162);
            ctx.fillStyle = theme.f1;
            ctx.fillText(`Jarak SSD  = ${fmt(calc.ssd, 1)} m`, rx, 190);
          }}
        />
      }
      controls={
        <>
          <Slider id="vk" label="Kecepatan V" value={speedKmh} min={40} max={120} step={5} unit="km/j" onChange={setSpeedKmh} />
          <Slider id="rd" label="Jari-jari R" value={actualR} min={80} max={600} step={10} unit="m" onChange={setActualR} />
          <Slider id="em" label="e_maks" value={eMax} min={0.04} max={0.12} step={0.01} onChange={setEMax} formatValue={(v) => `${Math.round(v * 100)}%`} />
          <Slider id="fs" label="Gesek Lat f_s" value={fsLat} min={0.08} max={0.20} step={0.01} onChange={setFsLat} />
        </>
      }
      readouts={[
        { label: 'Jari-jari Minimum R_min', value: `${fmt(calc.rMin, 1)} m`, tone: 'warning' },
        { label: 'Superelevasi Desain', value: `${fmt(calc.eReq * 100, 2)} %`, tone: 'accent' },
        { label: 'Jarak Pandang Henti SSD', value: `${fmt(calc.ssd, 1)} m` },
        { label: 'Status Geometrik', value: calc.isSafe ? 'Memenuhi' : 'Perbesar R', tone: calc.isSafe ? 'success' : 'danger' },
      ]}
    />
  );
}
