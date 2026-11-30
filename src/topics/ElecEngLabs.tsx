import React, { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import Graph from '../components/Graph';
import SimCanvas from '../components/SimCanvas';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import { fmt } from '../lib/graph';

export function RangkaianRLC() {
  const [R, setR] = useState(40); // Ohm
  const [LmH, setLmH] = useState(120); // mH
  const [CuF, setCuF] = useState(35); // uF
  const [freq, setFreq] = useState(65); // Hz
  const [vRms, setVRms] = useState(120); // V
  const [playing, setPlaying] = useState(true);
  const [phaseT, setPhaseT] = useState(0);

  const L = LmH * 1e-3;
  const C = CuF * 1e-6;
  const omega = 2 * Math.PI * freq;
  const XL = omega * L;
  const XC = 1 / (omega * C);
  const netX = XL - XC;
  const Z = Math.hypot(R, netX);
  const iRms = vRms / Z;
  const phiRad = Math.atan2(netX, R);
  const phiDeg = (phiRad * 180) / Math.PI;
  const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
  const Q = (1 / R) * Math.sqrt(L / C);
  const pReal = vRms * iRms * Math.cos(phiRad);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhaseT((p) => (p + dt * 2.2) % (Math.PI * 2));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const isResonant = Math.abs(freq - f0) / f0 < 0.05;
  const regimeLabel = isResonant
    ? '● RESONANSI (φ ≈ 0°)'
    : XL > XC
      ? '▲ INDUKTIF (Arus Tertinggal)'
      : '▼ KAPASITIF (Arus Mendahului)';

  return (
    <LabShell
      equation={`Z = ${Z.toFixed(1)} Ω · f = ${freq} Hz · f₀ = ${f0.toFixed(1)} Hz`}
      onReset={() => {
        setR(40);
        setLmH(120);
        setCuF(35);
        setFreq(65);
        setVRms(120);
        setPlaying(true);
      }}
      legend={[
        { label: 'Tegangan Sumber v(t) [V]', colorVar: '--cv-f1' },
        { label: 'Arus Rangkaian i(t) [×20 A]', colorVar: '--cv-f2' },
        { label: 'Fasor Resultan Vs', colorVar: '--cv-tan' },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={175}
            testId="lab-sim-rlc-phasor"
            draw={(ctx, w, h, theme) => {
              const cx = w * 0.24;
              const cy = h * 0.54;
              const rPx = 56;

              // Phasor circle
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
              ctx.stroke();

              // Current phasor reference
              const angI = -phaseT;
              const ix = cx + Math.cos(angI) * (rPx * 0.85);
              const iy = cy + Math.sin(angI) * (rPx * 0.85);
              ctx.strokeStyle = theme.f2;
              ctx.lineWidth = 2.6;
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.lineTo(ix, iy);
              ctx.stroke();

              // Voltage phasor leads by phiRad
              const angV = angI - phiRad;
              const vx = cx + Math.cos(angV) * rPx;
              const vy = cy + Math.sin(angV) * rPx;
              ctx.strokeStyle = theme.tan;
              ctx.lineWidth = 2.8;
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.lineTo(vx, vy);
              ctx.stroke();

              ctx.fillStyle = theme.tan;
              ctx.beginPath();
              ctx.arc(vx, vy, 4.5, 0, Math.PI * 2);
              ctx.fill();

              // Right readout panel
              const rx = w * 0.45;
              ctx.fillStyle = theme.muted;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText('DIAGRAM FASOR & REAKTANSI SERI', rx, 36);
              ctx.fillStyle = isResonant ? theme.success : theme.ink;
              ctx.font = 'bold 15px "JetBrains Mono", monospace';
              ctx.fillText(regimeLabel, rx, 62);
              ctx.fillStyle = theme.ink;
              ctx.font = '12px "JetBrains Mono", monospace';
              ctx.fillText(`X_L = ${XL.toFixed(1)} Ω  |  X_C = ${XC.toFixed(1)} Ω  |  R = ${R} Ω`, rx, 92);
              ctx.fillStyle = theme.f1;
              ctx.fillText(`Sudut Fase φ = ${phiDeg >= 0 ? '+' : ''}${phiDeg.toFixed(1)}°  ·  PF = ${Math.cos(phiRad).toFixed(2)}`, rx, 118);
            }}
          />
          <Graph
            height={230}
            testId="lab-graph-rlc"
            view={{ x: [0, 6.28], y: [-240, 240] }}
            draw={(g) => {
              const vPeak = Math.min(220, vRms * 1.414);
              const iScaled = Math.min(200, iRms * 1.414 * 20);
              g.curve((th) => vPeak * Math.sin(th + phaseT), g.col('f1'), 2.6);
              g.curve((th) => iScaled * Math.sin(th + phaseT - phiRad), g.col('f2'), 2.6);
            }}
          />
        </div>
      }
      stageFooter={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
            {playing ? 'Jeda Osiloskop' : 'Putar Osiloskop'}
          </button>
          <button
            type="button"
            onClick={() => setFreq(Math.round(f0))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)] hover:opacity-90"
          >
            Lompat ke Resonansi ({f0.toFixed(1)} Hz)
          </button>
        </div>
      }
      controls={
        <>
          <Slider id="res" label="Resistansi (R)" value={R} min={5} max={150} step={5} unit="Ω" onChange={setR} />
          <Slider id="ind" label="Induktansi (L)" value={LmH} min={10} max={250} step={5} unit="mH" onChange={setLmH} />
          <Slider id="cap" label="Kapasitansi (C)" value={CuF} min={5} max={120} step={5} unit="µF" onChange={setCuF} />
          <Slider id="freq" label="Frekuensi (f)" value={freq} min={15} max={200} step={1} unit="Hz" onChange={setFreq} />
          <Slider id="vrms" label="Tegangan Sumber" value={vRms} min={12} max={220} step={4} unit="V" onChange={setVRms} />
        </>
      }
      readouts={[
        { label: 'Impedansi Total Z', value: `${Z.toFixed(1)} Ω`, tone: isResonant ? 'success' : 'accent' },
        { label: 'Arus Rangkaian I_rms', value: `${iRms.toFixed(2)} A`, tone: 'warning' },
        { label: 'Frekuensi Resonansi f₀', value: `${f0.toFixed(1)} Hz` },
        { label: 'Daya Nyata P · Faktor Q', value: `${pReal.toFixed(0)} W · Q=${Q.toFixed(2)}` },
      ]}
    />
  );
}

export function TransistorOpAmp() {
  const [mode, setMode] = useState<'inverting' | 'noninv' | 'lowpass'>('inverting');
  const [rfK, setRfK] = useState(20); // kOhm
  const [rinK, setRinK] = useState(5); // kOhm
  const [vinPeak, setVinPeak] = useState(2.2); // V
  const [vcc, setVcc] = useState(12); // V
  const [freq, setFreq] = useState(400); // Hz
  const [capNf, setCapNf] = useState(47); // nF

  const fc = 1 / (2 * Math.PI * (rfK * 1e3) * (capNf * 1e-9));
  let idealGain = 1;
  let phaseShift = 0;

  if (mode === 'inverting') {
    idealGain = -(rfK / rinK);
    phaseShift = Math.PI;
  } else if (mode === 'noninv') {
    idealGain = 1 + rfK / rinK;
    phaseShift = 0;
  } else {
    const ratio = freq / fc;
    idealGain = 1 / Math.sqrt(1 + ratio * ratio);
    phaseShift = -Math.atan(ratio);
  }

  const absGain = Math.abs(idealGain);
  const gainDb = 20 * Math.log10(Math.max(1e-4, absGain));
  const unclippedPeak = vinPeak * absGain;
  const isClipped = unclippedPeak > vcc;

  const evalVin = (tMs: number) => vinPeak * Math.sin(2 * Math.PI * (freq / 1000) * tMs);
  const evalVout = (tMs: number) => {
    const raw =
      mode === 'inverting' || mode === 'noninv'
        ? idealGain * evalVin(tMs)
        : vinPeak * absGain * Math.sin(2 * Math.PI * (freq / 1000) * tMs + phaseShift);
    return Math.max(-vcc, Math.min(vcc, raw));
  };

  return (
    <LabShell
      equation={
        mode === 'lowpass'
          ? `f = ${freq} Hz · f_c = ${fc.toFixed(0)} Hz · |A_v| = ${absGain.toFixed(2)}`
          : `A_v = ${fmt(idealGain, 2)} V/V · ±V_cc = ±${vcc} V`
      }
      onReset={() => {
        setMode('inverting');
        setRfK(20);
        setRinK(5);
        setVinPeak(2.2);
        setVcc(12);
        setFreq(400);
        setCapNf(47);
      }}
      legend={[
        { label: 'Keluaran V_out(t) [V]', colorVar: '--cv-f1' },
        { label: 'Masukan V_in(t) [V]', colorVar: '--cv-f2', dashed: true },
        { label: 'Batas Catu ±V_cc', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <Graph
          testId="lab-graph-opamp"
          view={{ x: [0, 5], y: [-18, 18] }}
          draw={(g) => {
            g.line(0, vcc, 5, vcc, g.col('tan'), 1.5, [6, 5]);
            g.line(0, -vcc, 5, -vcc, g.col('tan'), 1.5, [6, 5]);
            g.label(0.15, vcc, `+V_cc = +${vcc}V`, g.col('tan'), 2, -6);
            g.curve((t) => (t >= 0 ? evalVin(t) : NaN), g.col('f2'), 2, [5, 4]);
            g.curve((t) => (t >= 0 ? evalVout(t) : NaN), g.col('f1'), 2.8);
          }}
        />
      }
      controls={
        <>
          <div className="pb-2">
            <div className="mb-1.5 text-xs font-medium text-[var(--muted)]">Konfigurasi Rangkaian</div>
            <Segmented
              value={mode}
              onChange={setMode}
              options={[
                { value: 'inverting', label: 'Inverting' },
                { value: 'noninv', label: 'Non-Inverting' },
                { value: 'lowpass', label: 'Filter RC LPF' },
              ]}
            />
          </div>
          <Slider
            id="rf"
            label={mode === 'lowpass' ? 'Resistor Filter R' : 'Resistor Umpan R_f'}
            value={rfK}
            min={1}
            max={60}
            step={1}
            unit="kΩ"
            onChange={setRfK}
          />
          {mode !== 'lowpass' ? (
            <Slider id="rin" label="Resistor Masukan R_in" value={rinK} min={1} max={20} step={0.5} unit="kΩ" onChange={setRinK} />
          ) : (
            <Slider id="capf" label="Kapasitor Filter C" value={capNf} min={10} max={300} step={5} unit="nF" onChange={setCapNf} />
          )}
          <Slider id="vin" label="Amplitudo V_in" value={vinPeak} min={0.4} max={5} step={0.2} unit="V" onChange={setVinPeak} />
          <Slider id="vcc" label="Tegangan Catu ±V_cc" value={vcc} min={5} max={18} step={1} unit="V" onChange={setVcc} />
          <Slider id="fop" label="Frekuensi Sinyal" value={freq} min={100} max={2000} step={50} unit="Hz" onChange={setFreq} />
        </>
      }
      readouts={[
        { label: 'Penguatan |A_v|', value: `${absGain.toFixed(2)}× (${gainDb.toFixed(1)} dB)`, tone: 'accent' },
        { label: 'Puncak V_out Ideal', value: `${unclippedPeak.toFixed(2)} V` },
        {
          label: 'Status Sinyal',
          value: isClipped ? '▲ KLIP SATURASI' : '● LINEAR AMAN',
          tone: isClipped ? 'danger' : 'success',
        },
        {
          label: mode === 'lowpass' ? 'Frekuensi Potong f_c' : 'Pergeseran Fase',
          value: mode === 'lowpass' ? `${fc.toFixed(0)} Hz` : `${Math.round((phaseShift * 180) / Math.PI)}°`,
          tone: 'warning',
        },
      ]}
    />
  );
}

export function KonverterBuck() {
  const [vin, setVin] = useState(24); // V
  const [dutyPct, setDutyPct] = useState(50); // %
  const [fsKhz, setFsKhz] = useState(50); // kHz
  const [indUh, setIndUh] = useState(120); // uH
  const [rLoad, setRLoad] = useState(6); // Ohm

  const D = dutyPct / 100;
  const fs = fsKhz * 1e3;
  const L = indUh * 1e-6;
  const vOut = D * vin;
  const iOut = vOut / rLoad;
  const deltaIL = (vOut * (1 - D)) / (fs * L);
  const iMin = iOut - deltaIL / 2;
  const iMax = iOut + deltaIL / 2;
  const isCCM = iMin >= 0;
  const pOut = vOut * iOut;

  // Triangle current waveform over 3 switching cycles (in units of T_s)
  const evalIL = (cyc: number) => {
    if (cyc < 0 || cyc > 3) return NaN;
    const f = cyc - Math.floor(cyc);
    const low = Math.max(0, iMin);
    if (f <= D) return low + (f / D) * (iMax - low);
    return Math.max(0, iMax - ((f - D) / (1 - D)) * (iMax - low));
  };

  return (
    <LabShell
      equation={`V_out = D·V_in = ${vOut.toFixed(1)} V · ΔI_L = ${deltaIL.toFixed(2)} A`}
      onReset={() => {
        setVin(24);
        setDutyPct(50);
        setFsKhz(50);
        setIndUh(120);
        setRLoad(6);
      }}
      legend={[
        { label: 'Arus Induktor i_L(t) [A]', colorVar: '--cv-f1' },
        { label: 'Arus Beban Rata-rata I_out [A]', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <Graph
          testId="lab-graph-buck"
          view={{ x: [0, 3], y: [-0.5, Math.max(6, Math.ceil(iMax * 1.25))] }}
          draw={(g) => {
            g.line(0, iOut, 3, iOut, g.col('tan'), 1.8, [6, 4]);
            g.label(0.1, iOut, `I_out=${iOut.toFixed(2)} A`, g.col('tan'), 2, -8);
            g.curve(evalIL, g.col('f1'), 2.8);
          }}
        />
      }
      controls={
        <>
          <Slider id="bk-vin" label="Tegangan Input V_in" value={vin} min={12} max={48} step={2} unit="V" onChange={setVin} />
          <Slider id="bk-d" label="Duty Cycle (D)" value={dutyPct} min={10} max={90} step={5} unit="%" onChange={setDutyPct} />
          <Slider id="bk-fs" label="Frekuensi Switching" value={fsKhz} min={20} max={150} step={5} unit="kHz" onChange={setFsKhz} />
          <Slider id="bk-l" label="Induktansi (L)" value={indUh} min={30} max={300} step={10} unit="µH" onChange={setIndUh} />
          <Slider id="bk-r" label="Beban (R)" value={rLoad} min={2} max={24} step={1} unit="Ω" onChange={setRLoad} />
        </>
      }
      readouts={[
        { label: 'Tegangan Keluaran V_out', value: `${vOut.toFixed(2)} V`, tone: 'accent' },
        { label: 'Arus Rata-rata · Daya', value: `${iOut.toFixed(2)} A · ${pOut.toFixed(1)} W`, tone: 'success' },
        { label: 'Ripple Arus ΔI_L', value: `${deltaIL.toFixed(2)} A`, tone: 'warning' },
        { label: 'Mode Konduksi', value: isCCM ? '● CCM (Kontinu)' : '▲ DCM (Diskontinu)', tone: isCCM ? 'success' : 'danger' },
      ]}
    />
  );
}

