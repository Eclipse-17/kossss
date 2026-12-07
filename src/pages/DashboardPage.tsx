import type { DatasetState, McdmCalculation, PageId } from '../types/mcdm';
import { extractCode, formatNum, stripCodePrefix } from '../utils/mcdm';

interface DashboardPageProps {
  dataset: DatasetState;
  calc: McdmCalculation;
  onNavigate: (page: PageId) => void;
}

export function DashboardPage({
  dataset,
  calc,
  onNavigate,
}: DashboardPageProps) {
  const altCount = dataset.alternatives.length;
  const critCount = dataset.criteria.length;
  const benefitCount = dataset.criteria.filter((c) => c.type === 'benefit').length;
  const costCount = critCount - benefitCount;

  const firstAltName = altCount > 0 ? stripCodePrefix(dataset.alternatives[0].name) : '';
  const lastAltName =
    altCount > 1 ? stripCodePrefix(dataset.alternatives[altCount - 1].name) : '';
  const altSubtitle =
    altCount === 0
      ? 'Belum ada alternatif'
      : altCount === 1
      ? firstAltName
      : `${firstAltName} s/d ${lastAltName.replace(/^Node\s+/i, '')}`;

  const dominantIdx = calc.entropy?.dominantCriterionIndex ?? 0;
  const dominantWeight = calc.entropy ? formatNum(calc.entropy.weights[dominantIdx]) : '—';
  const dominantCritName =
    calc.entropy && dataset.criteria[dominantIdx]
      ? dataset.criteria[dominantIdx].name
      : 'Menunggu data valid';

  const topAlt = calc.topsis?.rankings[0] ?? null;
  const topScore = topAlt ? formatNum(topAlt.preference) : '—';
  const topAltLabel = topAlt
    ? `${stripCodePrefix(topAlt.name)} (${extractCode(topAlt.name, 'A', topAlt.index)})`
    : 'Menunggu data valid';

  const previewCells = ['0.412', '0.894', '0.271', '0.635', '0.502', '0.941'];

  return (
    <main className="flex-1 p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-xl">
      {/* Hero Section with 3D Mathematical Visualization */}
      <section className="relative overflow-hidden rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg lg:p-gutter-xl shadow-2xl shadow-dark-shadow/30">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-7 flex flex-col gap-gutter-md">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-electric/15 border border-electric/40 text-cyan-accent">
              <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                auto_awesome
              </span>
              <span className="font-label text-label-md">
                Multi-Criteria Decision Analysis
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Perhitungan Keputusan Lebih Terstruktur.
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose text-pretty">
              Platform kalkulator matematis Entropy-TOPSIS untuk menghitung bobot kriteria secara objektif dari entropi informasi dan menentukan peringkat alternatif terbaik berdasarkan jarak solusi ideal positif dan negatif.
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-2">
              <button
                type="button"
                onClick={() => onNavigate('input')}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-DEFAULT bg-electric text-light-on-primary font-label transition-transform duration-state-change ease-state-change hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-electric/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent cursor-pointer"
              >
                <span className="font-label text-label-lg">Mulai Perhitungan</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('guide')}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-DEFAULT bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label transition-transform duration-state-change ease-state-change hover:border-cyan-accent active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent cursor-pointer"
              >
                <span className="font-label text-label-lg">Pelajari Metode</span>
              </button>
            </div>
          </div>

          {/* 3D Mathematical Visualization */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="relative w-full max-w-sm aspect-square flex items-center justify-center">
              {/* Orbiting 3D Rings */}
              <div
                aria-hidden="true"
                className="animate-orbit absolute inset-4 rounded-full border border-cyan-accent/40"
              />
              <div
                aria-hidden="true"
                className="animate-orbit-reverse absolute inset-10 rounded-full border border-violet-accent/40"
              />

              {/* Central 3D Floating Matrix Node */}
              <div className="animate-float-3d relative z-10 w-56 p-gutter-lg rounded-xl bg-light-surface-container-high/90 dark:bg-dark-surface-container-high/85 backdrop-blur-xl border border-cyan-accent/50 shadow-2xl shadow-cyan-accent/20 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-label-md text-cyan-accent">
                    A⁺ Ideal Vector
                  </span>
                  <span
                    className="material-symbols-outlined text-violet-accent text-title-md"
                    aria-hidden="true"
                  >
                    3d_rotation
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 font-mono text-body-sm tabular-nums text-center">
                  <div className="p-2 rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface">
                    {previewCells[0]}
                  </div>
                  <div className="p-2 rounded-sm bg-cyan-accent/15 border border-cyan-accent/40 text-cyan-accent">
                    {previewCells[1]}
                  </div>
                  <div className="p-2 rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface">
                    {previewCells[2]}
                  </div>
                  <div className="p-2 rounded-sm bg-violet-accent/15 border border-violet-accent/40 text-light-on-surface dark:text-dark-on-surface">
                    {previewCells[3]}
                  </div>
                  <div className="p-2 rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface">
                    {previewCells[4]}
                  </div>
                  <div className="p-2 rounded-sm bg-benefit/15 border border-benefit/40 text-benefit">
                    {previewCells[5]}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50">
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Skor V₁ Tertinggi
                  </span>
                  <span className="font-mono text-mono-md font-bold text-benefit tabular-nums">
                    {topScore}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Animated Statistics Cards */}
      <section aria-label="Ringkasan Metrik">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
          <article className="tilt-card h-full p-gutter-lg rounded-lg bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant shadow-lg flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Alternatif Aktif
              </span>
              <span
                className="material-symbols-outlined text-cyan-accent text-title-lg"
                aria-hidden="true"
              >
                layers
              </span>
            </div>
            <p className="font-mono text-headline-lg font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {altCount}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {altSubtitle}
            </span>
          </article>

          <article className="tilt-card h-full p-gutter-lg rounded-lg bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant shadow-lg flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Kriteria Evaluasi
              </span>
              <span
                className="material-symbols-outlined text-violet-accent text-title-lg"
                aria-hidden="true"
              >
                tune
              </span>
            </div>
            <p className="font-mono text-headline-lg font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {critCount}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {benefitCount} Benefit • {costCount} Cost
            </span>
          </article>

          <article className="tilt-card h-full p-gutter-lg rounded-lg bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant shadow-lg flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Bobot Tertinggi (Wj)
              </span>
              <span
                className="material-symbols-outlined text-electric text-title-lg"
                aria-hidden="true"
              >
                balance
              </span>
            </div>
            <p className="font-mono text-headline-lg font-bold text-cyan-accent tabular-nums">
              {dominantWeight}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {dominantCritName}
            </span>
          </article>

          <article className="tilt-card h-full p-gutter-lg rounded-lg bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant shadow-lg flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Peringkat #1 (Vi)
              </span>
              <span
                className="material-symbols-outlined text-benefit text-title-lg"
                aria-hidden="true"
              >
                emoji_events
              </span>
            </div>
            <p className="font-mono text-headline-lg font-bold text-benefit tabular-nums">
              {topScore}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {topAltLabel}
            </span>
          </article>
        </div>
      </section>

      {/* Visual Workflow & 3D Relationship Diagram */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        <div className="lg:col-span-7 p-gutter-lg rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Alur Perhitungan Matematis
            </h2>
            <span className="font-mono text-label-md text-cyan-accent shrink-0">
              4 Tahap Terstruktur
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-stretch">
            <button
              type="button"
              onClick={() => onNavigate('input')}
              className="tilt-card h-full p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container-high/60 border border-light-outline-variant dark:border-dark-outline-variant hover:border-cyan-accent flex flex-col gap-2 text-left cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <span className="font-mono text-label-md text-cyan-accent">Tahap 1</span>
                <span
                  className="material-symbols-outlined text-cyan-accent text-title-md"
                  aria-hidden="true"
                >
                  table_edit
                </span>
              </div>
              <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Input Data
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Susun matriks keputusan Xᵢⱼ beserta tipe Benefit atau Cost.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('entropy')}
              className="tilt-card h-full p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container-high/60 border border-light-outline-variant dark:border-dark-outline-variant hover:border-cyan-accent flex flex-col gap-2 text-left cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <span className="font-mono text-label-md text-cyan-accent">Tahap 2</span>
                <span
                  className="material-symbols-outlined text-cyan-accent text-title-md"
                  aria-hidden="true"
                >
                  functions
                </span>
              </div>
              <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Perhitungan Entropy
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Hitung proporsi Pᵢⱼ, entropi Eⱼ, dispersi Dⱼ, dan bobot Wⱼ.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('topsis')}
              className="tilt-card h-full p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container-high/60 border border-light-outline-variant dark:border-dark-outline-variant hover:border-violet-accent flex flex-col gap-2 text-left cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <span className="font-mono text-label-md text-violet-accent">Tahap 3</span>
                <span
                  className="material-symbols-outlined text-violet-accent text-title-md"
                  aria-hidden="true"
                >
                  hub
                </span>
              </div>
              <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Perhitungan TOPSIS
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Normalisasi Euclidean, matriks terbobot, A⁺/A⁻, dan jarak D⁺/D⁻.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('results')}
              className="tilt-card h-full p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container-high/60 border border-light-outline-variant dark:border-dark-outline-variant hover:border-benefit flex flex-col gap-2 text-left cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <span className="font-mono text-label-md text-benefit">Tahap 4</span>
                <span
                  className="material-symbols-outlined text-benefit text-title-md"
                  aria-hidden="true"
                >
                  leaderboard
                </span>
              </div>
              <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Hasil Perankingan
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Visualisasi skor preferensi Vᵢ dan peringkat alternatif optimal.
              </p>
            </button>
          </div>
        </div>

        {/* 3D Relationship Visualization: Data -> Criteria -> Ranking */}
        <div className="lg:col-span-5 p-gutter-lg rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Relasi Data, Kriteria &amp; Ranking
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Proyeksi ruang keputusan 3 dimensi menuju solusi ideal positif.
            </p>
          </div>

          <div className="relative flex-1 min-h-56 flex items-center justify-center rounded-lg bg-light-surface-container dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md overflow-hidden">
            <svg
              viewBox="0 0 320 200"
              className="w-full h-full max-h-52"
              role="img"
              aria-label="Diagram 3D hubungan antara Data Matriks, Bobot Kriteria Entropy, dan Peringkat TOPSIS"
            >
              <defs>
                <linearGradient id="flowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#2563EB" />
                  <stop offset="50%" stopColor="#06B6D4" />
                  <stop offset="100%" stopColor="#9D76F8" />
                </linearGradient>
              </defs>
              {/* 3D Isometric Grid Lines */}
              <path
                d="M 30 150 L 160 185 L 290 150 L 160 115 Z"
                fill="none"
                stroke="currentColor"
                className="text-light-outline-variant dark:text-dark-outline-variant"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              {/* Connecting Bezier Curves */}
              <path
                d="M 65 110 C 110 60, 130 60, 160 95"
                fill="none"
                stroke="url(#flowGrad)"
                strokeWidth="2.5"
              />
              <path
                d="M 160 95 C 195 125, 220 125, 255 75"
                fill="none"
                stroke="url(#flowGrad)"
                strokeWidth="2.5"
              />
              {/* Node 1: Data */}
              <g transform="translate(65, 110)">
                <circle
                  r="22"
                  fill="#2563EB"
                  fillOpacity="0.2"
                  stroke="#2563EB"
                  strokeWidth="2"
                />
                <text
                  y="4"
                  textAnchor="middle"
                  className="font-mono text-label-md fill-light-on-surface dark:fill-dark-on-surface"
                >
                  Xᵢⱼ
                </text>
                <text
                  y="38"
                  textAnchor="middle"
                  className="font-label text-body-sm fill-light-on-surface-variant dark:fill-dark-on-surface-variant"
                >
                  Matriks
                </text>
              </g>
              {/* Node 2: Criteria Weights */}
              <g transform="translate(160, 95)">
                <circle
                  r="24"
                  fill="#06B6D4"
                  fillOpacity="0.2"
                  stroke="#06B6D4"
                  strokeWidth="2"
                />
                <text
                  y="4"
                  textAnchor="middle"
                  className="font-mono text-label-md fill-light-on-surface dark:fill-dark-on-surface"
                >
                  Wⱼ
                </text>
                <text
                  y="40"
                  textAnchor="middle"
                  className="font-label text-body-sm fill-light-on-surface-variant dark:fill-dark-on-surface-variant"
                >
                  Entropy
                </text>
              </g>
              {/* Node 3: Ranking */}
              <g transform="translate(255, 75)">
                <circle
                  r="26"
                  fill="#10B981"
                  fillOpacity="0.2"
                  stroke="#10B981"
                  strokeWidth="2"
                />
                <text
                  y="4"
                  textAnchor="middle"
                  className="font-mono text-label-md fill-light-on-surface dark:fill-dark-on-surface"
                >
                  Vᵢ
                </text>
                <text
                  y="42"
                  textAnchor="middle"
                  className="font-label text-body-sm fill-light-on-surface-variant dark:fill-dark-on-surface-variant"
                >
                  Ranking
                </text>
              </g>
            </svg>
          </div>

          <div className="flex items-center justify-between text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>Objektivitas Bobot: 100%</span>
            <span className="font-mono text-cyan-accent">A⁺ → A⁻ Euclidean</span>
          </div>
        </div>
      </section>
    </main>
  );
}
