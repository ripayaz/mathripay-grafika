import React, { lazy } from 'react';

type LabModule<K extends string> = Record<K, React.ComponentType>;

function lazyLab<M extends Record<string, React.ComponentType>>(
  loader: () => Promise<M>,
  exportName: keyof M & string
): React.LazyExoticComponent<React.ComponentType> {
  return lazy(() =>
    loader().then((mod) => ({
      default: (mod as LabModule<string>)[exportName],
    }))
  );
}

const algebra = () => import('./AlgebraLabs');
const calculus = () => import('./CalculusLabs');
const geometry = () => import('./GeometryLabs');
const dataLabs = () => import('./DataLabs');
const physics = () => import('./PhysicsLabs');
const chemistry = () => import('./ChemistryLabs');
const mechEng = () => import('./MechEngLabs');
const civilEng = () => import('./CivilEngLabs');
const elecEng = () => import('./ElecEngLabs');
const chemSysEng = () => import('./ChemSysEngLabs');
const mechEngTech = () => import('./MechEngTechLabs');
const expandedEng = () => import('./ExpandedEngLabs');
const expandedSciElec = () => import('./ExpandedSciElecLabs');
const expandedEng2 = () => import('./ExpandedEng2Labs');
const expandedSci2 = () => import('./ExpandedSci2Labs');
const mathAdv = () => import('./MathAdvancedLabs');
const mathCurr = () => import('./MathCurriculumLabs');
const mechDesign = () => import('./MechDesignLabs');
const bearingGear = () => import('./BearingGearLabs');
const mech3D = () => import('./Mech3DLabs');
const mech3DAdv = () => import('./Mech3DAdvancedLabs');

