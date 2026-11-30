import React, { useMemo, useState } from 'react';
import Graph from '../components/Graph';
import SimCanvas from '../components/SimCanvas';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import { fmt } from '../lib/graph';

// ============================================================================
// 1. MEKANIKA TEKNIK: Kelelahan Logam (Kurva S–N) & Kriteria Goodman
// ============================================================================
export function KurvaSnFatik() {
  const [mode, setMode] = useState<'sn' | 'goodman'>('goodman');
  const [sut, setSut] = useState(520); // MPa (ultimate tensile strength)
  const [sigmaMean, setSigmaMean] = useState(110); // MPa
  const [sigmaAmp, setSigmaAmp] = useState(95); // MPa
  const [cyclesLog, setCyclesLog] = useState(5.5); // log10(N)

  const calc = useMemo(() => {
    const se = 0.5 * sut; // batas tahan fatik terkorisi standar (MPa)
    const sy = 0.78 * sut; // estimasi kekuatan luluh
    // Basquin S-N pada rentang 10^3..10^6 siklus: S_f(N) = a * N^b
    const s1000 = 0.9 * sut;
    const b = Math.log10(se / s1000) / 3; // log10(10^6 / 10^3) = 3
    const nVal = Math.pow(10, cyclesLog);
    const sfAtN = cyclesLog >= 6 ? se : s1000 * Math.pow(nVal / 1000, b);

    // Goodman safety factor: 1/nf = sigma_a/Se + sigma_m/Sut
    const goodmanInv = sigmaAmp / se + Math.max(0, sigmaMean) / sut;
    const nfGoodman = goodmanInv > 0 ? 1 / goodmanInv : 99;
    // Soderberg safety factor: 1/nf = sigma_a/Se + sigma_m/Sy
    const soderbergInv = sigmaAmp / se + Math.max(0, sigmaMean) / sy;
    const nfSoderberg = soderbergInv > 0 ? 1 / soderbergInv : 99;
    // Yield check (Langer)
    const nfYield = sy / Math.max(1, sigmaAmp + Math.abs(sigmaMean));
    const status =
      nfGoodman >= 1.5 && nfYield >= 1.5
        ? 'Aman Tak Terhingga (SF ≥ 1,5)'
        : nfGoodman >= 1.0 && nfYield >= 1.0
          ? 'Batas Kritis (1,0 ≤ SF < 1,5)'
          : 'Gagal Fatik / Luluh (SF < 1,0)';

    return { se, sy, s1000, nVal, sfAtN, nfGoodman, nfSoderberg, nfYield, status };
  }, [sut, sigmaMean, sigmaAmp, cyclesLog]);

  return (
    <LabShell
      equation={
        mode === 'goodman'
          ? `1/n_f = σ_a/S_e + σ_m/S_ut  ⇒  n_f = ${fmt(calc.nfGoodman, 2)}`
          : `S_f(N) = ${fmt(calc.sfAtN, 1)} MPa pada N = 10^${fmt(cyclesLog, 1)} siklus`
      }
      onReset={() => {
        setMode('goodman');
        setSut(520);
        setSigmaMean(110);
        setSigmaAmp(95);
        setCyclesLog(5.5);
      }}
      legend={
        mode === 'goodman'
          ? [
              { label: 'Garis Goodman (S_e − S_ut)', colorVar: '--cv-f1' },
              { label: 'Garis Luluh Langer (S_y)', colorVar: '--cv-f2', dashed: true },
              { label: 'Titik Operasi (σ_m, σ_a)', colorVar: '--cv-tan' },
            ]
          : [
              { label: 'Kurva Basquin S–N (MPa)', colorVar: '--cv-f1' },
              { label: 'Batas Tahan Fatik S_e', colorVar: '--cv-f3', dashed: true },
              { label: 'Titik Tegangan Uji', colorVar: '--cv-tan' },
            ]
      }
      stage={
        mode === 'goodman' ? (
          <Graph
            height={330}
            testId="lab-graph-fatik-goodman"
            view={{ x: [-40, Math.max(600, sut * 1.15)], y: [-25, Math.max(360, calc.sy * 1.05)] }}
            draw={(g) => {
              const sMax = Math.max(600, sut * 1.15);
              // Goodman line: sigma_a = Se * (1 - sigma_m / Sut)
              g.shadeBetween(
                (x) => (x < 0 || x > sut ? NaN : calc.se * (1 - x / sut)),
                () => 0,
                0,
                sut,
                g.col('area'),
                40
              );
              g.line(0, calc.se, sut, 0, g.col('f1'), 2.6);
              // Yield Langer line: sigma_a = Sy - sigma_m
              g.line(0, calc.sy, calc.sy, 0, g.col('f2'), 2.0, [6, 5]);
              // Load line from origin through operating point
              g.line(0, 0, Math.min(sMax, sigmaMean * 1.6), Math.min(sMax, sigmaAmp * 1.6), g.col('f3'), 1.5, [4, 4]);
              const ok = calc.nfGoodman >= 1 && calc.nfYield >= 1;
              g.dot(sigmaMean, sigmaAmp, ok ? g.col('tan') : g.col('f2'), 7);
              g.label(
                sigmaMean,
                sigmaAmp,
                `(${fmt(sigmaMean, 0)}, ${fmt(sigmaAmp, 0)}) · SF=${fmt(calc.nfGoodman, 2)}`,
                ok ? g.col('tan') : g.col('f2'),
                8,
                -10
              );
              g.label(0, calc.se, `S_e=${fmt(calc.se, 0)}`, g.col('f1'), 6, -8);
              g.label(sut, 0, `S_ut=${sut}`, g.col('f1'), -24, -12);
            }}
          />
        ) : (
          <Graph
            height={330}
            testId="lab-graph-fatik-sn"
            view={{ x: [2.5, 7.6], y: [0, Math.max(580, sut * 1.08)] }}
            draw={(g) => {
              const b = Math.log10(calc.se / calc.s1000) / 3;
              const snFn = (logN: number) => {
                if (logN < 3) return calc.s1000;
                if (logN >= 6) return calc.se;
                return calc.s1000 * Math.pow(Math.pow(10, logN) / 1000, b);
              };
              g.curve(snFn, g.col('f1'), 2.8);
              g.line(2.5, calc.se, 7.6, calc.se, g.col('f3'), 1.8, [6, 5]);
              g.dot(cyclesLog, calc.sfAtN, g.col('tan'), 7);
              g.label(cyclesLog, calc.sfAtN, `N=10^${fmt(cyclesLog, 1)} · ${fmt(calc.sfAtN, 0)} MPa`, g.col('tan'), -45, -14);
              g.label(6.1, calc.se, `Batas Fatik S_e = ${fmt(calc.se, 0)} MPa`, g.col('f3'), 0, 14);
            }}
          />
        )
      }
      controls={
        <div className="space-y-3">
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: 'goodman', label: 'Diagram Goodman' },
              { value: 'sn', label: 'Kurva S–N (Basquin)' },
            ]}
          />
          <Slider id="fatik-sut" label="Kuat Tarik S_ut" value={sut} min={300} max={900} step={20} unit="MPa" onChange={setSut} />
          {mode === 'goodman' ? (
            <>
              <Slider id="fatik-sm" label="Tegangan Rata-rata σ_m" value={sigmaMean} min={0} max={450} step={5} unit="MPa" onChange={setSigmaMean} />
              <Slider id="fatik-sa" label="Amplitudo Tegangan σ_a" value={sigmaAmp} min={10} max={350} step={5} unit="MPa" onChange={setSigmaAmp} />
            </>
          ) : (
            <Slider id="fatik-logn" label="Umur Siklus log₁₀(N)" value={cyclesLog} min={3} max={7.2} step={0.1} unit="" onChange={setCyclesLog} formatValue={(v) => `10^${fmt(v, 1)}`} />
          )}
        </div>
      }
      readouts={[
        { label: 'Batas Fatik S_e (0,5·S_ut)', value: `${fmt(calc.se, 1)} MPa`, tone: 'accent' },
        { label: 'Faktor Keamanan Goodman', value: `${fmt(calc.nfGoodman, 2)}`, tone: calc.nfGoodman >= 1.5 ? 'success' : calc.nfGoodman >= 1 ? 'warning' : 'danger' },
        { label: 'Faktor Keamanan Soderberg', value: `${fmt(calc.nfSoderberg, 2)}` },
        { label: 'Status Desain Fatik', value: calc.status, tone: calc.nfGoodman >= 1.5 ? 'success' : calc.nfGoodman >= 1 ? 'warning' : 'danger' },
      ]}
    />
  );
}

