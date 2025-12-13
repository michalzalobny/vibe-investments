import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { StrategyPreset, PresetTemplate } from '@/types/preset';
import { oneWeek, twoWeeks, threeWeeks, oneMonth, sixtyDays } from '@/lib/time-constants';

interface PresetState {
  presets: StrategyPreset[];
  templates: PresetTemplate[];
  
  // Actions
  addPreset: (preset: Omit<StrategyPreset, 'id' | 'createdAt'>) => void;
  updatePreset: (id: string, updates: Partial<StrategyPreset>) => void;
  removePreset: (id: string) => void;
  getPresetById: (id: string) => StrategyPreset | undefined;
  
  // Template actions
  initializeTemplates: () => void;
  getTemplatesByCategory: (category: string) => PresetTemplate[];
}

const builtInTemplates: PresetTemplate[] = [
  {
    id: 'conservative-dca',
    name: 'Conservative DCA',
    description: 'Low-risk strategy with minimal dip buying and no selling',
    category: 'conservative',
    isBuiltIn: true,
    parameters: {
      baseBuyAmount: 100,
      buyIntervalMs: oneMonth(), // 30 days
      lookBackMs: sixtyDays(), // 60 days
      dipMultiplier: 1.5,
      riseMultiplier: 1,
      dipThresholdPercent: 15,
      dipExtraMultiple: 2,
      allowSelling: false,
      sellMaximumPortfolioPercent: 0,
    },
  },
  {
    id: 'aggressive-dip',
    name: 'Aggressive DIP Hunter',
    description: 'High-risk strategy that aggressively buys dips and sells on rises',
    category: 'aggressive',
    isBuiltIn: true,
    parameters: {
      baseBuyAmount: 100,
      buyIntervalMs: oneWeek(), // 7 days
      lookBackMs: oneMonth(), // 30 days
      dipMultiplier: 4,
      riseMultiplier: 3,
      dipThresholdPercent: 10,
      dipExtraMultiple: 8,
      allowSelling: true,
      sellMaximumPortfolioPercent: 0.5,
    },
  },
  {
    id: 'balanced-strategy',
    name: 'Balanced Strategy',
    description: 'Moderate approach balancing opportunity and risk',
    category: 'balanced',
    isBuiltIn: true,
    parameters: {
      baseBuyAmount: 100,
      buyIntervalMs: twoWeeks(), // 14 days
      lookBackMs: oneMonth(), // 30 days
      dipMultiplier: 2.5,
      riseMultiplier: 2,
      dipThresholdPercent: 20,
      dipExtraMultiple: 4,
      allowSelling: true,
      sellMaximumPortfolioPercent: 0.3,
    },
  },
  {
    id: 'weekly-accumulator',
    name: 'Weekly Accumulator',
    description: 'Consistent weekly buying with modest dip enhancement',
    category: 'balanced',
    isBuiltIn: true,
    parameters: {
      baseBuyAmount: 50,
      buyIntervalMs: oneWeek(), // 7 days
      lookBackMs: threeWeeks(), // 21 days
      dipMultiplier: 2,
      riseMultiplier: 1.5,
      dipThresholdPercent: 25,
      dipExtraMultiple: 3,
      allowSelling: false,
      sellMaximumPortfolioPercent: 0,
    },
  },
];

export const usePresetStore = create<PresetState>()(
  persist(
    (set, get) => ({
      presets: [],
      templates: builtInTemplates,
      
      addPreset: (preset) => {
        const newPreset: StrategyPreset = {
          ...preset,
          id: `preset-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          createdAt: Date.now(),
        };
        
        set((state) => ({
          presets: [...state.presets, newPreset],
        }));
      },
      
      updatePreset: (id, updates) => {
        set((state) => ({
          presets: state.presets.map((preset) =>
            preset.id === id ? { ...preset, ...updates } : preset
          ),
        }));
      },
      
      removePreset: (id) => {
        set((state) => ({
          presets: state.presets.filter((preset) => preset.id !== id),
        }));
      },
      
      getPresetById: (id) => {
        const state = get();
        return state.presets.find((preset) => preset.id === id);
      },
      
      initializeTemplates: () => {
        set((state) => ({
          templates: state.templates.length === 0 ? builtInTemplates : state.templates,
        }));
      },
      
      getTemplatesByCategory: (category) => {
        const state = get();
        return state.templates.filter((template) => 
          category === 'all' || template.category === category
        );
      },
    }),
    {
      name: 'preset-store',
      partialize: (state) => ({
        presets: state.presets,
      }),
    }
  )
);