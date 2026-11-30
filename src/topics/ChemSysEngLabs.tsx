import React, { useMemo, useState } from 'react';
import Graph from '../components/Graph';
import SimCanvas from '../components/SimCanvas';
import { LabShell, Segmented, Slider } from '../components/LabUI';
import { fmt } from '../lib/graph';

export function ReaktorCSTR() {
  const [setpoint, setSetpoint] = useState(360); // K
  const [kp, setKp] = useState(1.8);
  const [ki, setKi] = useState(0.55);
  const [kd, setKd] = useState(0.6);
  const [disturbance, setDisturbance] = useState(8); // K equivalent heat load

  const t0 = 310; // initial reactor temperature (K)
  const dt = 0.2;
  const totalT = 30; // seconds

  const sim = useMemo(() => {
    const steps = Math.round(totalT / dt);
    const pts: { t: number; temp: number; u: number }[] = [];
    let temp = t0;
    let tempVel = 0;
    let integralErr = 0;
    let prevErr = setpoint - temp;
    let maxTemp = temp;
    let riseTime = NaN;

    for (let i = 0; i <= steps; i++) {
      const t = i * dt;
      const err = setpoint - temp;
      integralErr = Math.max(-120, Math.min(120, integralErr + err * dt));
      const derivErr = i === 0 ? 0 : (err - prevErr) / dt;
      prevErr = err;

      const uRaw = kp * err + ki * integralErr + kd * derivErr;
      const u = Math.max(-45, Math.min(90, uRaw));

      // Second-order thermal CSTR + jacket dynamics with step disturbance at t=12s
      const load = t >= 12 ? disturbance : 0;
      const accel = (0.35 * (u - (temp - t0) * 0.65 - load) - 0.9 * tempVel) / 1.4;
      tempVel += accel * dt;
      temp += tempVel * dt;

      if (temp > maxTemp) maxTemp = temp;
      if (Number.isNaN(riseTime) && temp >= t0 + 0.9 * (setpoint - t0)) {
        riseTime = t;
      }
      pts.push({ t, temp, u });
    }

    const finalTemp = pts[pts.length - 1].temp;
    const steadyErr = Math.abs(setpoint - finalTemp);
    const overshootPct = Math.max(0, ((maxTemp - setpoint) / Math.max(1, setpoint - t0)) * 100);
    const finalValve = Math.max(0, Math.min(100, (pts[pts.length - 1].u / 90) * 100));

    return { pts, finalTemp, steadyErr, overshootPct, riseTime, finalValve };
  }, [setpoint, kp, ki, kd, disturbance]);

  const evalTemp = (t: number) => {
    if (t < 0 || t > totalT) return NaN;
    const idx = Math.min(sim.pts.length - 1, Math.floor(t / dt));
    return sim.pts[idx].temp;
  };

  const isStable = sim.overshootPct < 18 && sim.steadyErr < 2.5;

  return (
    <LabShell
      equation={`T_sp = ${setpoint} K · Kp=${fmt(kp, 1)} · Ki=${fmt(ki, 2)} · Kd=${fmt(kd, 1)}`}
      onReset={() => {
        setSetpoint(360);
        setKp(1.8);
        setKi(0.55);
        setKd(0.6);
        setDisturbance(8);
      }}
      legend={[
        { label: 'Suhu Reaktor T(t) [K]', colorVar: '--cv-f1' },
        { label: 'Target Setpoint T_sp [K]', colorVar: '--cv-tan', dashed: true },
      ]}
      stage={
        <div className="space-y-3">
          <SimCanvas
            height={175}
            testId="lab-sim-cstr"
            draw={(ctx, w, h, theme) => {
              const vx = w * 0.22;
              const vy = 32;
              const vw = 88;
              const vh = 110;

              // Cooling/heating jacket outline
              ctx.strokeStyle = theme.f2;
              ctx.lineWidth = 2;
              ctx.strokeRect(vx - 8, vy + 18, vw + 16, vh - 12);

              // Tank vessel
              ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
              ctx.fillRect(vx, vy + 24, vw, vh - 24);
              ctx.strokeStyle = theme.axis;
              ctx.lineWidth = 2.5;
              ctx.strokeRect(vx, vy, vw, vh);

              // Impeller shaft & blades
              ctx.strokeStyle = theme.ink;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(vx + vw / 2, vy - 12);
              ctx.lineTo(vx + vw / 2, vy + vh - 20);
              ctx.moveTo(vx + 18, vy + vh - 26);
              ctx.lineTo(vx + vw - 18, vy + vh - 26);
              ctx.stroke();

              // Inlet / outlet pipes
              ctx.strokeStyle = theme.f1;
              ctx.beginPath();
              ctx.moveTo(vx - 34, vy + 20);
              ctx.lineTo(vx, vy + 20);
              ctx.moveTo(vx + vw, vy + vh - 14);
              ctx.lineTo(vx + vw + 34, vy + vh - 14);
              ctx.stroke();

              // Status & control telemetry
              const rx = w * 0.44;
              ctx.fillStyle = theme.muted;
              ctx.font = '11px "JetBrains Mono", monospace';
              ctx.fillText('REAKTOR CSTR + KONTROL PID TERTUTUP', rx, 40);
              ctx.fillStyle = isStable ? theme.success : theme.danger;
              ctx.font = 'bold 15px "JetBrains Mono", monospace';
              ctx.fillText(
                isStable ? '● TERKENDALI OPTIMAL' : '▲ OSILASI / GALAT TINGGI',
                rx,
                66
              );
              ctx.fillStyle = theme.ink;
              ctx.font = '12px "JetBrains Mono", monospace';
              ctx.fillText(`Suhu Akhir: ${sim.finalTemp.toFixed(1)} K (Target ${setpoint} K)`, rx, 94);
              ctx.fillStyle = theme.f2;
              ctx.fillText(`Katup Pemanas/Pendingin: ${sim.finalValve.toFixed(0)}% · Gangguan @ t=12s`, rx, 120);
            }}
          />
          <Graph
            height={235}
            testId="lab-graph-cstr"
            view={{ x: [0, totalT], y: [300, 420] }}
            draw={(g) => {
              g.line(0, setpoint, totalT, setpoint, g.col('tan'), 1.8, [6, 5]);
              g.label(0.8, setpoint, `Setpoint ${setpoint} K`, g.col('tan'), 4, -8);
              g.curve(evalTemp, g.col('f1'), 2.8);
              g.line(12, 300, 12, 420, g.col('f2'), 1.2, [4, 4]);
            }}
          />
        </div>
      }
      controls={
        <>
          <Slider id="sp" label="Setpoint T_sp" value={setpoint} min={325} max={400} step={5} unit="K" onChange={setSetpoint} />
          <Slider id="kp" label="Proporsional Kp" value={kp} min={0.2} max={6} step={0.1} onChange={setKp} />
          <Slider id="ki" label="Integral Ki" value={ki} min={0} max={2.5} step={0.05} onChange={setKi} />
          <Slider id="kd" label="Derivatif Kd" value={kd} min={0} max={2.5} step={0.1} onChange={setKd} />
          <Slider id="dist" label="Gangguan Beban" value={disturbance} min={0} max={25} step={1} unit="K" onChange={setDisturbance} />
        </>
      }
      readouts={[
        {
          label: 'Overshoot Puncak',
          value: `${sim.overshootPct.toFixed(1)}%`,
          tone: sim.overshootPct < 15 ? 'success' : 'danger',
        },
        { label: 'Galat Tunak (SSE)', value: `${sim.steadyErr.toFixed(2)} K`, tone: sim.steadyErr < 1.5 ? 'success' : 'warning' },
        { label: 'Waktu Naik (90%)', value: Number.isNaN(sim.riseTime) ? 'Belum tercapai' : `${sim.riseTime.toFixed(1)} s`, tone: 'accent' },
        { label: 'Suhu Akhir (t=30s)', value: `${sim.finalTemp.toFixed(1)} K` },
      ]}
    />
  );
}

