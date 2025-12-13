import { create } from 'zustand';

interface AppState {
  theme: 'light' | 'dark';
  
  // Actions
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
}

export const useAppStore = create<AppState>()
((set) => ({
      theme: 'light',
      
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => 
        set((state) => ({ 
          theme: state.theme === 'light' ? 'dark' : 'light' 
        })),
}));