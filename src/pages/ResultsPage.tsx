import { InvalidDataState } from '../components/InvalidDataState';
import { MathFormula } from '../components/MathFormula';
import type { DatasetState, McdmCalculation, PageId } from '../types/mcdm';
import { formatNum, toSubscript } from '../utils/mcdm';

interface ResultsPageProps {
  dataset: DatasetState;
  calc: McdmCalculation;
  onNavigate: (page: PageId) => void;
  onLoadSample: () => void;
  onExportExcel: () => void;
  onExportPdf: () => void;
}

const RANK_TEXT_COLORS = [
  'text-benefit',
  'text-cyan-accent',
  'text-light-secondary dark:text-dark-secondary',
  'text-violet-accent',
];

const RANK_BAR_FILLS = ['#10B981', '#06B6D4', '#2563EB', '#9D76F8'];

export function ResultsPage({
  dataset,
  calc,
  onNavigate,
  onLoadSample,
  onExportExcel,
  onExportPdf,
}: ResultsPageProps) {
  if (!calc.isValid || !calc.topsis || !calc.entropy) {
    return (
      <main className="flex-1 p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Hasil Akhir &amp; Perankingan Alternatif
          </h1>
        </div>
        <InvalidDataState
          message={
            calc.validationMessage ??
            'Semua nilai matriks harus berupa angka positif (> 0).'
          }
          onNavigate={onNavigate}
          onLoadSample={onLoadSample}
        />
      </main>
    );
  }

  const { topsis, entropy } = calc;
  const winner = topsis.rankings[0];

  const sortedCriteria = dataset.criteria
    .map((crit, index) => ({
      crit,
      index,
      weight: entropy.weights[index],
      entropyVal: entropy.entropy[index],
    }))
    .sort((a, b) => b.weight - a.weight || a.index - b.index);

  return (
    <main className="flex-1 p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Header & Export Buttons */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Hasil Akhir &amp; Perankingan Alternatif
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Ringkasan skor preferensi (<MathFormula tex="V_i" />), bobot kriteria Entropy (
            <MathFormula tex="W_j" />), dan rekomendasi matematis terbaik.
          </p>
        </div>
        <div className="no-print flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={onExportPdf}
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-DEFAULT bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-cyan-accent transition-colors cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-title-md text-cost"
              aria-hidden="true"
            >
              picture_as_pdf
            </span>
            <span className="font-label text-label-lg">Ekspor PDF</span>
          </button>
          <button
            type="button"
            onClick={onExportExcel}
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-DEFAULT bg-electric text-light-on-primary shadow-lg shadow-electric/30 hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              table_view
            </span>
            <span className="font-label text-label-lg">Ekspor Excel</span>
          </button>
        </div>
      </div>

      {/* Winner Spotlight Card */}
      {winner && (
        <section className="p-gutter-lg lg:p-gutter-xl rounded-xl bg-benefit/10 border border-benefit/50 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
          <div className="flex items-start gap-gutter-md">
            <div className="w-14 h-14 rounded-lg bg-benefit/20 border border-benefit/40 flex items-center justify-center shrink-0">
              <span
                className="material-symbols-outlined text-benefit text-headline-lg"
                aria-hidden="true"
              >
                emoji_events
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-mono text-label-md text-benefit">
                PERINGKAT #1 OPTIMAL
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                {winner.name}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Memiliki jarak terdekat ke solusi ideal positif (
                <MathFormula tex={`D^+ = ${formatNum(winner.dPositive)}`} />) dan terjauh dari solusi ideal negatif (
                <MathFormula tex={`D^- = ${formatNum(winner.dNegative)}`} />).
              </p>
            </div>
          </div>
          <div className="flex flex-col items-start md:items-end shrink-0">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Skor Preferensi (V{toSubscript(winner.index + 1)})
            </span>
            <span className="font-mono text-display-lg-mobile md:text-display-lg font-bold text-benefit tabular-nums">
              {formatNum(winner.preference)}
            </span>
          </div>
        </section>
      )}

      {/* Charts Grid: Horizontal Bar + Criteria Weights */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Horizontal Bar Chart */}
        <article className="lg:col-span-7 p-gutter-lg rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Perbandingan Skor Preferensi (Vᵢ)
            </h2>
            <span className="font-mono text-label-md text-cyan-accent">
              Skala 0.0000 – 1.0000
            </span>
          </div>
          <div className="flex flex-col gap-gutter-md">
            {topsis.rankings.map((item, idx) => {
              const colorClass = RANK_TEXT_COLORS[idx % RANK_TEXT_COLORS.length];
              const barFill = RANK_BAR_FILLS[idx % RANK_BAR_FILLS.length];
              const pct = Math.max(0, Math.min(100, item.preference * 100));
              return (
                <div key={item.id} className="flex flex-col gap-1">
                  <div className="flex justify-between gap-2 text-body-md">
                    <span className={idx === 0 ? 'font-bold text-benefit' : ''}>
                      #{item.rank} {item.name}
                    </span>
                    <span className={`font-mono tabular-nums ${colorClass}`}>
                      {formatNum(item.preference)}
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                    <svg
                      viewBox="0 0 100 12"
                      preserveAspectRatio="none"
                      className="w-full h-full block"
                      role="img"
                      aria-label={`${item.name}: ${formatNum(item.preference)}`}
                    >
                      <rect
                        x="0"
                        y="0"
                        width={pct}
                        height="12"
                        rx="6"
                        ry="6"
                        fill={barFill}
                      />
                    </svg>
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        {/* Criteria Weights Breakdown */}
        <article className="lg:col-span-5 p-gutter-lg rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Distribusi Bobot Entropy (Wⱼ)
          </h2>
          <div className="flex flex-col gap-3">
            {sortedCriteria.map(({ crit, index, weight, entropyVal }, rankIdx) => {
              const isDominant = !entropy.isUniformFallback && rankIdx === 0 && weight > 0;
              const isHomogeneous = entropyVal >= 0.9999 && weight < 0.0001;
              const pctLabel = `${(weight * 100).toFixed(2)}%`;

              return (
                <div
                  key={crit.id}
                  className="p-3 rounded-DEFAULT bg-light-surface-container dark:bg-dark-surface-container-high/50 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="block font-label text-label-lg truncate">
                      {crit.name}
                    </span>
                    {isHomogeneous ? (
                      <span className="block font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Homogen (E{toSubscript(index + 1)} ≈ 1.0)
                      </span>
                    ) : (
                      <span
                        className={`block font-body text-body-sm ${
                          crit.type === 'benefit' ? 'text-benefit' : 'text-cost'
                        }`}
                      >
                        {crit.type === 'benefit' ? 'Benefit' : 'Cost'}
                        {isDominant ? ' • Dominan' : ''}
                      </span>
                    )}
                  </div>
                  <span
                    className={`font-mono text-title-lg font-bold tabular-nums shrink-0 ${
                      isDominant
                        ? 'text-cyan-accent'
                        : isHomogeneous
                        ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        : ''
                    }`}
                  >
                    {pctLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      {/* Final Ranking Table */}
      <section className="rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Tabel Peringkat Lengkap
          </h2>
        </div>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container-high/60">
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md">
                  Peringkat
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md">
                  Alternatif
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-right"
                >
                  D⁺
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-right"
                >
                  D⁻
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-right whitespace-nowrap"
                >
                  Nilai Preferensi (Vᵢ)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40 font-mono text-mono-md tabular-nums">
              {topsis.rankings.map((item) => {
                const isFirst = item.rank === 1;
                const isSecond = item.rank === 2;
                return (
                  <tr key={item.id} className={isFirst ? 'bg-benefit/10' : ''}>
                    <td className="px-gutter-md py-3">
                      <span
                        className={
                          isFirst
                            ? 'inline-flex items-center px-2.5 py-0.5 rounded-full bg-benefit/20 border border-benefit/40 text-benefit font-mono text-label-md'
                            : isSecond
                            ? 'inline-flex items-center px-2.5 py-0.5 rounded-full bg-cyan-accent/15 border border-cyan-accent/40 text-cyan-accent font-mono text-label-md'
                            : 'inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high font-mono text-label-md'
                        }
                      >
                        #{item.rank}
                      </span>
                    </td>
                    <td
                      className={`px-gutter-md py-3 font-body whitespace-nowrap ${
                        isFirst ? 'font-bold text-benefit' : ''
                      }`}
                    >
                      {item.name}
                    </td>
                    <td className="px-gutter-md py-3 text-right">
                      {formatNum(item.dPositive)}
                    </td>
                    <td className="px-gutter-md py-3 text-right">
                      {formatNum(item.dNegative)}
                    </td>
                    <td
                      className={`px-gutter-md py-3 text-right font-bold ${
                        isFirst ? 'text-benefit' : ''
                      }`}
                    >
                      {formatNum(item.preference)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
