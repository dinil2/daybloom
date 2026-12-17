import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  FileText,
  Home,
  Image,
  LayoutGrid,
  MoreHorizontal,
  PenLine,
  Plus,
  RotateCcw,
  Settings,
  Sprout,
  Target,
  Wallet,
  X,
} from 'lucide-react';
import { useUIStore } from '@/stores/useUIStore';
import { usePlannerData } from '@/hooks/usePlannerData';
import { getLevelInfo } from '@/lib/gamification';
import { cn } from '@/lib/utils';
import { QuickAddModal } from '@/features/quickadd/QuickAddModal';
import { Celebrations } from '@/components/ui/Celebrations';

const PRIMARY_NAV = [
  { to: '/planner', label: 'Today', icon: Home },
  { to: '/calendar', label: 'Calendar', icon: Calendar },
  { to: '/goals', label: 'Goals', icon: Target },
  { to: '/journal', label: 'Journal', icon: PenLine },
  { to: '/garden', label: 'Year garden', icon: Sprout },
  { to: '/library', label: 'Library', icon: BookOpen },
  { to: '/money', label: 'Money', icon: Wallet },
  { to: '/vision', label: 'Vision board', icon: Image },
  { to: '/notes', label: 'Notes', icon: FileText },
  { to: '/sunday-reset', label: 'Sunday reset', icon: RotateCcw },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const {
    sidebarExpanded,
    toggleSidebar,
    mobileMoreOpen,
    setMobileMoreOpen,
    setQuickAddOpen,
    theme,
    accent,
  } = useUIStore();
  const { dataset } = usePlannerData();
  const [areasOpen, setAreasOpen] = useState(false);

  const levelInfo = getLevelInfo(dataset.profile.xp);

  // Sync theme & accent attributes on <html>
  useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const resolvedTheme = theme === 'auto' ? (prefersDark ? 'dark' : 'light') : theme;
    root.setAttribute('data-theme', resolvedTheme);
    root.setAttribute('data-accent', accent);
  }, [theme, accent]);

  // Global Cmd/Ctrl + K shortcut for Quick Add
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickAddOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setQuickAddOpen]);

  const ringRadius = 12;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - levelInfo.progress);

  return (
    <div className="min-h-dvh bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* Desktop Floating Collapsible Pill Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="fixed left-4 top-4 bottom-4 z-30 hidden flex-col justify-between overflow-hidden rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-3.5 shadow-[var(--shadow-sidebar)] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:flex"
        style={{ width: sidebarExpanded ? 228 : 66 }}
      >
        <div className="flex flex-col gap-1.5 overflow-y-auto px-2.5">
          {/* Collapse toggle */}
          <div
            className={cn(
              'mb-1 flex items-center',
              sidebarExpanded ? 'justify-end pr-1' : 'justify-center'
            )}
          >
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-tertiary)] transition hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
            >
              {sidebarExpanded ? (
                <ChevronsLeft className="h-4 w-4" />
              ) : (
                <ChevronsRight className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Quick Add Button */}
          <button
            type="button"
            onClick={() => setQuickAddOpen(true)}
            aria-label="Quick add"
            className={cn(
              'mb-2 flex items-center rounded-full transition-all duration-150 active:scale-[0.97]',
              sidebarExpanded
                ? 'h-10 w-full justify-between bg-[var(--bg-surface-subtle)] px-2 pr-3 hover:bg-[var(--border-subtle)]'
                : 'mx-auto h-10 w-10 justify-center'
            )}
          >
            <span className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-text)] shadow-sm">
                <Plus className="h-4 w-4" strokeWidth={2.2} />
              </span>
              {sidebarExpanded && (
                <span className="whitespace-nowrap text-xs font-medium text-[var(--text-primary)]">
                  Quick add
                </span>
              )}
            </span>
            {sidebarExpanded && (
              <kbd className="rounded px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-tertiary)]">
                ⌘K
              </kbd>
            )}
          </button>

          {/* Main Nav Items */}
          <nav className="flex flex-col gap-1">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.to === '/planner'
                  ? location.pathname === '/planner'
                  : location.pathname.startsWith(item.to);

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  title={!sidebarExpanded ? item.label : undefined}
                  className={cn(
                    'group flex items-center rounded-2xl transition-colors duration-150',
                    sidebarExpanded ? 'gap-2.5 px-2 py-1.5' : 'mx-auto h-10 w-10 justify-center',
                    isActive && sidebarExpanded && 'bg-[var(--nav-active-pill)]',
                    !isActive && 'hover:bg-[var(--bg-surface-subtle)]'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-all',
                      isActive
                        ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] shadow-sm'
                        : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'
                    )}
                  >
                    <Icon className="h-[17px] w-[17px]" strokeWidth={1.8} />
                  </span>
                  {sidebarExpanded && (
                    <span
                      className={cn(
                        'truncate text-[13px]',
                        isActive
                          ? 'font-medium text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'
                      )}
                    >
                      {item.label}
                    </span>
                  )}
                </NavLink>
              );
            })}

            {/* Life Areas Expandable Group */}
            <div className="mt-1">
              <button
                type="button"
                onClick={() => {
                  if (!sidebarExpanded) toggleSidebar();
                  setAreasOpen((v) => !v);
                }}
                title={!sidebarExpanded ? 'Life areas' : undefined}
                className={cn(
                  'group flex items-center rounded-2xl transition-colors',
                  sidebarExpanded
                    ? 'w-full justify-between px-2 py-1.5 hover:bg-[var(--bg-surface-subtle)]'
                    : 'mx-auto h-10 w-10 justify-center hover:bg-[var(--bg-surface-subtle)]'
                )}
              >
                <span className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">
                    <LayoutGrid className="h-[17px] w-[17px]" strokeWidth={1.8} />
                  </span>
                  {sidebarExpanded && (
                    <span className="text-[13px] text-[var(--text-secondary)]">Life areas</span>
                  )}
                </span>
                {sidebarExpanded && (
                  <ChevronDown
                    className={cn(
                      'h-3.5 w-3.5 text-[var(--text-tertiary)] transition-transform',
                      areasOpen && 'rotate-180'
                    )}
                  />
                )}
              </button>

              <AnimatePresence initial={false}>
                {sidebarExpanded && areasOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden pl-4"
                  >
                    <div className="mt-1 flex flex-col gap-0.5 border-l border-[var(--border-subtle)] pl-2.5">
                      {dataset.lifeAreas.map((area) => (
                        <NavLink
                          key={area.id}
                          to={`/areas/${area.slug}`}
                          className={({ isActive }) =>
                            cn(
                              'flex items-center gap-2 rounded-xl px-2 py-1.5 text-xs transition',
                              isActive
                                ? 'bg-[var(--bg-surface-subtle)] font-medium text-[var(--text-primary)]'
                                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            )
                          }
                        >
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: area.color }}
                          />
                          <span className="truncate">{area.name}</span>
                        </NavLink>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>
        </div>

        {/* Bottom: Settings + Circular Level Ring */}
        <div className="flex flex-col gap-1.5 border-t border-[var(--border-subtle)] px-2.5 pt-2.5">
          <NavLink
            to="/settings"
            title={!sidebarExpanded ? 'Settings' : undefined}
            className={({ isActive }) =>
              cn(
                'flex items-center rounded-2xl transition-colors',
                sidebarExpanded ? 'gap-2.5 px-2 py-1.5' : 'mx-auto h-10 w-10 justify-center',
                isActive
                  ? 'bg-[var(--nav-active-pill)] text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]'
              )
            }
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
              <Settings className="h-[17px] w-[17px]" strokeWidth={1.8} />
            </span>
            {sidebarExpanded && <span className="text-[13px]">Settings</span>}
          </NavLink>

          <NavLink
            to="/goals"
            title={`Level ${levelInfo.level} · ${levelInfo.name} (${levelInfo.xpToNext} XP to next)`}
            className={cn(
              'flex items-center rounded-2xl transition-colors hover:bg-[var(--bg-surface-subtle)]',
              sidebarExpanded ? 'gap-2.5 px-2 py-1.5' : 'mx-auto h-10 w-10 justify-center'
            )}
          >
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center">
              <svg className="h-8 w-8 -rotate-90" viewBox="0 0 32 32">
                <circle
                  cx="16"
                  cy="16"
                  r={ringRadius}
                  fill="none"
                  stroke="var(--border-subtle)"
                  strokeWidth="2.5"
                />
                <circle
                  cx="16"
                  cy="16"
                  r={ringRadius}
                  fill="none"
                  stroke="var(--accent-primary)"
                  strokeWidth="2.5"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-[10px] font-semibold text-[var(--text-primary)]">
                {levelInfo.level}
              </span>
            </div>
            {sidebarExpanded && (
              <div className="min-w-0 leading-tight">
                <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                  {levelInfo.name}
                </p>
                <p className="truncate text-[10px] text-[var(--text-tertiary)]">
                  {levelInfo.xpToNext} XP left
                </p>
              </div>
            )}
          </NavLink>
        </div>
      </aside>

      {/* Main Content Canvas */}
      <main
        className="min-h-dvh px-3.5 pt-4 pb-24 transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-6 md:pt-5 md:pb-10"
        style={{
          paddingLeft: undefined,
        }}
      >
        <div
          className={cn(
            'mx-auto w-full max-w-[1680px] transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
            sidebarExpanded ? 'md:pl-[244px]' : 'md:pl-[82px]'
          )}
        >
          {children}
        </div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-3 bottom-3 z-30 flex items-center justify-around rounded-full border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-2 py-1.5 shadow-[var(--shadow-modal)] backdrop-blur-xl md:hidden"
        style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
      >
        {[
          { to: '/planner', label: 'Today', icon: Home },
          { to: '/calendar', label: 'Calendar', icon: Calendar },
        ].map((item) => {
          const Icon = item.icon;
          const active =
            item.to === '/planner'
              ? location.pathname === '/planner'
              : location.pathname.startsWith(item.to);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={cn(
                'flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-full px-2 text-[10px] font-medium',
                active ? 'text-[var(--nav-active-bg)]' : 'text-[var(--text-secondary)]'
              )}
            >
              <Icon className="h-5 w-5" strokeWidth={1.9} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <button
          type="button"
          onClick={() => setQuickAddOpen(true)}
          aria-label="Quick add"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-text)] shadow-md active:scale-95"
        >
          <Plus className="h-5 w-5" strokeWidth={2.4} />
        </button>

        <NavLink
          to="/goals"
          className={({ isActive }) =>
            cn(
              'flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-full px-2 text-[10px] font-medium',
              isActive ? 'text-[var(--nav-active-bg)]' : 'text-[var(--text-secondary)]'
            )
          }
        >
          <Target className="h-5 w-5" strokeWidth={1.9} />
          <span>Goals</span>
        </NavLink>

        <button
          type="button"
          onClick={() => setMobileMoreOpen(true)}
          className="flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-full px-2 text-[10px] font-medium text-[var(--text-secondary)]"
        >
          <MoreHorizontal className="h-5 w-5" strokeWidth={1.9} />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile "More" Bottom Sheet */}
      <AnimatePresence>
        {mobileMoreOpen && (
          <div className="fixed inset-0 z-50 flex items-end md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
              onClick={() => setMobileMoreOpen(false)}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full rounded-t-[28px] border-t border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-5 pb-8 shadow-[var(--shadow-modal)]"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-serif-display text-2xl">Explore</h2>
                <button
                  type="button"
                  onClick={() => setMobileMoreOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--bg-surface-subtle)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {[...PRIMARY_NAV.slice(3), { to: '/settings', label: 'Settings', icon: Settings }].map(
                  (item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileMoreOpen(false)}
                        className="flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-medium text-[var(--text-primary)]"
                      >
                        <Icon className="h-5 w-5 text-[var(--text-secondary)]" />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  }
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Overlays */}
      <QuickAddModal />
      <Celebrations />
    </div>
  );
}
