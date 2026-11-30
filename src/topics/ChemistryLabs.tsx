import React, { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import Graph from '../components/Graph';
import SimCanvas from '../components/SimCanvas';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import { fmt } from '../lib/graph';

export function TitrasiAsamBasa() {
  const [acidType, setAcidType] = useState<'kuat' | 'lemah'>('lemah');
  const [cAcid, setCAcid] = useState(0.1);
  const [vBase, setVBase] = useState(18);
  const [indicator, setIndicator] = useState<'pp' | 'btb'>('pp');

  const vAcid = 25; // mL
  const cBase = 0.1; // NaOH 0.1 M
  const ka = 1.75e-5; // CH3COOH pKa = 4.76
  const pKa = -Math.log10(ka);
  const kw = 1e-14;

  const calcPH = (vb: number) => {
    const nAcid = cAcid * vAcid;
    const nBase = cBase * vb;
    const totalV = vAcid + vb;

    if (acidType === 'kuat') {
      if (nBase < nAcid - 1e-9) {
        const h = (nAcid - nBase) / totalV;
        return Math.max(0, -Math.log10(h));
      }
      if (Math.abs(nBase - nAcid) <= 1e-6) return 7;
      const oh = (nBase - nAcid) / totalV;
      return Math.min(14, 14 + Math.log10(oh));
    }

    // Weak acid + strong base
    if (vb <= 0.001) {
      const h = Math.sqrt(ka * cAcid);
      return -Math.log10(h);
    }
    if (nBase < nAcid - 1e-6) {
      const salt = nBase / totalV;
      const remAcid = (nAcid - nBase) / totalV;
      return Math.max(1, Math.min(13, pKa + Math.log10(salt / remAcid)));
    }
    if (Math.abs(nBase - nAcid) <= 0.02) {
      const cb = nAcid / totalV;
      const kb = kw / ka;
      const oh = Math.sqrt(kb * cb);
      return 14 + Math.log10(oh);
    }
    const excessOh = (nBase - nAcid) / totalV;
    return Math.min(14, 14 + Math.log10(excessOh));
  };

  const vEq = (cAcid * vAcid) / cBase;
  const currentPH = calcPH(vBase);
  const eqPH = calcPH(vEq);

  const flaskColor =
    indicator === 'pp'
      ? currentPH < 8.2
        ? 'rgba(148, 163, 184, 0.25)'
        : currentPH < 10.0
          ? 'rgba(244, 114, 182, 0.45)'
          : 'rgba(219, 39, 119, 0.72)'
      : currentPH < 6.0
        ? 'rgba(250, 204, 21, 0.65)'
        : currentPH < 7.6
          ? 'rgba(16, 185, 129, 0.6)'
          : 'rgba(37, 99, 235, 0.65)';

  return (
    <LabShell
      equation={`25 mL ${acidType === 'lemah' ? 'CH₃COOH' : 'HCl'} ${fmt(cAcid, 2)}M + ${vBase} mL NaOH 0,10M`}
      onReset={() => {
        setAcidType('lemah');
        setCAcid(0.1);
        setVBase(18);
        setIndicator('pp');
      }}
      legend={[
        { label: 'Kurva Titrasi pH vs Volume NaOH', colorVar: '--cv-f1' },
        { label: 'Titik saat ini (V_NaOH, pH)', colorVar: '--cv-tan' },
        { label: 'Titik Ekuivalen (V_eq)', colorVar: '--cv-f3', dashed: true },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={155}
            testId="lab-sim-flask"
            draw={(ctx, w, h, theme) => {
              // Draw stylized buret & Erlenmeyer flask color indicator
              const cx = w * 0.28;
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 2;
              // Buret tube
              ctx.strokeRect(cx - 8, 14, 16, 46);
              ctx.beginPath();
              ctx.moveTo(cx, 60);
              ctx.lineTo(cx, 74);
              ctx.stroke();

              // Erlenmeyer flask body
              ctx.beginPath();
              ctx.moveTo(cx - 12, 80);
              ctx.lineTo(cx + 12, 80);
              ctx.lineTo(cx + 38, 138);
              ctx.lineTo(cx - 38, 138);
              ctx.closePath();
              ctx.fillStyle = flaskColor;
              ctx.fill();
              ctx.stroke();

              // Digital pH Meter box on right
              const bx = w * 0.48;
              ctx.strokeStyle = theme.axis;
              ctx.strokeRect(bx, 24, w * 0.44, 106);
              ctx.fillStyle = theme.muted;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText('DIGITAL pH METER & INDIKATOR', bx + 16, 48);
              ctx.fillStyle = currentPH >= 7 ? theme.f1 : theme.f2;
              ctx.font = 'bold 28px "JetBrains Mono", monospace';
              ctx.fillText(`pH ${currentPH.toFixed(2)}`, bx + 16, 88);
              ctx.fillStyle = theme.ink;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText(
                `Status: ${Math.abs(vBase - vEq) < 0.8 ? '● TITIK EKUIVALEN' : vBase < vEq ? '▲ ASAM / BUFFER' : '■ BASA BERLEBIH'}`,
                bx + 16,
                114
              );
            }}
          />
          <Graph
            height={260}
            testId="lab-graph-titration"
            view={{ x: [0, 50], y: [0, 14] }}
            draw={(g) => {
              g.line(vEq, 0, vEq, 14, g.col('f3'), 1.5, [5, 4]);
              g.curve((vb) => (vb >= 0 && vb <= 50 ? calcPH(vb) : NaN), g.col('f1'), 3);
              g.dot(vEq, eqPH, g.col('f3'), 5.5);
              g.dot(vBase, currentPH, g.col('tan'), 6.5);
              g.label(vBase, currentPH, `(${vBase}mL, ${currentPH.toFixed(2)})`, g.col('tan'), 8, -10);
            }}
          />
        </div>
      }
      controls={
        <>
          <div className="pb-2 flex flex-wrap gap-3">
            <div>
              <div className="mb-1 text-xs font-medium text-[var(--muted)]">Jenis Analit Asam</div>
              <Segmented
                value={acidType}
                onChange={setAcidType}
                options={[
                  { value: 'lemah', label: 'CH₃COOH (Lemah)' },
                  { value: 'kuat', label: 'HCl (Kuat)' },
                ]}
              />
            </div>
            <div>
              <div className="mb-1 text-xs font-medium text-[var(--muted)]">Indikator Warna</div>
              <Segmented
                value={indicator}
                onChange={setIndicator}
                options={[
                  { value: 'pp', label: 'Fenolftalein' },
                  { value: 'btb', label: 'Bromtimol Biru' },
                ]}
              />
            </div>
          </div>
          <Slider id="c-acid" label="Konsentrasi Asam" value={cAcid} min={0.05} max={0.18} step={0.01} unit="M" onChange={setCAcid} />
          <Slider id="v-base" label="Volume NaOH (V)" value={vBase} min={0} max={50} step={0.5} unit="mL" onChange={setVBase} />
        </>
      }
      readouts={[
        { label: 'pH Larutan Saat Ini', value: currentPH.toFixed(2), tone: 'accent' },
        { label: 'Volume Ekuivalen (V_eq)', value: `${vEq.toFixed(1)} mL`, tone: 'success' },
        { label: 'pH Ekuivalen', value: eqPH.toFixed(2) },
        { label: 'Sifat Larutan', value: currentPH < 6.8 ? 'Asam' : currentPH > 7.2 ? 'Basa' : 'Netral' },
      ]}
    />
  );
}

export function KinetikaReaksi() {
  const [order, setOrder] = useState<'0' | '1' | '2'>('1');
  const [tempK, setTempK] = useState(310);
  const [eaKcal, setEaKcal] = useState(12); // kJ/mol scaled -> 20..60 kJ/mol
  const [c0, setC0] = useState(1.0);
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState(0);

  // Arrhenius k(T) normalized for clean visualization over 0..10s
  const R = 8.314e-3; // kJ / (mol K)
  const kRate = 1.6e3 * Math.exp(-(eaKcal * 1.8) / (R * tempK));

  const concAt = (t: number) => {
    if (t < 0) return NaN;
    if (order === '0') return Math.max(0, c0 - kRate * 0.2 * t);
    if (order === '1') return c0 * Math.exp(-kRate * t);
    return c0 / (1 + kRate * c0 * t);
  };

  const tHalf =
    order === '0'
      ? c0 / (2 * kRate * 0.2)
      : order === '1'
        ? Math.LN2 / kRate
        : 1 / (kRate * c0);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase((p) => (p + dt * (0.6 + kRate * 2)) % 100);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, kRate]);

  return (
    <LabShell
      equation={`Orde ${order} · T = ${tempK} K · k = ${fmt(kRate, 3)}`}
      onReset={() => {
        setOrder('1');
        setTempK(310);
        setEaKcal(12);
        setC0(1.0);
      }}
      legend={[
        { label: 'Konsentrasi Reaktan [A](t)', colorVar: '--cv-f1' },
        { label: 'Konsentrasi Produk [P](t)', colorVar: '--cv-f3' },
        { label: 'Waktu paruh t₁/₂', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={145}
            testId="lab-sim-kinetics"
            draw={(ctx, w, h, theme) => {
              // Molecular collision box
              ctx.fillStyle = theme.muted;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText(`KAMAR TUMBUKAN MOLEKUL (${tempK} K) — Laju Relatif ${kRate.toFixed(3)}`, 14, 22);
              const count = 26;
              for (let i = 0; i < count; i++) {
                const px = 24 + ((i * 73 + phase * (18 + (i % 5) * 4)) % (w - 48));
                const py = 40 + ((i * 41 + Math.sin(phase * 0.25 + i) * 35 + 60) % (h - 54));
                const isProduct = i / count < 1 - concAt(3) / c0;
                ctx.fillStyle = isProduct ? theme.f3 : theme.f1;
                ctx.beginPath();
                ctx.arc(px, py, 5, 0, Math.PI * 2);
                ctx.fill();
              }
            }}
          />
          <Graph
            height={260}
            testId="lab-graph-kinetics"
            view={{ x: [0, 10], y: [0, 1.5] }}
            draw={(g) => {
              if (tHalf <= 10) {
                g.line(tHalf, 0, tHalf, 1.5, g.col('tan'), 1.5, [5, 4]);
                g.dot(tHalf, c0 / 2, g.col('tan'), 5.5);
                g.label(tHalf, c0 / 2, `t₁/₂ = ${tHalf.toFixed(2)}s`, g.col('tan'), 8, -10);
              }
              g.curve((t) => concAt(t), g.col('f1'), 3);
              g.curve((t) => (t >= 0 ? c0 - concAt(t) : NaN), g.col('f3'), 2.5);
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
          {playing ? 'Jeda Molekul' : 'Gerakkan Molekul'}
        </button>
      }
      controls={
        <>
          <div className="pb-2">
            <div className="mb-1 text-xs font-medium text-[var(--muted)]">Orde Reaksi</div>
            <Segmented
              value={order}
              onChange={setOrder}
              options={[
                { value: '0', label: 'Orde 0' },
                { value: '1', label: 'Orde 1' },
                { value: '2', label: 'Orde 2' },
              ]}
            />
          </div>
          <Slider id="temp-k" label="Suhu Reaksi (T)" value={tempK} min={270} max={380} step={5} unit="K" onChange={setTempK} />
          <Slider id="ea" label="Energi Aktivasi" value={eaKcal} min={8} max={24} step={1} unit="kJ/mol" onChange={setEaKcal} />
          <Slider id="c0" label="Konsentrasi [A]₀" value={c0} min={0.4} max={1.4} step={0.1} unit="M" onChange={setC0} />
        </>
      }
      readouts={[
        { label: 'Konstanta Laju k(T)', value: fmt(kRate, 3), tone: 'accent' },
        { label: 'Waktu Paruh t₁/₂', value: `${tHalf.toFixed(2)} s`, tone: 'warning' },
        { label: '[A] saat t = 3s', value: `${concAt(3).toFixed(3)} M` },
        { label: 'Konversi di t = 3s', value: `${(((c0 - concAt(3)) / c0) * 100).toFixed(1)}%`, tone: 'success' },
      ]}
    />
  );
}

export function KesetimbanganKimia() {
  const [tempC, setTempC] = useState(420); // °C
  const [pressAtm, setPressAtm] = useState(120); // atm
  const [ratioH2N2, setRatioH2N2] = useState(3.0); // stoichiometric = 3

  // Haber-Bosch: N2 + 3H2 <-> 2NH3, ΔH° = -92.4 kJ/mol
  const kpAtTemp = (tc: number) => {
    const tk = tc + 273.15;
    // Van't Hoff approximation calibrated around Kp(723K) ≈ 6.5e-5 atm^-2
    return Math.exp(10900 / tk - 24.7);
  };

  // Solve equilibrium conversion xi in [0, min(nN2, nH2/3)] for 1 mol N2 + ratioH2N2 mol H2
  const calcYieldPct = (tc: number, p: number) => {
    const kp = kpAtTemp(tc);
    const nN0 = 1.0;
    const nH0 = ratioH2N2;
    const maxXi = Math.min(nN0, nH0 / 3) * 0.999;

    const eqRes = (xi: number) => {
      const nN = nN0 - xi;
      const nH = nH0 - 3 * xi;
      const nA = 2 * xi;
      const nTot = nN + nH + nA;
      const qVal =
        ((nA * nA * nTot * nTot) / Math.max(1e-12, nN * Math.pow(nH, 3))) /
        Math.pow(p, 2);
      return qVal - kp;
    };

    let lo = 0;
    let hi = maxXi;
    for (let i = 0; i < 40; i++) {
      const mid = 0.5 * (lo + hi);
      if (eqRes(mid) < 0) lo = mid;
      else hi = mid;
    }
    const xi = 0.5 * (lo + hi);
    const nTot = nN0 + nH0 - 2 * xi;
    const molFracNh3 = (2 * xi) / nTot;
    const convN2 = (xi / maxXi) * 100;
    return { molFracPct: molFracNh3 * 100, convN2, kp };
  };

  const curr = calcYieldPct(tempC, pressAtm);
  const shiftLabel =
    curr.convN2 >= 35
      ? '● BERGESER KE PRODUK (NH₃ Tinggi)'
      : curr.convN2 >= 18
        ? '■ KESETIMBANGAN MODERAT'
        : '▲ BERGESER KE REAKTAN (Suhu Terlalu Tinggi / P Rendah)';

  return (
    <LabShell
      equation={`N₂ + 3H₂ ⇌ 2NH₃ (ΔH = −92,4 kJ) · T=${tempC}°C · P=${pressAtm} atm`}
      onReset={() => {
        setTempC(420);
        setPressAtm(120);
        setRatioH2N2(3.0);
      }}
      legend={[
        { label: 'Konversi N₂ → NH₃ (%) terhadap Tekanan (atm)', colorVar: '--cv-f1' },
        { label: 'Titik operasi saat ini', colorVar: '--cv-tan' },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={145}
            testId="lab-sim-equilibrium"
            draw={(ctx, w, h, theme) => {
              const padL = 24;
              const barW = w - 48;
              const nh3Share = Math.min(1, curr.molFracPct / 65);
              ctx.fillStyle = theme.muted;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText('KOMPOSISI KESETIMBANGAN REAKTOR HABER–BOSCH', padL, 26);

              // Progress bar showing NH3 mole fraction vs unreacted gas
              ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
              ctx.fillRect(padL, 44, barW, 30);
              ctx.fillStyle = theme.f3;
              ctx.fillRect(padL, 44, barW * nh3Share, 30);
              ctx.strokeStyle = theme.axis;
              ctx.strokeRect(padL, 44, barW, 30);

              ctx.fillStyle = theme.ink;
              ctx.font = 'bold 13px "JetBrains Mono", monospace';
              ctx.fillText(`Fraksi NH₃: ${curr.molFracPct.toFixed(1)}%  ·  Konversi Pereaksi Pembatas: ${curr.convN2.toFixed(1)}%`, padL, 100);
              ctx.fillStyle = curr.convN2 >= 35 ? theme.success : curr.convN2 >= 18 ? theme.tan : theme.danger;
              ctx.fillText(shiftLabel, padL, 124);
            }}
          />
          <Graph
            height={250}
            testId="lab-graph-equilibrium"
            view={{ x: [0, 260], y: [0, 90] }}
            draw={(g) => {
              g.curve((p) => (p >= 5 && p <= 250 ? calcYieldPct(tempC, p).convN2 : NaN), g.col('f1'), 2.8);
              g.dot(pressAtm, curr.convN2, g.col('tan'), 6);
              g.label(pressAtm, curr.convN2, `${curr.convN2.toFixed(1)}%`, g.col('tan'), 8, -10);
            }}
          />
        </div>
      }
      controls={
        <>
          <Slider id="eq-temp" label="Suhu Reaktor (T)" value={tempC} min={250} max={650} step={10} unit="°C" onChange={setTempC} />
          <Slider id="eq-press" label="Tekanan Total (P)" value={pressAtm} min={10} max={240} step={5} unit="atm" onChange={setPressAtm} />
          <Slider id="eq-ratio" label="Rasio Umpan H₂/N₂" value={ratioH2N2} min={1.5} max={5.0} step={0.25} onChange={setRatioH2N2} />
        </>
      }
      readouts={[
        { label: 'Konversi Kesetimbangan', value: `${curr.convN2.toFixed(1)}%`, tone: 'success' },
        { label: 'Fraksi Mol NH₃ Gas', value: `${curr.molFracPct.toFixed(1)}%`, tone: 'accent' },
        { label: 'Konstanta Kp(T)', value: curr.kp < 0.01 ? curr.kp.toExponential(2) : curr.kp.toFixed(4) },
        { label: 'Efek Suhu (Eksotermis)', value: 'Tinggi T → Kurangi K_p' },
      ]}
    />
  );
}

/**
 * Kimia: Sel Galvani, Persamaan Nernst & Elektrolisis Hukum Faraday
 */
export function ElektrokimiaNernst() {
  const [cellPair, setCellPair] = useState<'zn-cu' | 'fe-ag'>('zn-cu');
  const [concAnode, setConcAnode] = useState(0.5); // M [Zn2+] or [Fe2+]
  const [concCathode, setConcCathode] = useState(1.0); // M [Cu2+] or [Ag+]
  const [currentA, setCurrentA] = useState(4.0); // A for Faraday deposition
  const [timeMin, setTimeMin] = useState(30); // min

  const eStd = cellPair === 'zn-cu' ? 1.1 : 1.24; // Zn|Cu = 1.10V, Fe(-0.44)|Ag(+0.80) = 1.24V
  const nElec = 2;
  const qReact = cellPair === 'zn-cu' ? concAnode / concCathode : concAnode / (concCathode * concCathode);
  const eCell = eStd - (0.0592 / nElec) * Math.log10(Math.max(1e-6, qReact));
  const deltaGKj = (-nElec * 96485 * eCell) / 1000;

  // Faraday mass on cathode: m = (I * t * M) / (n * F)
  const molarMass = cellPair === 'zn-cu' ? 63.55 : 107.87;
  const faradayN = cellPair === 'zn-cu' ? 2 : 1;
  const massDepG = (currentA * (timeMin * 60) * molarMass) / (faradayN * 96485);

  return (
    <LabShell
      equation={`E_sel = E° − (0,0592/${nElec}) log Q = ${eCell.toFixed(3)} V  ·  m_katoda = ${massDepG.toFixed(3)} g`}
      onReset={() => {
        setCellPair('zn-cu');
        setConcAnode(0.5);
        setConcCathode(1.0);
        setCurrentA(4.0);
        setTimeMin(30);
      }}
      legend={[
        { label: 'Potensial Sel Nernst E_sel vs Konsentrasi Katoda', colorVar: '--cv-f1' },
        { label: 'Potensial Standar E°', colorVar: '--cv-f3', dashed: true },
        { label: 'Kondisi Konsentrasi Saat Ini', colorVar: '--cv-tan' },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={160}
            testId="lab-sim-electrochem"
            draw={(ctx, w, h, theme) => {
              const leftX = w * 0.22;
              const rightX = w * 0.56;
              // Beakers
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 2;
              ctx.strokeRect(leftX - 42, 46, 84, 86);
              ctx.strokeRect(rightX - 42, 46, 84, 86);
              ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
              ctx.fillRect(leftX - 40, 72, 80, 58);
              ctx.fillStyle = 'rgba(56, 189, 248, 0.26)';
              ctx.fillRect(rightX - 40, 72, 80, 58);

              // Electrodes
              ctx.fillStyle = theme.f2;
              ctx.fillRect(leftX - 8, 34, 16, 78);
              ctx.fillStyle = theme.f1;
              ctx.fillRect(rightX - 8, 34, 16, 78);

              // Wire + Voltmeter
              ctx.strokeStyle = theme.tan;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(leftX, 34);
              ctx.lineTo(leftX, 16);
              ctx.lineTo(rightX, 16);
              ctx.lineTo(rightX, 34);
              ctx.stroke();

              const midX = (leftX + rightX) / 2;
              ctx.fillStyle = theme.bg;
              ctx.strokeStyle = theme.tan;
              ctx.beginPath();
              ctx.arc(midX, 16, 16, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = theme.tan;
              ctx.font = 'bold 10px "JetBrains Mono", monospace';
              ctx.fillText(`${eCell.toFixed(2)}V`, midX - 15, 20);

              // Labels
              ctx.fillStyle = theme.ink;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText(cellPair === 'zn-cu' ? 'Anoda Zn (−)' : 'Anoda Fe (−)', leftX - 40, 148);
              ctx.fillText(cellPair === 'zn-cu' ? 'Katoda Cu (+)' : 'Katoda Ag (+)', rightX - 40, 148);
              ctx.fillStyle = theme.f3;
              ctx.font = 'bold 12px "JetBrains Mono", monospace';
              ctx.fillText(`ΔG = ${deltaGKj.toFixed(1)} kJ/mol`, w * 0.72, 68);
              ctx.fillText(`Endapan Katoda:`, w * 0.72, 94);
              ctx.fillStyle = theme.tan;
              ctx.fillText(`${massDepG.toFixed(3)} g (${cellPair === 'zn-cu' ? 'Cu' : 'Ag'})`, w * 0.72, 114);
            }}
          />
          <Graph
            height={230}
            testId="lab-graph-nernst"
            view={{ x: [0.05, 2.5], y: [eStd - 0.12, eStd + 0.12] }}
            draw={(g) => {
              g.line(0.05, eStd, 2.5, eStd, g.col('f3'), 1.8, [6, 5]);
              g.curve(
                (cCath) => {
                  if (cCath <= 0.02) return NaN;
                  const q = cellPair === 'zn-cu' ? concAnode / cCath : concAnode / (cCath * cCath);
                  return eStd - (0.0592 / nElec) * Math.log10(q);
                },
                g.col('f1'),
                2.6
              );
              g.dot(concCathode, eCell, g.col('tan'), 6);
              g.label(concCathode, eCell, `${eCell.toFixed(3)} V`, g.col('tan'), 8, -12);
            }}
          />
        </div>
      }
      controls={
        <>
          <div className="pb-2">
            <div className="mb-1 text-xs font-medium text-[var(--muted)]">Pasangan Elektroda Sel Galvani</div>
            <Segmented
              value={cellPair}
              onChange={setCellPair}
              options={[
                { value: 'zn-cu', label: 'Zn | Cu (E°=1,10 V)' },
                { value: 'fe-ag', label: 'Fe | Ag (E°=1,24 V)' },
              ]}
            />
          </div>
          <Slider id="ner-a" label="Konsentrasi Ion Anoda" value={concAnode} min={0.05} max={2.0} step={0.05} unit="M" onChange={setConcAnode} />
          <Slider id="ner-c" label="Konsentrasi Ion Katoda" value={concCathode} min={0.05} max={2.0} step={0.05} unit="M" onChange={setConcCathode} />
          <Slider id="far-i" label="Arus Elektrolisis (I)" value={currentA} min={0.5} max={15} step={0.5} unit="A" onChange={setCurrentA} />
          <Slider id="far-t" label="Waktu Elektrolisis (t)" value={timeMin} min={5} max={120} step={5} unit="mnt" onChange={setTimeMin} />
        </>
      }
      readouts={[
        { label: 'Potensial Sel E_sel', value: `${eCell.toFixed(3)} V`, tone: 'accent' },
        { label: 'Energi Bebas Gibbs ΔG', value: `${deltaGKj.toFixed(1)} kJ/mol`, tone: deltaGKj < 0 ? 'success' : 'danger' },
        { label: 'Massa Endapan Faraday', value: `${massDepG.toFixed(3)} g`, tone: 'warning' },
        { label: 'Muatan Listrik (Q = I·t)', value: `${(currentA * timeMin * 60).toLocaleString('id-ID')} C` },
      ]}
    />
  );
}

export function TermokimiaEntalpi() {
  const [rxnType, setRxnType] = useState<'eksoterm' | 'endoterm'>('eksoterm');
  const [useCatalyst, setUseCatalyst] = useState(true);
  const [deltaHMag, setDeltaHMag] = useState(90); // kJ/mol
  const [eaBase, setEaBase] = useState(110); // kJ/mol
  const [massWaterG, setMassWaterG] = useState(250); // gram
  const [moles, setMoles] = useState(0.2); // mol

  const deltaHSigned = rxnType === 'eksoterm' ? -deltaHMag : deltaHMag;
  const eaForward = Math.max(rxnType === 'endoterm' ? deltaHMag + 20 : 25, eaBase);
  const eaCat = eaForward * 0.65;
  const qTotalJ = moles * deltaHMag * 1000;
  const deltaT = (rxnType === 'eksoterm' ? 1 : -1) * (qTotalJ / (massWaterG * 4.184));
  const tFinal = 25 + deltaT;

  const profileCurve = (xi: number, eaPeak: number) => {
    // smooth Gaussian hill + sigmoid enthalpy transition along xi in [0, 1]
    const baseReact = 60;
    const baseProd = baseReact + (rxnType === 'eksoterm' ? -deltaHMag * 0.45 : deltaHMag * 0.45);
    const sig = 1 / (1 + Math.exp(-10 * (xi - 0.5)));
    const baseline = baseReact * (1 - sig) + baseProd * sig;
    const barrier = (eaPeak * 0.45) * Math.exp(-26 * (xi - 0.45) ** 2);
    return baseline + barrier;
  };

  return (
    <LabShell
      equation={`ΔH = ${deltaHSigned > 0 ? `+${deltaHSigned}` : deltaHSigned} kJ/mol  ·  q = m·c·ΔT = ${fmt(qTotalJ / 1000, 2)} kJ  ·  T_akhir = ${fmt(tFinal, 1)} °C`}
      onReset={() => {
        setRxnType('eksoterm');
        setUseCatalyst(true);
        setDeltaHMag(90);
        setEaBase(110);
        setMassWaterG(250);
        setMoles(0.2);
      }}
      legend={[
        { label: 'Profil Energi Tanpa Katalis (Eₐ)', colorVar: '--cv-f1' },
        ...(useCatalyst ? [{ label: 'Jalur Katalis (Eₐ diturunkan)', colorVar: '--cv-f3', dashed: true }] : []),
        { label: 'Entalpi Reaktan & Produk', colorVar: '--cv-tan' },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={145}
            testId="lab-sim-thermochem"
            draw={(ctx, w, h, theme) => {
              const bx = 28;
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 2;
              ctx.strokeRect(bx, 32, 92, 92);
              ctx.fillStyle = rxnType === 'eksoterm' ? 'rgba(251, 146, 60, 0.25)' : 'rgba(56, 189, 248, 0.25)';
              ctx.fillRect(bx + 2, 54, 88, 68);

              // Thermometer bar
              const tx = 148;
              const barW = Math.max(120, w - 180);
              const tFrac = Math.min(1, Math.max(0.05, tFinal / 90));
              ctx.fillStyle = theme.muted;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText(`KALORIMETER BOM / LARUTAN (${massWaterG} g H₂O, c = 4,184 J/g·°C)`, tx, 38);
              ctx.strokeStyle = theme.axis;
              ctx.strokeRect(tx, 52, barW, 24);
              ctx.fillStyle = rxnType === 'eksoterm' ? theme.f2 : theme.f1;
              ctx.fillRect(tx, 52, barW * tFrac, 24);

              ctx.fillStyle = theme.ink;
              ctx.font = 'bold 13px "JetBrains Mono", monospace';
              ctx.fillText(`T_awal = 25,0 °C → T_akhir = ${fmt(tFinal, 1)} °C (ΔT = ${deltaT >= 0 ? `+${fmt(deltaT, 1)}` : fmt(deltaT, 1)} °C)`, tx, 102);
              ctx.fillStyle = rxnType === 'eksoterm' ? theme.f2 : theme.f1;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText(
                rxnType === 'eksoterm'
                  ? '● REAKSI EKSOTERMIS: Melepas kalor ke lingkungan'
                  : '▲ REAKSI ENDOTERMIS: Menyerap kalor dari lingkungan',
                tx,
                124
              );
            }}
          />
          <Graph
            height={235}
            testId="lab-graph-thermochem"
            view={{ x: [0, 1], y: [0, 150] }}
            draw={(g) => {
              const eR = profileCurve(0.01, eaForward);
              const eP = profileCurve(0.99, eaForward);
              g.line(0, eR, 1, eR, g.col('tan'), 1.5, [4, 4]);
              g.line(0, eP, 1, eP, g.col('tan'), 1.5, [4, 4]);
              g.curve((x) => (x >= 0 && x <= 1 ? profileCurve(x, eaForward) : NaN), g.col('f1'), 2.8);
              if (useCatalyst) {
                g.curve((x) => (x >= 0 && x <= 1 ? profileCurve(x, eaCat) : NaN), g.col('f3'), 2.4, [6, 4]);
              }
              g.arrow(0.88, eR, 0.88, eP, g.col('tan'), 2.2);
              g.label(0.75, (eR + eP) / 2, `ΔH=${deltaHSigned}kJ`, g.col('tan'), -20, 0);
            }}
          />
        </div>
      }
      controls={
        <>
          <div className="space-y-2 pb-1">
            <div className="text-xs font-medium text-[var(--muted)]">Tipe Reaksi Termokimia</div>
            <Segmented
              value={rxnType}
              onChange={setRxnType}
              options={[
                { value: 'eksoterm', label: 'Eksotermis (ΔH < 0)' },
                { value: 'endoterm', label: 'Endotermis (ΔH > 0)' },
              ]}
            />
          </div>
          <Slider id="th-dh" label="Besar Entalpi |ΔH|" value={deltaHMag} min={20} max={150} step={5} unit="kJ/mol" onChange={setDeltaHMag} />
          <Slider id="th-ea" label="Energi Aktivasi Eₐ" value={eaBase} min={50} max={150} step={5} unit="kJ/mol" onChange={setEaBase} />
          <Slider id="th-m" label="Massa Air Kalorimeter" value={massWaterG} min={100} max={500} step={25} unit="g" onChange={setMassWaterG} />
          <Slider id="th-n" label="Jumlah Mol Reaktan" value={moles} min={0.05} max={0.45} step={0.05} unit="mol" onChange={setMoles} />
          <label className="mt-2 flex items-center gap-2.5 pt-1 text-xs font-medium text-[var(--muted)] cursor-pointer">
            <input
              type="checkbox"
              checked={useCatalyst}
              onChange={(e) => setUseCatalyst(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            Bandingkan jalur reaksi dengan Katalis (−35% Eₐ)
          </label>
        </>
      }
      readouts={[
        { label: 'Entalpi Reaksi ΔH', value: `${deltaHSigned} kJ/mol`, tone: 'accent' },
        { label: 'Kalor Kalorimeter (q)', value: `${fmt(qTotalJ / 1000, 2)} kJ`, tone: 'warning' },
        { label: 'Suhu Akhir Larutan', value: `${fmt(tFinal, 1)} °C`, tone: rxnType === 'eksoterm' ? 'danger' : 'accent' },
        { label: 'Eₐ (Tanpa / Dengan Katalis)', value: `${fmt(eaForward, 0)} / ${fmt(eaCat, 0)} kJ`, tone: 'success' },
      ]}
    />
  );
}

const SALT_KSP = {
  agcl: { label: 'AgCl (1:1)', ksp: 1.8e-10, stoich: 1 },
  baso4: { label: 'BaSO₄ (1:1)', ksp: 1.1e-10, stoich: 1 },
  pbi2: { label: 'PbI₂ (1:2)', ksp: 7.1e-9, stoich: 2 },
  caoh2: { label: 'Ca(OH)₂ (1:2)', ksp: 5.5e-6, stoich: 2 },
} as const;

export function KelarutanKsp() {
  const [saltId, setSaltId] = useState<keyof typeof SALT_KSP>('pbi2');
  const [commonIon, setCommonIon] = useState(0.02); // M added anion
  const [mixCationE4, setMixCationE4] = useState(8); // x 10^-4 M
  const [mixAnionE4, setMixAnionE4] = useState(12); // x 10^-4 M

  const salt = SALT_KSP[saltId];
  const sPure =
    salt.stoich === 1 ? Math.sqrt(salt.ksp) : Math.cbrt(salt.ksp / 4);

  const solAtCommonIon = (cAdd: number) => {
    if (cAdd <= 1e-6) return sPure;
    if (salt.stoich === 1) return salt.ksp / cAdd;
    return salt.ksp / (cAdd * cAdd);
  };

  const sNow = solAtCommonIon(commonIon);
  const cCat = mixCationE4 * 1e-4;
  const cAn = mixAnionE4 * 1e-4;
  const qsp = salt.stoich === 1 ? cCat * cAn : cCat * cAn * cAn;
  const precipitates = qsp > salt.ksp * 1.01;
  const saturated = Math.abs(qsp - salt.ksp) <= salt.ksp * 0.05;

  return (
    <LabShell
      equation={`${salt.label} · K_sp = ${salt.ksp.toExponential(1)}  ·  Q_sp = ${qsp.toExponential(2)}`}
      onReset={() => {
        setSaltId('pbi2');
        setCommonIon(0.02);
        setMixCationE4(8);
        setMixAnionE4(12);
      }}
      legend={[
        { label: 'Kurva log₁₀(Kelarutan s) vs Ion Senama', colorVar: '--cv-f1' },
        { label: 'Konsentrasi Ion Senama Saat Ini', colorVar: '--cv-tan' },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={145}
            testId="lab-sim-ksp"
            draw={(ctx, w, h, theme) => {
              const bx = 28;
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 2;
              ctx.strokeRect(bx, 24, 96, 100);
              ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
              ctx.fillRect(bx + 2, 48, 92, 74);

              // Precipitate crystals at bottom if Qsp > Ksp
              if (precipitates) {
                ctx.fillStyle = theme.tan;
                for (let i = 0; i < 18; i++) {
                  const px = bx + 10 + ((i * 19) % 76);
                  const py = 116 - (i % 3) * 4;
                  ctx.fillRect(px, py, 5, 5);
                }
              }

              const tx = 148;
              ctx.fillStyle = theme.muted;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText(`UJI PENGENDAPAN GARAM ${salt.label}`, tx, 38);
              ctx.fillStyle = theme.ink;
              ctx.font = 'bold 13px "JetBrains Mono", monospace';
              ctx.fillText(`Q_sp = ${qsp.toExponential(2)}   vs   K_sp = ${salt.ksp.toExponential(2)}`, tx, 66);
              ctx.fillStyle = precipitates ? theme.tan : saturated ? theme.f3 : theme.f1;
              ctx.fillText(
                precipitates
                  ? '■ MENGENDAP (Q_sp > K_sp): Terbentuk endapan jenuh!'
                  : saturated
                    ? '● TEPAT JENUH (Q_sp ≈ K_sp)'
                    : '○ LARUT SEMPURNA / TAK JENUH (Q_sp < K_sp)',
                tx,
                96
              );
              ctx.fillStyle = theme.muted;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText(`Penurunan kelarutan oleh ion senama: ${fmt((1 - sNow / sPure) * 100, 2)}%`, tx, 120);
            }}
          />
          <Graph
            height={235}
            testId="lab-graph-ksp"
            view={{ x: [0, 0.2], y: [-12, -1] }}
            draw={(g) => {
              g.curve((c) => (c >= 0.002 && c <= 0.2 ? Math.log10(Math.max(1e-13, solAtCommonIon(c))) : NaN), g.col('f1'), 2.8);
              g.dot(0, Math.log10(sPure), g.col('f3'), 5.5);
              if (commonIon >= 0.002) {
                const yNow = Math.log10(Math.max(1e-13, sNow));
                g.dot(commonIon, yNow, g.col('tan'), 6);
                g.label(commonIon, yNow, `log s=${fmt(yNow, 1)}`, g.col('tan'), 8, -10);
              }
            }}
          />
        </div>
      }
      controls={
        <>
          <div className="space-y-2 pb-1">
            <div className="text-xs font-medium text-[var(--muted)]">Garam Sukar Larut</div>
            <Segmented
              value={saltId}
              onChange={setSaltId}
              options={[
                { value: 'agcl', label: 'AgCl' },
                { value: 'baso4', label: 'BaSO₄' },
                { value: 'pbi2', label: 'PbI₂' },
                { value: 'caoh2', label: 'Ca(OH)₂' },
              ]}
            />
          </div>
          <Slider id="ksp-ion" label="Ion Senama Tambahan" value={commonIon} min={0} max={0.18} step={0.01} unit="M" onChange={setCommonIon} />
          <Slider id="ksp-cat" label="[Kation] ×10⁻⁴" value={mixCationE4} min={1} max={30} step={1} unit="×10⁻⁴ M" onChange={setMixCationE4} />
          <Slider id="ksp-an" label="[Anion] ×10⁻⁴" value={mixAnionE4} min={1} max={40} step={1} unit="×10⁻⁴ M" onChange={setMixAnionE4} />
        </>
      }
      readouts={[
        { label: 'Kelarutan Air Murni (s₀)', value: `${sPure.toExponential(2)} M`, tone: 'accent' },
        { label: 'Kelarutan + Ion Senama', value: `${sNow.toExponential(2)} M`, tone: 'success' },
        { label: 'Hasil Kali Ion (Q_sp)', value: qsp.toExponential(2), tone: precipitates ? 'warning' : 'default' },
        { label: 'Status Larutan', value: precipitates ? 'Terbentuk Endapan' : 'Tak Jenuh / Larut', tone: precipitates ? 'warning' : 'success' },
      ]}
    />
  );
}

export function AnalisisGravimetri() {
  const [method, setMethod] = useState<'pengendapan' | 'volatilisasi' | 'elektrodeposisi' | 'termal'>('pengendapan');
  const [sampleMass, setSampleMass] = useState(0.5); // g sampel awal
  const [precipMass, setPrecipMass] = useState(0.287); // g endapan AgCl murni
  const [impurityG, setImpurityG] = useState(0); // g pengotor adsorpsi/oklusi
  const [initWt, setInitWt] = useState(5.0); // g sampel pangan / CaCO3 / katoda
  const [finalWt, setFinalWt] = useState(4.2); // g akhir oven / CaO / katoda

  const mrAgCl = 143.5;
  const arCl = 35.5;
  const gravFactorCl = arCl / mrAgCl; // 0.247387
  const weighedTotal = precipMass + impurityG;
  const trueClMass = precipMass * gravFactorCl;
  const measuredClMass = weighedTotal * gravFactorCl;
  const pctTrue = (trueClMass / Math.max(0.05, sampleMass)) * 100;
  const pctMeasured = (measuredClMass / Math.max(0.05, sampleMass)) * 100;
  const errorPct = (impurityG / Math.max(0.01, precipMass)) * 100;

  const moistureLoss = Math.max(0, initWt - finalWt);
  const pctMoisture = (moistureLoss / Math.max(0.1, initWt)) * 100;

  // Elektrodeposisi Cu (katoda awal 25.000 g -> akhir 25.325 g)
  const cuDeposit = Math.max(0, (finalWt > 4 ? finalWt - 2 : 0.325));
  const cathodeStart = 25.0;
  const cathodeEnd = 25.0 + cuDeposit;

  // Termal CaCO3 -> CaO + CO2
  const co2Loss = Math.max(0, initWt - finalWt);
  const stoichCaCO3 = finalWt * (100.09 / 56.08);
  const purityCaCO3 = Math.min(100, (stoichCaCO3 / Math.max(0.1, initWt)) * 100);

  return (
    <LabShell
      equation={
        method === 'pengendapan'
          ? `Ag⁺ + Cl⁻ → AgCl↓  ·  m(Cl⁻) = (35,5/143,5) × ${fmt(weighedTotal, 3)} g = ${fmt(measuredClMass, 4)} g`
          : method === 'volatilisasi'
            ? `H₂O(l) → H₂O(g)  ·  Kadar Air = [(${fmt(initWt, 2)} − ${fmt(finalWt, 2)}) / ${fmt(initWt, 2)}] × 100% = ${fmt(pctMoisture, 1)}%`
            : method === 'elektrodeposisi'
              ? `Cu²⁺ + 2e⁻ → Cu(s)  ·  m_Cu = ${fmt(cathodeEnd, 3)} − ${fmt(cathodeStart, 3)} = ${fmt(cuDeposit, 3)} g`
              : `CaCO₃(s) → CaO(s) + CO₂↑  ·  Massa CO₂ hilang = ${fmt(co2Loss, 3)} g`
      }
      onReset={() => {
        setMethod('pengendapan');
        setSampleMass(0.5);
        setPrecipMass(0.287);
        setImpurityG(0);
        setInitWt(5.0);
        setFinalWt(4.2);
      }}
      legend={[
        { label: 'Analit & Endapan Murni', colorVar: '--cv-f1' },
        { label: 'Pengotor / Susut Massa Volatil', colorVar: '--cv-tan' },
      ]}
      stage={
        <SimCanvas
          height={295}
          testId="lab-sim-gravimetri"
          draw={(ctx, w, h, theme) => {
            // Left apparatus: analytical balance & beaker / oven / cathode
            const bx = 28;
            ctx.strokeStyle = theme.axis;
            ctx.lineWidth = 2;
            ctx.strokeRect(bx, 34, 118, 130);
            ctx.fillStyle = method === 'termal' ? 'rgba(251, 146, 60, 0.16)' : 'rgba(56, 189, 248, 0.14)';
            ctx.fillRect(bx + 2, 72, 114, 90);

            // Solid layer at bottom
            const solidH = method === 'volatilisasi' ? 16 : 22;
            ctx.fillStyle = method === 'elektrodeposisi' ? '#d97706' : '#e2e8f0';
            ctx.fillRect(bx + 8, 162 - solidH, 102, solidH);
            if (method === 'pengendapan' && impurityG > 0) {
              ctx.fillStyle = theme.tan;
              const impH = Math.min(18, (impurityG / Math.max(0.05, precipMass)) * 18);
              ctx.fillRect(bx + 8, 162 - solidH - impH, 102, impH);
            }

            // Analytical balance digital readout box below beaker
            ctx.fillStyle = theme.grid;
            ctx.fillRect(bx, 174, 118, 42);
            ctx.strokeStyle = theme.axis;
            ctx.strokeRect(bx, 174, 118, 42);
            ctx.fillStyle = theme.f3;
            ctx.font = 'bold 14px "JetBrains Mono", monospace';
            const readoutWt =
              method === 'pengendapan'
                ? weighedTotal
                : method === 'elektrodeposisi'
                  ? cathodeEnd
                  : finalWt;
            ctx.fillText(`${readoutWt.toFixed(4)} g`, bx + 16, 200);

            // Right details panel
            const tx = 172;
            ctx.fillStyle = theme.muted;
            ctx.font = '11px "JetBrains Mono", monospace';
            ctx.fillText(`NERACA ANALITIK (±0,0001 g) · METODE ${method.toUpperCase()}`, tx, 46);

            ctx.fillStyle = theme.ink;
            ctx.font = 'bold 13px "JetBrains Mono", monospace';
            if (method === 'pengendapan') {
              ctx.fillText(`Endapan AgCl murni  : ${fmt(precipMass, 3)} g`, tx, 78);
              ctx.fillStyle = impurityG > 0 ? theme.tan : theme.muted;
              ctx.fillText(`Pengotor ikut timbang: +${fmt(impurityG, 3)} g (Galat +${fmt(errorPct, 1)}%)`, tx, 104);
              ctx.fillStyle = theme.f1;
              ctx.fillText(`Massa Cl⁻ terukur    : ${fmt(measuredClMass, 4)} g`, tx, 134);
              ctx.fillStyle = theme.f3;
              ctx.fillText(`Kadar Cl⁻ sebenarnya : ${fmt(pctTrue, 2)}% (Terukur: ${fmt(pctMeasured, 2)}%)`, tx, 162);
            } else if (method === 'volatilisasi') {
              ctx.fillText(`Berat awal sampel    : ${fmt(initWt, 2)} g`, tx, 78);
              ctx.fillText(`Berat konstan oven   : ${fmt(finalWt, 2)} g`, tx, 106);
              ctx.fillStyle = theme.tan;
              ctx.fillText(`Massa H₂O menguap    : ${fmt(moistureLoss, 2)} g`, tx, 134);
              ctx.fillStyle = theme.f3;
              ctx.fillText(`Kadar air produk     : ${fmt(pctMoisture, 2)}%`, tx, 162);
            } else if (method === 'elektrodeposisi') {
              ctx.fillText(`Katoda Cu awal       : ${cathodeStart.toFixed(3)} g`, tx, 78);
              ctx.fillText(`Katoda Cu akhir      : ${cathodeEnd.toFixed(3)} g`, tx, 106);
              ctx.fillStyle = theme.f3;
              ctx.fillText(`Massa logam Cu murni : ${cuDeposit.toFixed(3)} g`, tx, 138);
            } else {
              ctx.fillText(`Sampel CaCO₃ awal    : ${fmt(initWt, 3)} g`, tx, 78);
              ctx.fillText(`Residu stabil CaO    : ${fmt(finalWt, 3)} g`, tx, 106);
              ctx.fillStyle = theme.tan;
              ctx.fillText(`Gas CO₂ terlepas     : ${fmt(co2Loss, 3)} g`, tx, 134);
              ctx.fillStyle = theme.f3;
              ctx.fillText(`Est. Kemurnian CaCO₃ : ${fmt(purityCaCO3, 1)}%`, tx, 162);
            }

            // Progress / error bar at bottom
            const barW = Math.max(120, w - tx - 28);
            ctx.fillStyle = theme.grid;
            ctx.fillRect(tx, 188, barW, 14);
            const pctFill =
              method === 'pengendapan'
                ? Math.min(1, pctMeasured / 100)
                : method === 'volatilisasi'
                  ? Math.min(1, pctMoisture / 100)
                  : method === 'elektrodeposisi'
                    ? Math.min(1, cuDeposit / 2.5)
                    : Math.min(1, purityCaCO3 / 100);
            ctx.fillStyle = impurityG > 0 && method === 'pengendapan' ? theme.tan : theme.f1;
            ctx.fillRect(tx, 188, barW * pctFill, 14);
            ctx.fillStyle = theme.muted;
            ctx.font = '11px "JetBrains Mono", monospace';
            ctx.fillText('Prinsip: Massa Konstan (m₁ ≈ m₂) berbanding lurus kadar analit', tx, 224);
          }}
        />
      }
      controls={
        <>
          <div className="space-y-2 pb-1">
            <div className="text-xs font-medium text-[var(--muted)]">Metode Analisis Gravimetri</div>
            <Segmented
              value={method}
              onChange={(m) => {
                setMethod(m);
                if (m === 'termal') {
                  setInitWt(2.0);
                  setFinalWt(1.4);
                } else if (m === 'volatilisasi') {
                  setInitWt(5.0);
                  setFinalWt(4.2);
                } else if (m === 'elektrodeposisi') {
                  setFinalWt(2.325);
                }
              }}
              options={[
                { value: 'pengendapan', label: 'Pengendapan' },
                { value: 'volatilisasi', label: 'Volatilisasi' },
                { value: 'elektrodeposisi', label: 'Elektrodeposisi' },
                { value: 'termal', label: 'Termal' },
              ]}
            />
          </div>
          {method === 'pengendapan' && (
            <>
              <Slider id="grav-smp" label="Massa Sampel" value={sampleMass} min={0.2} max={2.0} step={0.1} unit="g" onChange={setSampleMass} />
              <Slider id="grav-ppt" label="Massa Endapan AgCl Murni" value={precipMass} min={0.1} max={1.2} step={0.01} unit="g" onChange={setPrecipMass} />
              <Slider id="grav-imp" label="Pengotor Adsorpsi/Oklusi" value={impurityG} min={0} max={0.15} step={0.005} unit="g" onChange={setImpurityG} />
            </>
          )}
          {(method === 'volatilisasi' || method === 'termal') && (
            <>
              <Slider id="grav-i" label={method === 'termal' ? 'Massa Awal CaCO₃' : 'Berat Awal Sampel'} value={initWt} min={1.0} max={10.0} step={0.2} unit="g" onChange={(v) => { setInitWt(v); if (finalWt > v) setFinalWt(v); }} />
              <Slider id="grav-f" label={method === 'termal' ? 'Residu Stabil CaO' : 'Berat Konstan Setelah Oven'} value={Math.min(finalWt, initWt)} min={0.5} max={initWt} step={0.1} unit="g" onChange={setFinalWt} />
            </>
          )}
          {method === 'elektrodeposisi' && (
            <Slider id="grav-cu" label="Endapan Cu di Katoda (+25 g)" value={cuDeposit} min={0.05} max={2.0} step={0.025} unit="g" onChange={(v) => setFinalWt(v + 2)} />
          )}
        </>
      }
      readouts={
        method === 'pengendapan'
          ? [
              { label: 'Faktor Gravimetri Cl/AgCl', value: gravFactorCl.toFixed(4), tone: 'accent' },
              { label: 'Massa Cl⁻ Terukur', value: `${measuredClMass.toFixed(4)} g`, tone: 'success' },
              { label: 'Kadar Cl⁻ (% m/m)', value: `${fmt(pctMeasured, 2)}%`, tone: impurityG > 0 ? 'warning' : 'success' },
              { label: 'Galat Positif Pengotor', value: `+${fmt(errorPct, 1)}%`, tone: impurityG > 0 ? 'danger' : 'default' },
            ]
          : method === 'volatilisasi'
            ? [
                { label: 'Massa Air Menguap', value: `${fmt(moistureLoss, 2)} g`, tone: 'accent' },
                { label: 'Kadar Air (%)', value: `${fmt(pctMoisture, 2)}%`, tone: 'success' },
                { label: 'Padatan Kering Tersisa', value: `${fmt(100 - pctMoisture, 2)}%` },
                { label: 'Aplikasi Industri', value: 'Tepung, Kopi & Susu Bubuk', tone: 'warning' },
              ]
            : method === 'elektrodeposisi'
              ? [
                  { label: 'Berat Katoda Awal', value: '25,000 g' },
                  { label: 'Berat Katoda Akhir', value: `${cathodeEnd.toFixed(3)} g`, tone: 'accent' },
                  { label: 'Massa Endapan Cu²⁺', value: `${cuDeposit.toFixed(3)} g`, tone: 'success' },
                  { label: 'Aplikasi Industri', value: 'Kontrol Bak Electroplating Cu', tone: 'warning' },
                ]
              : [
                  { label: 'Massa CO₂ Terlepas', value: `${fmt(co2Loss, 3)} g`, tone: 'warning' },
                  { label: 'Residu CaO Terukur', value: `${fmt(finalWt, 3)} g`, tone: 'accent' },
                  { label: 'Est. Kemurnian CaCO₃', value: `${fmt(purityCaCO3, 1)}%`, tone: 'success' },
                  { label: 'Aplikasi Industri', value: 'Kualitas Klinker & Semen' },
                ]
      }
    />
  );
}




