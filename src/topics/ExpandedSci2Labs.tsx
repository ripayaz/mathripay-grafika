import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import Graph from '../components/Graph';
import SimCanvas from '../components/SimCanvas';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import { fmt } from '../lib/graph';

// ============================================================================
// 1. TEKNIK KIMIA & SISTEM: Absorpsi Gas–Cair & Tinggi Packed Tower (HTU-NTU)
// ============================================================================
export function AbsorpsiGasPackedTower() {
  const [lgRatio, setLgRatio] = useState(1.8); // L/G rasio cairan terhadap gas
  const [mEq, setMEq] = useState(1.1); // kemiringan kesetimbangan y* = m x
  const [yIn, setYIn] = useState(0.08); // fraksi mol gas masuk bawah
  const [removalPct, setRemovalPct] = useState(90); // % penyerapan
  const [hog, setHog] = useState(0.55); // m Height of Transfer Unit (H_OG)

  const calc = useMemo(() => {
    const yOut = yIn * (1 - removalPct / 100);
    const absFactor = lgRatio / mEq; // A = L / (m G)
    const xIn = 0; // pelarut murni masuk puncak
    const xOut = (yIn - yOut) / lgRatio;
    const feasible = absFactor > 1.02 && xOut * mEq < yIn;
    // Kremser / Colburn analytical N_OG untuk kesetimbangan linear y* = m x
    let ntu = 0;
    if (feasible) {
      const term = (yIn / Math.max(1e-6, yOut)) * (1 - 1 / absFactor) + 1 / absFactor;
      ntu = Math.log(Math.max(1.01, term)) / (1 - 1 / absFactor);
    }
    const zHeight = ntu * hog;
    return { yOut, xIn, xOut, absFactor, feasible, ntu, zHeight };
  }, [lgRatio, mEq, yIn, removalPct, hog]);

  return (
    <LabShell
      equation={`Z = H_OG · N_OG = ${fmt(hog, 2)} × ${calc.feasible ? fmt(calc.ntu, 2) : '∞'} = ${calc.feasible ? `${fmt(calc.zHeight, 2)} m` : 'Tak Terhingga'}`}
      onReset={() => {
        setLgRatio(1.8);
        setMEq(1.1);
        setYIn(0.08);
        setRemovalPct(90);
        setHog(0.55);
      }}
      legend={[
        { label: 'Garis Kesetimbangan y* = m·x', colorVar: '--cv-f2' },
        { label: 'Garis Operasi (L/G)', colorVar: '--cv-f1' },
        { label: 'Rentang Transfer Puncak–Dasar', colorVar: '--cv-tan' },
      ]}
      stage={
        <Graph
          height={330}
          testId="lab-graph-absorpsi-gas"
          view={{ x: [-0.005, 0.095], y: [-0.005, 0.1] }}
          draw={(g) => {
            g.curve((x: number) => (x < 0 ? NaN : mEq * x), g.col('f2'), 2.4);
            const opLine = (x: number) => (x < 0 ? NaN : lgRatio * x + calc.yOut);
            g.curve(opLine, g.col('f1'), 2.8);
            if (calc.feasible) {
              g.shadeBetween(
                opLine,
                (x) => mEq * x,
                0,
                calc.xOut,
                g.col('area'),
                30
              );
              g.dot(0, calc.yOut, g.col('tan'), 6);
              g.dot(calc.xOut, yIn, g.col('tan'), 6);
              g.label(calc.xOut, yIn, `Dasar (${fmt(calc.xOut, 3)}, ${fmt(yIn, 3)})`, g.col('tan'), -56, -12);
            }
            g.label(0.05, mEq * 0.05, `y*=${fmt(mEq, 2)}x`, g.col('f2'), 4, 14);
          }}
        />
      }
      controls={
        <div className="space-y-2">
          <Slider id="abs-lg" label="Rasio Aliran L/G" value={lgRatio} min={0.8} max={3.5} step={0.1} unit="mol/mol" onChange={setLgRatio} />
          <Slider id="abs-m" label="Konstanta Henry m" value={mEq} min={0.6} max={2.0} step={0.1} unit="" onChange={setMEq} />
          <Slider id="abs-yin" label="Fraksi Gas Masuk y₁" value={yIn} min={0.03} max={0.12} step={0.01} unit="" onChange={setYIn} formatValue={(v) => fmt(v, 2)} />
          <Slider id="abs-rem" label="Target Penyerapan" value={removalPct} min={60} max={98} step={2} unit="%" onChange={setRemovalPct} />
          <Slider id="abs-hog" label="Tinggi Unit H_OG" value={hog} min={0.3} max={1.2} step={0.05} unit="m" onChange={setHog} />
        </div>
      }
      readouts={[
        { label: 'Faktor Absorpsi A = L/(mG)', value: `${fmt(calc.absFactor, 2)}`, tone: calc.absFactor > 1.1 ? 'success' : 'danger' },
        { label: 'Fraksi Keluar y₂ / Kaya x₁', value: `${fmt(calc.yOut, 4)} / ${fmt(calc.xOut, 4)}` },
        { label: 'Jumlah Unit Transfer N_OG', value: calc.feasible ? fmt(calc.ntu, 2) : 'Pinch (L/G terlalu kecil)', tone: calc.feasible ? 'accent' : 'danger' },
        { label: 'Tinggi Packing Menara Z', value: calc.feasible ? `${fmt(calc.zHeight, 2)} m` : 'Tidak layak', tone: calc.feasible ? 'accent' : 'danger' },
      ]}
    />
  );
}

