import React, { useMemo, useState } from 'react';
import {
  Cog,
  Download,
  Droplets,
  Flame,
  Gauge,
  Landmark,
  Printer,
  Wrench,
  Zap,
} from 'lucide-react';
import { fmt } from '../lib/graph';
import { downloadCsv, triggerPrintReport } from '../lib/reportExport';

type DesignModuleId = 'poros' | 'pegas_las' | 'sabuk_bejana' | 'pipa' | 'heat' | 'kabel' | 'pondasi';

const DESIGN_MODULES: { id: DesignModuleId; label: string; std: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: 'poros', label: 'Poros, Bantalan & Roda Gigi', std: 'ASME / ISO 281 / AGMA', icon: Cog },
  { id: 'pegas_las', label: 'Pegas Heliks & Las Fillet', std: 'Shigley / AWS D1.1', icon: Wrench },
  { id: 'sabuk_bejana', label: 'Sabuk-V & Bejana Tekan', std: 'ISO 4184 / ASME VIII', icon: Gauge },
  { id: 'pipa', label: 'Pipa Darcy–Weisbach & Pompa', std: 'Crane TP-410 / HI', icon: Droplets },
  { id: 'heat', label: 'Heat Exchanger LMTD / NTU', std: 'ASME TEMA', icon: Flame },
  { id: 'kabel', label: 'Kabel & MCB Breaker', std: 'IEC 60364 / PUIL', icon: Zap },
  { id: 'pondasi', label: 'Fondasi Dangkal Terzaghi', std: 'SNI 8460:2017', icon: Landmark },
];