// ============================================================================
// 2. TEKNIK MESIN: Pompa Sentrifugal (Kurva H–Q, Titik Kerja & NPSH)
// ============================================================================
export function PompaSentrifugalHq() {
  const [hShutoff, setHShutoff] = useState(44); // m shutoff head
  const [kPump, setKPump] = useState(0.012); // drop koef m / (m3/h)^2
  const [hStatic, setHStatic] = useState(14); // m static head
  const [kPipe, setKPipe] = useState(0.008); // koef friksi pipa
  const [npshReq, setNpshReq] = useState(3.2); // m NPSHr

  const calc = useMemo(() => {
    // Operating point: H_shutoff - kPump * Q^2 = H_static + kPipe * Q^2
    const qOp = hShutoff > hStatic ? Math.sqrt((hShutoff - hStatic) / (kPump + kPipe)) : 0; // m^3/h
    const hOp = hStatic + kPipe * qOp * qOp;
    const qBep = Math.sqrt((0.6 * hShutoff) / kPump) * 0.72;
    const eta = Math.max(0.2, Math.min(0.84, 0.84 * (1 - 0.55 * Math.pow((qOp - qBep) / Math.max(10, qBep), 2))));
    const qM3s = qOp / 3600;
    const powerKw = (1000 * 9.81 * qM3s * hOp) / (eta * 1000);
    // Estimasi NPSH tersedia (Patm=10.3m - Pvap=0.24m - Hs_suction=2.2m - rugi hisap proporsional Q^2)
    const npshAvail = 7.86 - 0.0014 * qOp * qOp;
    const cavitationSafe = npshAvail >= npshReq + 0.5;
    return { qOp, hOp, eta, powerKw, npshAvail, cavitationSafe };
  }, [hShutoff, kPump, hStatic, kPipe, npshReq]);

  return (
    <LabShell
      equation={`H_pompa(Q) = ${hShutoff} − ${fmt(kPump, 3)}Q² = H_sis(Q)  ·  P_poros = ${fmt(calc.powerKw, 2)} kW`}
      onReset={() => {
        setHShutoff(44);
        setKPump(0.012);
        setHStatic(14);
        setKPipe(0.008);
        setNpshReq(3.2);
      }}
      legend={[
        { label: 'Kurva Pompa H_p(Q)', colorVar: '--cv-f1' },
        { label: 'Kurva Sistem Pipa H_s(Q)', colorVar: '--cv-f2' },
        { label: 'Titik Kerja (Duty Point)', colorVar: '--cv-tan' },
      ]}
      stage={
        <Graph
          height={330}
          testId="lab-graph-pompa-hq"
          view={{ x: [-4, 72], y: [-4, Math.max(55, hShutoff + 8)] }}
          draw={(g) => {
            const hPump = (q: number) => (q < 0 ? NaN : Math.max(0, hShutoff - kPump * q * q));
            const hSys = (q: number) => (q < 0 ? NaN : hStatic + kPipe * q * q);
            g.curve(hPump, g.col('f1'), 2.8);
            g.curve(hSys, g.col('f2'), 2.5);
            if (calc.qOp > 0) {
              g.line(calc.qOp, 0, calc.qOp, calc.hOp, g.col('tan'), 1.4, [4, 4]);
              g.line(0, calc.hOp, calc.qOp, calc.hOp, g.col('tan'), 1.4, [4, 4]);
              g.dot(calc.qOp, calc.hOp, g.col('tan'), 7);
              g.label(
                calc.qOp,
                calc.hOp,
                `(${fmt(calc.qOp, 1)} m³/j, ${fmt(calc.hOp, 1)} m)`,
                g.col('tan'),
                8,
                -12
              );
            }
            g.label(2, hShutoff, `Shutoff ${hShutoff} m`, g.col('f1'), 4, -8);
            g.label(2, hStatic, `Statis ${hStatic} m`, g.col('f2'), 4, 14);
          }}
        />
      }
      controls={
        <div className="space-y-2">
          <Slider id="pompa-hs" label="Head Shutoff H₀" value={hShutoff} min={25} max={70} step={1} unit="m" onChange={setHShutoff} />
          <Slider id="pompa-hst" label="Head Statis Sistem" value={hStatic} min={4} max={35} step={1} unit="m" onChange={setHStatic} />
          <Slider id="pompa-kpipe" label="Hambatan Pipa (Katup)" value={kPipe} min={0.002} max={0.025} step={0.001} unit="" onChange={setKPipe} formatValue={(v) => fmt(v, 3)} />
          <Slider id="pompa-npshr" label="NPSH_r Pompa" value={npshReq} min={1.5} max={7.0} step={0.1} unit="m" onChange={setNpshReq} />
        </div>
      }
      readouts={[
        { label: 'Debit Kerja Q_op', value: `${fmt(calc.qOp, 1)} m³/jam`, tone: 'accent' },
        { label: 'Head Kerja H_op', value: `${fmt(calc.hOp, 1)} m`, tone: 'accent' },
        { label: 'Daya Poros (η≈' + fmt(calc.eta * 100, 0) + '%)', value: `${fmt(calc.powerKw, 2)} kW` },
        {
          label: 'Cek Kavitasi (NPSH)',
          value: calc.cavitationSafe
            ? `Aman (${fmt(calc.npshAvail, 2)} ≥ ${fmt(npshReq, 1)} m)`
            : `Risiko Kavitasi! (${fmt(calc.npshAvail, 2)} m)`,
          tone: calc.cavitationSafe ? 'success' : 'danger',
        },
      ]}
    />
  );
}