// ============================================================================
// 2. FISIKA: Peluruhan Radioaktif, Waktu Paruh & Penanggalan Karbon-14
// ============================================================================
export function PeluruhanRadioaktifNuklir() {
  const [isotope, setIsotope] = useState<'C14' | 'I131' | 'Co60'>('C14');
  const [n0, setN0] = useState(100); // % atau gram
  const [elapsedUnits, setElapsedUnits] = useState(2.2); // dalam kelipatan t_1/2

  const meta = useMemo(() => {
    if (isotope === 'C14') return { name: 'Karbon-14', halfLife: 5730, unit: 'tahun' };
    if (isotope === 'I131') return { name: 'Iodium-131', halfLife: 8.02, unit: 'hari' };
    return { name: 'Kobalt-60', halfLife: 5.27, unit: 'tahun' };
  }, [isotope]);

  const calc = useMemo(() => {
    const tActual = elapsedUnits * meta.halfLife;
    const lambda = Math.LN2 / meta.halfLife;
    const remaining = n0 * Math.pow(0.5, elapsedUnits);
    const decayed = n0 - remaining;
    const pctLeft = (remaining / n0) * 100;
    return { tActual, lambda, remaining, decayed, pctLeft };
  }, [n0, elapsedUnits, meta]);

  return (
    <LabShell
      equation={`N(t) = N₀ (½)^(t/t_½) = ${fmt(calc.remaining, 2)} (${fmt(calc.pctLeft, 1)}%)`}
      onReset={() => {
        setIsotope('C14');
        setN0(100);
        setElapsedUnits(2.2);
      }}
      legend={[
        { label: 'Kurva Peluruhan N(t)', colorVar: '--cv-f1' },
        { label: 'Titik Waktu Paruh (t_½, 2t_½)', colorVar: '--cv-f3' },
        { label: 'Kondisi Sampel Saat Ini', colorVar: '--cv-tan' },
      ]}
      stage={
        <Graph
          height={330}
          testId="lab-graph-radioaktif"
          view={{ x: [-0.4, 6.2], y: [-8, 115] }}
          draw={(g) => {
            g.curve((k: number) => (k < 0 ? NaN : 100 * Math.pow(0.5, k)), g.col('f1'), 2.8);
            [1, 2, 3, 4].forEach((k) => {
              const y = 100 * Math.pow(0.5, k);
              g.line(k, 0, k, y, g.col('f3'), 1.2, [4, 4]);
              g.dot(k, y, g.col('f3'), 4);
            });
            g.dot(elapsedUnits, calc.pctLeft, g.col('tan'), 7);
            g.label(
              elapsedUnits,
              calc.pctLeft,
              `t = ${fmt(elapsedUnits, 1)} t_½ (${fmt(calc.pctLeft, 1)}%)`,
              g.col('tan'),
              8,
              -12
            );
          }}
        />
      }
      controls={
        <div className="space-y-2.5">
          <Segmented
            value={isotope}
            onChange={setIsotope}
            options={[
              { value: 'C14', label: 'Karbon-14 (5.730 th)' },
              { value: 'I131', label: 'Iodium-131 (8,02 hr)' },
              { value: 'Co60', label: 'Kobalt-60 (5,27 th)' },
            ]}
          />
          <Slider id="rad-n0" label="Massa / Aktivitas Awal N₀" value={n0} min={20} max={200} step={10} unit="g" onChange={setN0} />
          <Slider id="rad-t" label="Waktu Berlalu (× t_½)" value={elapsedUnits} min={0} max={5.5} step={0.1} unit="t_½" onChange={setElapsedUnits} />
        </div>
      }
      readouts={[
        { label: `Umur Sampel (${meta.name})`, value: `${fmt(calc.tActual, 1)} ${meta.unit}`, tone: 'accent' },
        { label: 'Sisa Isotop N(t)', value: `${fmt(calc.remaining, 2)} g (${fmt(calc.pctLeft, 1)}%)`, tone: 'success' },
        { label: 'Sudah Meluruh', value: `${fmt(calc.decayed, 2)} g` },
        { label: 'Konstanta Peluruhan λ', value: `${calc.lambda.toExponential(3)} /${meta.unit}` },
      ]}
    />
  );
}

