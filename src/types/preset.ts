import { SimulationParams } from './simulation';

export interface StrategyPreset {
  id: string;
  name: string;
  description?: string;
  parameters: Omit<SimulationParams, 'dataset' | 'period'>;
  createdAt: number;
  tags?: string[];
}

export interface PresetTemplate {
  id: string;
  name: string;
  description: string;
  category: 'conservative' | 'aggressive' | 'balanced' | 'custom';
  parameters: Omit<SimulationParams, 'dataset' | 'period'>;
  isBuiltIn: boolean;
}