import { create } from "zustand";
import {
  SimulationParams,
  SimulationResult,
  Dataset,
} from "@/types/simulation";
import { oneMonth } from "@/lib/constants/time-constants";
import { createDatasetFromBTC } from "@/lib/datasets";
import { getDefaultPeriod } from "@/lib/constants/default-period";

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
  buyIntervalMs: oneMonth(), // 30 days
  lookBackMs: oneMonth(), // 30 days
  dipMultiplier: 2,
  riseMultiplier: 2,
  dipThresholdPercent: 20,
  dipExtraMultiple: 20,
  allowSelling: false,
  sellMaximumPortfolioPercent: 1,
  period: getDefaultPeriod(),
};

export const useSimulationStore = create<SimulationState>()((set) => ({
  datasets: [createDatasetFromBTC()],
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
}));
