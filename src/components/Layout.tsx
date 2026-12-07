import { useEffect, useState, type ReactNode } from 'react';
import type { PageId } from '../types/mcdm';
import { shortDatasetBadge } from '../utils/mcdm';

interface NavItem {
  id: PageId;
  label: string;
  breadcrumb: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', breadcrumb: 'Dashboard', icon: 'space_dashboard' },
  { id: 'input', label: 'Input Data', breadcrumb: 'Input Data', icon: 'table_edit' },
  { id: 'entropy', label: 'Entropy', breadcrumb: 'Entropy', icon: 'functions' },
  { id: 'topsis', label: 'TOPSIS', breadcrumb: 'TOPSIS', icon: 'hub' },
  { id: 'results', label: 'Results', breadcrumb: 'Results', icon: 'leaderboard' },
  { id: 'guide', label: 'Guide', breadcrumb: 'Guide', icon: 'menu_book' },
];

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface LayoutProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  datasetName: string;
  isDark: boolean;
  onToggleTheme: () => void;
  isValid: boolean;
  toast: ToastMessage | null;
  onDismissToast: () => void;
  children: ReactNode;
}

function AmbientBackground({ activePage }: { activePage: PageId }) {
  switch (activePage) {
    case 'input':
      return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-electric/15 blur-3xl" />
          <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-cyan-accent/10 blur-3xl" />
        </div>
      );
    case 'entropy':
      return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div className="absolute -top-32 right-1/4 w-96 h-96 rounded-full bg-cyan-accent/10 blur-3xl" />
          <div className="absolute bottom-0 left-1/4 w-80 h-80 rounded-full bg-electric/15 blur-3xl" />
        </div>
      );
    case 'topsis':
      return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div className="absolute -top-32 left-1/3 w-96 h-96 rounded-full bg-violet-accent/15 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full bg-cyan-accent/10 blur-3xl" />
        </div>
      );
    case 'results':
      return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div className="absolute -top-32 right-1/4 w-96 h-96 rounded-full bg-benefit/10 blur-3xl" />
          <div className="absolute bottom-0 left-1/4 w-96 h-96 rounded-full bg-electric/15 blur-3xl" />
        </div>
      );
    case 'guide':
      return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div className="absolute -top-32 left-1/4 w-96 h-96 rounded-full bg-electric/15 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full bg-violet-accent/15 blur-3xl" />
        </div>
      );
    case 'dashboard':
    default:
      return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-electric/15 blur-3xl" />
          <div className="absolute top-1/3 right-0 w-96 h-96 rounded-full bg-cyan-accent/10 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 w-80 h-80 rounded-full bg-violet-accent/15 blur-3xl" />
        </div>
      );
  }
}

