import type { PageId } from '../types/mcdm';

interface InvalidDataStateProps {
  message: string;
  onNavigate: (page: PageId) => void;
  onLoadSample: () => void;
}

export function InvalidDataState({
  message,
  onNavigate,
  onLoadSample,
}: InvalidDataStateProps) {
  return (
    <section className="p-gutter-xl rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/75 backdrop-blur-xl border border-cost/40 flex flex-col items-center text-center gap-gutter-md">
      <div className="w-14 h-14 rounded-lg bg-cost/15 border border-cost/40 flex items-center justify-center text-cost">
        <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
          warning
        </span>
      </div>
      <div className="max-w-md flex flex-col gap-1">
        <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
          Matriks Keputusan Belum Valid
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {message}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-gutter-sm pt-2">
        <button
          type="button"
          onClick={() => onNavigate('input')}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-DEFAULT bg-electric text-light-on-primary font-label text-label-lg shadow-lg shadow-electric/30 hover:scale-[1.02] transition-transform cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            table_edit
          </span>
          <span>Lengkapi di Input Data</span>
        </button>
        <button
          type="button"
          onClick={onLoadSample}
          className="inline-flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-DEFAULT bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-cyan-accent font-label text-label-lg transition-colors cursor-pointer"
        >
          <span
            className="material-symbols-outlined text-title-md text-cyan-accent"
            aria-hidden="true"
          >
            science
          </span>
          <span>Muat Dataset Contoh</span>
        </button>
      </div>
    </section>
  );
}
