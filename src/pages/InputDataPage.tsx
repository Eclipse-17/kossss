import { useRef, useState, type ChangeEvent } from 'react';
import type {
  CriterionType,
  DatasetState,
  McdmCalculation,
  PageId,
} from '../types/mcdm';

interface InputDataPageProps {
  dataset: DatasetState;
  calc: McdmCalculation;
  onUpdateDatasetName: (name: string) => void;
  onUpdateCriterionName: (critId: string, name: string) => void;
  onUpdateCriterionType: (critId: string, type: CriterionType) => void;
  onUpdateAlternativeName: (altId: string, name: string) => void;
  onUpdateCellValue: (altId: string, critId: string, value: string) => void;
  onAddAlternative: () => void;
  onRemoveAlternative: (altId: string) => void;
  onAddCriterion: () => void;
  onRemoveCriterion: (critId: string) => void;
  onLoadSample: () => void;
  onClearData: () => void;
  onImportFile: (file: File) => void;
  onNavigate: (page: PageId) => void;
}

export function InputDataPage({
  dataset,
  calc,
  onUpdateDatasetName,
  onUpdateCriterionName,
  onUpdateCriterionType,
  onUpdateAlternativeName,
  onUpdateCellValue,
  onAddAlternative,
  onRemoveAlternative,
  onAddCriterion,
  onRemoveCriterion,
  onLoadSample,
  onClearData,
  onImportFile,
  onNavigate,
}: InputDataPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [activeCell, setActiveCell] = useState<string>(
    dataset.alternatives[2] && dataset.criteria[0]
      ? `${dataset.alternatives[2].id}:${dataset.criteria[0].id}`
      : ''
  );

  const activeAltId = activeCell.split(':')[0] ?? '';

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportFile(file);
    }
    e.target.value = '';
  };

  const canRemoveAlt = dataset.alternatives.length > 2;
  const canRemoveCrit = dataset.criteria.length > 1;

  return (
    <main className="flex-1 p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
      {/* Hidden CSV/Excel File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
      />

      {/* Page Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Input Matriks Keputusan
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Kelola alternatif, kriteria Benefit/Cost, dan nilai numerik sebelum menjalankan perhitungan Entropy &amp; TOPSIS.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-DEFAULT bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-cyan-accent transition-colors cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-title-md text-cyan-accent"
              aria-hidden="true"
            >
              science
            </span>
            <span className="font-label text-label-lg">Muat Dataset Contoh</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-DEFAULT bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-violet-accent transition-colors cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-title-md text-violet-accent"
              aria-hidden="true"
            >
              upload_file
            </span>
            <span className="font-label text-label-lg">Impor CSV / Excel</span>
          </button>
          <button
            type="button"
            onClick={onClearData}
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-DEFAULT bg-cost/15 border border-cost/40 text-cost hover:bg-cost/25 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              delete_sweep
            </span>
            <span className="font-label text-label-lg">Bersihkan Data</span>
          </button>
        </div>
      </div>

      {/* Dataset Name & Matrix Controls */}
      <section className="p-gutter-lg rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-end">
        <label className="lg:col-span-5 flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
            Nama Dataset
          </span>
          <input
            type="text"
            value={dataset.name}
            onChange={(e) => onUpdateDatasetName(e.target.value)}
            placeholder="Masukkan nama dataset evaluasi"
            className="w-full px-gutter-md py-2.5 rounded-DEFAULT bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-cyan-accent focus:ring-2 focus:ring-cyan-accent/30"
          />
        </label>

        <div className="lg:col-span-7 flex flex-wrap items-center justify-start lg:justify-end gap-gutter-sm">
          <button
            type="button"
            onClick={onAddAlternative}
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-DEFAULT bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-cyan-accent transition-colors cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-title-md text-cyan-accent"
              aria-hidden="true"
            >
              add_row_below
            </span>
            <span className="font-label text-label-lg">Tambah Alternatif</span>
          </button>
          <button
            type="button"
            onClick={onAddCriterion}
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-DEFAULT bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-violet-accent transition-colors cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-title-md text-violet-accent"
              aria-hidden="true"
            >
              add_column_right
            </span>
            <span className="font-label text-label-lg">Tambah Kriteria</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('entropy')}
            disabled={!calc.isValid}
            className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-DEFAULT bg-electric text-light-on-primary shadow-lg shadow-electric/30 hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              calculate
            </span>
            <span className="font-label text-label-lg">Hitung Entropy &amp; TOPSIS</span>
          </button>
        </div>
      </section>

      {/* Validation Banner (Hidden unless invalid) */}
      {!calc.isValid && calc.validationMessage && (
        <div
          role="alert"
          className="p-gutter-md rounded-lg bg-cost/15 border border-cost/40 text-cost flex items-center gap-gutter-sm"
        >
          <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
            error
          </span>
          <span className="font-body text-body-md">{calc.validationMessage}</span>
        </div>
      )}

      {/* Interactive Spreadsheet-like Decision Matrix */}
      <section className="rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden shadow-xl">
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-2">
            <span
              className="material-symbols-outlined text-cyan-accent text-title-lg"
              aria-hidden="true"
            >
              grid_on
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Matriks Keputusan (Xᵢⱼ)
            </h2>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-benefit/15 border border-benefit/40 text-benefit">
              <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                trending_up
              </span>
              <span className="font-label text-label-md">Benefit (Maks)</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cost/15 border border-cost/40 text-cost">
              <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                trending_down
              </span>
              <span className="font-label text-label-md">Cost (Min)</span>
            </span>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container-high/60">
                <th
                  scope="col"
                  className="px-gutter-md py-3 min-w-52 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  <span>Alternatif / Kriteria</span>
                </th>
                {dataset.criteria.map((crit, cIdx) => {
                  const isBenefit = crit.type === 'benefit';
                  return (
                    <th key={crit.id} scope="col" className="px-gutter-md py-3 min-w-44 group">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-1">
                          <input
                            type="text"
                            value={crit.name}
                            onChange={(e) =>
                              onUpdateCriterionName(crit.id, e.target.value)
                            }
                            aria-label={`Nama Kriteria ${cIdx + 1}`}
                            className="w-full bg-transparent border-0 border-b border-transparent focus:border-cyan-accent focus:outline-none p-0 font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                          />
                          {canRemoveCrit && (
                            <button
                              type="button"
                              onClick={() => onRemoveCriterion(crit.id)}
                              aria-label={`Hapus ${crit.name}`}
                              title="Hapus kriteria"
                              className="opacity-0 group-hover:opacity-100 focus:opacity-100 inline-flex items-center justify-center w-5 h-5 rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-cost hover:bg-cost/15 transition-all cursor-pointer shrink-0"
                            >
                              <span
                                className="material-symbols-outlined text-body-md"
                                aria-hidden="true"
                              >
                                close
                              </span>
                            </button>
                          )}
                        </div>
                        <select
                          aria-label={`Tipe Kriteria ${cIdx + 1}`}
                          value={crit.type}
                          onChange={(e) =>
                            onUpdateCriterionType(
                              crit.id,
                              e.target.value as CriterionType
                            )
                          }
                          className={`text-label-md font-label rounded-sm px-2 py-1 border focus:outline-none cursor-pointer ${
                            isBenefit
                              ? 'bg-benefit/15 border-benefit/40 text-benefit'
                              : 'bg-cost/15 border-cost/40 text-cost'
                          }`}
                        >
                          <option
                            value="benefit"
                            className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface"
                          >
                            Benefit (Maks)
                          </option>
                          <option
                            value="cost"
                            className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface"
                          >
                            Cost (Min)
                          </option>
                        </select>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40">
              {dataset.alternatives.map((alt, aIdx) => {
                const isRowActive = activeAltId === alt.id;
                return (
                  <tr
                    key={alt.id}
                    className={`group transition-colors ${
                      isRowActive ? 'bg-cyan-accent/5' : 'hover:bg-light-surface-container/40 dark:hover:bg-dark-surface-container-high/25'
                    }`}
                  >
                    <td className="px-gutter-md py-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={alt.name}
                          onChange={(e) =>
                            onUpdateAlternativeName(alt.id, e.target.value)
                          }
                          onFocus={() => setActiveCell(`${alt.id}:`)}
                          aria-label={`Nama Alternatif ${aIdx + 1}`}
                          className="w-full bg-transparent border-0 border-b border-transparent focus:border-cyan-accent focus:outline-none font-body text-body-md text-light-on-surface dark:text-dark-on-surface p-0"
                        />
                        {canRemoveAlt && (
                          <button
                            type="button"
                            onClick={() => onRemoveAlternative(alt.id)}
                            aria-label={`Hapus ${alt.name}`}
                            title="Hapus alternatif"
                            className="opacity-0 group-hover:opacity-100 focus:opacity-100 inline-flex items-center justify-center w-6 h-6 rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-cost hover:bg-cost/15 transition-all cursor-pointer shrink-0"
                          >
                            <span
                              className="material-symbols-outlined text-body-md"
                              aria-hidden="true"
                            >
                              delete
                            </span>
                          </button>
                        )}
                      </div>
                    </td>
                    {dataset.criteria.map((crit, cIdx) => {
                      const cellKey = `${alt.id}:${crit.id}`;
                      const isInvalid = calc.invalidCells.has(cellKey);
                      const isCellActive = activeCell === cellKey;
                      return (
                        <td key={crit.id} className="px-gutter-md py-2">
                          <input
                            type="number"
                            step="any"
                            value={alt.values[crit.id] ?? ''}
                            onFocus={() => setActiveCell(cellKey)}
                            onChange={(e) =>
                              onUpdateCellValue(alt.id, crit.id, e.target.value)
                            }
                            placeholder="0.00"
                            aria-label={`A${aIdx + 1} C${cIdx + 1}`}
                            className={`w-full px-3 py-1.5 rounded-sm font-mono text-mono-md tabular-nums text-right focus:outline-none focus:ring-2 transition-colors ${
                              isInvalid
                                ? 'bg-cost/10 border border-cost text-cost focus:border-cost focus:ring-cost/30'
                                : isCellActive
                                ? 'bg-light-surface-container dark:bg-dark-surface-container-low border border-cyan-accent text-cyan-accent focus:border-cyan-accent focus:ring-cyan-accent/30'
                                : 'bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface focus:border-cyan-accent focus:ring-cyan-accent/30'
                            }`}
                          />
                        </td>
                      );
                    })}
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