// ============================================================================
// 3. FISIKA: Gelombang Berdiri Tali, Pipa Organa & Harmonik Akustik
// ============================================================================
export function GelombangBerdiriAkustik() {
  const [sysType, setSysType] = useState<'string' | 'open' | 'closed'>('string');
  const [harmonic, setHarmonic] = useState(3); // n
  const [lengthM, setLengthM] = useState(1.2); // m
  const [speedV, setSpeedV] = useState(340); // m/s (tali atau bunyi)
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setPhase((p) => (p + dt * 4.2) % (Math.PI * 200));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const calc = useMemo(() => {
    // Untuk pipa tertutup, harmonik hanya ganjil (1, 3, 5, ...)
    const effN = sysType === 'closed' ? 2 * harmonic - 1 : harmonic;
    const lambda = sysType === 'closed' ? (4 * lengthM) / effN : (2 * lengthM) / effN;
    const freq = speedV / lambda;
    const nodes =
      sysType === 'string'
        ? effN + 1
        : sysType === 'open'
          ? effN
          : (effN + 1) / 2;
    const antinodes =
      sysType === 'string'
        ? effN
        : sysType === 'open'
          ? effN + 1
          : (effN + 1) / 2;
    return { effN, lambda, freq, nodes, antinodes };
  }, [sysType, harmonic, lengthM, speedV]);

  return (
    <LabShell
      equation={`f_n = ${fmt(calc.freq, 1)} Hz  ·  λ = ${fmt(calc.lambda, 3)} m  ·  Harmonik n = ${calc.effN}`}
      onReset={() => {
        setSysType('string');
        setHarmonic(3);
        setLengthM(1.2);
        setSpeedV(340);
        setPlaying(true);
      }}
      legend={[
        { label: 'Profil Gelombang Berdiri y(x,t)', colorVar: '--cv-f1' },
        { label: 'Selubung Amplitudo Maksimum', colorVar: '--cv-f2', dashed: true },
        { label: 'Simpul (Node) Diam', colorVar: '--cv-tan' },
      ]}
      stage={
        <SimCanvas
          height={330}
          testId="lab-sim-gelombang-berdiri"
          draw={(ctx, w, h, theme) => {
            const padL = 44;
            const padR = w - 44;
            const span = padR - padL;
            const midY = h * 0.5;
            const amp = 78;

            const shapeAt = (u: number) => {
              if (sysType === 'string') return Math.sin(calc.effN * Math.PI * u);
              if (sysType === 'open') return Math.cos(calc.effN * Math.PI * u);
              return Math.sin((calc.effN * Math.PI * u) / 2);
            };

            // Pipe/string walls
            if (sysType !== 'string') {
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(padL, midY - amp - 14);
              ctx.lineTo(padR, midY - amp - 14);
              ctx.moveTo(padL, midY + amp + 14);
              ctx.lineTo(padR, midY + amp + 14);
              if (sysType === 'closed') {
                ctx.moveTo(padL, midY - amp - 14);
                ctx.lineTo(padL, midY + amp + 14);
              }
              ctx.stroke();
            }

            // Envelopes (+/-)
            ctx.save();
            ctx.setLineDash([5, 5]);
            ctx.strokeStyle = theme.f2;
            ctx.lineWidth = 1.6;
            for (const sgn of [1, -1]) {
              ctx.beginPath();
              for (let i = 0; i <= 140; i++) {
                const u = i / 140;
                const x = padL + u * span;
                const y = midY - sgn * amp * shapeAt(u);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
              }
              ctx.stroke();
            }
            ctx.restore();

            // Animated standing wave
            const cosT = Math.cos(phase);
            ctx.strokeStyle = theme.f1;
            ctx.lineWidth = 3;
            ctx.beginPath();
            for (let i = 0; i <= 140; i++) {
              const u = i / 140;
              const x = padL + u * span;
              const y = midY - amp * shapeAt(u) * cosT;
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();

            // Mark nodes
            ctx.fillStyle = theme.tan;
            for (let i = 0; i <= 100; i++) {
              const u = i / 100;
              if (Math.abs(shapeAt(u)) < 0.04) {
                const nx = padL + u * span;
                ctx.beginPath();
                ctx.arc(nx, midY, 5, 0, Math.PI * 2);
                ctx.fill();
              }
            }

            ctx.fillStyle = theme.muted;
            ctx.font = '11px "JetBrains Mono", monospace';
            ctx.fillText(`Panjang L = ${fmt(lengthM, 2)} m · Simpul = ${calc.nodes} · Perut = ${calc.antinodes}`, padL, h - 18);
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
          {playing ? 'Jeda Osilasi' : 'Putar Osilasi'}
        </button>
      }
      controls={
        <div className="space-y-2.5">
          <Segmented
            value={sysType}
            onChange={setSysType}
            options={[
              { value: 'string', label: 'Tali Terikat (2 Ujung)' },
              { value: 'open', label: 'Pipa Organa Terbuka' },
              { value: 'closed', label: 'Pipa Tertutup' },
            ]}
          />
          <Slider id="gb-n" label={sysType === 'closed' ? 'Orde Ganjil ke-k' : 'Bilangan Harmonik n'} value={harmonic} min={1} max={5} step={1} unit="" onChange={setHarmonic} />
          <Slider id="gb-l" label="Panjang Tali / Pipa L" value={lengthM} min={0.4} max={3.0} step={0.1} unit="m" onChange={setLengthM} />
          <Slider id="gb-v" label="Cepat Rambat v" value={speedV} min={100} max={500} step={20} unit="m/s" onChange={setSpeedV} />
        </div>
      }
      readouts={[
        { label: 'Frekuensi Resonansi f_n', value: `${fmt(calc.freq, 1)} Hz`, tone: 'accent' },
        { label: 'Panjang Gelombang λ', value: `${fmt(calc.lambda, 3)} m` },
        { label: 'Simpul (Node) / Perut', value: `${calc.nodes} simpul · ${calc.antinodes} perut`, tone: 'success' },
        { label: 'Nada Dasar f₁', value: `${fmt(calc.freq / calc.effN, 1)} Hz` },
      ]}
    />
  );
}

// ============================================================================
// 4. KIMIA: Diagram Fasa P–T, Titik Tripel & Fluida Superkritis
// ============================================================================
export function DiagramFasaPt() {
  const [substance, setSubstance] = useState<'H2O' | 'CO2'>('H2O');
  const [tempC, setTempC] = useState(25); // °C
  const [pressAtm, setPressAtm] = useState(1.0); // atm

  const meta = useMemo(() => {
    if (substance === 'H2O') {
      return {
        name: 'Air (H₂O)',
        tTriple: 0.01,
        pTriple: 0.006,
        tCrit: 374,
        pCrit: 218,
        slopeMeltNegative: true, // anomali es-air
      };
    }
    return {
      name: 'Karbon Dioksida (CO₂)',
      tTriple: -56.6,
      pTriple: 5.11,
      tCrit: 31.1,
      pCrit: 72.8,
      slopeMeltNegative: false,
    };
  }, [substance]);

  const calc = useMemo(() => {
    // Klasifikasi fasa pada kondisi (tempC, pressAtm)
    const meltT =
      substance === 'H2O'
        ? meta.tTriple - 0.0075 * (pressAtm - meta.pTriple)
        : meta.tTriple + 0.022 * (pressAtm - meta.pTriple);
    // Kurva didih perkiraan Clausius-Clapeyron dalam koordinat skematis
    const pBoil =
      substance === 'H2O'
        ? meta.pTriple * Math.exp(0.051 * Math.max(-30, tempC - meta.tTriple))
        : meta.pTriple * Math.exp(0.03 * Math.max(-40, tempC - meta.tTriple));

    let phaseLabel = 'Cair (Liquid)';
    let tone: 'accent' | 'success' | 'warning' = 'accent';
    if (tempC >= meta.tCrit && pressAtm >= meta.pCrit) {
      phaseLabel = 'Fluida Superkritis (SCF)';
      tone = 'warning';
    } else if (tempC < meltT && pressAtm >= meta.pTriple) {
      phaseLabel = 'Padat (Solid)';
      tone = 'accent';
    } else if (pressAtm < meta.pTriple) {
      const pSubl = meta.pTriple * Math.exp(0.065 * (tempC - meta.tTriple));
      phaseLabel = pressAtm >= pSubl ? 'Padat (Solid)' : 'Gas / Uap';
      tone = pressAtm >= pSubl ? 'accent' : 'success';
    } else if (pressAtm < pBoil) {
      phaseLabel = 'Gas / Uap';
      tone = 'success';
    }
    return { meltT, pBoil, phaseLabel, tone };
  }, [substance, tempC, pressAtm, meta]);

  return (
    <LabShell
      equation={`${meta.name}: Titik Tripel (${meta.tTriple}°C, ${meta.pTriple} atm) · Titik Kritis (${meta.tCrit}°C, ${meta.pCrit} atm)`}
      onReset={() => {
        setSubstance('H2O');
        setTempC(25);
        setPressAtm(1.0);
      }}
      legend={[
        { label: 'Batas Sublimasi & Didih', colorVar: '--cv-f1' },
        { label: 'Batas Leleh Padat–Cair', colorVar: '--cv-f2' },
        { label: 'Kondisi Sampel (T, P)', colorVar: '--cv-tan' },
      ]}
      stage={
        <SimCanvas
          height={330}
          testId="lab-sim-diagram-fasa"
          draw={(ctx, w, h, theme) => {
            const padL = 56;
            const padR = w - 28;
            const padT = 34;
            const padB = h - 42;
            const cw = padR - padL;
            const ch = padB - padT;

            // Skema terkalibrasi nonlinier agar Triple & Critical point terbaca jelas
            const tx = (t: number) => {
              const tMin = substance === 'H2O' ? -60 : -100;
              const tMax = substance === 'H2O' ? 430 : 90;
              return padL + ((t - tMin) / (tMax - tMin)) * cw;
            };
            const py = (p: number) => {
              // log scale dari 0.001 hingga 300 atm
              const lp = Math.log10(Math.max(0.001, Math.min(350, p)));
              const lMin = -3;
              const lMax = Math.log10(350);
              return padB - ((lp - lMin) / (lMax - lMin)) * ch;
            };

            const xTr = tx(meta.tTriple);
            const yTr = py(meta.pTriple);
            const xCr = tx(meta.tCrit);
            const yCr = py(meta.pCrit);

            // Region labels
            ctx.fillStyle = theme.muted;
            ctx.font = 'bold 12px "Outfit", sans-serif';
            ctx.fillText('PADAT', padL + cw * 0.08, padT + ch * 0.35);
            ctx.fillText('CAIR', (xTr + xCr) * 0.48, padT + ch * 0.25);
            ctx.fillText('GAS / UAP', padL + cw * 0.58, padB - 28);
            ctx.fillText('SUPERKRITIS', xCr + 8, padT + 22);

            // Sublimation curve
            ctx.strokeStyle = theme.f1;
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(padL + 10, padB - 8);
            ctx.quadraticCurveTo(xTr - 30, yTr + 28, xTr, yTr);
            // Vaporization curve -> Critical
            ctx.quadraticCurveTo((xTr + xCr) * 0.55, yTr - 8, xCr, yCr);
            ctx.stroke();

            // Melting curve
            ctx.strokeStyle = theme.f2;
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(xTr, yTr);
            ctx.lineTo(xTr + (meta.slopeMeltNegative ? -24 : 26), padT + 10);
            ctx.stroke();

            // Critical dashed box
            ctx.save();
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = theme.axis;
            ctx.beginPath();
            ctx.moveTo(xCr, yCr);
            ctx.lineTo(padR, yCr);
            ctx.moveTo(xCr, yCr);
            ctx.lineTo(xCr, padT);
            ctx.stroke();
            ctx.restore();

            // Triple & Critical dots
            ctx.fillStyle = theme.f3;
            ctx.beginPath();
            ctx.arc(xTr, yTr, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = theme.f2;
            ctx.beginPath();
            ctx.arc(xCr, yCr, 5, 0, Math.PI * 2);
            ctx.fill();

            // User probe
            const ux = Math.max(padL + 6, Math.min(padR - 6, tx(tempC)));
            const uy = Math.max(padT + 6, Math.min(padB - 6, py(pressAtm)));
            ctx.fillStyle = theme.tan;
            ctx.beginPath();
            ctx.arc(ux, uy, 6.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = theme.ink;
            ctx.font = 'bold 11px "JetBrains Mono", monospace';
            ctx.fillText(`(${tempC}°C, ${fmt(pressAtm, 2)} atm)`, Math.min(padR - 125, ux + 8), Math.max(padT + 14, uy - 8));
          }}
        />
      }
      controls={
        <div className="space-y-2.5">
          <Segmented
            value={substance}
            onChange={(s) => {
              setSubstance(s);
              if (s === 'CO2') {
                setTempC(20);
                setPressAtm(65);
              } else {
                setTempC(25);
                setPressAtm(1);
              }
            }}
            options={[
              { value: 'H2O', label: 'Air (H₂O) — Anomali Es' },
              { value: 'CO2', label: 'CO₂ (Dry Ice / SCF)' },
            ]}
          />
          <Slider id="pf-t" label="Suhu T" value={tempC} min={substance === 'H2O' ? -40 : -90} max={substance === 'H2O' ? 420 : 80} step={5} unit="°C" onChange={setTempC} />
          <Slider id="pf-p" label="Tekanan P" value={pressAtm} min={0.01} max={260} step={1} unit="atm" onChange={setPressAtm} />
        </div>
      }
      readouts={[
        { label: 'Wujud Fasa Zat Saat Ini', value: calc.phaseLabel, tone: calc.tone },
        { label: 'Kemiringan Kurva Leleh dP/dT', value: meta.slopeMeltNegative ? 'Negatif (Es mengapung)' : 'Positif (Normal)' },
        { label: 'Titik Tripel Zat', value: `${meta.tTriple}°C · ${meta.pTriple} atm` },
        { label: 'Titik Kritis Zat', value: `${meta.tCrit}°C · ${meta.pCrit} atm`, tone: 'warning' },
      ]}
    />
  );
}

// ============================================================================
// 5. KALKULUS: Deret Fourier & Spektrum Harmonik Gelombang Periodik
// ============================================================================
export function DeretFourierHarmonik() {
  const [waveType, setWaveType] = useState<'square' | 'sawtooth' | 'triangle'>('square');
  const [harmonics, setHarmonics] = useState(5);
  const [amp, setAmp] = useState(2.0);

  const fourierVal = useMemo(() => {
    return (x: number) => {
      let sum = 0;
      if (waveType === 'square') {
        for (let k = 0; k < harmonics; k++) {
          const n = 2 * k + 1;
          sum += (4 * amp / (Math.PI * n)) * Math.sin(n * x);
        }
      } else if (waveType === 'sawtooth') {
        for (let n = 1; n <= harmonics; n++) {
          const sign = n % 2 === 1 ? 1 : -1;
          sum += ((2 * amp) / (Math.PI * n)) * sign * Math.sin(n * x);
        }
      } else {
        for (let k = 0; k < harmonics; k++) {
          const n = 2 * k + 1;
          const sign = k % 2 === 0 ? 1 : -1;
          sum += ((8 * amp) / (Math.PI * Math.PI * n * n)) * sign * Math.sin(n * x);
        }
      }
      return sum;
    };
  }, [waveType, harmonics, amp]);

  const targetVal = useMemo(() => {
    return (x: number) => {
      const mod = ((((x + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
      if (waveType === 'square') return mod >= 0 ? amp : -amp;
      if (waveType === 'sawtooth') return (amp * mod) / Math.PI;
      const absM = Math.abs(mod);
      return mod >= 0
        ? amp * (1 - Math.abs(mod - Math.PI / 2) / (Math.PI / 2))
        : -amp * (1 - Math.abs(absM - Math.PI / 2) / (Math.PI / 2));
    };
  }, [waveType, amp]);

  const gibbsPeak = waveType === 'square' ? amp * 1.089 : amp;

  return (
    <LabShell
      equation={`S_${harmonics}(x) = Σ bₙ sin(nx)  ·  ${waveType === 'square' ? 'bₙ = 4A/(nπ), n ganjil' : waveType === 'sawtooth' ? 'bₙ = ±2A/(nπ)' : 'bₙ = ±8A/(n²π²)'}`}
      onReset={() => {
        setWaveType('square');
        setHarmonics(5);
        setAmp(2.0);
      }}
      legend={[
        { label: `Aproksimasi Fourier S_${harmonics}(x)`, colorVar: '--cv-f1' },
        { label: 'Bentuk Gelombang Ideal Target', colorVar: '--cv-f2', dashed: true },
      ]}
      stage={
        <Graph
          height={330}
          testId="lab-graph-fourier"
          view={{ x: [-6.5, 6.5], y: [-3.6, 3.6] }}
          draw={(g) => {
            g.curve(targetVal, g.col('f2'), 1.6, [6, 5]);
            g.curve(fourierVal, g.col('f1'), 2.6);
          }}
        />
      }
      controls={
        <div className="space-y-2.5">
          <Segmented
            value={waveType}
            onChange={setWaveType}
            options={[
              { value: 'square', label: 'Gelombang Kotak' },
              { value: 'sawtooth', label: 'Gigi Gergaji' },
              { value: 'triangle', label: 'Gelombang Segitiga' },
            ]}
          />
          <Slider id="four-n" label="Jumlah Suku Harmonik N" value={harmonics} min={1} max={25} step={1} unit="suku" onChange={setHarmonics} />
          <Slider id="four-a" label="Amplitudo A" value={amp} min={0.8} max={2.8} step={0.2} unit="" onChange={setAmp} />
        </div>
      }
      readouts={[
        { label: 'Harmonik Tertinggi', value: waveType === 'sawtooth' ? `n = ${harmonics}` : `n = ${2 * harmonics - 1}`, tone: 'accent' },
        { label: 'Amplitudo Harmonik Dasar b₁', value: `${fmt(waveType === 'square' ? (4 * amp) / Math.PI : waveType === 'sawtooth' ? (2 * amp) / Math.PI : (8 * amp) / (Math.PI * Math.PI), 3)}` },
        { label: 'Fenomena Gibbs (Puncak)', value: waveType === 'square' ? `~${fmt(gibbsPeak, 2)} (+8,9% overshoot)` : 'Konvergen mulus', tone: waveType === 'square' ? 'warning' : 'success' },
        { label: 'Sifat Simetri Fungsi', value: 'Fungsi Ganjil (Hanya Suku Sinus)' },
      ]}
    />
  );
}

// ============================================================================
// 6. DATA & PELUANG: Uji Hipotesis Statistik, Nilai-p & Kurva Daya (α vs β)
// ============================================================================
function normPdf(x: number, mu: number, sd: number) {
  const z = (x - mu) / sd;
  return Math.exp(-0.5 * z * z) / (sd * Math.sqrt(2 * Math.PI));
}

// Aproksimasi fungsi distribusi kumulatif normal standar Φ(z)
function normCdf(z: number) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.39894228 * Math.exp((-z * z) / 2);
  const p =
    d *
    t *
    (0.3193815 +
      t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

export function UjiHipotesisStatistik() {
  const [alpha, setAlpha] = useState(0.05);
  const [effectD, setEffectD] = useState(0.6); // selisih (mu1 - mu0) / sigma
  const [sampleN, setSampleN] = useState(25);
  const [xObs, setXObs] = useState(0.45); // rata-rata sampel teramati dalam satuan sigma

  const calc = useMemo(() => {
    const se = 1 / Math.sqrt(sampleN); // std error of mean
    // One-tailed upper z_crit untuk uji H1: mu > mu0
    const zCrit =
      alpha <= 0.01 ? 2.326 : alpha <= 0.025 ? 1.96 : alpha <= 0.05 ? 1.645 : 1.282;
    const xCrit = zCrit * se;
    const zBeta = (xCrit - effectD) / se;
    const beta = normCdf(zBeta);
    const power = 1 - beta;
    const zStat = xObs / se;
    const pValue = 1 - normCdf(zStat);
    const rejectH0 = pValue < alpha;
    return { se, zCrit, xCrit, beta, power, zStat, pValue, rejectH0 };
  }, [alpha, effectD, sampleN, xObs]);

  return (
    <LabShell
      equation={`Z_hitung = ${fmt(calc.zStat, 2)}  ·  p-value = ${fmt(calc.pValue, 4)}  (α = ${fmt(alpha, 2)})`}
      onReset={() => {
        setAlpha(0.05);
        setEffectD(0.6);
        setSampleN(25);
        setXObs(0.45);
      }}
      legend={[
        { label: 'Distribusi Nol H₀ (μ₀ = 0)', colorVar: '--cv-f1' },
        { label: 'Distribusi Alternatif H₁ (μ₁)', colorVar: '--cv-f3' },
        { label: 'Batas Kritis (α) & Sampel x̄', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <Graph
          height={330}
          testId="lab-graph-uji-hipotesis"
          view={{ x: [-0.8, 1.5], y: [-0.3, 3.2] }}
          draw={(g) => {
            const pdf0 = (x: number) => normPdf(x, 0, calc.se);
            const pdf1 = (x: number) => normPdf(x, effectD, calc.se);
            // Shade alpha (rejection region under H0)
            g.shadeBetween(pdf0, () => 0, calc.xCrit, 1.5, 'rgba(220, 38, 38, 0.25)', 40);
            // Shade power under H1
            g.shadeBetween(pdf1, () => 0, calc.xCrit, 1.5, g.col('area2'), 40);
            g.curve(pdf0, g.col('f1'), 2.6);
            g.curve(pdf1, g.col('f3'), 2.6);
            g.line(calc.xCrit, 0, calc.xCrit, 2.9, g.col('tan'), 2.0, [5, 4]);
            g.dot(xObs, pdf0(xObs), g.col('tan'), 6.5);
            g.label(calc.xCrit, 2.75, `x_krit=${fmt(calc.xCrit, 2)}`, g.col('tan'), 6, 0);
            g.label(xObs, pdf0(xObs), `x̄=${fmt(xObs, 2)}`, g.col('tan'), 8, -10);
          }}
        />
      }
      controls={
        <div className="space-y-2.5">
          <Segmented
            value={String(alpha)}
            onChange={(v) => setAlpha(Number(v))}
            options={[
              { value: '0.1', label: 'α = 0,10' },
              { value: '0.05', label: 'α = 0,05' },
              { value: '0.025', label: 'α = 0,025' },
              { value: '0.01', label: 'α = 0,01' },
            ]}
          />
          <Slider id="uh-d" label="Efek Sebenarnya δ/σ" value={effectD} min={0.2} max={1.0} step={0.05} unit="" onChange={setEffectD} />
          <Slider id="uh-n" label="Ukuran Sampel n" value={sampleN} min={9} max={81} step={4} unit="sampel" onChange={setSampleN} />
          <Slider id="uh-x" label="Rata-rata Sampel x̄" value={xObs} min={-0.2} max={1.0} step={0.05} unit="σ" onChange={setXObs} />
        </div>
      }
      readouts={[
        { label: 'Keputusan Uji (p < α)', value: calc.rejectH0 ? 'Tolak H₀ (Signifikan)' : 'Gagal Tolak H₀', tone: calc.rejectH0 ? 'success' : 'warning' },
        { label: 'Nilai-p (p-value)', value: `${fmt(calc.pValue, 4)} (Z = ${fmt(calc.zStat, 2)})`, tone: 'accent' },
        { label: 'Galat Tipe II (β)', value: `${fmt(calc.beta * 100, 1)}%` },
        { label: 'Daya Statistik (1 − β)', value: `${fmt(calc.power * 100, 1)}%`, tone: calc.power >= 0.8 ? 'success' : 'warning' },
      ]}
    />
  );
}