export function PenukarKalor() {
  const [flowMode, setFlowMode] = useState<'counter' | 'parallel'>('counter');
  const [thIn, setThIn] = useState(140); // °C
  const [tcIn, setTcIn] = useState(25); // °C
  const [uaKwK, setUaKwK] = useState(3.2); // U*A in kW/K
  const [chKwK, setChKwK] = useState(4.0); // m_dot * Cp hot in kW/K
  const [ccKwK, setCcKwK] = useState(5.0); // m_dot * Cp cold in kW/K

  const cMin = Math.min(chKwK, ccKwK);
  const cMax = Math.max(chKwK, ccKwK);
  const cr = cMin / cMax;
  const ntu = uaKwK / cMin;

  let eps = 0;
  if (flowMode === 'parallel') {
    eps = (1 - Math.exp(-ntu * (1 + cr))) / (1 + cr);
  } else {
    eps =
      Math.abs(1 - cr) < 1e-4
        ? ntu / (1 + ntu)
        : (1 - Math.exp(-ntu * (1 - cr))) / (1 - cr * Math.exp(-ntu * (1 - cr)));
  }

  const qMax = cMin * (thIn - tcIn);
  const qActual = eps * qMax;
  const thOut = thIn - qActual / chKwK;
  const tcOut = tcIn + qActual / ccKwK;

  const dt1 = flowMode === 'counter' ? thIn - tcOut : thIn - tcIn;
  const dt2 = flowMode === 'counter' ? thOut - tcIn : thOut - tcOut;
  const lmtd =
    Math.abs(dt1 - dt2) < 0.05
      ? (dt1 + dt2) / 2
      : (dt1 - dt2) / Math.log(Math.max(1e-4, dt1 / Math.max(1e-4, dt2)));

  // Spatial temperature distributions along normalized length u in [0, 1]
  const evalTh = (u: number) => {
    if (u < 0 || u > 1) return NaN;
    return thIn - (thIn - thOut) * Math.pow(u, 0.85);
  };
  const evalTc = (u: number) => {
    if (u < 0 || u > 1) return NaN;
    if (flowMode === 'parallel') return tcIn + (tcOut - tcIn) * Math.pow(u, 0.85);
    return tcOut - (tcOut - tcIn) * Math.pow(u, 0.85);
  };

  return (
    <LabShell
      equation={`Q = U·A·ΔT_LMTD = ${qActual.toFixed(1)} kW · NTU = ${ntu.toFixed(2)}`}
      onReset={() => {
        setFlowMode('counter');
        setThIn(140);
        setTcIn(25);
        setUaKwK(3.2);
        setChKwK(4.0);
        setCcKwK(5.0);
      }}
      legend={[
        { label: 'Fluida Panas T_h(x) [°C]', colorVar: '--cv-f2' },
        { label: 'Fluida Dingin T_c(x) [°C]', colorVar: '--cv-f1' },
      ]}
      stage={
        <Graph
          testId="lab-graph-hx"
          view={{ x: [-0.05, 1.05], y: [0, 175] }}
          draw={(g) => {
            g.curve(evalTh, g.col('f2'), 3);
            g.curve(evalTc, g.col('f1'), 3);
            g.dot(0, evalTh(0), g.col('f2'), 5);
            g.dot(1, evalTh(1), g.col('f2'), 5);
            g.label(0, evalTh(0), `Th_in=${thIn}°C`, g.col('f2'), 6, -10);
            g.label(1, evalTh(1), `Th_out=${thOut.toFixed(1)}°C`, g.col('f2'), -64, -10);
            g.dot(0, evalTc(0), g.col('f1'), 5);
            g.dot(1, evalTc(1), g.col('f1'), 5);
            g.label(
              flowMode === 'counter' ? 1 : 0,
              flowMode === 'counter' ? evalTc(1) : evalTc(0),
              `Tc_in=${tcIn}°C`,
              g.col('f1'),
              flowMode === 'counter' ? -56 : 6,
              16
            );
          }}
        />
      }
      controls={
        <>
          <div className="pb-2">
            <div className="mb-1 text-xs font-medium text-[var(--muted)]">Konfigurasi Aliran</div>
            <Segmented
              value={flowMode}
              onChange={setFlowMode}
              options={[
                { value: 'counter', label: 'Counter-Flow (Berlawanan)' },
                { value: 'parallel', label: 'Parallel-Flow (Searah)' },
              ]}
            />
          </div>
          <Slider id="hx-thin" label="Suhu Masuk Panas" value={thIn} min={80} max={165} step={5} unit="°C" onChange={setThIn} />
          <Slider id="hx-tcin" label="Suhu Masuk Dingin" value={tcIn} min={10} max={50} step={5} unit="°C" onChange={setTcIn} />
          <Slider id="hx-ua" label="Konduktansi U·A" value={uaKwK} min={0.8} max={8} step={0.2} unit="kW/K" onChange={setUaKwK} />
          <Slider id="hx-ch" label="Kapasitas Laju C_h" value={chKwK} min={2} max={8} step={0.5} unit="kW/K" onChange={setChKwK} />
          <Slider id="hx-cc" label="Kapasitas Laju C_c" value={ccKwK} min={2} max={8} step={0.5} unit="kW/K" onChange={setCcKwK} />
        </>
      }
      readouts={[
        { label: 'Laju Kalor Q', value: `${qActual.toFixed(1)} kW`, tone: 'accent' },
        { label: 'ΔT_LMTD', value: `${lmtd.toFixed(1)} °C`, tone: 'warning' },
        { label: 'Efektivitas Termal (ε)', value: `${(eps * 100).toFixed(1)}%`, tone: 'success' },
        { label: 'Suhu Keluar (Th / Tc)', value: `${thOut.toFixed(1)}°C / ${tcOut.toFixed(1)}°C` },
      ]}
    />
  );
}

