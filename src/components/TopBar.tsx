import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type WorkspaceTab = 'story' | 'steven-ai' | 'memory-board' | 'ledger' | 'film';

interface TopBarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onReturnToPrologue: () => void;
  onResetStory: () => void;
}

const NAV_ITEMS: { id: WorkspaceTab; label: string }[] = [
  { id: 'story', label: 'Book' },
  { id: 'steven-ai', label: 'Steven Bish AI' },
  { id: 'memory-board', label: 'Memory Board' },
  { id: 'ledger', label: 'Ledger' },
  { id: 'film', label: 'Film & Phone' },
];

export function TopBar({
  activeTab,
  onSelectTab,
  onReturnToPrologue,
  onResetStory,
}: TopBarProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelectTab = (tab: WorkspaceTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B0C10]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onReturnToPrologue}
            className="shrink-0 whitespace-nowrap font-serif text-xl font-semibold tracking-tight text-[#F5F2EB] transition-colors hover:text-[#E5B869]"
          >
            After the Quiet
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative shrink-0 whitespace-nowrap py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#F5F2EB]'
                      : 'text-[#A2A6B0] hover:text-[#F5F2EB]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#D9A441]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="hidden shrink-0 whitespace-nowrap rounded-md border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#ECEAE4] transition-colors hover:border-[#D9A441]/60 hover:bg-[#D9A441]/10 md:inline-flex"
            >
              Reset Story
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/15 text-[#ECEAE4] transition-colors hover:border-[#D9A441]/60 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-[#0F1117] px-4 py-4 md:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center justify-between rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#D9A441]/15 text-[#F5F2EB]'
                        : 'text-[#B4B8C2] hover:bg-white/[0.04] hover:text-[#F5F2EB]'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                );
              })}
              <div className="mt-2 border-t border-white/10 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setConfirmOpen(true);
                  }}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-md border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-[#ECEAE4] hover:border-[#D9A441]/60"
                >
                  Reset Story
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-xl border border-white/12 bg-[#14171F] p-6 shadow-2xl">
            <h2
              id="reset-dialog-title"
              className="font-serif text-2xl font-semibold text-[#F5F2EB]"
            >
              Start the memory reconstruction over?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B4B8C2]">
              This will clear your chapter choices, artifact tags, and saved bedside notes so you can replay from the moment you wake up.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-md border border-white/15 px-4 py-2 text-sm font-medium text-[#D6D8DE] transition-colors hover:bg-white/[0.06]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  onResetStory();
                }}
                className="rounded-md bg-[#D9A441] px-4 py-2 text-sm font-semibold text-[#0B0C10] transition-colors hover:bg-[#E8B85C]"
              >
                Reset Progress
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
