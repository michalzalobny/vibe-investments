import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { SimulationParams, SimulationResult, Dataset } from '@/types/simulation';

interface SimulationState {
  datasets: Dataset[];
  currentParams: Partial<SimulationParams>;
  currentResult: SimulationResult | null;
  isRunning: boolean;
  
  // Actions
  setDatasets: (datasets: Dataset[]) => void;
  addDataset: (dataset: Dataset) => void;
  removeDataset: (datasetId: string) => void;
  updateParams: (params: Partial<SimulationParams>) => void;
  setResult: (result: SimulationResult | null) => void;
  setIsRunning: (isRunning: boolean) => void;
}

const defaultParams: Partial<SimulationParams> = {
  baseBuyAmount: 100,
  buyIntervalMs: 30 * 24 * 60 * 60 * 1000, // 30 days
  lookBackMs: 30 * 24 * 60 * 60 * 1000, // 30 days
  dipMultiplier: 2,
  riseMultiplier: 2,
  dipThresholdPercent: 20,
  dipExtraMultiple: 20,
  allowSelling: false,
  sellMaximumPortfolioPercent: 1,
};

export const useSimulationStore = create<SimulationState>()(
  persist(
    (set, get) => ({
      datasets: [],
      currentParams: defaultParams,
      currentResult: null,
      isRunning: false,

      setDatasets: (datasets) => set({ datasets }),
      
      addDataset: (dataset) =>
        set((state) => ({
          datasets: [...state.datasets, dataset],
        })),
        
      removeDataset: (datasetId) =>
        set((state) => ({
          datasets: state.datasets.filter((d) => d.id !== datasetId),
        })),
        
      updateParams: (params) =>
        set((state) => ({
          currentParams: { ...state.currentParams, ...params },
        })),
        
      setResult: (result) => set({ currentResult: result }),
      
      setIsRunning: (isRunning) => set({ isRunning }),
    }),
    {
      name: 'simulation-store',
      partialize: (state) => ({
        datasets: state.datasets,
        currentParams: state.currentParams,
      }),
    }
  )
);