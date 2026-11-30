import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import MechanicsThermoSections from '../components/MechanicsThermoSections';
import TopicGrid from '../components/TopicGrid';
import { TOPICS } from '../data/topics';

const MATH_CURRICULUM_HIGHLIGHTS = [
  {
    tier: 'Matematika SMA',
    title: 'Aljabar, Pertidaksamaan & Logika',
    desc: 'Linear, Kuadrat, Eksponen, Pertidaksamaan Rasional & Akar, Induksi Matematis, serta Polinomial.',
    to: '/materi/pertidaksamaan-rasional-akar',
  },
  {
    tier: 'Matematika SMA',
    title: 'Trigonometri, Pencacahan & Peluang',
    desc: 'Aturan Sinus–Kosinus, Segitiga Pascal & Binomial Newton, Permutasi–Kombinasi, dan Bayes.',
    to: '/materi/kaidah-pencacahan-binomial',
  },
  {
    tier: 'Matematika Kuliah',
    title: 'Kalkulus Multivariabel & Lipat',
    desc: 'Integral Substitusi–Parsial, Vektor Gradien, Integral Lipat Dua 3D, dan Integrasi Numerik.',
    to: '/materi/integral-lipat-volume',
  },
  {
    tier: 'Matematika Kuliah',
    title: 'ODE Orde-2, Laplace, Fourier & Aljabar Linear',
    desc: 'Persamaan Karakteristik & Resonansi, Bidang-s Laplace, Spektrum Fourier, Eigenvalue, dan Gram–Schmidt.',
    to: '/materi/persamaan-diferensial-orde2',
  },
];

export default function MateriPage() {
  return (
    <div className="min-w-0 py-6 sm:py-9 space-y-9 sm:space-y-10">
      <div className="max-w-3xl border-b border-[var(--border)] pb-6">
        <div className="studio-kicker">Kurikulum Visual</div>
        <h1 className="balance mt-2 font-display text-3xl font-extrabold text-[var(--ink)] sm:text-5xl">
          Semua {TOPICS.length} laboratorium simulasi
        </h1>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--muted)]">
          Kurikulum lengkap Matematika SMA hingga Kuliah (Aljabar, Logika, Pencacahan, Kalkulus Multivariabel, ODE, Fourier, Aljabar Linear), Fisika, Kimia, serta Rekayasa Teknik lengkap dengan simulasi real-time dan pembahasan langkah demi langkah.
        </p>
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="studio-kicker">Jalur Matematika Terpadu</div>
            <h2 className="mt-1 font-display text-xl font-bold text-[var(--ink)] sm:text-2xl">
              Matematika SMA hingga Kuliah
            </h2>
          </div>
          <span className="font-mono text-xs text-[var(--muted)]">
            Gunakan filter Jalur di bawah untuk memisahkan SMA / Kuliah
          </span>
        </div>
        <div className="grid gap-px overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--border)] sm:grid-cols-2 lg:grid-cols-4">
          {MATH_CURRICULUM_HIGHLIGHTS.map((item) => (
            <Link
              key={item.title}
              to={item.to}
              className="group flex flex-col justify-between bg-[var(--surface)] p-4 sm:p-5 transition-colors hover:bg-[var(--surface-subtle)]"
            >
              <div>
                <div className="font-mono text-[11px] font-semibold text-[var(--accent)]">
                  {item.tier}
                </div>
                <h3 className="mt-1 font-display text-sm font-bold text-[var(--ink)] group-hover:text-[var(--accent)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                  {item.desc}
                </p>
              </div>
              <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink)]">
                Buka Simulasi
                <ArrowUpRight size={13} className="text-[var(--accent)]" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <MechanicsThermoSections showInlineSim />

      <div className="space-y-6 border-t border-[var(--border)] pt-8">
        <div>
          <div className="studio-kicker">Direktori Lengkap</div>
          <h2 className="mt-1.5 font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
            Jelajahi semua {TOPICS.length} materi simulasi
          </h2>
        </div>
        <TopicGrid />
      </div>
    </div>
  );
}
