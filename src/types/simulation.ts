export interface PricePoint {
  timestamp: number;
  price: number;
}

export interface Period {
  start: number;
  end: number;
}

export interface SimulationParams {
  dataset: string;
  period: Period;
  baseBuyAmount: number;
  buyIntervalMs: number;
  lookBackMs: number;
  dipMultiplier: number;
  riseMultiplier: number;
  dipThresholdPercent: number;
  dipExtraMultiple: number;
  allowSelling: boolean;
  sellMaximumPortfolioPercent: number;
}

export interface SimulationOperation {
  timestamp: number;
  price: number;
  fiatSpent: number;
  assetAcquired: number;
  deviation: number;
  type: 'DIP_BUY' | 'RISE_BUY' | 'SELL' | 'NORMAL_BUY';
}

export interface SimulationResult {
  profitPercent: number;
  totalFiat: number;
  totalAsset: number;
  finalValue: number;
  operations: SimulationOperation[];
}

export interface Dataset {
  id: string;
  name: string;
  data: PricePoint[];
  metadata: {
    pointCount: number;
    startDate: number;
    endDate: number;
    frequency: 'daily' | 'hourly';
  };
}