export const LABS: Record<string, React.ComponentType> = {
  linear: lazyLab(algebra, 'Linear'),
  kuadrat: lazyLab(algebra, 'Kuadrat'),
  eksponen: lazyLab(algebra, 'Eksponen'),
  trigonometri: lazyLab(algebra, 'Trigonometri'),
  komposisi: lazyLab(algebra, 'Komposisi'),
  barisan: lazyLab(algebra, 'Barisan'),
  spldv: lazyLab(algebra, 'Spldv'),
  proglin: lazyLab(algebra, 'Proglin'),
  limit: lazyLab(calculus, 'Limit'),
  turunan: lazyLab(calculus, 'Turunan'),
  integral: lazyLab(calculus, 'Integral'),
  maksmin: lazyLab(calculus, 'Maksmin'),
  matriks: lazyLab(geometry, 'Matriks'),
  vektor: lazyLab(geometry, 'Vektor'),
  lingkaran: lazyLab(geometry, 'Lingkaran'),
  transformasi: lazyLab(geometry, 'Transformasi'),
  kerucut: lazyLab(geometry, 'Kerucut'),
  statistika: lazyLab(dataLabs, 'Statistika'),
  peluang: lazyLab(dataLabs, 'Peluang'),
  regresi: lazyLab(dataLabs, 'Regresi'),
  'gerak-parabola': lazyLab(physics, 'GerakParabola'),
  'osilasi-pegas': lazyLab(physics, 'OsilasiPegas'),
  termodinamika: lazyLab(physics, 'Termodinamika'),
  'titrasi-asam-basa': lazyLab(chemistry, 'TitrasiAsamBasa'),
  'kinetika-reaksi': lazyLab(chemistry, 'KinetikaReaksi'),
  'siklus-otto': lazyLab(mechEng, 'SiklusOtto'),
  'poros-torsi': lazyLab(mechEng, 'PorosTorsi'),
  'analisis-balok': lazyLab(civilEng, 'AnalisisBalok'),
  'tekanan-tanah': lazyLab(civilEng, 'TekananTanah'),
  'rangkaian-rlc': lazyLab(elecEng, 'RangkaianRLC'),
  'transistor-opamp': lazyLab(elecEng, 'TransistorOpAmp'),
  'reaktor-cstr': lazyLab(chemSysEng, 'ReaktorCSTR'),
  'nilai-mutlak': lazyLab(algebra, 'NilaiMutlak'),
  'deret-taylor': lazyLab(calculus, 'DeretTaylor'),
  'segitiga-sinus-kosinus': lazyLab(geometry, 'SegitigaTrig'),
  'distribusi-normal': lazyLab(dataLabs, 'DistribusiNormal'),
  'gelombang-optik': lazyLab(physics, 'GelombangOptik'),
  'kesetimbangan-kimia': lazyLab(chemistry, 'KesetimbanganKimia'),
  'dinamika-fluida': lazyLab(mechEng, 'DinamikaFluida'),
  'beton-bertulang': lazyLab(civilEng, 'BetonBertulang'),
  'konverter-buck-daya': lazyLab(elecEng, 'KonverterBuck'),
  'penukar-kalor': lazyLab(chemSysEng, 'PenukarKalor'),
  'benda-putar': lazyLab(calculus, 'BendaPutar'),
  'medan-arah-ode': lazyLab(calculus, 'MedanArahODE'),
  'hukum-newton-bidang': lazyLab(physics, 'HukumNewtonBidang'),
  'tumbukan-momentum': lazyLab(physics, 'TumbukanMomentum'),
  'medan-listrik': lazyLab(physics, 'MedanListrik'),
  'gaya-lorentz': lazyLab(physics, 'GayaLorentz'),
  'listrik-dinamis': lazyLab(physics, 'ListrikDinamis'),
  'efek-doppler-gelombang': lazyLab(physics, 'EfekDoppler'),
  'lingkaran-mohr': lazyLab(mechEngTech, 'LingkaranMohr'),
  'rangka-batang-truss': lazyLab(mechEngTech, 'RangkaBatangTruss'),
  'kolom-tekuk-euler': lazyLab(mechEngTech, 'KolomTekukEuler'),
  'antrean-eoq-industri': lazyLab(mechEngTech, 'AntreanEoqIndustri'),
  'peta-kendali-spc': lazyLab(mechEngTech, 'PetaKendaliSPC'),
  'roda-gigi-kinematika': lazyLab(mechEng, 'RodaGigiKinematika'),
  'siklus-carnot-rankine': lazyLab(mechEng, 'TermodinamikaCarnotRankine'),
  'elektrokimia-nernst': lazyLab(chemistry, 'ElektrokimiaNernst'),
  'efek-fotolistrik-kuantum': lazyLab(physics, 'EfekFotolistrik'),
  'hukum-snellius-lensa': lazyLab(physics, 'OptikSnelliusLensa'),
  'termokimia-entalpi': lazyLab(chemistry, 'TermokimiaEntalpi'),
  'kelarutan-ksp': lazyLab(chemistry, 'KelarutanKsp'),
  'integral-substitusi-parsial': lazyLab(calculus, 'IntegralSubstitusiParsial'),
  'kurva-polar-parametrik': lazyLab(calculus, 'KurvaPolarParametrik'),
  'gesekan-statis-kinetis': lazyLab(physics, 'GayaGesekStatisKinetis'),
  'perpindahan-kalor': lazyLab(physics, 'PerpindahanKalor'),
  'momen-inersia-sentroid': lazyLab(expandedEng, 'MomenInersiaSentroid'),
  'tegangan-gabungan-bejana': lazyLab(expandedEng, 'TeganganGabunganBejana'),
  'getaran-mekanis-mesin': lazyLab(expandedEng, 'GetaranMekanisMesin'),
  'konduksi-sirip-pendingin': lazyLab(expandedEng, 'KonduksiSiripPendingin'),
  'elemen-mesin-baut-pegas': lazyLab(expandedEng, 'ElemenMesinBautPegas'),
  'perencanaan-agregat-mrp': lazyLab(expandedEng, 'PerencanaanAgregatMrp'),
  'ergonomi-beban-kerja-niosh': lazyLab(expandedEng, 'ErgonomiBebanNiosh'),
  'lintasan-kritis-cpm-pert': lazyLab(expandedEng, 'LintasanKritisCpmPert'),
  'hidrologi-saluran-manning': lazyLab(expandedEng, 'HidrologiSaluranManning'),
  'pondasi-daya-dukung-terzaghi': lazyLab(expandedEng, 'FondasiDayaDukungTerzaghi'),
  'geometrik-jalan-superelevasi': lazyLab(expandedEng, 'GeometrikJalanSuperelevasi'),
  'daya-ac-faktor-daya': lazyLab(expandedSciElec, 'DayaAcFaktorDaya'),
  'kontrol-pid-respon': lazyLab(expandedSciElec, 'KontrolPidRespon'),
  'filter-bode-frekuensi': lazyLab(expandedSciElec, 'FilterBodeFrekuensi'),
  'stoikiometri-pereaksi-pembatas': lazyLab(expandedSciElec, 'StoikiometriPereaksiPembatas'),
  'sifat-koligatif-larutan': lazyLab(expandedSciElec, 'SifatKoligatifLarutan'),
  'hukum-laju-arrhenius': lazyLab(expandedSciElec, 'HukumLajuArrhenius'),
  'induksi-faraday-transformator': lazyLab(expandedSciElec, 'InduksiFaradayTransformator'),
  'gravitasi-orbit-kepler': lazyLab(expandedSciElec, 'GravitasiOrbitKepler'),
  'distilasi-mccabe-thiele': lazyLab(expandedSciElec, 'DistilasiMcCabeThiele'),
  'kurva-sn-fatik': lazyLab(expandedEng2, 'KurvaSnFatik'),
  'pompa-sentrifugal-hq': lazyLab(expandedEng2, 'PompaSentrifugalHq'),
  'siklus-refrigerasi-cop': lazyLab(expandedEng2, 'SiklusRefrigerasiCop'),
  'rembesan-aliran-tanah': lazyLab(expandedEng2, 'RembesanAliranTanah'),
  'penyeimbangan-lini-perakitan': lazyLab(expandedEng2, 'PenyeimbanganLiniPerakitan'),
  'motor-induksi-torsi-slip': lazyLab(expandedEng2, 'MotorInduksiTorsiSlip'),
  'absorpsi-gas-packed-tower': lazyLab(expandedSci2, 'AbsorpsiGasPackedTower'),
  'peluruhan-radioaktif-nuklir': lazyLab(expandedSci2, 'PeluruhanRadioaktifNuklir'),
  'gelombang-berdiri-akustik': lazyLab(expandedSci2, 'GelombangBerdiriAkustik'),
  'diagram-fasa-pt': lazyLab(expandedSci2, 'DiagramFasaPt'),
  'deret-fourier-harmonik': lazyLab(expandedSci2, 'DeretFourierHarmonik'),
  'uji-hipotesis-statistik': lazyLab(expandedSci2, 'UjiHipotesisStatistik'),
  'diferensiasi-implisit': lazyLab(calculus, 'DiferensiasiImplisit'),
  'analisis-gravimetri': lazyLab(chemistry, 'AnalisisGravimetri'),
  'polinomial-akar': lazyLab(mathAdv, 'PolinomialAkar'),
  'bilangan-kompleks-argand': lazyLab(mathAdv, 'BilanganKompleksArgand'),
  'kalkulus-multivariabel-gradien': lazyLab(mathAdv, 'KalkulusMultivariabelGradien'),
  'transformasi-laplace-ode': lazyLab(mathAdv, 'TransformasiLaplaceOde'),
  'integrasi-numerik-galat': lazyLab(mathAdv, 'IntegrasiNumerikGalat'),
  'aljabar-linear-eigen': lazyLab(mathAdv, 'AljabarLinearEigen'),
  'geometri-analitik-3d-bidang': lazyLab(mathAdv, 'GeometriAnalitik3d'),
  'kombinatorika-bayes': lazyLab(mathAdv, 'KombinatorikaBayes'),
  'pertidaksamaan-rasional-akar': lazyLab(mathCurr, 'PertidaksamaanRasionalAkar'),
  'induksi-logika-matematika': lazyLab(mathCurr, 'InduksiLogikaMatematika'),
  'kaidah-pencacahan-binomial': lazyLab(mathCurr, 'KaidahPencacahanBinomial'),
  'distribusi-probabilitas-diskrit': lazyLab(mathCurr, 'DistribusiProbabilitasDiskrit'),
  'integral-lipat-volume': lazyLab(mathCurr, 'IntegralLipatVolume'),
  'persamaan-diferensial-orde2': lazyLab(mathCurr, 'PersamaanDiferensialOrde2'),
  'transformasi-fourier-fft': lazyLab(mathCurr, 'TransformasiFourierFft'),
  'ruang-vektor-svd-orthogonality': lazyLab(mathCurr, 'RuangVektorOrthogonality'),
  'desain-poros-asme': lazyLab(mechDesign, 'DesainPorosAsme'),
  'bantalan-gelinding-umur': lazyLab(mechDesign, 'BantalanGelindingUmur'),
  'transmisi-sabuk-v-rantai': lazyLab(mechDesign, 'TransmisiSabukV'),
  'sambungan-las-struktur': lazyLab(mechDesign, 'SambunganLasStruktur'),
  'kopling-rem-gesek': lazyLab(mechDesign, 'KoplingRemGesek'),
  'pegas-heliks-tekan': lazyLab(mechDesign, 'PegasHeliksTekan'),
  'roda-gigi-lurus-lewis': lazyLab(mechDesign, 'RodaGigiLurusLewis'),
  'bejana-tekan-asme-viii': lazyLab(mechDesign, 'BejanaTekanAsme'),
  'bantalan-distribusi-beban-stribeck': lazyLab(bearingGear, 'BantalanGelindingKinematika'),
  'roda-gigi-heliks-planet': lazyLab(bearingGear, 'RodaGigiHeliksPlanet'),
  'mekanisme-engkol-peluncur-3d': lazyLab(mech3D, 'MekanismeEngkolPeluncur3D'),
  'poros-transmisi-gearbox-3d': lazyLab(mech3D, 'PorosGearbox3D'),
  'mekanisme-cam-follower-pegas-3d': lazyLab(mech3DAdv, 'MekanismeCamFollower3D'),
  'turbin-aksial-rotor-3d': lazyLab(mech3DAdv, 'TurbinAksialRotor3D'),
};
