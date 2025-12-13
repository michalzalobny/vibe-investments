"use client";

import { useState } from "react";
import { useSimulationStore } from "@/store/simulation";
import { runSimulation } from "@/lib/simulation-engine";
import { PriceChart } from "@/components/features/price-chart";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SimulationParams, SimulationResult } from "@/types/simulation";
import { oneMonth } from "@/lib/constants/time-constants";
import { getDefaultPeriod } from "@/lib/constants/default-period";

interface ComparisonStrategy {
  id: string;
  name: string;
  params: SimulationParams;
  result?: SimulationResult;
  color: string;
}

const STRATEGY_COLORS = [
  "#2563eb",
  "#dc2626",
  "#16a34a",
  "#ca8a04",
  "#9333ea",
  "#c2410c",
];

export default function ComparePage() {
  const { datasets } = useSimulationStore();
  const [selectedDataset, setSelectedDataset] = useState<string>("");
  const [period, setPeriod] = useState<{ start: number; end: number } | null>(
    getDefaultPeriod()
  );
  const [strategies, setStrategies] = useState<ComparisonStrategy[]>([]);
  const [newStrategyName, setNewStrategyName] = useState("");
  const [isRunning, setIsRunning] = useState(false);

  const dataset = datasets.find((d) => d.id === selectedDataset);

  const addStrategy = () => {
    if (!newStrategyName.trim() || !dataset || !period) return;

    const newStrategy: ComparisonStrategy = {
      id: `strategy-${Date.now()}`,
      name: newStrategyName.trim(),
      color: STRATEGY_COLORS[strategies.length % STRATEGY_COLORS.length],
      params: {
        dataset: selectedDataset,
        period,
        baseBuyAmount: 100,
        buyIntervalMs: oneMonth(),
        lookBackMs: oneMonth(),
        dipMultiplier: 2,
        riseMultiplier: 2,
        dipThresholdPercent: 20,
        dipExtraMultiple: 20,
        allowSelling: false,
        sellMaximumPortfolioPercent: 1,
      },
    };

    setStrategies((prev) => [...prev, newStrategy]);
    setNewStrategyName("");
  };

  const updateStrategy = (
    strategyId: string,
    field: keyof SimulationParams,
    value: any
  ) => {
    setStrategies((prev) =>
      prev.map((strategy) =>
        strategy.id === strategyId
          ? { ...strategy, params: { ...strategy.params, [field]: value } }
          : strategy
      )
    );
  };

  const removeStrategy = (strategyId: string) => {
    setStrategies((prev) => prev.filter((s) => s.id !== strategyId));
  };

  const runAllSimulations = async () => {
    if (!dataset || strategies.length === 0) return;

    setIsRunning(true);

    try {
      const updatedStrategies = strategies.map((strategy) => {
        const result = runSimulation(dataset.data, strategy.params);
        return { ...strategy, result };
      });

      setStrategies(updatedStrategies);
    } catch (error) {
      console.error("Comparison error:", error);
      alert("Error running comparisons");
    } finally {
      setIsRunning(false);
    }
  };

  // Prepare chart data with all strategies
  const chartData =
    dataset?.data.filter((point) => {
      if (!period) return true;
      return point.timestamp >= period.start && point.timestamp <= period.end;
    }) || [];

  const allOperations = strategies
    .filter((s) => s.result)
    .flatMap((strategy) =>
      strategy.result!.operations.map((op) => ({
        ...op,
        strategy: strategy.name,
        color: strategy.color,
      }))
    );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Strategy Comparison</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Configuration */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Dataset & Period</CardTitle>
                <CardDescription>
                  Select data source and time range
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Dataset</Label>
                  <Select
                    value={selectedDataset}
                    onValueChange={setSelectedDataset}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select dataset" />
                    </SelectTrigger>
                    <SelectContent>
                      {datasets.map((dataset) => (
                        <SelectItem key={dataset.id} value={dataset.id}>
                          {dataset.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {dataset && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Start Date</Label>
                      <Input
                        type="date"
                        value={
                          period?.start
                            ? new Date(period.start).toISOString().split("T")[0]
                            : ""
                        }
                        onChange={(e) => {
                          const startTimestamp = new Date(
                            e.target.value
                          ).getTime();
                          setPeriod((prev) => ({
                            start: startTimestamp,
                            end: prev?.end || dataset.metadata.endDate,
                          }));
                        }}
                        min={
                          new Date(dataset.metadata.startDate)
                            .toISOString()
                            .split("T")[0]
                        }
                        max={
                          new Date(dataset.metadata.endDate)
                            .toISOString()
                            .split("T")[0]
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>End Date</Label>
                      <Input
                        type="date"
                        value={
                          period?.end
                            ? new Date(period.end).toISOString().split("T")[0]
                            : ""
                        }
                        onChange={(e) => {
                          const endTimestamp = new Date(
                            e.target.value
                          ).getTime();
                          setPeriod((prev) => ({
                            start: prev?.start || dataset.metadata.startDate,
                            end: endTimestamp,
                          }));
                        }}
                        min={
                          new Date(dataset.metadata.startDate)
                            .toISOString()
                            .split("T")[0]
                        }
                        max={
                          new Date(dataset.metadata.endDate)
                            .toISOString()
                            .split("T")[0]
                        }
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Add Strategy</CardTitle>
                <CardDescription>
                  Create new strategy to compare
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Strategy Name</Label>
                  <Input
                    value={newStrategyName}
                    onChange={(e) => setNewStrategyName(e.target.value)}
                    placeholder="e.g., Conservative DCA"
                  />
                </div>
                <Button
                  onClick={addStrategy}
                  disabled={!newStrategyName.trim() || !dataset || !period}
                  className="w-full"
                >
                  Add Strategy
                </Button>
              </CardContent>
            </Card>

            <Button
              onClick={runAllSimulations}
              disabled={isRunning || strategies.length === 0 || !dataset}
              className="w-full"
            >
              {isRunning
                ? "Running..."
                : `Compare ${strategies.length} Strategies`}
            </Button>
          </div>

          {/* Strategies and Results */}
          <div className="lg:col-span-2 space-y-6">
            {/* Strategy Configurations */}
            {strategies.map((strategy) => (
              <Card key={strategy.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: strategy.color }}
                      ></div>
                      <CardTitle className="text-lg">{strategy.name}</CardTitle>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => removeStrategy(strategy.id)}
                    >
                      Remove
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <Label className="text-xs">DIP Multiplier</Label>
                      <Input
                        type="number"
                        value={strategy.params.dipMultiplier}
                        onChange={(e) =>
                          updateStrategy(
                            strategy.id,
                            "dipMultiplier",
                            Number(e.target.value)
                          )
                        }
                        min="0"
                        step="0.1"
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Rise Multiplier</Label>
                      <Input
                        type="number"
                        value={strategy.params.riseMultiplier}
                        onChange={(e) =>
                          updateStrategy(
                            strategy.id,
                            "riseMultiplier",
                            Number(e.target.value)
                          )
                        }
                        min="0"
                        step="0.1"
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">DIP Threshold %</Label>
                      <Input
                        type="number"
                        value={strategy.params.dipThresholdPercent}
                        onChange={(e) =>
                          updateStrategy(
                            strategy.id,
                            "dipThresholdPercent",
                            Number(e.target.value)
                          )
                        }
                        min="0"
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>

                  {strategy.result && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="font-medium">Profit %</p>
                          <p
                            className={`text-lg font-bold ${
                              strategy.result.profitPercent >= 0
                                ? "text-green-600"
                                : "text-red-600"
                            }`}
                          >
                            {strategy.result.profitPercent.toFixed(2)}%
                          </p>
                        </div>
                        <div>
                          <p className="font-medium">Final Value</p>
                          <p className="text-sm">
                            ${strategy.result.finalValue.toFixed(0)}
                          </p>
                        </div>
                        <div>
                          <p className="font-medium">Total Fiat</p>
                          <p className="text-sm">
                            ${strategy.result.totalFiat.toFixed(0)}
                          </p>
                        </div>
                        <div>
                          <p className="font-medium">Operations</p>
                          <p className="text-sm">
                            {strategy.result.operations.length}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}

            {/* Results Comparison */}
            {strategies.some((s) => s.result) && (
              <Card>
                <CardHeader>
                  <CardTitle>Comparison Results</CardTitle>
                  <CardDescription>
                    Performance comparison across strategies
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">Strategy</th>
                          <th className="text-right p-2">Profit %</th>
                          <th className="text-right p-2">Final Value</th>
                          <th className="text-right p-2">Total Fiat</th>
                          <th className="text-right p-2">Operations</th>
                        </tr>
                      </thead>
                      <tbody>
                        {strategies
                          .filter((s) => s.result)
                          .sort(
                            (a, b) =>
                              (b.result?.profitPercent || 0) -
                              (a.result?.profitPercent || 0)
                          )
                          .map((strategy) => (
                            <tr key={strategy.id} className="border-b">
                              <td className="p-2">
                                <div className="flex items-center gap-2">
                                  <div
                                    className="w-3 h-3 rounded"
                                    style={{ backgroundColor: strategy.color }}
                                  ></div>
                                  {strategy.name}
                                </div>
                              </td>
                              <td
                                className={`p-2 text-right font-semibold ${
                                  (strategy.result?.profitPercent || 0) >= 0
                                    ? "text-green-600"
                                    : "text-red-600"
                                }`}
                              >
                                {strategy.result?.profitPercent.toFixed(2)}%
                              </td>
                              <td className="p-2 text-right">
                                ${strategy.result?.finalValue.toFixed(0)}
                              </td>
                              <td className="p-2 text-right">
                                ${strategy.result?.totalFiat.toFixed(0)}
                              </td>
                              <td className="p-2 text-right">
                                {strategy.result?.operations.length}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Chart */}
            {chartData.length > 0 && strategies.some((s) => s.result) && (
              <Card>
                <CardHeader>
                  <CardTitle>Price Chart with Operations</CardTitle>
                  <CardDescription>
                    All strategy operations overlaid on price data
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <PriceChart
                    data={chartData}
                    operations={allOperations as any}
                  />
                </CardContent>
              </Card>
            )}

            {strategies.length === 0 && (
              <Card>
                <CardContent className="py-8 text-center">
                  <p className="text-muted-foreground">
                    Add strategies to start comparison
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
