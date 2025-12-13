"use client";

import { useState, useEffect } from "react";
import { useSimulationStore } from "@/store/simulation";
import { runSimulation } from "@/lib/simulation-engine";
import {
  exportSimulationToCSV,
  exportSimulationToJSON,
  downloadFile,
  generateFilename,
} from "@/lib/export";
import { PresetManager } from "@/components/features/preset-manager";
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
import { SimulationParams } from "@/types/simulation";

const INTERVAL_OPTIONS = [
  { value: String(60 * 60 * 1000), label: "1 Hour" },
  { value: String(24 * 60 * 60 * 1000), label: "1 Day" },
  { value: String(7 * 24 * 60 * 60 * 1000), label: "7 Days" },
  { value: String(30 * 24 * 60 * 60 * 1000), label: "30 Days" },
  { value: String(60 * 24 * 60 * 60 * 1000), label: "60 Days" },
];

export default function SimulationPage() {
  const {
    datasets,
    currentParams,
    updateParams,
    currentResult,
    setResult,
    isRunning,
    setIsRunning,
  } = useSimulationStore();

  const [localParams, setLocalParams] =
    useState<Partial<SimulationParams>>(currentParams);

  useEffect(() => {
    setLocalParams(currentParams);
  }, [currentParams]);

  const handleParamChange = (key: keyof SimulationParams, value: any) => {
    setLocalParams((prev) => ({ ...prev, [key]: value }));
  };

  const handleRunSimulation = async () => {
    const selectedDataset = datasets.find((d) => d.id === localParams.dataset);
    if (!selectedDataset || !localParams.period) {
      alert("Please select a dataset and period");
      return;
    }

    setIsRunning(true);
    updateParams(localParams);

    try {
      // Run simulation in a worker or with a timeout to avoid blocking
      const result = runSimulation(
        selectedDataset.data,
        localParams as SimulationParams
      );
      setResult(result);
    } catch (error) {
      console.error("Simulation error:", error);
      alert("Error running simulation");
    } finally {
      setIsRunning(false);
    }
  };

  const handleExportCSV = () => {
    if (!currentResult || !localParams) return;

    const csv = exportSimulationToCSV(
      currentResult,
      localParams as SimulationParams
    );
    const filename = generateFilename("simulation_results", "csv");
    downloadFile(csv, filename, "text/csv");
  };

  const handleExportJSON = () => {
    if (!currentResult || !localParams) return;

    const json = exportSimulationToJSON(
      currentResult,
      localParams as SimulationParams
    );
    const filename = generateFilename("simulation_results", "json");
    downloadFile(json, filename, "application/json");
  };

  const handleApplyPreset = (parameters: any) => {
    setLocalParams((prev) => ({ ...prev, ...parameters }));
  };

  const selectedDataset = datasets.find((d) => d.id === localParams.dataset);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Run Simulation</h1>

        <div className="space-y-8">
          {/* Presets Section */}
          <PresetManager
            onApplyPreset={handleApplyPreset}
            currentParams={localParams}
          />

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Parameters Form */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Simulation Parameters</CardTitle>
                  <CardDescription>
                    Configure your DCA strategy parameters
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Dataset Selection */}
                  <div className="space-y-2">
                    <Label htmlFor="dataset">Dataset</Label>
                    <Select
                      value={localParams.dataset}
                      onValueChange={(value) =>
                        handleParamChange("dataset", value)
                      }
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

                  {/* Period Selection */}
                  {selectedDataset && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="startDate">Start Date</Label>
                        <Input
                          id="startDate"
                          type="date"
                          value={
                            localParams.period?.start
                              ? new Date(localParams.period.start)
                                  .toISOString()
                                  .split("T")[0]
                              : ""
                          }
                          onChange={(e) => {
                            const startTimestamp = new Date(
                              e.target.value
                            ).getTime();
                            handleParamChange("period", {
                              start: startTimestamp,
                              end:
                                localParams.period?.end ||
                                selectedDataset.metadata.endDate,
                            });
                          }}
                          min={
                            new Date(selectedDataset.metadata.startDate)
                              .toISOString()
                              .split("T")[0]
                          }
                          max={
                            new Date(selectedDataset.metadata.endDate)
                              .toISOString()
                              .split("T")[0]
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="endDate">End Date</Label>
                        <Input
                          id="endDate"
                          type="date"
                          value={
                            localParams.period?.end
                              ? new Date(localParams.period.end)
                                  .toISOString()
                                  .split("T")[0]
                              : ""
                          }
                          onChange={(e) => {
                            const endTimestamp = new Date(
                              e.target.value
                            ).getTime();
                            handleParamChange("period", {
                              start:
                                localParams.period?.start ||
                                selectedDataset.metadata.startDate,
                              end: endTimestamp,
                            });
                          }}
                          min={
                            new Date(selectedDataset.metadata.startDate)
                              .toISOString()
                              .split("T")[0]
                          }
                          max={
                            new Date(selectedDataset.metadata.endDate)
                              .toISOString()
                              .split("T")[0]
                          }
                        />
                      </div>
                    </div>
                  )}

                  {/* Base Parameters */}
                  <div className="space-y-2">
                    <Label htmlFor="baseBuyAmount">Base Buy Amount ($)</Label>
                    <Input
                      id="baseBuyAmount"
                      type="number"
                      value={localParams.baseBuyAmount || 100}
                      onChange={(e) =>
                        handleParamChange(
                          "baseBuyAmount",
                          Number(e.target.value)
                        )
                      }
                      min="1"
                      step="1"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="buyInterval">Buy Interval</Label>
                    <Select
                      value={String(
                        localParams.buyIntervalMs || INTERVAL_OPTIONS[3].value
                      )}
                      onValueChange={(value) =>
                        handleParamChange("buyIntervalMs", Number(value))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {INTERVAL_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lookBack">Look Back Period</Label>
                    <Select
                      value={String(
                        localParams.lookBackMs || INTERVAL_OPTIONS[3].value
                      )}
                      onValueChange={(value) =>
                        handleParamChange("lookBackMs", Number(value))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {INTERVAL_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* DIP Strategy */}
              <Card>
                <CardHeader>
                  <CardTitle>DIP Strategy</CardTitle>
                  <CardDescription>Buy more when price drops</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="dipMultiplier">DIP Multiplier</Label>
                    <Input
                      id="dipMultiplier"
                      type="number"
                      value={localParams.dipMultiplier || 2}
                      onChange={(e) =>
                        handleParamChange(
                          "dipMultiplier",
                          Number(e.target.value)
                        )
                      }
                      min="0"
                      step="0.1"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dipThreshold">DIP Threshold (%)</Label>
                    <Input
                      id="dipThreshold"
                      type="number"
                      value={localParams.dipThresholdPercent || 20}
                      onChange={(e) =>
                        handleParamChange(
                          "dipThresholdPercent",
                          Number(e.target.value)
                        )
                      }
                      min="0"
                      step="1"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dipExtra">DIP Extra Multiple</Label>
                    <Input
                      id="dipExtra"
                      type="number"
                      value={localParams.dipExtraMultiple || 20}
                      onChange={(e) =>
                        handleParamChange(
                          "dipExtraMultiple",
                          Number(e.target.value)
                        )
                      }
                      min="0"
                      step="0.1"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Rise Strategy */}
              <Card>
                <CardHeader>
                  <CardTitle>Rise Strategy</CardTitle>
                  <CardDescription>
                    Buy less or sell when price rises
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="riseMultiplier">Rise Multiplier</Label>
                    <Input
                      id="riseMultiplier"
                      type="number"
                      value={localParams.riseMultiplier || 2}
                      onChange={(e) =>
                        handleParamChange(
                          "riseMultiplier",
                          Number(e.target.value)
                        )
                      }
                      min="0"
                      step="0.1"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="allowSelling">
                      <input
                        id="allowSelling"
                        type="checkbox"
                        checked={localParams.allowSelling || false}
                        onChange={(e) =>
                          handleParamChange("allowSelling", e.target.checked)
                        }
                        className="mr-2"
                      />
                      Allow Selling
                    </Label>
                  </div>

                  {localParams.allowSelling && (
                    <div className="space-y-2">
                      <Label htmlFor="sellMaxPercent">
                        Max Portfolio % to Sell
                      </Label>
                      <Input
                        id="sellMaxPercent"
                        type="number"
                        value={localParams.sellMaximumPortfolioPercent || 1}
                        onChange={(e) =>
                          handleParamChange(
                            "sellMaximumPortfolioPercent",
                            Number(e.target.value)
                          )
                        }
                        min="0"
                        max="1"
                        step="0.1"
                      />
                    </div>
                  )}
                </CardContent>
              </Card>

              <Button
                onClick={handleRunSimulation}
                disabled={
                  isRunning || !localParams.dataset || !localParams.period
                }
                className="w-full"
              >
                {isRunning ? "Running Simulation..." : "Run Simulation"}
              </Button>
            </div>

            {/* Results */}
            <div className="space-y-6">
              {currentResult && (
                <>
                  <Card>
                    <CardHeader>
                      <div className="flex justify-between items-center">
                        <CardTitle>Simulation Results</CardTitle>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleExportCSV}
                          >
                            Export CSV
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleExportJSON}
                          >
                            Export JSON
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium">
                            Total Fiat Spent
                          </p>
                          <p className="text-2xl font-bold">
                            ${currentResult.totalFiat.toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium">Total Asset</p>
                          <p className="text-2xl font-bold">
                            {currentResult.totalAsset.toFixed(6)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium">Final Value</p>
                          <p className="text-2xl font-bold">
                            ${currentResult.finalValue.toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium">Profit %</p>
                          <p
                            className={`text-2xl font-bold ${
                              currentResult.profitPercent >= 0
                                ? "text-green-600"
                                : "text-red-600"
                            }`}
                          >
                            {currentResult.profitPercent.toFixed(2)}%
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>
                        Operations ({currentResult.operations.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="max-h-96 overflow-y-auto">
                        <div className="space-y-2">
                          {currentResult.operations
                            .slice(-10)
                            .map((op, index) => (
                              <div
                                key={index}
                                className="flex justify-between items-center p-2 border rounded text-sm"
                              >
                                <div>
                                  <span
                                    className={`inline-block w-2 h-2 rounded mr-2 ${
                                      op.type === "DIP_BUY"
                                        ? "bg-green-500"
                                        : op.type === "RISE_BUY"
                                        ? "bg-blue-500"
                                        : op.type === "SELL"
                                        ? "bg-red-500"
                                        : "bg-gray-500"
                                    }`}
                                  ></span>
                                  {op.type}
                                </div>
                                <div className="text-right">
                                  <div>${op.price.toFixed(2)}</div>
                                  <div className="text-xs text-muted-foreground">
                                    {new Date(
                                      op.timestamp
                                    ).toLocaleDateString()}
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div>
                                    ${Math.abs(op.fiatSpent).toFixed(2)}
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    {Math.abs(op.assetAcquired).toFixed(6)}
                                  </div>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}

              {!currentResult && !isRunning && (
                <Card>
                  <CardContent className="py-8 text-center">
                    <p className="text-muted-foreground">
                      Configure parameters and run simulation to see results
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