export default function EngineeringDesignCalculators() {
  const [mod, setMod] = useState<DesignModuleId>('poros');

  // 1. Shaft + Bearing + Spur Gear state
  const [powerKW, setPowerKW] = useState(15);
  const [rpm, setRpm] = useState(1450);
  const [momentNm, setMomentNm] = useState(120);
  const [shaftDiamMm, setShaftDiamMm] = useState(35);
  const [bearingLoadKN, setBearingLoadKN] = useState(4.5);
  const [bearingDynCKN, setBearingDynCKN] = useState(25.5);
  const [gearModMm, setGearModMm] = useState(3);
  const [gearTeethZ1, setGearTeethZ1] = useState(20);
  const [gearFaceMm, setGearFaceMm] = useState(35);

  const shaftCalc = useMemo(() => {
    const omega = (2 * Math.PI * Math.max(1, rpm)) / 60;
    const T_Nm = (powerKW * 1000) / omega;
    const d_m = Math.max(5, shaftDiamMm) * 1e-3;
    const M_eq = Math.sqrt(momentNm * momentNm + 0.75 * T_Nm * T_Nm);
    const sigmaVonMisesMPa = ((32 * M_eq) / (Math.PI * Math.pow(d_m, 3))) / 1e6;
    const yieldShaftMPa = 350; // AISI 1045 normalized estimate
    const sfShaft = sigmaVonMisesMPa > 0.01 ? yieldShaftMPa / sigmaVonMisesMPa : Infinity;
    const dMinMm =
      Math.pow((32 * 2.0 * M_eq) / (Math.PI * yieldShaftMPa * 1e6), 1 / 3) * 1e3; // target SF = 2.0

    // ISO 281 L10 ball bearing life (p = 3)
    const P_eq = Math.max(0.1, bearingLoadKN);
    const L10_revMillions = Math.pow(bearingDynCKN / P_eq, 3);
    const L10_hours = (L10_revMillions * 1e6) / (60 * Math.max(1, rpm));

    // Spur gear AGMA/Lewis bending estimate (pitch circle d = m*z1)
    const pitchDm = (gearModMm * gearTeethZ1) * 1e-3;
    const Wt_N = (2 * T_Nm) / Math.max(1e-3, pitchDm);
    const lewisY = 0.32; // standard 20 deg full depth z=20
    const sigmaLewisMPa = Wt_N / (Math.max(1, gearFaceMm) * Math.max(0.5, gearModMm) * lewisY);

    return {
      T_Nm,
      sigmaVonMisesMPa,
      sfShaft,
      dMinMm,
      L10_revMillions,
      L10_hours,
      Wt_N,
      sigmaLewisMPa,
    };
  }, [powerKW, rpm, momentNm, shaftDiamMm, bearingLoadKN, bearingDynCKN, gearModMm, gearTeethZ1, gearFaceMm]);

  // 2. Pipe Darcy-Weisbach & Pump state
  const [flowLps, setFlowLps] = useState(25);
  const [pipeDiamMm, setPipeDiamMm] = useState(125);
  const [pipeLenM, setPipeLenM] = useState(120);
  const [roughnessMm, setRoughnessMm] = useState(0.046);
  const [minorK, setMinorK] = useState(4.5);
  const [staticHeadM, setStaticHeadM] = useState(18);
  const [pumpEffPct, setPumpEffPct] = useState(72);

  const pipeCalc = useMemo(() => {
    const rho = 998.2; // water @ 20C
    const mu = 1.002e-3; // Pa.s
    const g = 9.81;
    const Q = Math.max(1e-5, flowLps * 1e-3);
    const D = Math.max(0.005, pipeDiamMm * 1e-3);
    const area = (Math.PI * D * D) / 4;
    const v = Q / area;
    const Re = (rho * v * D) / mu;
    const epsD = (roughnessMm * 1e-3) / D;

    let f = 0.02;
    let regime = 'Turbulen (Swamee–Jain)';
    if (Re < 2300) {
      f = 64 / Math.max(1, Re);
      regime = 'Laminar (f = 64/Re)';
    } else {
      if (Re <= 4000) regime = 'Transisi (Re 2.300–4.000, hati-hati)';
      f = 0.25 / Math.pow(Math.log10(epsD / 3.7 + 5.74 / Math.pow(Re, 0.9)), 2);
    }

    const hfMajor = f * (pipeLenM / D) * ((v * v) / (2 * g));
    const hfMinor = minorK * ((v * v) / (2 * g));
    const totalHeadM = staticHeadM + hfMajor + hfMinor;
    const dP_kPa = (rho * g * (hfMajor + hfMinor)) / 1000;
    const pHydKW = (rho * g * Q * totalHeadM) / 1000;
    const pMotorKW = pHydKW / Math.max(0.1, pumpEffPct / 100);
    const pMotorHp = pMotorKW / 0.7457;

    return { v, Re, f, regime, hfMajor, hfMinor, totalHeadM, dP_kPa, pHydKW, pMotorKW, pMotorHp };
  }, [flowLps, pipeDiamMm, pipeLenM, roughnessMm, minorK, staticHeadM, pumpEffPct]);

  // 3. Heat Exchanger LMTD / NTU state
  const [hxType, setHxType] = useState<'counter' | 'parallel'>('counter');
  const [tHotIn, setTHotIn] = useState(120);
  const [tHotOut, setTHotOut] = useState(75);
  const [tColdIn, setTColdIn] = useState(28);
  const [mHotKgs, setMHotKgs] = useState(2.2);
  const [cpHot, setCpHot] = useState(2.1); // kJ/(kg.K) oil
  const [mColdKgs, setMColdKgs] = useState(3.5);
  const [cpCold, setCpCold] = useState(4.18); // kJ/(kg.K) water
  const [overallU, setOverallU] = useState(550); // W/(m2.K)

  const hxCalc = useMemo(() => {
    const Ch = mHotKgs * cpHot * 1e3; // W/K
    const Cc = mColdKgs * cpCold * 1e3; // W/K
    const Q_W = Ch * (tHotIn - tHotOut);
    const tColdOut = tColdIn + Q_W / Math.max(1, Cc);

    const dT1 = hxType === 'counter' ? tHotIn - tColdOut : tHotIn - tColdIn;
    const dT2 = hxType === 'counter' ? tHotOut - tColdIn : tHotOut - tColdOut;
    const valid = Q_W > 0 && dT1 > 0 && dT2 > 0;

    let lmtd = NaN;
    if (valid) {
      lmtd = Math.abs(dT1 - dT2) < 1e-4 ? dT1 : (dT1 - dT2) / Math.log(dT1 / dT2);
    }

    const areaM2 = valid ? Q_W / (Math.max(10, overallU) * lmtd) : NaN;
    const Cmin = Math.min(Ch, Cc);
    const Cmax = Math.max(Ch, Cc);
    const Cr = Cmin / Math.max(1, Cmax);
    const ntu = valid ? (Math.max(10, overallU) * areaM2) / Math.max(1, Cmin) : NaN;
    const eff = valid ? Q_W / (Cmin * (tHotIn - tColdIn)) : NaN;

    return { Q_kW: Q_W / 1e3, tColdOut, dT1, dT2, lmtd, areaM2, Cr, ntu, eff, valid };
  }, [hxType, tHotIn, tHotOut, tColdIn, mHotKgs, cpHot, mColdKgs, cpCold, overallU]);

  // 4. Electrical Cable & Breaker Sizing (IEC 60364 / PUIL)
  const [phases, setPhases] = useState<'1p' | '3p'>('3p');
  const [loadKW, setLoadKW] = useState(18.5);
  const [cosPhi, setCosPhi] = useState(0.85);
  const [cableLenM, setCableLenM] = useState(45);
  const [conductor, setConductor] = useState<'Cu' | 'Al'>('Cu');

  const elecCalc = useMemo(() => {
    const V = phases === '3p' ? 400 : 230;
    const Ib =
      phases === '3p'
        ? (loadKW * 1000) / (Math.sqrt(3) * V * Math.max(0.4, cosPhi))
        : (loadKW * 1000) / (V * Math.max(0.4, cosPhi));

    const mcbStd = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250];
    const recMcb = mcbStd.find((r) => r >= Ib * 1.15) ?? 250;

    // Conservative PVC Cu/Al table IEC 60364-5-52 Method C
    const table: { mm2: number; izCu: number; izAl: number }[] = [
      { mm2: 1.5, izCu: 17.5, izAl: 13.5 },
      { mm2: 2.5, izCu: 24, izAl: 18.5 },
      { mm2: 4, izCu: 32, izAl: 25 },
      { mm2: 6, izCu: 41, izAl: 32 },
      { mm2: 10, izCu: 57, izAl: 44 },
      { mm2: 16, izCu: 76, izAl: 59 },
      { mm2: 25, izCu: 101, izAl: 78 },
      { mm2: 35, izCu: 125, izAl: 96 },
      { mm2: 50, izCu: 151, izAl: 117 },
      { mm2: 70, izCu: 192, izAl: 149 },
      { mm2: 95, izCu: 232, izAl: 180 },
      { mm2: 120, izCu: 269, izAl: 208 },
      { mm2: 150, izCu: 309, izAl: 240 },
    ];
    const rhoOhmMm2PerM = conductor === 'Cu' ? 0.0225 : 0.036; // @ 70C operating temp
    const factorVdrop = phases === '3p' ? Math.sqrt(3) : 2;

    const picked =
      table.find((row) => {
        const iz = conductor === 'Cu' ? row.izCu : row.izAl;
        const dV = (factorVdrop * Ib * cableLenM * rhoOhmMm2PerM * cosPhi) / row.mm2;
        const pct = (dV / V) * 100;
        return iz >= recMcb && pct <= 3.0;
      }) ?? table[table.length - 1];

    const izPicked = conductor === 'Cu' ? picked.izCu : picked.izAl;
    const dV = (factorVdrop * Ib * cableLenM * rhoOhmMm2PerM * cosPhi) / picked.mm2;
    const pctDrop = (dV / V) * 100;

    return { V, Ib, recMcb, pickedMm2: picked.mm2, izPicked, dV, pctDrop };
  }, [phases, loadKW, cosPhi, cableLenM, conductor]);

  // 5. Terzaghi Bearing Capacity (SNI 8460:2017)
  const [footShape, setFootShape] = useState<'strip' | 'square' | 'circle'>('square');
  const [cohesionKPa, setCohesionKPa] = useState(18);
  const [phiDeg, setPhiDeg] = useState(28);
  const [gammaKNm3, setGammaKNm3] = useState(18.5);
  const [footBm, setFootBm] = useState(2.2);
  const [depthDfM, setDepthDfM] = useState(1.5);
  const [colLoadKN, setColLoadKN] = useState(650);
  const [targetSF, setTargetSF] = useState(3.0);

  const soilCalc = useMemo(() => {
    const phi = (Math.min(45, Math.max(0, phiDeg)) * Math.PI) / 180;
    let Nq = 1;
    let Nc = 5.7;
    let Ngamma = 0;

    if (phi > 1e-4) {
      const a = Math.exp((0.75 * Math.PI - phi / 2) * Math.tan(phi));
      Nq = (a * a) / (2 * Math.pow(Math.cos(Math.PI / 4 + phi / 2), 2));
      Nc = (Nq - 1) / Math.tan(phi);
      // Coduto / Bowles Terzaghi approximation for Ngamma
      const kpGamma = 2 * (Nq + 1) * Math.tan(phi);
      Ngamma = 0.5 * kpGamma * Math.tan(phi);
    }

    const q = gammaKNm3 * depthDfM;
    const sc = footShape === 'strip' ? 1.0 : 1.3;
    const sg = footShape === 'strip' ? 0.5 : footShape === 'square' ? 0.4 : 0.3;

    const qUlt = cohesionKPa * Nc * sc + q * Nq + sg * gammaKNm3 * footBm * Ngamma;
    const qAllow = qUlt / Math.max(1, targetSF);
    const areaF =
      footShape === 'square'
        ? footBm * footBm
        : footShape === 'circle'
          ? (Math.PI * footBm * footBm) / 4
          : footBm * 1.0; // per meter strip
    const qActual = colLoadKN / areaF;
    const sfActual = qActual > 0 ? qUlt / qActual : Infinity;

    return { Nc, Nq, Ngamma, qUlt, qAllow, qActual, sfActual, areaF, ok: sfActual >= targetSF };
  }, [footShape, cohesionKPa, phiDeg, gammaKNm3, footBm, depthDfM, colLoadKN, targetSF]);

  // 6. Helical Spring & AWS D1.1 Fillet Weld Design
  const [springLoadN, setSpringLoadN] = useState(500);
  const [springMeanDMm, setSpringMeanDMm] = useState(36);
  const [springWireMm, setSpringWireMm] = useState(4.5);
  const [springCoils, setSpringCoils] = useState(10);
  const [weldForceKN, setWeldForceKN] = useState(25);
  const [weldEccMm, setWeldEccMm] = useState(120);
  const [weldLenMm, setWeldLenMm] = useState(120);
  const [weldLegMm, setWeldLegMm] = useState(8);

  const springWeldCalc = useMemo(() => {
    const C = springMeanDMm / Math.max(0.5, springWireMm);
    const Kw = (4 * C - 1) / Math.max(0.2, 4 * C - 4) + 0.615 / C;
    const tauSpringMPa = Kw * ((8 * springLoadN * springMeanDMm) / (Math.PI * Math.pow(springWireMm, 3)));
    const kSpring = (79300 * Math.pow(springWireMm, 4)) / (8 * Math.pow(springMeanDMm, 3) * Math.max(1, springCoils));
    const deflMm = springLoadN / Math.max(0.01, kSpring);
    const sfSpring = 720 / Math.max(1, tauSpringMPa);

    const throatMm = 0.707 * weldLegMm;
    const spacingD = 100;
    const areaAw = throatMm * (2 * weldLenMm);
    const J = throatMm * 2 * (Math.pow(weldLenMm, 3) / 12 + weldLenMm * Math.pow(spacingD / 2, 2));
    const F = weldForceKN * 1000;
    const M = F * weldEccMm;
    const tauPrime = F / Math.max(1, areaAw);
    const tauSecX = (M * (spacingD / 2)) / Math.max(1, J);
    const tauSecY = (M * (weldLenMm / 2)) / Math.max(1, J);
    const tauWeldRes = Math.sqrt(tauSecX * tauSecX + Math.pow(tauPrime + tauSecY, 2));
    const sfWeld = 144.6 / Math.max(0.1, tauWeldRes);

    return { C, Kw, tauSpringMPa, kSpring, deflMm, sfSpring, throatMm, tauPrime, tauWeldRes, sfWeld };
  }, [springLoadN, springMeanDMm, springWireMm, springCoils, weldForceKN, weldEccMm, weldLenMm, weldLegMm]);

  // 7. V-Belt Drive & ASME VIII Div. 1 Pressure Vessel
  const [beltPowerKW, setBeltPowerKW] = useState(11);
  const [beltRpm1, setBeltRpm1] = useState(1450);
  const [beltD1Mm, setBeltD1Mm] = useState(140);
  const [beltD2Mm, setBeltD2Mm] = useState(355);
  const [beltCenterMm, setBeltCenterMm] = useState(550);
  const [pvPressBar, setPvPressBar] = useState(16);
  const [pvDiMm, setPvDiMm] = useState(1200);
  const [pvEffE, setPvEffE] = useState(0.85);
  const [pvCaMm, setPvCaMm] = useState(3.0);

  const beltPvCalc = useMemo(() => {
    const ratio = beltD2Mm / Math.max(40, beltD1Mm);
    const n2 = beltRpm1 / ratio;
    const vBelt = (Math.PI * (beltD1Mm / 1000) * beltRpm1) / 60;
    const cEff = Math.max((beltD1Mm + beltD2Mm) * 0.65, beltCenterMm);
    const theta1 = Math.PI - (beltD2Mm - beltD1Mm) / cEff;
    const lpMm = 2 * cEff + (Math.PI / 2) * (beltD1Mm + beltD2Mm) + Math.pow(beltD2Mm - beltD1Mm, 2) / (4 * cEff);
    const expRatio = Math.exp((0.28 / Math.sin((18 * Math.PI) / 180)) * theta1);
    const t2 = ((beltPowerKW * 1000) / Math.max(0.5, vBelt)) / Math.max(0.2, expRatio - 1);
    const t1 = t2 + (beltPowerKW * 1000) / Math.max(0.5, vBelt);
    const beltsCount = Math.max(1, Math.ceil((beltPowerKW * 1.2) / Math.max(1.2, 0.34 * vBelt * (((theta1 * 180) / Math.PI) / 180))));

    const pMPa = pvPressBar * 0.1;
    const R = pvDiMm / 2;
    const S = 138;
    const tShellReq = (pMPa * R) / Math.max(1, S * pvEffE - 0.6 * pMPa) + pvCaMm;
    const tHeadReq = (pMPa * pvDiMm) / Math.max(1, 2 * S * pvEffE - 0.2 * pMPa) + pvCaMm;
    const stdPlates = [6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32, 36, 40];
    const plateShell = stdPlates.find((t) => t >= tShellReq) ?? Math.ceil(tShellReq);
    const plateHead = stdPlates.find((t) => t >= tHeadReq) ?? Math.ceil(tHeadReq);
    const tNet = Math.max(0.5, plateShell - pvCaMm);
    const mawpBar = ((S * pvEffE * tNet) / (R + 0.6 * tNet)) * 10;

    return {
      ratio,
      n2,
      vBelt,
      theta1Deg: (theta1 * 180) / Math.PI,
      lpMm,
      t1,
      t2,
      beltsCount,
      tShellReq,
      tHeadReq,
      plateShell,
      plateHead,
      mawpBar,
    };
  }, [beltPowerKW, beltRpm1, beltD1Mm, beltD2Mm, beltCenterMm, pvPressBar, pvDiMm, pvEffE, pvCaMm]);

  const exportActiveModuleCsv = () => {
    if (mod === 'poros') {
      downloadCsv(
        'mathripay-desain-poros-bantalan-roda-gigi.csv',
        ['Parameter', 'Nilai', 'Satuan', 'Standar'],
        [
          ['Daya P', powerKW, 'kW', 'ASME B106.1M'],
          ['Putaran N', rpm, 'RPM', 'ASME B106.1M'],
          ['Torsi T', fmt(shaftCalc.T_Nm, 2), 'N.m', 'ASME B106.1M'],
          ['Tegangan Poros von Mises', fmt(shaftCalc.sigmaVonMisesMPa, 2), 'MPa', 'ASME'],
          ['Diameter Minimum (SF=2)', fmt(shaftCalc.dMinMm, 2), 'mm', 'ASME'],
          ['Umur Bantalan L10h', fmt(shaftCalc.L10_hours, 0), 'jam', 'ISO 281'],
          ['Tegangan Gigi Lewis', fmt(shaftCalc.sigmaLewisMPa, 2), 'MPa', 'AGMA'],
        ]
      );
    } else if (mod === 'pipa') {
      downloadCsv(
        'mathripay-pipa-pompa-darcy.csv',
        ['Parameter', 'Nilai', 'Satuan'],
        [
          ['Debit Q', flowLps, 'L/s'],
          ['Kecepatan v', fmt(pipeCalc.v, 3), 'm/s'],
          ['Reynolds Re', Math.round(pipeCalc.Re), '—'],
          ['Faktor Gesek f', fmt(pipeCalc.f, 5), '—'],
          ['Head Total Pompa', fmt(pipeCalc.totalHeadM, 2), 'm'],
          ['Daya Motor Pompa', fmt(pipeCalc.pMotorKW, 2), 'kW'],
        ]
      );
    } else if (mod === 'heat') {
      downloadCsv(
        'mathripay-heat-exchanger.csv',
        ['Parameter', 'Nilai', 'Satuan'],
        [
          ['Beban Kalor Q', fmt(hxCalc.Q_kW, 2), 'kW'],
          ['T_cold_out', fmt(hxCalc.tColdOut, 2), 'C'],
          ['LMTD', fmt(hxCalc.lmtd, 2), 'C'],
          ['Luas Perpindahan A', fmt(hxCalc.areaM2, 2), 'm2'],
          ['NTU / Efektivitas', `${fmt(hxCalc.ntu, 3)} / ${fmt(hxCalc.eff * 100, 1)}%`, '—'],
        ]
      );
    } else if (mod === 'kabel') {
      downloadCsv(
        'mathripay-sizing-kabel-iec.csv',
        ['Parameter', 'Nilai', 'Satuan'],
        [
          ['Arus Beban Ib', fmt(elecCalc.Ib, 2), 'A'],
          ['Rekomendasi MCB In', elecCalc.recMcb, 'A'],
          ['Penampang Kabel Minimum', elecCalc.pickedMm2, 'mm2'],
          ['KHA Kabel Iz', elecCalc.izPicked, 'A'],
          ['Jatuh Tegangan %ΔV', fmt(elecCalc.pctDrop, 2), '%'],
        ]
      );
    } else if (mod === 'pondasi') {
      downloadCsv(
        'mathripay-fondasi-terzaghi-sni.csv',
        ['Parameter', 'Nilai', 'Satuan'],
        [
          ['Nc / Nq / Ngamma', `${fmt(soilCalc.Nc, 2)} / ${fmt(soilCalc.Nq, 2)} / ${fmt(soilCalc.Ngamma, 2)}`, '—'],
          ['q_ult (Kapasitas Batas)', fmt(soilCalc.qUlt, 2), 'kPa'],
          ['q_izin (q_ult / SF)', fmt(soilCalc.qAllow, 2), 'kPa'],
          ['Tegangan Kontak q_aktual', fmt(soilCalc.qActual, 2), 'kPa'],
          ['SF Aktual', fmt(soilCalc.sfActual, 2), '—'],
        ]
      );
    } else if (mod === 'pegas_las') {
      downloadCsv(
        'mathripay-pegas-heliks-las-aws.csv',
        ['Parameter', 'Nilai', 'Satuan', 'Standar'],
        [
          ['Indeks Pegas C / Faktor Wahl Kw', `${fmt(springWeldCalc.C, 2)} / ${fmt(springWeldCalc.Kw, 3)}`, '—', 'Shigley'],
          ['Tegangan Geser Pegas τ_maks', fmt(springWeldCalc.tauSpringMPa, 1), 'MPa', 'Shigley'],
          ['Kekakuan Pegas k', fmt(springWeldCalc.kSpring, 2), 'N/mm', 'Shigley'],
          ['Defleksi Pegas δ', fmt(springWeldCalc.deflMm, 2), 'mm', 'Shigley'],
          ['Tebal Leher Las a', fmt(springWeldCalc.throatMm, 2), 'mm', 'AWS D1.1'],
          ['Resultan Geser Las τ_R', fmt(springWeldCalc.tauWeldRes, 2), 'MPa', 'AWS D1.1 E70xx'],
          ['SF Sambungan Las', fmt(springWeldCalc.sfWeld, 2), '—', 'AWS D1.1'],
        ]
      );
    } else if (mod === 'sabuk_bejana') {
      downloadCsv(
        'mathripay-sabukv-bejana-asme.csv',
        ['Parameter', 'Nilai', 'Satuan', 'Standar'],
        [
          ['Rasio Reduksi / Putaran n2', `${fmt(beltPvCalc.ratio, 2)} / ${fmt(beltPvCalc.n2, 0)}`, 'rpm', 'ISO 4184'],
          ['Panjang Pitch Sabuk Lp', fmt(beltPvCalc.lpMm, 0), 'mm', 'ISO 4184'],
          ['Gaya Tarik T1 / T2', `${fmt(beltPvCalc.t1, 0)} / ${fmt(beltPvCalc.t2, 0)}`, 'N', 'ISO 4184'],
          ['Tebal Min Shell Silinder', fmt(beltPvCalc.tShellReq, 2), 'mm', 'ASME VIII Div.1'],
          ['Pelat Standar Shell / Head', `${beltPvCalc.plateShell} / ${beltPvCalc.plateHead}`, 'mm', 'ASME VIII Div.1'],
          ['MAWP Aktual Bejana', fmt(beltPvCalc.mawpBar, 1), 'bar', 'ASME VIII Div.1'],
        ]
      );
    }
  };

  return (
    <section
      data-testid="engineering-design-calculators"
      className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="studio-kicker">7 Modul Desain Berstandar Rekayasa</div>
          <h2 className="mt-1 font-display text-xl font-bold text-[var(--ink)]">
            Kalkulator Prarancangan Mesin, Fluida, Termal, Elektro &amp; Sipil
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Setiap modul menyertakan faktor keamanan, batas keberlakuan, serta rujukan standar baku (ASME, ISO, AWS, AGMA, IEC/PUIL, SNI).
          </p>
        </div>
        <div className="no-print flex items-center gap-2">
          <button
            type="button"
            onClick={exportActiveModuleCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <Download size={13} />
            Ekspor CSV
          </button>
          <button
            type="button"
            onClick={triggerPrintReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <Printer size={13} />
            Cetak / PDF
          </button>
        </div>
      </div>

      {/* Sub-module switcher */}
      <div className="flex flex-wrap gap-1.5">
        {DESIGN_MODULES.map((m) => {
          const Icon = m.icon;
          const active = mod === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMod(m.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Icon size={14} />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* MODULE 1: Shaft, Bearing & Spur Gear */}
      {mod === 'poros' && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {(
              [
                ['Daya Motor P (kW)', powerKW, setPowerKW, 1],
                ['Putaran N (RPM)', rpm, setRpm, 50],
                ['Momen Lentur M (N·m)', momentNm, setMomentNm, 10],
                ['Diameter Poros d (mm)', shaftDiamMm, setShaftDiamMm, 2],
                ['Beban Radial F_r (kN)', bearingLoadKN, setBearingLoadKN, 0.5],
                ['Rating Dinamis C (kN)', bearingDynCKN, setBearingDynCKN, 1],
                ['Modul Gigi m (mm)', gearModMm, setGearModMm, 0.5],
                ['Jumlah Gigi z₁', gearTeethZ1, setGearTeethZ1, 1],
                ['Lebar Gigi b (mm)', gearFaceMm, setGearFaceMm, 5],
              ] as [string, number, React.Dispatch<React.SetStateAction<number>>, number][]
            ).map(([lbl, val, setter, step]) => (
              <label key={lbl} className="space-y-1 text-xs font-semibold text-[var(--ink)]">
                <span>{lbl}</span>
                <input
                  type="number"
                  step={step}
                  value={val}
                  onChange={(e) => setter(Math.max(0.1, Number(e.target.value)))}
                  className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]"
                />
              </label>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs tabular-nums">
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Torsi Poros T</div>
              <div className="mt-1 text-base font-bold text-[var(--ink)]">{fmt(shaftCalc.T_Nm, 2)} N·m</div>
            </div>
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Tegangan Poros (SF vs 350 MPa)</div>
              <div className={`mt-1 text-base font-bold ${shaftCalc.sfShaft >= 2 ? 'text-[var(--success)]' : 'text-[var(--warning)]'}`}>
                {fmt(shaftCalc.sigmaVonMisesMPa, 1)} MPa · SF {fmt(shaftCalc.sfShaft, 2)}
              </div>
              <div className="text-[10px] text-[var(--muted)]">d_min (SF=2): {fmt(shaftCalc.dMinMm, 1)} mm</div>
            </div>
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Umur Bantalan L₁₀ₕ (ISO 281)</div>
              <div className={`mt-1 text-base font-bold ${shaftCalc.L10_hours >= 20000 ? 'text-[var(--success)]' : 'text-[var(--warning)]'}`}>
                {Math.round(shaftCalc.L10_hours).toLocaleString('id-ID')} jam
              </div>
              <div className="text-[10px] text-[var(--muted)]">{fmt(shaftCalc.L10_revMillions, 1)} juta putaran</div>
            </div>
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Beban Gigi W_t / σ_Lewis</div>
              <div className="mt-1 text-base font-bold text-[var(--accent)]">
                {fmt(shaftCalc.Wt_N, 0)} N / {fmt(shaftCalc.sigmaLewisMPa, 1)} MPa
              </div>
            </div>
          </div>
          <p className="text-[11px] text-[var(--muted)]">
            Standar &amp; asumsi: ASME B106.1M (faktor konsentrasi tegangan alur pasak Kt = 1,0 prarancangan), bantalan bola radial ISO 281 (p = 3), gigi lurus penuh 20° (Y ≈ 0,32).
          </p>
        </div>
      )}

      {/* MODULE 2: Pipe Darcy-Weisbach & Pump */}
      {mod === 'pipa' && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {(
              [
                ['Debit Q (L/s)', flowLps, setFlowLps, 1],
                ['Diameter Dalam D (mm)', pipeDiamMm, setPipeDiamMm, 5],
                ['Panjang Pipa L (m)', pipeLenM, setPipeLenM, 10],
                ['Kekasaran ε (mm)', roughnessMm, setRoughnessMm, 0.005],
                ['Koef. Loss Minor ΣK', minorK, setMinorK, 0.5],
                ['Beda Tinggi Statis Δz (m)', staticHeadM, setStaticHeadM, 1],
                ['Efisiensi Pompa η (%)', pumpEffPct, setPumpEffPct, 2],
              ] as [string, number, React.Dispatch<React.SetStateAction<number>>, number][]
            ).map(([lbl, val, setter, step]) => (
              <label key={lbl} className="space-y-1 text-xs font-semibold text-[var(--ink)]">
                <span>{lbl}</span>
                <input
                  type="number"
                  step={step}
                  value={val}
                  onChange={(e) => setter(Math.max(0.001, Number(e.target.value)))}
                  className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]"
                />
              </label>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs tabular-nums">
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Kecepatan v / Re</div>
              <div className="mt-1 font-bold text-[var(--ink)]">
                {fmt(pipeCalc.v, 2)} m/s · Re {Math.round(pipeCalc.Re).toLocaleString('id-ID')}
              </div>
              <div className="text-[10px] text-[var(--accent)]">{pipeCalc.regime}</div>
            </div>
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Faktor f / ΔP Gesek</div>
              <div className="mt-1 font-bold text-[var(--ink)]">
                f = {fmt(pipeCalc.f, 4)} · {fmt(pipeCalc.dP_kPa, 2)} kPa
              </div>
              <div className="text-[10px] text-[var(--muted)]">
                Mayor {fmt(pipeCalc.hfMajor, 2)} m + Minor {fmt(pipeCalc.hfMinor, 2)} m
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Total Dynamic Head (TDH)</div>
              <div className="mt-1 text-base font-bold text-[var(--accent)]">{fmt(pipeCalc.totalHeadM, 2)} m</div>
            </div>
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Daya Motor Pompa (η={pumpEffPct}%)</div>
              <div className="mt-1 text-base font-bold text-[var(--success)]">
                {fmt(pipeCalc.pMotorKW, 2)} kW ({fmt(pipeCalc.pMotorHp, 2)} hp)
              </div>
            </div>
          </div>
          <p className="text-[11px] text-[var(--muted)]">
            Sensitivitas utama: rugi gesekan mayor sangat sensitif terhadap diameter pipa (<span className="font-mono">h_f ∝ 1/D⁵</span>). Valid untuk air 20 °C (ρ = 998 kg/m³), aliran penuh inkompresibel; Swamee–Jain akurat ±1% pada 5×10³ ≤ Re ≤ 10⁸.
          </p>
        </div>
      )}

      {/* MODULE 3: Heat Exchanger LMTD / NTU */}
      {mod === 'heat' && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
              <span>Konfigurasi Aliran</span>
              <select
                value={hxType}
                onChange={(e) => setHxType(e.target.value as 'counter' | 'parallel')}
                className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs font-semibold text-[var(--ink)]"
              >
                <option value="counter">Counter-Flow (Berlawanan)</option>
                <option value="parallel">Parallel-Flow (Searah)</option>
              </select>
            </label>
            {(
              [
                ['T_hot masuk (°C)', tHotIn, setTHotIn, 1],
                ['T_hot keluar (°C)', tHotOut, setTHotOut, 1],
                ['T_cold masuk (°C)', tColdIn, setTColdIn, 1],
                ['Laju ṁ_hot (kg/s)', mHotKgs, setMHotKgs, 0.2],
                ['Cp_hot (kJ/kg·K)', cpHot, setCpHot, 0.1],
                ['Laju ṁ_cold (kg/s)', mColdKgs, setMColdKgs, 0.2],
                ['Cp_cold (kJ/kg·K)', cpCold, setCpCold, 0.1],
                ['Koef. U (W/m²·K)', overallU, setOverallU, 25],
              ] as [string, number, React.Dispatch<React.SetStateAction<number>>, number][]
            ).map(([lbl, val, setter, step]) => (
              <label key={lbl} className="space-y-1 text-xs font-semibold text-[var(--ink)]">
                <span>{lbl}</span>
                <input
                  type="number"
                  step={step}
                  value={val}
                  onChange={(e) => setter(Number(e.target.value))}
                  className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]"
                />
              </label>
            ))}
          </div>

          {!hxCalc.valid ? (
            <div className="rounded-lg border border-[var(--danger)]/40 bg-[var(--danger)]/10 p-3 text-xs text-[var(--danger)]">
              Silangan suhu (temperature cross) terdeteksi atau Q ≤ 0. Pastikan T_hot,in &gt; T_hot,out dan kedua ujung ΔT₁, ΔT₂ bernilai positif (hukum II termodinamika).
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs tabular-nums">
              <div className="rounded-lg bg-[var(--bg)] p-3">
                <div className="text-[11px] text-[var(--muted)]">Beban Kalor Q / T_cold,out</div>
                <div className="mt-1 font-bold text-[var(--ink)]">
                  {fmt(hxCalc.Q_kW, 2)} kW · {fmt(hxCalc.tColdOut, 1)} °C
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg)] p-3">
                <div className="text-[11px] text-[var(--muted)]">LMTD (ΔT_lm)</div>
                <div className="mt-1 text-base font-bold text-[var(--accent)]">{fmt(hxCalc.lmtd, 2)} °C</div>
                <div className="text-[10px] text-[var(--muted)]">
                  ΔT₁={fmt(hxCalc.dT1, 1)}° · ΔT₂={fmt(hxCalc.dT2, 1)}°
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg)] p-3">
                <div className="text-[11px] text-[var(--muted)]">Luas Permukaan A = Q/(U·LMTD)</div>
                <div className="mt-1 text-base font-bold text-[var(--success)]">{fmt(hxCalc.areaM2, 2)} m²</div>
              </div>
              <div className="rounded-lg bg-[var(--bg)] p-3">
                <div className="text-[11px] text-[var(--muted)]">NTU / Efektivitas ε</div>
                <div className="mt-1 font-bold text-[var(--ink)]">
                  {fmt(hxCalc.ntu, 3)} / {fmt(hxCalc.eff * 100, 1)}%
                </div>
                <div className="text-[10px] text-[var(--muted)]">C_r = {fmt(hxCalc.Cr, 3)}</div>
              </div>
            </div>
          )}
          <p className="text-[11px] text-[var(--muted)]">
            Standar ASME TEMA: faktor koreksi F = 1,0 untuk counter-flow / parallel-flow murni. Untuk penukar kalor multi-pass shell-and-tube tambahkan faktor F ≤ 1 dan fouling factor.
          </p>
        </div>
      )}

      {/* MODULE 4: Electrical Cable & MCB Sizing */}
      {mod === 'kabel' && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
              <span>Sistem Tegangan</span>
              <select
                value={phases}
                onChange={(e) => setPhases(e.target.value as '1p' | '3p')}
                className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs font-semibold text-[var(--ink)]"
              >
                <option value="3p">3-Fasa 400 V</option>
                <option value="1p">1-Fasa 230 V</option>
              </select>
            </label>
            <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
              <span>Daya Beban P (kW)</span>
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={loadKW}
                onChange={(e) => setLoadKW(Math.max(0.1, Number(e.target.value)))}
                className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
              <span>Faktor Daya cos φ</span>
              <input
                type="number"
                min={0.5}
                max={1}
                step={0.05}
                value={cosPhi}
                onChange={(e) => setCosPhi(Math.min(1, Math.max(0.4, Number(e.target.value))))}
                className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
              <span>Panjang Kabel L (m)</span>
              <input
                type="number"
                min={1}
                step={5}
                value={cableLenM}
                onChange={(e) => setCableLenM(Math.max(1, Number(e.target.value)))}
                className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
              <span>Konduktor</span>
              <select
                value={conductor}
                onChange={(e) => setConductor(e.target.value as 'Cu' | 'Al')}
                className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs font-semibold text-[var(--ink)]"
              >
                <option value="Cu">Tembaga (Cu / NYY-NYM)</option>
                <option value="Al">Aluminium (Al)</option>
              </select>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs tabular-nums">
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Arus Nominal Beban I_b</div>
              <div className="mt-1 text-base font-bold text-[var(--ink)]">{fmt(elecCalc.Ib, 2)} A</div>
            </div>
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Breaker / MCB I_n</div>
              <div className="mt-1 text-base font-bold text-[var(--accent)]">{elecCalc.recMcb} A</div>
            </div>
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Penampang Kabel Min.</div>
              <div className="mt-1 text-base font-bold text-[var(--success)]">{elecCalc.pickedMm2} mm²</div>
              <div className="text-[10px] text-[var(--muted)]">KHA I_z = {elecCalc.izPicked} A ≥ I_n</div>
            </div>
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Jatuh Tegangan ΔV</div>
              <div className={`mt-1 text-base font-bold ${elecCalc.pctDrop <= 3 ? 'text-[var(--success)]' : 'text-[var(--warning)]'}`}>
                {fmt(elecCalc.dV, 2)} V ({fmt(elecCalc.pctDrop, 2)}%)
              </div>
              <div className="text-[10px] text-[var(--muted)]">Batas IEC/PUIL ≤ 3%–5%</div>
            </div>
          </div>
          <p className="text-[11px] text-[var(--muted)]">
            Acuan IEC 60364-5-52 / PUIL 2011 (Metode C, insulasi PVC 70 °C, suhu ruang 30 °C, I_b ≤ I_n ≤ I_z). Untuk suhu lebih tinggi atau kabel dibundel terapkan faktor derating Ca/Cg.
          </p>
        </div>
      )}

      {/* MODULE 5: Shallow Foundation Bearing Capacity (Terzaghi / SNI 8460:2017) */}
      {mod === 'pondasi' && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
            <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
              <span>Bentuk Fondasi</span>
              <select
                value={footShape}
                onChange={(e) => setFootShape(e.target.value as 'strip' | 'square' | 'circle')}
                className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs font-semibold text-[var(--ink)]"
              >
                <option value="square">Bujur Sangkar (B × B)</option>
                <option value="circle">Lingkaran (Diameter B)</option>
                <option value="strip">Menerus (Lebar B, per 1 m)</option>
              </select>
            </label>
            {(
              [
                ['Kohesi Tanah c (kPa)', cohesionKPa, setCohesionKPa, 2],
                ['Sudut Geser Dalam φ (°)', phiDeg, setPhiDeg, 1],
                ['Berat Isi Tanah γ (kN/m³)', gammaKNm3, setGammaKNm3, 0.5],
                ['Lebar Fondasi B (m)', footBm, setFootBm, 0.2],
                ['Kedalaman D_f (m)', depthDfM, setDepthDfM, 0.25],
                ['Beban Kolom Q (kN)', colLoadKN, setColLoadKN, 25],
                ['Target Safety Factor (SF)', targetSF, setTargetSF, 0.5],
              ] as [string, number, React.Dispatch<React.SetStateAction<number>>, number][]
            ).map(([lbl, val, setter, step]) => (
              <label key={lbl} className="space-y-1 text-xs font-semibold text-[var(--ink)]">
                <span>{lbl}</span>
                <input
                  type="number"
                  step={step}
                  value={val}
                  onChange={(e) => setter(Math.max(0, Number(e.target.value)))}
                  className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]"
                />
              </label>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs tabular-nums">
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Faktor Terzaghi (Nc / Nq / Nγ)</div>
              <div className="mt-1 font-bold text-[var(--ink)]">
                {fmt(soilCalc.Nc, 1)} / {fmt(soilCalc.Nq, 1)} / {fmt(soilCalc.Ngamma, 1)}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Daya Dukung Batas q_ult</div>
              <div className="mt-1 text-base font-bold text-[var(--ink)]">{fmt(soilCalc.qUlt, 1)} kPa</div>
            </div>
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">q_izin (SF = {targetSF})</div>
              <div className="mt-1 text-base font-bold text-[var(--accent)]">{fmt(soilCalc.qAllow, 1)} kPa</div>
            </div>
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Kontak Aktual / SF Aktual</div>
              <div className={`mt-1 font-bold ${soilCalc.ok ? 'text-[var(--success)]' : 'text-[var(--danger)]'}`}>
                {fmt(soilCalc.qActual, 1)} kPa · SF {fmt(soilCalc.sfActual, 2)}
              </div>
              <div className="text-[10px] text-[var(--muted)]">
                {soilCalc.ok ? 'MEMENUHI DAYA DUKUNG' : 'PERBESAR LEBAR B'}
              </div>
            </div>
          </div>
          <p className="text-[11px] text-[var(--muted)]">
            Persamaan Terzaghi (SNI 8460:2017 prarancangan), asumsi keruntuhan geser umum (general shear failure), muka air tanah berada jauh di bawah dasar fondasi (D_f + B).
          </p>
        </div>
      )}

      {/* MODULE 6: Helical Spring (Shigley) & AWS D1.1 Fillet Weld */}
      {mod === 'pegas_las' && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ['Beban Pegas F (N)', springLoadN, setSpringLoadN, 25],
                ['Diameter Lilitan D (mm)', springMeanDMm, setSpringMeanDMm, 2],
                ['Diameter Kawat d (mm)', springWireMm, setSpringWireMm, 0.5],
                ['Lilitan Aktif N_a', springCoils, setSpringCoils, 1],
                ['Gaya Braket Las F (kN)', weldForceKN, setWeldForceKN, 2],
                ['Eksentrisitas Las e (mm)', weldEccMm, setWeldEccMm, 10],
                ['Panjang Jalur Las L (mm)', weldLenMm, setWeldLenMm, 10],
                ['Ukuran Kaki Las h (mm)', weldLegMm, setWeldLegMm, 1],
              ] as [string, number, React.Dispatch<React.SetStateAction<number>>, number][]
            ).map(([lbl, val, setter, step]) => (
              <label key={lbl} className="space-y-1 text-xs font-semibold text-[var(--ink)]">
                <span>{lbl}</span>
                <input
                  type="number"
                  step={step}
                  value={val}
                  onChange={(e) => setter(Math.max(0.5, Number(e.target.value)))}
                  className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]"
                />
              </label>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs tabular-nums">
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Indeks C &amp; Faktor Wahl K_w</div>
              <div className="mt-1 text-base font-bold text-[var(--ink)]">
                C={fmt(springWeldCalc.C, 1)} · K_w={fmt(springWeldCalc.Kw, 2)}
              </div>
              <div className="text-[10px] text-[var(--muted)]">Rentang manufaktur ideal C: 4–12</div>
            </div>
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Tegangan Pegas / Kekakuan</div>
              <div className={`mt-1 text-base font-bold ${springWeldCalc.sfSpring >= 1.2 ? 'text-[var(--success)]' : 'text-[var(--danger)]'}`}>
                {fmt(springWeldCalc.tauSpringMPa, 0)} MPa (SF {fmt(springWeldCalc.sfSpring, 2)})
              </div>
              <div className="text-[10px] text-[var(--muted)]">k = {fmt(springWeldCalc.kSpring, 1)} N/mm · δ = {fmt(springWeldCalc.deflMm, 1)} mm</div>
            </div>
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Leher Las a &amp; Geser Primer</div>
              <div className="mt-1 text-base font-bold text-[var(--ink)]">
                {fmt(springWeldCalc.throatMm, 2)} mm · {fmt(springWeldCalc.tauPrime, 1)} MPa
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Resultan Las τ_R vs E70xx</div>
              <div className={`mt-1 text-base font-bold ${springWeldCalc.sfWeld >= 1.0 ? 'text-[var(--success)]' : 'text-[var(--danger)]'}`}>
                {fmt(springWeldCalc.tauWeldRes, 1)} MPa · SF {fmt(springWeldCalc.sfWeld, 2)}
              </div>
              <div className="text-[10px] text-[var(--muted)]">Batas izin AWS E70xx: 144,6 MPa</div>
            </div>
          </div>

          <div className="rounded-lg bg-[var(--bg)]/60 p-3 font-mono text-[11px] text-[var(--muted)] space-y-1">
            <div>1. Pegas: K_w = (4×{fmt(springWeldCalc.C, 1)}−1)/(4×{fmt(springWeldCalc.C, 1)}−4) + 0,615/{fmt(springWeldCalc.C, 1)} = {fmt(springWeldCalc.Kw, 3)} ⇒ τ_maks = {fmt(springWeldCalc.tauSpringMPa, 1)} MPa.</div>
            <div>2. Las Fillet (2 jalur sejajar jarak 100 mm): a = 0,707×{weldLegMm} = {fmt(springWeldCalc.throatMm, 2)} mm ⇒ τ_R = {fmt(springWeldCalc.tauWeldRes, 1)} MPa ({springWeldCalc.sfWeld >= 1 ? 'AMAN' : 'PERBESAR KAKI LAS h'}).</div>
          </div>
        </div>
      )}

      {/* MODULE 7: V-Belt Drive (ISO 4184) & Pressure Vessel (ASME VIII Div. 1) */}
      {mod === 'sabuk_bejana' && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {(
              [
                ['Daya Sabuk P (kW)', beltPowerKW, setBeltPowerKW, 1],
                ['Putaran Motor n₁ (RPM)', beltRpm1, setBeltRpm1, 50],
                ['Pulley D₁ (mm)', beltD1Mm, setBeltD1Mm, 5],
                ['Pulley D₂ (mm)', beltD2Mm, setBeltD2Mm, 5],
                ['Jarak Sumbu C (mm)', beltCenterMm, setBeltCenterMm, 25],
                ['Tekanan Bejana P (bar)', pvPressBar, setPvPressBar, 1],
                ['Diameter Dalam Dᵢ (mm)', pvDiMm, setPvDiMm, 50],
                ['Efisiensi Las E (0,7–1)', pvEffE, setPvEffE, 0.05],
                ['Korosi CA (mm)', pvCaMm, setPvCaMm, 0.5],
              ] as [string, number, React.Dispatch<React.SetStateAction<number>>, number][]
            ).map(([lbl, val, setter, step]) => (
              <label key={lbl} className="space-y-1 text-xs font-semibold text-[var(--ink)]">
                <span>{lbl}</span>
                <input
                  type="number"
                  step={step}
                  value={val}
                  onChange={(e) => setter(Math.max(0, Number(e.target.value)))}
                  className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]"
                />
              </label>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs tabular-nums">
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Rasio &amp; Putaran Output n₂</div>
              <div className="mt-1 text-base font-bold text-[var(--ink)]">
                i = {fmt(beltPvCalc.ratio, 2)} → {fmt(beltPvCalc.n2, 0)} rpm
              </div>
              <div className="text-[10px] text-[var(--muted)]">v = {fmt(beltPvCalc.vBelt, 1)} m/s · θ₁ = {fmt(beltPvCalc.theta1Deg, 1)}°</div>
            </div>
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Panjang L_p &amp; Gaya Tarik T₁/T₂</div>
              <div className="mt-1 text-base font-bold text-[var(--accent)]">
                {fmt(beltPvCalc.lpMm, 0)} mm · {beltPvCalc.beltsCount} Sabuk
              </div>
              <div className="text-[10px] text-[var(--muted)]">T₁ = {fmt(beltPvCalc.t1, 0)} N · T₂ = {fmt(beltPvCalc.t2, 0)} N</div>
            </div>
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">Tebal Shell ASME VIII</div>
              <div className="mt-1 text-base font-bold text-[var(--ink)]">
                {fmt(beltPvCalc.tShellReq, 2)} mm → Pelat {beltPvCalc.plateShell} mm
              </div>
              <div className="text-[10px] text-[var(--muted)]">Head 2:1 = {fmt(beltPvCalc.tHeadReq, 2)} mm ({beltPvCalc.plateHead} mm)</div>
            </div>
            <div className="rounded-lg bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)]">MAWP Pelat Terpilih</div>
              <div className="mt-1 text-base font-bold text-[var(--success)]">{fmt(beltPvCalc.mawpBar, 1)} bar</div>
              <div className="text-[10px] text-[var(--muted)]">SA-516 Gr.70 (S = 138 MPa)</div>
            </div>
          </div>
          <p className="text-[11px] text-[var(--muted)]">
            Sabuk-V menggunakan faktor alur sudut β = 36° dan faktor servis 1,2; Bejana Tekan mengikuti ASME Sec. VIII Div. 1 UG-27 (shell silinder) dan UG-32 (tutup ellipsoidal 2:1) dengan material SA-516 Gr.70.
          </p>
        </div>
      )}
    </section>
  );
}
