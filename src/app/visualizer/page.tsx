"use client";

import { useState } from "react";
import { useSimulationStore } from "@/store/simulation";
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
import { getDefaultPeriod } from "@/lib/constants/default-period";

export default function VisualizerPage() {
  const { datasets } = useSimulationStore();
  const [selectedDataset, setSelectedDataset] = useState<string>("");
  const [period, setPeriod] = useState<{ start: number; end: number } | null>(
    getDefaultPeriod()
  );
  const [showMovingAverage, setShowMovingAverage] = useState(false);
  const [movingAverageDays, setMovingAverageDays] = useState(30);

  const dataset = datasets.find((d) => d.id === selectedDataset);

  // Filter data for selected period
  const filteredData =
    dataset?.data.filter((point) => {
      if (!period) return true;
      return point.timestamp >= period.start && point.timestamp <= period.end;
    }) || [];

  const exportChart = async (format: "png" | "svg") => {
    // Simple implementation - could be enhanced with html2canvas or similar
    alert(`Export to ${format.toUpperCase()} - Feature coming soon!`);
  };

  // calculateMovingAverage function removed since it's not used

  // chartData calculation removed since it's not used

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Data Visualizer</h1>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Controls */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Dataset Selection</CardTitle>
                <CardDescription>Choose data source and period</CardDescription>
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
                <CardTitle>Chart Options</CardTitle>
                <CardDescription>Customize visualization</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>
                    <input
                      type="checkbox"
                      checked={showMovingAverage}
                      onChange={(e) => setShowMovingAverage(e.target.checked)}
                      className="mr-2"
                    />
                    Show Moving Average
                  </Label>
                </div>

                {showMovingAverage && (
                  <div className="space-y-2">
                    <Label>MA Period (days)</Label>
                    <Input
                      type="number"
                      value={movingAverageDays}
                      onChange={(e) =>
                        setMovingAverageDays(Number(e.target.value))
                      }
                      min="1"
                      max="365"
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Export</CardTitle>
                <CardDescription>Download chart</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportChart("png")}
                  disabled={!dataset}
                  className="w-full"
                >
                  Export PNG
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportChart("svg")}
                  disabled={!dataset}
                  className="w-full"
                >
                  Export SVG
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Chart */}
          <div className="lg:col-span-3">
            {dataset && filteredData.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>{dataset.name} Price Chart</CardTitle>
                  <CardDescription>
                    {period
                      ? `${new Date(
                          period.start
                        ).toLocaleDateString()} - ${new Date(
                          period.end
                        ).toLocaleDateString()}`
                      : "Full dataset"}{" "}
                    • {filteredData.length.toLocaleString()} data points
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <PriceChart
                    data={filteredData}
                    title={
                      showMovingAverage
                        ? `Price with ${movingAverageDays}-day MA`
                        : "Price"
                    }
                  />

                  {filteredData.length > 0 && (
                    <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm font-medium">Min Price</p>
                        <p className="text-lg font-bold">
                          $
                          {Math.min(
                            ...filteredData.map((p) => p.price)
                          ).toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Max Price</p>
                        <p className="text-lg font-bold">
                          $
                          {Math.max(
                            ...filteredData.map((p) => p.price)
                          ).toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Start Price</p>
                        <p className="text-lg font-bold">
                          ${filteredData[0]?.price.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">End Price</p>
                        <p className="text-lg font-bold">
                          $
                          {filteredData[
                            filteredData.length - 1
                          ]?.price.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">
                    {!dataset
                      ? "Select a dataset to visualize the data"
                      : "No data available for the selected period"}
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
