import {
  PricePoint,
  Period,
  SimulationParams,
  SimulationResult,
  SimulationOperation,
} from "@/types/simulation";
import { oneMonth } from "@/lib/constants/time-constants";

// Import the existing engine utilities
function avg(arr: number[]): number {
  return arr.reduce((s, v) => s + v, 0) / arr.length;
}

export function formatTimestamp(timestamp: number): string {
  const d = new Date(timestamp);

  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const year = d.getFullYear();
  const hour = String(d.getHours()).padStart(2, "0");
  const minute = String(d.getMinutes()).padStart(2, "0");

  return `${month}-${day}-${year} ${hour}:${minute}`;
}

export function runSimulation(
  prices: PricePoint[],
  params: SimulationParams
): SimulationResult {
  const {
    period,
    baseBuyAmount = 100,
    buyIntervalMs = oneMonth(),
    lookBackMs = oneMonth(),
    dipMultiplier = 2,
    riseMultiplier = 2,
    dipThresholdPercent = 20,
    dipExtraMultiple = 20,
    allowSelling = false,
    sellMaximumPortfolioPercent = 1,
  } = params;

  const START = period.start;
  const END = period.end;
  const LB_EARLIEST = START - lookBackMs;

  // Filter + sort prices for the period including lookback
  const all = prices
    .filter((p) => p.timestamp >= LB_EARLIEST && p.timestamp <= END)
    .sort((a, b) => a.timestamp - b.timestamp);

  if (all.length < 2) {
    return {
      profitPercent: 0,
      totalFiat: 0,
      totalAsset: 0,
      finalValue: 0,
      operations: [],
    };
  }

  // Include timestamps from Start to End only in the simulation
  const sim = all.filter((p) => p.timestamp >= START);

  let totalFiat = 0;
  let totalAsset = 0;
  let lastBuyTs = START;
  const operations: SimulationOperation[] = [];

  // Running the simulation
  for (const p of sim) {
    const sinceLastBuy = p.timestamp - lastBuyTs;
    if (sinceLastBuy < buyIntervalMs) continue;
    lastBuyTs = p.timestamp;

    let fiatToSpend = baseBuyAmount;
    let operationType: SimulationOperation["type"] = "NORMAL_BUY";

    // Get average price from lookback window
    const lbStart = p.timestamp - lookBackMs;
    const lbPrices = all.filter(
      (h) => h.timestamp >= lbStart && h.timestamp <= p.timestamp
    );
    const avgPrice =
      lbPrices.length > 0 ? avg(lbPrices.map((x) => x.price)) : p.price;
    const deviation = (p.price - avgPrice) / avgPrice;

    // == BUY LOGIC ==
    if (deviation < 0) {
      // DIP BUY
      fiatToSpend += baseBuyAmount * Math.abs(deviation) * dipMultiplier;

      // Buy even more if dip threshold is big enough
      if (Math.abs(deviation) * 100 > dipThresholdPercent) {
        fiatToSpend += baseBuyAmount * dipExtraMultiple;
      }
      operationType = "DIP_BUY";
    } else if (deviation > 0) {
      // RISE BUY: spend less
      fiatToSpend -= baseBuyAmount * deviation * riseMultiplier;
      operationType = "RISE_BUY";

      // Selling logic
      if (fiatToSpend < 0) {
        if (allowSelling) {
          const maxSell = totalAsset * p.price * sellMaximumPortfolioPercent;
          const sellValue = Math.min(Math.abs(fiatToSpend), maxSell);

          totalAsset -= sellValue / p.price; // remove asset
          totalFiat += sellValue;

          operations.push({
            timestamp: p.timestamp,
            price: p.price,
            fiatSpent: -sellValue,
            assetAcquired: -sellValue / p.price,
            deviation,
            type: "SELL",
          });

          continue; // Skip the buy operation below
        } else {
          fiatToSpend = 0;
        }
      }
    }

    const acquired = fiatToSpend / p.price;

    if (fiatToSpend > 0) {
      totalFiat += fiatToSpend;
      totalAsset += acquired;

      operations.push({
        timestamp: p.timestamp,
        price: p.price,
        fiatSpent: fiatToSpend,
        assetAcquired: acquired,
        deviation,
        type: operationType,
      });
    }
  }

  const lastPrice = sim[sim.length - 1]?.price || 0;
  const portfolioValue = totalAsset * lastPrice;
  const profit = portfolioValue - totalFiat;
  const profitPercent = totalFiat > 0 ? (profit / totalFiat) * 100 : 0;

  return {
    profitPercent,
    totalFiat,
    totalAsset,
    finalValue: portfolioValue,
    operations,
  };
}

// Optimization function
export interface OptimizationParams {
  prices: PricePoint[];
  period: Period;
  buyIntervalsMs: number[];
  lookBacksMs: number[];
  dipMultipliers: number[];
  riseMultipliers: number[];
  dipThresholdPercents: number[];
  dipExtraMultiples: number[];
  allowSellings: boolean[];
  sellMaximumPortfolioPercents: number[];
}

export interface OptimizationResult {
  params: SimulationParams;
  result: SimulationResult;
}

export function optimizeParameters(
  config: OptimizationParams
): OptimizationResult[] {
  const results: OptimizationResult[] = [];

  for (const buyIntervalMs of config.buyIntervalsMs) {
    for (const lookBackMs of config.lookBacksMs) {
      for (const dipMultiplier of config.dipMultipliers) {
        for (const riseMultiplier of config.riseMultipliers) {
          for (const dipThresholdPercent of config.dipThresholdPercents) {
            for (const dipExtraMultiple of config.dipExtraMultiples) {
              for (const allowSelling of config.allowSellings) {
                for (const sellMaximumPortfolioPercent of config.sellMaximumPortfolioPercents) {
                  const params: SimulationParams = {
                    dataset: "optimization",
                    period: config.period,
                    baseBuyAmount: 100,
                    buyIntervalMs,
                    lookBackMs,
                    dipMultiplier,
                    riseMultiplier,
                    dipThresholdPercent,
                    dipExtraMultiple,
                    allowSelling,
                    sellMaximumPortfolioPercent,
                  };

                  const result = runSimulation(config.prices, params);
                  results.push({ params, result });
                }
              }
            }
          }
        }
      }
    }
  }

  // Sort by profit percentage (descending)
  return results.sort(
    (a, b) => b.result.profitPercent - a.result.profitPercent
  );
}