// ============================================================================
// 3. TEKNIK MESIN: Siklus Refrigerasi Kompresi Uap & COP (Diagram P–h)
// ============================================================================
export function SiklusRefrigerasiCop() {
  const [refrigerant, setRefrigerant] = useState<'R134a' | 'R410A' | 'R32'>('R134a');
  const [tEvap, setTEvap] = useState(-5); // °C
  const [tCond, setTCond] = useState(42); // °C
  const [mDot, setMDot] = useState(0.06); // kg/s
  const [etaComp, setEtaComp] = useState(0.8);

  const calc = useMemo(() => {
    const props =
      refrigerant === 'R134a'
        ? { hEvapRef: 396, cpVap: 0.92, hLiqRef: 256, cpLiq: 1.45, workScale: 0.72 }
        : refrigerant === 'R410A'
          ? { hEvapRef: 416, cpVap: 1.05, hLiqRef: 266, cpLiq: 1.68, workScale: 0.85 }
          : { hEvapRef: 510, cpVap: 1.25, hLiqRef: 274, cpLiq: 1.85, workScale: 0.94 };

    const tEvapK = tEvap + 273.15;
    const tCondK = tCond + 273.15;
    const h1 = props.hEvapRef + props.cpVap * tEvap; // uap jenuh keluar evaporator
    const h3 = props.hLiqRef + props.cpLiq * (tCond - 40); // cair jenuh keluar kondensor
    const h4 = h3; // ekspansi isentalpik
    const dhIsen = props.workScale * Math.max(8, tCond - tEvap);
    const wActual = dhIsen / etaComp;
    const h2 = h1 + wActual;

    const qIn = Math.max(20, h1 - h4); // kJ/kg
    const qOut = h2 - h3;
    const copR = qIn / wActual;
    const copHp = qOut / wActual;
    const copCarnot = tEvapK / Math.max(1, tCondK - tEvapK);
    const coolingKw = mDot * qIn;
    const powerKw = mDot * wActual;
    const tonRef = coolingKw / 3.517;

    return { h1, h2, h3, h4, qIn, wActual, copR, copHp, copCarnot, coolingKw, powerKw, tonRef };
  }, [refrigerant, tEvap, tCond, mDot, etaComp]);

  return (
    <LabShell
      equation={`COP_R = q_L / w_in = ${fmt(calc.copR, 2)}  ·  Q̇_dingin = ${fmt(calc.coolingKw, 2)} kW`}
      onReset={() => {
        setRefrigerant('R134a');
        setTEvap(-5);
        setTCond(42);
        setMDot(0.06);
        setEtaComp(0.8);
      }}
      legend={[
        { label: 'Kubah Jenuh Uap–Cair', colorVar: '--axis' },
        { label: 'Siklus 1→2→3→4 (P–h)', colorVar: '--cv-f1' },
        { label: 'Ekspansi Isentalpik 3→4', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <SimCanvas
          height={330}
          testId="lab-sim-refrigerasi"
          draw={(ctx, w, h, theme) => {
            const padL = 56;
            const padR = w - 28;
            const padT = 36;
            const padB = h - 42;
            const cw = padR - padL;
            const ch = padB - padT;

            // Dome curve (schematic P-h saturation dome)
            ctx.strokeStyle = theme.axis;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(padL + cw * 0.14, padB - 10);
            ctx.bezierCurveTo(
              padL + cw * 0.28,
              padT + 14,
              padL + cw * 0.56,
              padT + 14,
              padL + cw * 0.78,
              padB - 10
            );
            ctx.stroke();

            // Cycle coordinates
            const yCond = padT + ch * (0.24 + (55 - tCond) * 0.008);
            const yEvap = padB - ch * (0.18 + (tEvap + 25) * 0.006);
            const x3 = padL + cw * 0.25;
            const x4 = x3;
            const x1 = padL + cw * 0.68;
            const x2 = Math.min(padR - 14, x1 + cw * (0.09 + (calc.wActual / 110) * 0.12));

            // Lines 4 -> 1 -> 2 -> 3
            ctx.strokeStyle = theme.f1;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(x4, yEvap);
            ctx.lineTo(x1, yEvap);
            ctx.lineTo(x2, yCond);
            ctx.lineTo(x3, yCond);
            ctx.stroke();

            // Isenthalpic throttle 3 -> 4
            ctx.save();
            ctx.setLineDash([5, 4]);
            ctx.strokeStyle = theme.tan;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(x3, yCond);
            ctx.lineTo(x4, yEvap);
            ctx.stroke();
            ctx.restore();

            const pts: [number, number, string, string][] = [
              [x1, yEvap, '1', theme.f1],
              [x2, yCond, '2', theme.f2],
              [x3, yCond, '3', theme.f3],
              [x4, yEvap, '4', theme.tan],
            ];
            for (const [px, py, lbl, col] of pts) {
              ctx.fillStyle = col;
              ctx.beginPath();
              ctx.arc(px, py, 5.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = theme.ink;
              ctx.font = 'bold 11px "JetBrains Mono", monospace';
              ctx.fillText(lbl, px + 8, py - 6);
            }

            ctx.fillStyle = theme.muted;
            ctx.font = '11px "JetBrains Mono", monospace';
            ctx.fillText(`Tekanan Tinggi P_cond (${tCond}°C)`, padL + 8, yCond - 10);
            ctx.fillText(`Tekanan Rendah P_evap (${tEvap}°C)`, padL + 8, yEvap + 18);
            ctx.fillText(`Entalpi Spesifik h (kJ/kg) — ${refrigerant}`, padL + cw * 0.3, h - 14);
          }}
        />
      }
      controls={
        <div className="space-y-2.5">
          <Segmented
            value={refrigerant}
            onChange={setRefrigerant}
            options={[
              { value: 'R134a', label: 'R-134a' },
              { value: 'R410A', label: 'R-410A' },
              { value: 'R32', label: 'R-32' },
            ]}
          />
          <Slider id="ref-tevap" label="Suhu Evaporator T_evap" value={tEvap} min={-25} max={12} step={1} unit="°C" onChange={setTEvap} />
          <Slider id="ref-tcond" label="Suhu Kondensor T_cond" value={tCond} min={28} max={58} step={1} unit="°C" onChange={setTCond} />
          <Slider id="ref-mdot" label="Laju Massa Refrigeran ṁ" value={mDot} min={0.02} max={0.25} step={0.01} unit="kg/s" onChange={setMDot} />
          <Slider id="ref-eta" label="Efisiensi Kompresor η_c" value={etaComp} min={0.6} max={0.95} step={0.05} unit="" onChange={setEtaComp} formatValue={(v) => `${fmt(v * 100, 0)}%`} />
        </div>
      }
      readouts={[
        { label: 'COP Pendinginan (COP_R)', value: `${fmt(calc.copR, 2)} (Carnot ${fmt(calc.copCarnot, 2)})`, tone: 'accent' },
        { label: 'COP Pompa Kalor (COP_HP)', value: `${fmt(calc.copHp, 2)}` },
        { label: 'Kapasitas Dingin Q̇_L', value: `${fmt(calc.coolingKw, 2)} kW (${fmt(calc.tonRef, 2)} TR)`, tone: 'success' },
        { label: 'Daya Kompresor Ẇ_in', value: `${fmt(calc.powerKw, 2)} kW`, tone: 'warning' },
      ]}
    />
  );
}

// ============================================================================
// 4. TEKNIK SIPIL: Aliran Air Tanah Darcy & Rembesan Bendungan (Flow Net)
// ============================================================================
export function RembesanAliranTanah() {
  const [deltaH, setDeltaH] = useState(8.5); // m beda tinggi air hulu-hilir
  const [kSoilLog, setKSoilLog] = useState(-4.5); // log10(k dalam m/s)
  const [nf, setNf] = useState(4); // jumlah saluran aliran
  const [nd, setNd] = useState(10); // jumlah penurunan ekipotensial
  const [lengthD, setLengthD] = useState(14); // m panjang jalur keluar terpendek

  const calc = useMemo(() => {
    const k = Math.pow(10, kSoilLog); // m/s
    const qPerMeter = k * deltaH * (nf / nd); // m^3 / (s·m)
    const qDay = qPerMeter * 86400; // m^3 / (hari·m lebar bendungan)
    const iExit = deltaH / (nd * Math.max(0.4, lengthD / nd)); // gradien hidrolik keluar perkiraan
    const iCrit = 1.0; // (Gs - 1) / (1 + e) tipikal pasir ~ 1.0
    const sfPiping = iCrit / Math.max(0.01, iExit);
    const upliftMid = 9.81 * (deltaH * 0.5); // kPa gaya angkat tengah dasar
    return { k, qPerMeter, qDay, iExit, sfPiping, upliftMid };
  }, [deltaH, kSoilLog, nf, nd, lengthD]);

  return (
    <LabShell
      equation={`q = k · ΔH · (N_f / N_d) = ${fmt(calc.qDay, 3)} m³/(hari·m)  ·  SF_piping = ${fmt(calc.sfPiping, 2)}`}
      onReset={() => {
        setDeltaH(8.5);
        setKSoilLog(-4.5);
        setNf(4);
        setNd(10);
        setLengthD(14);
      }}
      legend={[
        { label: 'Garis Aliran (Streamlines N_f)', colorVar: '--cv-f1' },
        { label: 'Garis Ekipotensial (N_d)', colorVar: '--cv-f2', dashed: true },
        { label: 'Zona Tekanan Uplift & Turap', colorVar: '--cv-tan' },
      ]}
      stage={
        <SimCanvas
          height={330}
          testId="lab-sim-rembesan"
          draw={(ctx, w, h, theme) => {
            const groundY = h * 0.44;
            const damL = w * 0.34;
            const damR = w * 0.62;
            const waterH = Math.min(92, deltaH * 5.2);

            // Upstream water
            ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
            ctx.fillRect(16, groundY - waterH, damL - 16, waterH);
            ctx.strokeStyle = theme.f1;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(16, groundY - waterH);
            ctx.lineTo(damL, groundY - waterH);
            ctx.stroke();

            // Dam body (concrete gravity)
            ctx.fillStyle = 'rgba(148, 163, 184, 0.28)';
            ctx.strokeStyle = theme.ink;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(damL, groundY);
            ctx.lineTo(damL + 14, groundY - 105);
            ctx.lineTo(damL + 42, groundY - 105);
            ctx.lineTo(damR, groundY);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Cut-off sheet pile
            const pileDepth = 55 + lengthD * 2.5;
            ctx.strokeStyle = theme.tan;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(damL + 12, groundY);
            ctx.lineTo(damL + 12, Math.min(h - 28, groundY + pileDepth));
            ctx.stroke();

            // Ground line
            ctx.strokeStyle = theme.ink;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(16, groundY);
            ctx.lineTo(w - 16, groundY);
            ctx.stroke();

            // Flow lines (Nf channels)
            for (let i = 1; i <= nf; i++) {
              const frac = i / (nf + 0.5);
              ctx.strokeStyle = theme.f1;
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              const xStart = damL - 18 - i * 18;
              const xEnd = damR + 18 + i * 20;
              const dip = Math.min(h - groundY - 16, pileDepth + i * 18);
              ctx.moveTo(xStart, groundY);
              ctx.bezierCurveTo(xStart + 20, groundY + dip, xEnd - 20, groundY + dip, xEnd, groundY);
              ctx.stroke();
              void frac;
            }

            // Equipotential ticks
            ctx.save();
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = theme.f2;
            ctx.lineWidth = 1.3;
            for (let j = 1; j < Math.min(nd, 12); j++) {
              const t = j / Math.min(nd, 12);
              const px = damL - 40 + t * (damR - damL + 90);
              ctx.beginPath();
              ctx.moveTo(px, groundY + 4);
              ctx.lineTo(px, Math.min(h - 18, groundY + 125));
              ctx.stroke();
            }
            ctx.restore();

            ctx.fillStyle = theme.ink;
            ctx.font = 'bold 11px "JetBrains Mono", monospace';
            ctx.fillText(`ΔH = ${fmt(deltaH, 1)} m`, 24, groundY - waterH - 8);
            ctx.fillText(`Turap Potong (Cut-off)`, damL + 20, groundY + 24);
            ctx.fillStyle = theme.muted;
            ctx.fillText(`N_f = ${nf} saluran · N_d = ${nd} drop`, 24, h - 14);
          }}
        />
      }
      controls={
        <div className="space-y-2">
          <Slider id="rem-dh" label="Beda Tinggi Air ΔH" value={deltaH} min={2} max={20} step={0.5} unit="m" onChange={setDeltaH} />
          <Slider id="rem-k" label="Permeabilitas log₁₀(k)" value={kSoilLog} min={-7} max={-2.5} step={0.5} unit="" onChange={setKSoilLog} formatValue={(v) => `10^${fmt(v, 1)} m/s`} />
          <Slider id="rem-nf" label="Saluran Aliran N_f" value={nf} min={2} max={7} step={1} unit="" onChange={setNf} />
          <Slider id="rem-nd" label="Garis Ekipotensial N_d" value={nd} min={4} max={18} step={1} unit="" onChange={setNd} />
          <Slider id="rem-l" label="Panjang Lintasan Turap" value={lengthD} min={6} max={30} step={1} unit="m" onChange={setLengthD} />
        </div>
      }
      readouts={[
        { label: 'Debit Rembesan q', value: `${fmt(calc.qDay, 3)} m³/hari·m`, tone: 'accent' },
        { label: 'Gradien Keluar i_exit', value: `${fmt(calc.iExit, 3)} (Kritis ~1,0)` },
        { label: 'Tekanan Uplift Tengah', value: `${fmt(calc.upliftMid, 1)} kPa` },
        {
          label: 'Keamanan Piping (Bulging)',
          value: calc.sfPiping >= 3 ? `Aman (SF = ${fmt(calc.sfPiping, 2)})` : calc.sfPiping >= 1.5 ? `Waspada (SF = ${fmt(calc.sfPiping, 2)})` : `Bahaya Piping! (SF = ${fmt(calc.sfPiping, 2)})`,
          tone: calc.sfPiping >= 3 ? 'success' : calc.sfPiping >= 1.5 ? 'warning' : 'danger',
        },
      ]}
    />
  );
}

// ============================================================================
// 5. TEKNIK INDUSTRI: Penyeimbangan Lini Perakitan (Line Balancing & Takt Time)
// ============================================================================
export function PenyeimbanganLiniPerakitan() {
  const [demandPerShift, setDemandPerShift] = useState(240); // unit/shift
  const [shiftMinutes, setShiftMinutes] = useState(440); // menit efektif
  const [stations, setStations] = useState(4); // jumlah stasiun kerja

  // Total 10 elemen kerja dengan total waktu 360 detik (6.0 menit) -> 600s / 240
  const taskTimes = useMemo(() => [48, 36, 52, 28, 44, 38, 30, 42, 26, 36], []);

  const calc = useMemo(() => {
    const taktSec = (shiftMinutes * 60) / demandPerShift; // detik/unit
    const totalTaskTime = taskTimes.reduce((a, b) => a + b, 0);
    const minStations = Math.ceil(totalTaskTime / taktSec);

    // Greedy bin packing ke jumlah stasiun yang dipilih
    const loads: number[] = Array.from({ length: stations }, () => 0);
    const assignments: number[][] = Array.from({ length: stations }, () => []);
    const targetPerStation = totalTaskTime / stations;

    let idx = 0;
    for (const t of taskTimes) {
      if (idx < stations - 1 && loads[idx] + t > Math.max(taktSec, targetPerStation * 1.06)) {
        idx++;
      }
      loads[idx] += t;
      assignments[idx].push(t);
    }

    const bottleneck = Math.max(...loads);
    const lineEff = (totalTaskTime / (stations * bottleneck)) * 100;
    const balanceDelay = 100 - lineEff;
    const maxOutput = Math.floor((shiftMinutes * 60) / bottleneck);
    const meetsDemand = bottleneck <= taktSec;

    return { taktSec, totalTaskTime, minStations, loads, bottleneck, lineEff, balanceDelay, maxOutput, meetsDemand };
  }, [demandPerShift, shiftMinutes, stations, taskTimes]);

  return (
    <LabShell
      equation={`T_takt = ${fmt(calc.taktSec, 1)} dtk/unit  ·  Efisiensi Lini η = ${fmt(calc.lineEff, 1)}%`}
      onReset={() => {
        setDemandPerShift(240);
        setShiftMinutes(440);
        setStations(4);
      }}
      legend={[
        { label: 'Beban Waktu Stasiun Kerja', colorVar: '--cv-f1' },
        { label: 'Stasiun Bottleneck (> Takt)', colorVar: '--cv-f2' },
        { label: 'Batas Takt Time Target', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <SimCanvas
          height={330}
          testId="lab-sim-line-balancing"
          draw={(ctx, w, h, theme) => {
            const padL = 56;
            const padR = w - 28;
            const padT = 36;
            const padB = h - 46;
            const maxVal = Math.max(calc.taktSec * 1.3, calc.bottleneck * 1.15, 120);
            const yOf = (val: number) => padB - (val / maxVal) * (padB - padT);

            // Takt line
            const yTakt = yOf(calc.taktSec);
            ctx.save();
            ctx.setLineDash([6, 4]);
            ctx.strokeStyle = theme.tan;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(padL, yTakt);
            ctx.lineTo(padR, yTakt);
            ctx.stroke();
            ctx.restore();

            ctx.fillStyle = theme.tan;
            ctx.font = 'bold 11px "JetBrains Mono", monospace';
            ctx.fillText(`Takt = ${fmt(calc.taktSec, 1)} s`, padR - 110, yTakt - 8);

            const slotW = (padR - padL) / stations;
            const barW = Math.min(72, slotW * 0.62);

            calc.loads.forEach((load, i) => {
              const bx = padL + i * slotW + (slotW - barW) / 2;
              const by = yOf(load);
              const bh = padB - by;
              const over = load > calc.taktSec;

              ctx.fillStyle = over ? 'rgba(251, 146, 60, 0.35)' : 'rgba(56, 189, 248, 0.32)';
              ctx.strokeStyle = over ? theme.f2 : theme.f1;
              ctx.lineWidth = 2;
              ctx.fillRect(bx, by, barW, bh);
              ctx.strokeRect(bx, by, barW, bh);

              ctx.fillStyle = theme.ink;
              ctx.font = 'bold 11px "JetBrains Mono", monospace';
              ctx.fillText(`${load}s`, bx + barW * 0.25, by - 7);
              ctx.fillStyle = theme.muted;
              ctx.fillText(`WS-${i + 1}`, bx + barW * 0.2, padB + 18);
            });

            ctx.strokeStyle = theme.axis;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(padL, padT);
            ctx.lineTo(padL, padB);
            ctx.lineTo(padR, padB);
            ctx.stroke();
          }}
        />
      }
      controls={
        <div className="space-y-2.5">
          <Slider id="lb-demand" label="Target Produksi / Shift" value={demandPerShift} min={120} max={360} step={10} unit="unit" onChange={setDemandPerShift} />
          <Slider id="lb-shift" label="Waktu Efektif Shift" value={shiftMinutes} min={300} max={480} step={10} unit="mnt" onChange={setShiftMinutes} />
          <Slider id="lb-stations" label="Jumlah Stasiun Kerja" value={stations} min={2} max={7} step={1} unit="WS" onChange={setStations} />
        </div>
      }
      readouts={[
        { label: 'Takt Time Target', value: `${fmt(calc.taktSec, 1)} detik/unit`, tone: 'accent' },
        { label: 'Min. Stasiun Teoretis', value: `${calc.minStations} stasiun (Σt=${calc.totalTaskTime}s)` },
        { label: 'Efisiensi / Balance Delay', value: `${fmt(calc.lineEff, 1)}% / ${fmt(calc.balanceDelay, 1)}%`, tone: calc.lineEff >= 80 ? 'success' : 'warning' },
        {
          label: 'Kapasitas vs Target',
          value: calc.meetsDemand
            ? `Terpenuhi (${calc.maxOutput} ≥ ${demandPerShift} unit)`
            : `Bottleneck ${calc.bottleneck}s (${calc.maxOutput} unit)`,
          tone: calc.meetsDemand ? 'success' : 'danger',
        },
      ]}
    />
  );
}

// ============================================================================
// 6. TEKNIK ELEKTRO: Motor Induksi 3-Fasa (Kurva Torsi–Slip & Efisiensi)
// ============================================================================
export function MotorInduksiTorsiSlip() {
  const [freq, setFreq] = useState(50); // Hz
  const [poles, setPoles] = useState<number>(4);
  const [r2, setR2] = useState(0.28); // Ohm rotor resistance
  const [loadTorque, setLoadTorque] = useState(42); // N·m

  const calc = useMemo(() => {
    const ns = (120 * freq) / poles; // rpm synchronous speed
    const omegaS = (2 * Math.PI * ns) / 60;
    const vPh = 230 * (freq / 50); // V/f konstan
    const r1 = 0.25;
    const xEq = 1.4 * (freq / 50);

    const torqueAt = (s: number) => {
      if (s <= 0.0001) return 0;
      const denom = Math.pow(r1 + r2 / s, 2) + xEq * xEq;
      return (3 * vPh * vPh * (r2 / s)) / (omegaS * denom);
    };

    const sMaxT = r2 / Math.sqrt(r1 * r1 + xEq * xEq); // slip at breakdown torque
    const tBreakdown = torqueAt(sMaxT);
    const tStart = torqueAt(1.0);

    // Cari slip kerja stabil (s <= sMaxT) untuk beban loadTorque
    let sOp = 0.02;
    let stalled = loadTorque > tBreakdown;
    if (!stalled) {
      let lo = 0.001;
      let hi = sMaxT;
      for (let i = 0; i < 32; i++) {
        const mid = 0.5 * (lo + hi);
        if (torqueAt(mid) < loadTorque) lo = mid;
        else hi = mid;
      }
      sOp = 0.5 * (lo + hi);
    } else {
      sOp = 1.0;
    }

    const nRotor = ns * (1 - sOp);
    const pMechKw = (loadTorque * ((2 * Math.PI * nRotor) / 60)) / 1000;
    return { ns, tBreakdown, tStart, sMaxT, sOp, nRotor, pMechKw, stalled, torqueAt };
  }, [freq, poles, r2, loadTorque]);

  return (
    <LabShell
      equation={`n_s = 120f/P = ${fmt(calc.ns, 0)} rpm  ·  s = ${fmt(calc.sOp * 100, 2)}%  ·  n_r = ${fmt(calc.nRotor, 0)} rpm`}
      onReset={() => {
        setFreq(50);
        setPoles(4);
        setR2(0.28);
        setLoadTorque(42);
      }}
      legend={[
        { label: 'Kurva Torsi Elektromagnetik T(n)', colorVar: '--cv-f1' },
        { label: 'Beban Mekanis Konstan T_L', colorVar: '--cv-f2', dashed: true },
        { label: 'Titik Operasi & Breakdown', colorVar: '--cv-tan' },
      ]}
      stage={
        <Graph
          height={330}
          testId="lab-graph-motor-induksi"
          view={{ x: [-120, Math.max(1650, calc.ns * 1.08)], y: [-15, Math.max(140, calc.tBreakdown * 1.18)] }}
          draw={(g) => {
            g.curve(
              (n: number) => {
                if (n < 0 || n > calc.ns) return NaN;
                const s = Math.max(0.0005, (calc.ns - n) / calc.ns);
                return calc.torqueAt(s);
              },
              g.col('f1'),
              2.8
            );
            g.line(0, loadTorque, calc.ns, loadTorque, g.col('f2'), 2.0, [6, 5]);
            const nPeak = calc.ns * (1 - calc.sMaxT);
            g.dot(nPeak, calc.tBreakdown, g.col('f3'), 5.5);
            g.label(nPeak, calc.tBreakdown, `T_maks=${fmt(calc.tBreakdown, 1)} Nm`, g.col('f3'), -36, -12);
            if (!calc.stalled) {
              g.dot(calc.nRotor, loadTorque, g.col('tan'), 7);
              g.label(calc.nRotor, loadTorque, `${fmt(calc.nRotor, 0)} rpm`, g.col('tan'), -38, 16);
            }
          }}
        />
      }
      controls={
        <div className="space-y-2.5">
          <Segmented
            value={String(poles)}
            onChange={(v) => setPoles(Number(v))}
            options={[
              { value: '2', label: '2 Kutub' },
              { value: '4', label: '4 Kutub' },
              { value: '6', label: '6 Kutub' },
            ]}
          />
          <Slider id="mtr-freq" label="Frekuensi Inverter f" value={freq} min={25} max={70} step={5} unit="Hz" onChange={setFreq} />
          <Slider id="mtr-r2" label="Resistansi Rotor R₂'" value={r2} min={0.12} max={0.9} step={0.04} unit="Ω" onChange={setR2} />
          <Slider id="mtr-tl" label="Torsi Beban T_L" value={loadTorque} min={10} max={130} step={2} unit="N·m" onChange={setLoadTorque} />
        </div>
      }
      readouts={[
        { label: 'Kecepatan Sinkron / Rotor', value: `${fmt(calc.ns, 0)} / ${fmt(calc.nRotor, 0)} rpm`, tone: 'accent' },
        { label: 'Torsi Start / Breakdown', value: `${fmt(calc.tStart, 1)} / ${fmt(calc.tBreakdown, 1)} N·m` },
        { label: 'Daya Mekanik Poros', value: `${fmt(calc.pMechKw, 2)} kW`, tone: 'success' },
        {
          label: 'Status Slip Motor',
          value: calc.stalled ? 'Stall / Beban Berlebih!' : `Stabil (Slip ${fmt(calc.sOp * 100, 2)}%)`,
          tone: calc.stalled ? 'danger' : 'success',
        },
      ]}
    />
  );
}
