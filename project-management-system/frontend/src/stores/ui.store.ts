import { create } from 'zustand';
import { persist } from 'zustand/middleware';


export type Theme = 'light' | 'dark';

interface UiState {
  theme: Theme;
  isSidebarCollapsed: boolean;

  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      theme: 'light',
      isSidebarCollapsed: false,

      setTheme: (theme) => set({ theme }),

      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'light' ? 'dark' : 'light'
        })),

      toggleSidebar: () =>
        set((state) => ({
          isSidebarCollapsed: !state.isSidebarCollapsed
        })),

      setSidebarCollapsed: (collapsed) =>
        set({ isSidebarCollapsed: collapsed })
    }),
    {
      name: 'pms-ui-preferences',
      partialize: (state) => ({
        theme: state.theme,
        isSidebarCollapsed: state.isSidebarCollapsed
      })
    }
  )
);