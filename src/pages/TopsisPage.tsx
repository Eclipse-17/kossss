import { useState } from 'react';
import { InvalidDataState } from '../components/InvalidDataState';
import { MathFormula } from '../components/MathFormula';
import type { DatasetState, McdmCalculation, PageId } from '../types/mcdm';
import { extractCode, formatNum, toSubscript } from '../utils/mcdm';

type TopsisTab = 'weighted' | 'norm';

interface TopsisPageProps {
  dataset: DatasetState;
  calc: McdmCalculation;
  onNavigate: (page: PageId) => void;
  onLoadSample: () => void;
}

export function TopsisPage({
  dataset,
  calc,
  onNavigate,
  onLoadSample,
}: TopsisPageProps) {
  const [activeTab, setActiveTab] = useState<TopsisTab>('weighted');

  if (!calc.isValid || !calc.topsis || !calc.entropy) {
    return (
      <main className="flex-1 p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Perhitungan Metode TOPSIS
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
  const winnerId = topsis.rankings[0]?.id;
  const idealGridCols =
    dataset.criteria.length <= 2
      ? 'grid-cols-2'
      : dataset.criteria.length === 3
      ? 'grid-cols-3'
      : 'grid-cols-2 sm:grid-cols-4';

  return (
    <main className="flex-1 p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Perhitungan Metode TOPSIS
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Normalisasi vektor Euclidean, pembobotan dengan{' '}
            <MathFormula tex="W_j" /> dari Entropy, penentuan solusi ideal (
            <MathFormula tex="A^+, A^-" />), jarak (<MathFormula tex="D^+, D^-" />
            ), dan nilai preferensi (<MathFormula tex="V_i" />).
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('results')}
          className="shrink-0 whitespace-nowrap inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-DEFAULT bg-electric text-light-on-primary shadow-lg shadow-electric/30 hover:scale-[1.02] transition-transform self-start md:self-auto cursor-pointer"
        >
          <span className="font-label text-label-lg">Lihat Peringkat Akhir</span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </div>

      {/* Ideal Solutions A+ and A- Highlight */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        <article className="p-gutter-lg rounded-xl bg-benefit/10 border border-benefit/40 backdrop-blur-xl flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-benefit">
              Solusi Ideal Positif (A⁺)
            </h2>
            <span className="font-mono text-label-md text-benefit">
              Max(Benefit) / Min(Cost)
            </span>
          </div>
          <div
            className={`grid ${idealGridCols} gap-2 font-mono text-mono-md tabular-nums text-center`}
          >
            {dataset.criteria.map((crit, j) => (
              <div
                key={crit.id}
                title={crit.name}
                className="p-2 rounded-DEFAULT bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-lowest/80 border border-benefit/30"
              >
                <span className="block text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {extractCode(crit.name, 'C', j)}
                </span>
                {formatNum(topsis.idealPositive[j])}
              </div>
            ))}
          </div>
        </article>

        <article className="p-gutter-lg rounded-xl bg-cost/10 border border-cost/40 backdrop-blur-xl flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-cost">
              Solusi Ideal Negatif (A⁻)
            </h2>
            <span className="font-mono text-label-md text-cost">
              Min(Benefit) / Max(Cost)
            </span>
          </div>
          <div
            className={`grid ${idealGridCols} gap-2 font-mono text-mono-md tabular-nums text-center`}
          >
            {dataset.criteria.map((crit, j) => (
              <div
                key={crit.id}
                title={crit.name}
                className="p-2 rounded-DEFAULT bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-lowest/80 border border-cost/30"
              >
                <span className="block text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {extractCode(crit.name, 'C', j)}
                </span>
                {formatNum(topsis.idealNegative[j])}
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Distances D+, D- and Preference Value Vi */}
      <section className="p-gutter-lg rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-gutter-md">
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Jarak Ideal (D⁺, D⁻) &amp; Nilai Preferensi (Vᵢ)
          </h2>
          <span className="font-mono text-body-sm text-light-on-surface dark:text-dark-on-surface">
            <MathFormula tex="V_i = \frac{D_i^-}{D_i^+ + D_i^-}" />
          </span>
        </div>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container-high/60">
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md">
                  Alternatif
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-right text-benefit whitespace-nowrap"
                >
                  Jarak Positif (D⁺)
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-right text-cost whitespace-nowrap"
                >
                  Jarak Negatif (D⁻)
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-right text-cyan-accent whitespace-nowrap"
                >
                  Preferensi (Vᵢ)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40 font-mono text-mono-md tabular-nums">
              {dataset.alternatives.map((alt, i) => {
                const isWinner = alt.id === winnerId;
                return (
                  <tr key={alt.id} className={isWinner ? 'bg-benefit/10' : ''}>
                    <td
                      className={`px-gutter-md py-3 font-body whitespace-nowrap ${
                        isWinner ? 'font-bold text-benefit' : ''
                      }`}
                    >
                      {alt.name}
                    </td>
                    <td
                      className={`px-gutter-md py-3 text-right ${
                        isWinner ? 'text-benefit' : ''
                      }`}
                    >
                      {formatNum(topsis.distancesPositive[i])}
                    </td>
                    <td
                      className={`px-gutter-md py-3 text-right ${
                        isWinner ? 'text-benefit' : ''
                      }`}
                    >
                      {formatNum(topsis.distancesNegative[i])}
                    </td>
                    <td
                      className={`px-gutter-md py-3 text-right font-bold ${
                        isWinner ? 'text-benefit' : ''
                      }`}
                    >
                      {formatNum(topsis.preferences[i])}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Stage Tabs: Y_ij vs R_ij */}
      <section className="rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Matriks Normalisasi &amp; Terbobot
          </h2>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih Matriks TOPSIS">
            {(
              [
                { id: 'weighted', label: 'Matriks Terbobot (Yᵢⱼ)' },
                { id: 'norm', label: 'Normalisasi Vektor (Rᵢⱼ)' },
              ] as const
            ).map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={
                    isSelected
                      ? 'px-3 py-1.5 rounded-DEFAULT bg-electric text-light-on-primary font-label text-label-md cursor-pointer transition-colors'
                      : 'px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-md cursor-pointer transition-colors'
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Weighted Matrix Y_ij */}
        {activeTab === 'weighted' && (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container-high/60">
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md">
                    Alternatif
                  </th>
                  {dataset.criteria.map((crit, j) => (
                    <th
                      key={crit.id}
                      scope="col"
                      className="px-gutter-md py-3 font-label text-label-md text-right whitespace-nowrap"
                    >
                      C{j + 1} (Yᵢ{toSubscript(j + 1)})
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40 font-mono text-mono-md tabular-nums">
                {dataset.alternatives.map((alt, i) => (
                  <tr key={alt.id}>
                    <td className="px-gutter-md py-3 font-body whitespace-nowrap">
                      {alt.name}
                    </td>
                    {topsis.weightedMatrix[i].map((val, j) => {
                      const isDominantBest =
                        !entropy.isUniformFallback &&
                        j === entropy.dominantCriterionIndex &&
                        Math.abs(val - topsis.idealPositive[j]) < 1e-9;
                      return (
                        <td
                          key={dataset.criteria[j].id}
                          className={`px-gutter-md py-3 text-right ${
                            isDominantBest ? 'text-cyan-accent' : ''
                          }`}
                        >
                          {formatNum(val)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Normalized Matrix R_ij */}
        {activeTab === 'norm' && (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container-high/60">
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md">
                    Alternatif
                  </th>
                  {dataset.criteria.map((crit, j) => (
                    <th
                      key={crit.id}
                      scope="col"
                      className="px-gutter-md py-3 font-label text-label-md text-right whitespace-nowrap"
                    >
                      C{j + 1} (Rᵢ{toSubscript(j + 1)})
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40 font-mono text-mono-md tabular-nums">
                {dataset.alternatives.map((alt, i) => (
                  <tr key={alt.id}>
                    <td className="px-gutter-md py-3 font-body whitespace-nowrap">
                      {alt.name}
                    </td>
                    {topsis.normalizedMatrix[i].map((val, j) => (
                      <td
                        key={dataset.criteria[j].id}
                        className="px-gutter-md py-3 text-right"
                      >
                        {formatNum(val)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
