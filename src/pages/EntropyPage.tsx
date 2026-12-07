import { useState } from 'react';
import { InvalidDataState } from '../components/InvalidDataState';
import { MathFormula } from '../components/MathFormula';
import type { DatasetState, McdmCalculation, PageId } from '../types/mcdm';
import { formatNum, shortCriterionHeader, toSubscript } from '../utils/mcdm';

type EntropyTab = 'pij' | 'plog' | 'orig';

interface EntropyPageProps {
  dataset: DatasetState;
  calc: McdmCalculation;
  onNavigate: (page: PageId) => void;
  onLoadSample: () => void;
}

export function EntropyPage({
  dataset,
  calc,
  onNavigate,
  onLoadSample,
}: EntropyPageProps) {
  const [activeTab, setActiveTab] = useState<EntropyTab>('pij');

  if (!calc.isValid || !calc.entropy) {
    return (
      <main className="flex-1 p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Perhitungan Bobot Metode Entropy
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

  const { entropy } = calc;

  // Find column max for Pij highlight and column max (least negative) for P*ln(P) highlight
  const maxPropRowByCol = dataset.criteria.map((_, j) => {
    let bestRow = 0;
    for (let i = 1; i < entropy.m; i++) {
      if (entropy.proportions[i][j] > entropy.proportions[bestRow][j]) {
        bestRow = i;
      }
    }
    return bestRow;
  });

  const maxPLnPRowByCol = dataset.criteria.map((_, j) => {
    let bestRow = 0;
    for (let i = 1; i < entropy.m; i++) {
      if (entropy.pLnP[i][j] > entropy.pLnP[bestRow][j]) {
        bestRow = i;
      }
    }
    return bestRow;
  });

  return (
    <main className="flex-1 p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Perhitungan Bobot Metode Entropy
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Penentuan bobot kriteria objektif (<MathFormula tex="W_j" />) berdasarkan tingkat dispersi informasi pada matriks keputusan (
            <MathFormula
              tex={`m = ${entropy.m},\\; k = 1/\\ln(${entropy.m}) = ${formatNum(entropy.k)}`}
            />
            ).
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('topsis')}
          className="shrink-0 whitespace-nowrap inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-DEFAULT bg-electric text-light-on-primary shadow-lg shadow-electric/30 hover:scale-[1.02] transition-transform self-start md:self-auto cursor-pointer"
        >
          <span className="font-label text-label-lg">Lanjut ke TOPSIS</span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </div>

      {/* Formula Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
        <article className="p-gutter-md rounded-lg bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-2">
          <span className="font-label text-label-md text-cyan-accent">
            1. Normalisasi Proporsi (Pᵢⱼ)
          </span>
          <div className="py-2 text-center font-mono text-body-md text-light-on-surface dark:text-dark-on-surface">
            <MathFormula tex="P_{ij} = \frac{X_{ij}}{\sum_{i=1}^{m} X_{ij}}" display />
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Mengubah setiap elemen matriks menjadi proporsi kolom.
          </p>
        </article>

        <article className="p-gutter-md rounded-lg bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-2">
          <span className="font-label text-label-md text-violet-accent">
            2. Nilai Entropi (Eⱼ)
          </span>
          <div className="py-2 text-center font-mono text-body-md text-light-on-surface dark:text-dark-on-surface">
            <MathFormula tex="E_j = -k \sum_{i=1}^{m} P_{ij} \ln(P_{ij})" display />
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Konstanta <MathFormula tex="k = 1 / \ln(m)" /> menjaga{' '}
            <MathFormula tex="0 \le E_j \le 1" />.
          </p>
        </article>

        <article className="p-gutter-md rounded-lg bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-2">
          <span className="font-label text-label-md text-benefit">
            3. Dispersi &amp; Bobot (Dⱼ, Wⱼ)
          </span>
          <div className="py-2 text-center font-mono text-body-md text-light-on-surface dark:text-dark-on-surface">
            <MathFormula tex="W_j = \frac{1 - E_j}{\sum_{j=1}^{n} (1 - E_j)}" display />
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Variasi data lebih besar menghasilkan bobot <MathFormula tex="W_j" /> lebih tinggi.
          </p>
        </article>
      </section>

      {entropy.isUniformFallback && (
        <div
          role="status"
          className="p-gutter-md rounded-lg bg-warning/15 border border-warning/40 text-warning flex items-center gap-gutter-sm"
        >
          <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
            info
          </span>
          <span className="font-body text-body-md">
            Seluruh kriteria memiliki nilai yang seragam (dispersi = 0). Bobot dibagi rata ({formatNum(1 / entropy.n)} per kriteria).
          </span>
        </div>
      )}

      {/* Final Weights Summary (Ej, Dj, Wj) */}
      <section className="p-gutter-lg rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-gutter-md">
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Hasil Nilai Entropi (Eⱼ), Dispersi (Dⱼ) &amp; Bobot Akhir (Wⱼ)
          </h2>
          <span className="font-mono text-label-md text-benefit">
            ∑ Wⱼ = {formatNum(entropy.weightSum)}
          </span>
        </div>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container-high/60">
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant min-w-44"
                >
                  Parameter
                </th>
                {dataset.criteria.map((crit, j) => {
                  const isDominant =
                    !entropy.isUniformFallback && j === entropy.dominantCriterionIndex;
                  return (
                    <th
                      key={crit.id}
                      scope="col"
                      className={`px-gutter-md py-3 font-label text-label-md text-right whitespace-nowrap ${
                        isDominant
                          ? 'text-cyan-accent'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {shortCriterionHeader(crit.name, j)}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40 font-mono text-mono-md tabular-nums">
              <tr>
                <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  Entropy (Eⱼ)
                </td>
                {entropy.entropy.map((val, j) => {
                  const isDominant =
                    !entropy.isUniformFallback && j === entropy.dominantCriterionIndex;
                  return (
                    <td
                      key={dataset.criteria[j].id}
                      className={`px-gutter-md py-3 text-right ${
                        isDominant ? 'text-cyan-accent' : ''
                      }`}
                    >
                      {formatNum(val)}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  Dispersi (Dⱼ = 1 - Eⱼ)
                </td>
                {entropy.dispersion.map((val, j) => {
                  const isDominant =
                    !entropy.isUniformFallback && j === entropy.dominantCriterionIndex;
                  return (
                    <td
                      key={dataset.criteria[j].id}
                      className={`px-gutter-md py-3 text-right ${
                        isDominant ? 'text-cyan-accent' : ''
                      }`}
                    >
                      {formatNum(val)}
                    </td>
                  );
                })}
              </tr>
              <tr className="bg-cyan-accent/10">
                <td className="px-gutter-md py-3 font-body font-bold text-body-md text-light-on-surface dark:text-dark-on-surface">
                  Bobot Akhir (Wⱼ)
                </td>
                {entropy.weights.map((val, j) => {
                  const isDominant =
                    !entropy.isUniformFallback && j === entropy.dominantCriterionIndex;
                  return (
                    <td
                      key={dataset.criteria[j].id}
                      className={`px-gutter-md py-3 text-right font-bold ${
                        isDominant ? 'text-cyan-accent' : ''
                      }`}
                    >
                      {formatNum(val)}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Matrix Stage Tabs */}
      <section className="rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Matriks Tahapan Entropy
          </h2>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih Matriks Entropy">
            {(
              [
                { id: 'pij', label: 'Proporsi (Pᵢⱼ)' },
                { id: 'plog', label: 'Logaritma (Pᵢⱼ × ln Pᵢⱼ)' },
                { id: 'orig', label: 'Matriks Awal (Xᵢⱼ)' },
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
                      : 'px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface hover:border-cyan-accent font-label text-label-md cursor-pointer transition-colors'
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Panel 1: Pij */}
        {activeTab === 'pij' && (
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
                      C{j + 1} (Pᵢ{toSubscript(j + 1)})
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
                    {entropy.proportions[i].map((val, j) => {
                      const isHighlight =
                        entropy.dispersion[j] > 0.005 && maxPropRowByCol[j] === i && j === entropy.dominantCriterionIndex;
                      const isColHigh =
                        entropy.dispersion[j] > 0.015 && maxPropRowByCol[j] === i;
                      return (
                        <td
                          key={dataset.criteria[j].id}
                          className={`px-gutter-md py-3 text-right ${
                            isHighlight || isColHigh ? 'text-cyan-accent' : ''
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

        {/* Panel 2: Pij * ln(Pij) */}
        {activeTab === 'plog' && (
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
                      C{j + 1}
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
                    {entropy.pLnP[i].map((val, j) => {
                      const isHighlight =
                        !entropy.isUniformFallback &&
                        j === entropy.dominantCriterionIndex &&
                        maxPLnPRowByCol[j] === i;
                      return (
                        <td
                          key={dataset.criteria[j].id}
                          className={`px-gutter-md py-3 text-right ${
                            isHighlight ? 'text-cyan-accent' : ''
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

        {/* Panel 3: Original Xij */}
        {activeTab === 'orig' && (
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
                      {shortCriterionHeader(crit.name, j)}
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
                    {entropy.rawMatrix[i].map((val, j) => (
                      <td
                        key={dataset.criteria[j].id}
                        className="px-gutter-md py-3 text-right"
                      >
                        {formatNum(val, 2)}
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
