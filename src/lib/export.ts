import { SimulationResult, SimulationParams } from '@/types/simulation';

export function exportSimulationToCSV(result: SimulationResult, params: SimulationParams): string {
  const headers = [
    'timestamp',
    'date',
    'price',
    'fiat_spent',
    'asset_acquired',
    'deviation_percent',
    'operation_type'
  ].join(',');

  const rows = result.operations.map(op => [
    op.timestamp,
    new Date(op.timestamp).toISOString(),
    op.price,
    op.fiatSpent,
    op.assetAcquired,
    (op.deviation * 100).toFixed(4),
    op.type
  ].join(','));

  // Add summary at the bottom
  const summary = [
    '',
    '--- SUMMARY ---',
    `Total Fiat Spent,${result.totalFiat.toFixed(2)}`,
    `Total Asset,${result.totalAsset.toFixed(6)}`,
    `Final Portfolio Value,${result.finalValue.toFixed(2)}`,
    `Profit Percentage,${result.profitPercent.toFixed(2)}%`,
    `Number of Operations,${result.operations.length}`,
    '',
    '--- PARAMETERS ---',
    `Dataset,${params.dataset}`,
    `Base Buy Amount,${params.baseBuyAmount}`,
    `Buy Interval (ms),${params.buyIntervalMs}`,
    `Look Back Period (ms),${params.lookBackMs}`,
    `DIP Multiplier,${params.dipMultiplier}`,
    `Rise Multiplier,${params.riseMultiplier}`,
    `DIP Threshold Percent,${params.dipThresholdPercent}`,
    `DIP Extra Multiple,${params.dipExtraMultiple}`,
    `Allow Selling,${params.allowSelling}`,
    `Sell Maximum Portfolio Percent,${params.sellMaximumPortfolioPercent}`,
  ];

  return [headers, ...rows, ...summary].join('\n');
}

export function exportSimulationToJSON(result: SimulationResult, params: SimulationParams): string {
  const exportData = {
    summary: {
      totalFiat: result.totalFiat,
      totalAsset: result.totalAsset,
      finalValue: result.finalValue,
      profitPercent: result.profitPercent,
      operationCount: result.operations.length,
    },
    parameters: params,
    operations: result.operations.map(op => ({
      timestamp: op.timestamp,
      date: new Date(op.timestamp).toISOString(),
      price: op.price,
      fiatSpent: op.fiatSpent,
      assetAcquired: op.assetAcquired,
      deviationPercent: op.deviation * 100,
      type: op.type,
    })),
    metadata: {
      exportedAt: new Date().toISOString(),
      exportVersion: '1.0.0',
    },
  };

  return JSON.stringify(exportData, null, 2);
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  
  URL.revokeObjectURL(url);
}

export function generateFilename(prefix: string, extension: string): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  return `${prefix}_${timestamp}.${extension}`;
}