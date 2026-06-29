import { create } from 'zustand';
import type { Theme, ViewMode } from '@/types';

interface UiState {
  sidebarOpen:      boolean;
  sidebarCollapsed: boolean;
  openTaskId:       number | null;
  searchOpen:       boolean;
  theme:            Theme;
  viewMode:         ViewMode;
  lastUndoAction:   (() => void) | null;

  toggleSidebar:    () => void;
  closeSidebar:     () => void;
  collapseSidebar:  () => void;
  openTask:         (id: number) => void;
  closeTask:        () => void;
  openSearch:       () => void;
  closeSearch:      () => void;
  setTheme:         (t: Theme) => void;
  setViewMode:      (m: ViewMode) => void;
  setLastUndoAction:(fn: (() => void) | null) => void;
}

function getInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem('theme') as Theme | null;
    if (stored === 'dark' || stored === 'light') return stored;
  } catch { /* ignore */ }
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen:      false,
  sidebarCollapsed: false,
  openTaskId:       null,
  searchOpen:       false,
  theme:            getInitialTheme(),
  viewMode:         'list',
  lastUndoAction:   null,

  toggleSidebar:   () => set(s => ({ sidebarOpen: !s.sidebarOpen })),
  closeSidebar:    () => set({ sidebarOpen: false }),
  collapseSidebar: () => set(s => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  openTask:   (id)  => set({ openTaskId: id }),
  closeTask:  ()    => set({ openTaskId: null }),
  openSearch: ()    => set({ searchOpen: true }),
  closeSearch:()    => set({ searchOpen: false }),
  setTheme:   (t)   => {
    localStorage.setItem('theme', t);
    document.documentElement.setAttribute('data-theme', t);
    set({ theme: t });
  },
  setViewMode:       (m)  => set({ viewMode: m }),
  setLastUndoAction: (fn) => set({ lastUndoAction: fn }),
}));
