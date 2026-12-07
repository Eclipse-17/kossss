import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Layout, type ToastMessage } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { EntropyPage } from './pages/EntropyPage';
import { GuidePage } from './pages/GuidePage';
import { InputDataPage } from './pages/InputDataPage';
import { ResultsPage } from './pages/ResultsPage';
import { TopsisPage } from './pages/TopsisPage';
import type { CriterionType, DatasetState, PageId } from './types/mcdm';
import {
  calculateEntropyTopsis,
  createEmptyDataset,
  createSampleDataset,
} from './utils/mcdm';
import { exportResultsToExcel, parseSpreadsheetFile } from './utils/spreadsheet';

const THEME_STORAGE_KEY = 'et-theme';
const DATASET_STORAGE_KEY = 'et-dataset-v1';

const VALID_PAGES: PageId[] = [
  'dashboard',
  'input',
  'entropy',
  'topsis',
  'results',
  'guide',
];

function getInitialPage(): PageId {
  try {
    const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase() as PageId;
    if (VALID_PAGES.includes(hash)) return hash;
  } catch {
    // ignore
  }
  return 'dashboard';
}

function getInitialTheme(): boolean {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light') return false;
  } catch {
    // ignore
  }
  return true; // Default dark mode matching Stitch designs
}

function getInitialDataset(): DatasetState {
  try {
    const raw = localStorage.getItem(DATASET_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DatasetState;
      if (
        parsed &&
        typeof parsed.name === 'string' &&
        Array.isArray(parsed.criteria) &&
        Array.isArray(parsed.alternatives) &&
        parsed.criteria.length > 0 &&
        parsed.alternatives.length > 0
      ) {
        return parsed;
      }
    }
  } catch {
    // fallback to default sample
  }
  return createSampleDataset();
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(getInitialPage);
  const [isDark, setIsDark] = useState<boolean>(getInitialTheme);
  const [dataset, setDataset] = useState<DatasetState>(getInitialDataset);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (type: ToastMessage['type'], text: string) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), type, text });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 3600);
    },
    []
  );

  // Sync dark mode class on <html>
  useEffect(() => {
    const html = document.documentElement;
    if (isDark) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  // Persist dataset locally
  useEffect(() => {
    try {
      localStorage.setItem(DATASET_STORAGE_KEY, JSON.stringify(dataset));
    } catch {
      // ignore
    }
  }, [dataset]);

  // Sync page with URL hash for browser back/forward support
  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getInitialPage());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = useCallback((page: PageId) => {
    setActivePage(page);
    try {
      const targetHash = `#${page}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
    } catch {
      // ignore in sandboxed iframes if restricted
    }
  }, []);

  const handleToggleTheme = useCallback(() => {
    setIsDark((prev) => !prev);
  }, []);

  // Real-time Entropy-TOPSIS Calculation
  const calc = useMemo(() => calculateEntropyTopsis(dataset), [dataset]);

  // Dataset Mutators
  const handleUpdateDatasetName = useCallback((name: string) => {
    setDataset((prev) => ({ ...prev, name }));
  }, []);

  const handleUpdateCriterionName = useCallback((critId: string, name: string) => {
    setDataset((prev) => ({
      ...prev,
      criteria: prev.criteria.map((c) => (c.id === critId ? { ...c, name } : c)),
    }));
  }, []);

  const handleUpdateCriterionType = useCallback(
    (critId: string, type: CriterionType) => {
      setDataset((prev) => ({
        ...prev,
        criteria: prev.criteria.map((c) => (c.id === critId ? { ...c, type } : c)),
      }));
    },
    []
  );

  const handleUpdateAlternativeName = useCallback((altId: string, name: string) => {
    setDataset((prev) => ({
      ...prev,
      alternatives: prev.alternatives.map((a) =>
        a.id === altId ? { ...a, name } : a
      ),
    }));
  }, []);

  const handleUpdateCellValue = useCallback(
    (altId: string, critId: string, value: string) => {
      setDataset((prev) => ({
        ...prev,
        alternatives: prev.alternatives.map((a) =>
          a.id === altId
            ? { ...a, values: { ...a.values, [critId]: value } }
            : a
        ),
      }));
    },
    []
  );

  const handleAddAlternative = useCallback(() => {
    setDataset((prev) => {
      const idx = prev.alternatives.length + 1;
      const newId = `a_${Date.now()}_${idx}`;
      const defaultValues: Record<string, string> = {};
      prev.criteria.forEach((c) => {
        // Compute simple positive column average so the new row starts valid
        const nums = prev.alternatives
          .map((a) => Number(a.values[c.id]))
          .filter((v) => Number.isFinite(v) && v > 0);
        if (nums.length > 0) {
          const avg = nums.reduce((sum, v) => sum + v, 0) / nums.length;
          defaultValues[c.id] = Number.isInteger(avg)
            ? String(avg)
            : avg.toFixed(2).replace(/\.00$/, '');
        } else {
          defaultValues[c.id] = '10';
        }
      });
      return {
        ...prev,
        alternatives: [
          ...prev.alternatives,
          { id: newId, name: `A${idx}: Node Baru`, values: defaultValues },
        ],
      };
    });
  }, []);

  const handleRemoveAlternative = useCallback((altId: string) => {
    setDataset((prev) => {
      if (prev.alternatives.length <= 2) return prev;
      return {
        ...prev,
        alternatives: prev.alternatives.filter((a) => a.id !== altId),
      };
    });
  }, []);

  const handleAddCriterion = useCallback(() => {
    setDataset((prev) => {
      const idx = prev.criteria.length + 1;
      const newId = `c_${Date.now()}_${idx}`;
      return {
        ...prev,
        criteria: [
          ...prev.criteria,
          { id: newId, name: `C${idx}: Kriteria ${idx}`, type: 'benefit' },
        ],
        alternatives: prev.alternatives.map((alt, i) => ({
          ...alt,
          values: { ...alt.values, [newId]: String((i + 1) * 10) },
        })),
      };
    });
  }, []);

  const handleRemoveCriterion = useCallback((critId: string) => {
    setDataset((prev) => {
      if (prev.criteria.length <= 1) return prev;
      return {
        ...prev,
        criteria: prev.criteria.filter((c) => c.id !== critId),
        alternatives: prev.alternatives.map((alt) => {
          const nextValues = { ...alt.values };
          delete nextValues[critId];
          return { ...alt, values: nextValues };
        }),
      };
    });
  }, []);

  const handleLoadSample = useCallback(() => {
    setDataset(createSampleDataset());
    showToast('success', 'Dataset contoh Evaluasi Server Cloud berhasil dimuat.');
  }, [showToast]);

  const handleClearData = useCallback(() => {
    setDataset(createEmptyDataset());
    showToast('info', 'Matriks telah dibersihkan. Isi nilai positif (> 0) untuk menghitung.');
  }, [showToast]);

  const handleImportFile = useCallback(
    async (file: File) => {
      try {
        const imported = await parseSpreadsheetFile(file);
        setDataset(imported);
        showToast(
          'success',
          `Berhasil mengimpor ${imported.alternatives.length} alternatif & ${imported.criteria.length} kriteria.`
        );
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Gagal membaca file CSV/Excel.';
        showToast('error', message);
      }
    },
    [showToast]
  );

  const handleExportExcel = useCallback(() => {
    if (!calc.isValid) {
      showToast('error', 'Perbaiki nilai matriks sebelum mengekspor.');
      return;
    }
    try {
      exportResultsToExcel(dataset, calc);
      showToast('success', 'Laporan Excel (.xlsx) berhasil diunduh.');
    } catch {
      showToast('error', 'Gagal membuat file Excel.');
    }
  }, [dataset, calc, showToast]);

  const handleExportPdf = useCallback(() => {
    if (!calc.isValid) {
      showToast('error', 'Perbaiki nilai matriks sebelum mencetak PDF.');
      return;
    }
    window.print();
  }, [calc.isValid, showToast]);

  return (
    <Layout
      activePage={activePage}
      onNavigate={handleNavigate}
      datasetName={dataset.name}
      isDark={isDark}
      onToggleTheme={handleToggleTheme}
      isValid={calc.isValid}
      toast={toast}
      onDismissToast={() => setToast(null)}
    >
      {activePage === 'dashboard' && (
        <DashboardPage
          dataset={dataset}
          calc={calc}
          onNavigate={handleNavigate}
        />
      )}
      {activePage === 'input' && (
        <InputDataPage
          dataset={dataset}
          calc={calc}
          onUpdateDatasetName={handleUpdateDatasetName}
          onUpdateCriterionName={handleUpdateCriterionName}
          onUpdateCriterionType={handleUpdateCriterionType}
          onUpdateAlternativeName={handleUpdateAlternativeName}
          onUpdateCellValue={handleUpdateCellValue}
          onAddAlternative={handleAddAlternative}
          onRemoveAlternative={handleRemoveAlternative}
          onAddCriterion={handleAddCriterion}
          onRemoveCriterion={handleRemoveCriterion}
          onLoadSample={handleLoadSample}
          onClearData={handleClearData}
          onImportFile={handleImportFile}
          onNavigate={handleNavigate}
        />
      )}
      {activePage === 'entropy' && (
        <EntropyPage
          dataset={dataset}
          calc={calc}
          onNavigate={handleNavigate}
          onLoadSample={handleLoadSample}
        />
      )}
      {activePage === 'topsis' && (
        <TopsisPage
          dataset={dataset}
          calc={calc}
          onNavigate={handleNavigate}
          onLoadSample={handleLoadSample}
        />
      )}
      {activePage === 'results' && (
        <ResultsPage
          dataset={dataset}
          calc={calc}
          onNavigate={handleNavigate}
          onLoadSample={handleLoadSample}
          onExportExcel={handleExportExcel}
          onExportPdf={handleExportPdf}
        />
      )}
      {activePage === 'guide' && <GuidePage />}
    </Layout>
  );
}