export function Layout({
  activePage,
  onNavigate,
  datasetName,
  isDark,
  onToggleTheme,
  isValid,
  toast,
  onDismissToast,
  children,
}: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentNav = NAV_ITEMS.find((n) => n.id === activePage) ?? NAV_ITEMS[0];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    if (mobileMenuOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleSelectPage = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const sidebarContent = (
    <>
      <div className="flex flex-col gap-gutter-lg">
        {/* Brand */}
        <div className="flex items-center justify-between gap-gutter-sm px-2 py-1">
          <button
            type="button"
            onClick={() => handleSelectPage('dashboard')}
            className="flex items-center gap-gutter-sm text-left min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded-DEFAULT"
          >
            <div className="w-10 h-10 rounded-DEFAULT bg-electric flex items-center justify-center shadow-lg shadow-electric/30 shrink-0">
              <span
                className="material-symbols-outlined text-light-on-primary text-title-lg"
                aria-hidden="true"
              >
                deployed_code
              </span>
            </div>
            <div className="min-w-0">
              <span className="block font-headline text-title-md font-bold text-light-on-surface dark:text-dark-on-surface leading-tight truncate">
                Entropy-TOPSIS
              </span>
              <span className="block font-mono text-body-sm text-cyan-accent">
                Calculator v2.4
              </span>
            </div>
          </button>

          <button
            type="button"
            aria-label="Tutup menu navigasi"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Navigation Menu */}
        <nav aria-label="Navigasi Utama" className="flex flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const isActive = item.id === activePage;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelectPage(item.id)}
                className={
                  isActive
                    ? 'w-full flex items-center gap-gutter-sm px-3 py-2.5 rounded-DEFAULT bg-electric/15 border border-electric/40 text-light-on-surface dark:text-dark-on-surface font-label text-label-lg transition-colors cursor-pointer text-left'
                    : 'w-full flex items-center gap-gutter-sm px-3 py-2.5 rounded-DEFAULT border border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-lg transition-colors cursor-pointer text-left'
                }
              >
                <span
                  className={`material-symbols-outlined text-title-lg ${
                    isActive ? 'text-cyan-accent' : ''
                  }`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Engine Summary Card */}
      <div className="p-3 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex items-center gap-2 mb-1">
          <span
            className={`inline-block w-2.5 h-2.5 rounded-full ${
              isValid ? 'bg-benefit' : 'bg-warning'
            }`}
            aria-hidden="true"
          />
          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
            {isValid ? 'MCDM Engine Siap' : 'Perlu Validasi Data'}
          </span>
        </div>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {isValid
            ? 'Perhitungan otomatis secara real-time.'
            : 'Periksa nilai positif di Input Data.'}
        </p>
      </div>
    </>
  );

  return (
    <div className="relative min-h-screen flex overflow-x-hidden">
      <AmbientBackground activePage={activePage} />

      {/* Desktop Sidebar */}
      <aside className="relative z-20 hidden lg:flex flex-col w-64 shrink-0 min-h-screen sticky top-0 h-screen bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 backdrop-blur-xl border-r border-light-outline-variant dark:border-dark-outline-variant p-gutter-md justify-between">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-dark-scrim/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex flex-col w-64 max-w-[82vw] h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-r border-light-outline-variant dark:border-dark-outline-variant p-gutter-md justify-between shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Area */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Sticky Top Navigation Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-lowest/80 backdrop-blur-xl border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              aria-label="Buka menu navigasi"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-DEFAULT bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                menu
              </span>
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-body-sm min-w-0">
              <button
                type="button"
                onClick={() => handleSelectPage('dashboard')}
                className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface truncate cursor-pointer"
              >
                Entropy-TOPSIS Calculator
              </button>
              <span
                className="material-symbols-outlined text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              >
                chevron_right
              </span>
              <span className="font-label text-label-md text-cyan-accent shrink-0">
                {currentNav.breadcrumb}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => handleSelectPage('input')}
              title={datasetName}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-accent/15 border border-cyan-accent/40 text-cyan-accent hover:bg-cyan-accent/20 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                dataset
              </span>
              <span className="font-label text-label-md">
                Dataset: {shortDatasetBadge(datasetName)}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Ubah tema gelap atau terang"
              className="inline-flex items-center justify-center w-10 h-10 rounded-DEFAULT bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change hover:border-cyan-accent hover:text-cyan-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        {children}
      </div>

      {/* Inline Toast Feedback */}
      {toast && (
        <div
          role="status"
          className={`no-print fixed bottom-6 right-6 z-50 flex items-center gap-gutter-sm px-4 py-3 rounded-lg border backdrop-blur-xl shadow-2xl max-w-sm ${
            toast.type === 'error'
              ? 'bg-cost/20 border-cost/50 text-cost'
              : toast.type === 'success'
              ? 'bg-benefit/20 border-benefit/50 text-benefit'
              : 'bg-cyan-accent/20 border-cyan-accent/50 text-cyan-accent'
          }`}
        >
          <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
            {toast.type === 'error'
              ? 'error'
              : toast.type === 'success'
              ? 'check_circle'
              : 'info'}
          </span>
          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
            {toast.text}
          </span>
          <button
            type="button"
            aria-label="Tutup notifikasi"
            onClick={onDismissToast}
            className="ml-2 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
