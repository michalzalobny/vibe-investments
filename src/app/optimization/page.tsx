"use client";

import { useState } from "react";
import { useSimulationStore } from "@/store/simulation";
import {
  optimizeParameters,
  OptimizationResult,
} from "@/lib/simulation-engine";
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
import { oneMonth } from "@/lib/constants/time-constants";
import { getDefaultPeriod } from "@/lib/constants/default-period";

export default function OptimizationPage() {
  const { datasets, updateParams } = useSimulationStore();

  const [selectedDataset, setSelectedDataset] = useState<string>("");
  const [period, setPeriod] = useState<{ start: number; end: number } | null>(
    getDefaultPeriod()
  );
  const [optimizationParams, setOptimizationParams] = useState({
    buyIntervalsMs: [oneMonth()],
    lookBacksMs: [oneMonth()],
    dipMultipliers: [1, 2, 4],
    riseMultipliers: [0, 2, 4],
    dipThresholdPercents: [10, 20, 30],
    dipExtraMultiples: [2, 4, 8],
    allowSellings: [false, true],
    sellMaximumPortfolioPercents: [0.3, 0.5, 1.0],
  });

  const [isOptimizing, setIsOptimizing] = useState(false);
  const [results, setResults] = useState<OptimizationResult[]>([]);

  const dataset = datasets.find((d) => d.id === selectedDataset);

  const handleOptimization = async () => {
    if (!dataset || !period) {
      alert("Please select dataset and period");
      return;
    }

    setIsOptimizing(true);

    try {
      const optimizationResults = optimizeParameters({
        prices: dataset.data,
        period,
        ...optimizationParams,
      });

      setResults(optimizationResults.slice(0, 20)); // Top 20 results
    } catch (error) {
      console.error("Optimization error:", error);
      alert("Error during optimization");
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleUseParams = (params: any) => {
    updateParams({
      dataset: selectedDataset,
      period: period!,
      ...params,
    });
    alert("Parameters applied to simulation");
  };

  const totalCombinations = Object.values(optimizationParams).reduce(
    (total, arr) => total * arr.length,
    1
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Parameter Optimization</h1>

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
                <CardTitle>Parameter Ranges</CardTitle>
                <CardDescription>
                  Define ranges for optimization
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>DIP Multipliers</Label>
                  <Input
                    value={optimizationParams.dipMultipliers.join(", ")}
                    onChange={(e) => {
                      const values = e.target.value
                        .split(",")
                        .map((v) => Number(v.trim()))
                        .filter((v) => !isNaN(v));
                      setOptimizationParams((prev) => ({
                        ...prev,
                        dipMultipliers: values,
                      }));
                    }}
                    placeholder="1, 2, 4"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Rise Multipliers</Label>
                  <Input
                    value={optimizationParams.riseMultipliers.join(", ")}
                    onChange={(e) => {
                      const values = e.target.value
                        .split(",")
                        .map((v) => Number(v.trim()))
                        .filter((v) => !isNaN(v));
                      setOptimizationParams((prev) => ({
                        ...prev,
                        riseMultipliers: values,
                      }));
                    }}
                    placeholder="0, 2, 4"
                  />
                </div>

                <div className="space-y-2">
                  <Label>DIP Threshold %</Label>
                  <Input
                    value={optimizationParams.dipThresholdPercents.join(", ")}
                    onChange={(e) => {
                      const values = e.target.value
                        .split(",")
                        .map((v) => Number(v.trim()))
                        .filter((v) => !isNaN(v));
                      setOptimizationParams((prev) => ({
                        ...prev,
                        dipThresholdPercents: values,
                      }));
                    }}
                    placeholder="10, 20, 30"
                  />
                </div>

                <div className="space-y-2">
                  <Label>DIP Extra Multiple</Label>
                  <Input
                    value={optimizationParams.dipExtraMultiples.join(", ")}
                    onChange={(e) => {
                      const values = e.target.value
                        .split(",")
                        .map((v) => Number(v.trim()))
                        .filter((v) => !isNaN(v));
                      setOptimizationParams((prev) => ({
                        ...prev,
                        dipExtraMultiples: values,
                      }));
                    }}
                    placeholder="2, 4, 8"
                  />
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <div className="text-sm text-muted-foreground">
                Total combinations: {totalCombinations.toLocaleString()}
              </div>

              <Button
                onClick={handleOptimization}
                disabled={isOptimizing || !dataset || !period}
                className="w-full"
              >
                {isOptimizing ? "Optimizing..." : "Start Optimization"}
              </Button>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-2">
            {results.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Optimization Results</CardTitle>
                  <CardDescription>
                    Top performing parameter combinations
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {results.map((result, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-semibold">Rank #{index + 1}</h4>
                            <p
                              className={`text-lg font-bold ${
                                result.result.profitPercent >= 0
                                  ? "text-green-600"
                                  : "text-red-600"
                              }`}
                            >
                              {result.result.profitPercent.toFixed(2)}% profit
                            </p>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => handleUseParams(result.params)}
                          >
                            Use Parameters
                          </Button>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="font-medium">DIP Mult:</span>{" "}
                            {result.params.dipMultiplier}
                          </div>
                          <div>
                            <span className="font-medium">Rise Mult:</span>{" "}
                            {result.params.riseMultiplier}
                          </div>
                          <div>
                            <span className="font-medium">DIP Thresh:</span>{" "}
                            {result.params.dipThresholdPercent}%
                          </div>
                          <div>
                            <span className="font-medium">DIP Extra:</span>{" "}
                            {result.params.dipExtraMultiple}
                          </div>
                          <div>
                            <span className="font-medium">Selling:</span>{" "}
                            {result.params.allowSelling ? "Yes" : "No"}
                          </div>
                          <div>
                            <span className="font-medium">Final Value:</span> $
                            {result.result.finalValue.toFixed(0)}
                          </div>
                          <div>
                            <span className="font-medium">Total Fiat:</span> $
                            {result.result.totalFiat.toFixed(0)}
                          </div>
                          <div>
                            <span className="font-medium">Operations:</span>{" "}
                            {result.result.operations.length}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {results.length === 0 && !isOptimizing && (
              <Card>
                <CardContent className="py-8 text-center">
                  <p className="text-muted-foreground">
                    Configure parameters and run optimization to see results
                  </p>
                </CardContent>
              </Card>
            )}

            {isOptimizing && (
              <Card>
                <CardContent className="py-8 text-center">
                  <div className="space-y-2">
                    <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
                    <p className="text-muted-foreground">
                      Running optimization...
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Testing {totalCombinations.toLocaleString()} combinations
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
