"use client";

import { useSimulationStore } from "@/store/simulation";
import { useTheme } from "@/components/providers/theme-provider";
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
import { useState } from "react";
import { oneMonth } from "@/lib/constants/time-constants";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { currentParams, updateParams } = useSimulationStore();

  const [defaultParams, setDefaultParams] = useState({
    baseBuyAmount: currentParams.baseBuyAmount || 100,
    buyIntervalMs: currentParams.buyIntervalMs || oneMonth(),
    lookBackMs: currentParams.lookBackMs || oneMonth(),
    dipMultiplier: currentParams.dipMultiplier || 2,
    riseMultiplier: currentParams.riseMultiplier || 2,
    dipThresholdPercent: currentParams.dipThresholdPercent || 20,
    dipExtraMultiple: currentParams.dipExtraMultiple || 20,
    allowSelling: currentParams.allowSelling || false,
    sellMaximumPortfolioPercent: currentParams.sellMaximumPortfolioPercent || 1,
  });

  const handleSaveDefaults = () => {
    updateParams(defaultParams);
    alert("Default parameters saved successfully!");
  };

  const handleResetDefaults = () => {
    const resetParams = {
      baseBuyAmount: 100,
      buyIntervalMs: oneMonth(),
      lookBackMs: oneMonth(),
      dipMultiplier: 2,
      riseMultiplier: 2,
      dipThresholdPercent: 20,
      dipExtraMultiple: 20,
      allowSelling: false,
      sellMaximumPortfolioPercent: 1,
    };
    setDefaultParams(resetParams);
    updateParams(resetParams);
    alert("Default parameters reset successfully!");
  };

  const handleExportSettings = () => {
    const settings = {
      theme,
      defaultParameters: defaultParams,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(settings, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `vibe-chart-settings-${
      new Date().toISOString().split("T")[0]
    }.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportSettings = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const settings = JSON.parse(e.target?.result as string);

        if (settings.theme) setTheme(settings.theme);
        if (settings.defaultParameters) {
          setDefaultParams(settings.defaultParameters);
          updateParams(settings.defaultParameters);
        }

        alert("Settings imported successfully!");
      } catch (error) {
        alert("Error importing settings. Please check the file format.");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Settings</h1>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Appearance Settings */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Appearance</CardTitle>
                <CardDescription>
                  Customize the look and feel of the application
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Theme</Label>
                  <div className="flex gap-2">
                    <Button
                      variant={theme === "light" ? "default" : "outline"}
                      onClick={() => setTheme("light")}
                      className="flex-1"
                    >
                      Light
                    </Button>
                    <Button
                      variant={theme === "dark" ? "default" : "outline"}
                      onClick={() => setTheme("dark")}
                      className="flex-1"
                    >
                      Dark
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Data Management</CardTitle>
                <CardDescription>
                  Import and export your settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  variant="outline"
                  onClick={handleExportSettings}
                  className="w-full"
                >
                  Export Settings
                </Button>

                <div>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportSettings}
                    className="hidden"
                    id="import-settings"
                  />
                  <Button
                    variant="outline"
                    onClick={() =>
                      document.getElementById("import-settings")?.click()
                    }
                    className="w-full"
                  >
                    Import Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Default Parameters */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Default Simulation Parameters</CardTitle>
                <CardDescription>
                  Set default values for new simulations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Base Buy Amount ($)</Label>
                  <Input
                    type="number"
                    value={defaultParams.baseBuyAmount}
                    onChange={(e) =>
                      setDefaultParams((prev) => ({
                        ...prev,
                        baseBuyAmount: Number(e.target.value),
                      }))
                    }
                    min="1"
                  />
                </div>

                <div className="space-y-2">
                  <Label>DIP Multiplier</Label>
                  <Input
                    type="number"
                    value={defaultParams.dipMultiplier}
                    onChange={(e) =>
                      setDefaultParams((prev) => ({
                        ...prev,
                        dipMultiplier: Number(e.target.value),
                      }))
                    }
                    min="0"
                    step="0.1"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Rise Multiplier</Label>
                  <Input
                    type="number"
                    value={defaultParams.riseMultiplier}
                    onChange={(e) =>
                      setDefaultParams((prev) => ({
                        ...prev,
                        riseMultiplier: Number(e.target.value),
                      }))
                    }
                    min="0"
                    step="0.1"
                  />
                </div>

                <div className="space-y-2">
                  <Label>DIP Threshold Percent</Label>
                  <Input
                    type="number"
                    value={defaultParams.dipThresholdPercent}
                    onChange={(e) =>
                      setDefaultParams((prev) => ({
                        ...prev,
                        dipThresholdPercent: Number(e.target.value),
                      }))
                    }
                    min="0"
                    max="100"
                  />
                </div>

                <div className="space-y-2">
                  <Label>DIP Extra Multiple</Label>
                  <Input
                    type="number"
                    value={defaultParams.dipExtraMultiple}
                    onChange={(e) =>
                      setDefaultParams((prev) => ({
                        ...prev,
                        dipExtraMultiple: Number(e.target.value),
                      }))
                    }
                    min="0"
                    step="0.1"
                  />
                </div>

                <div className="space-y-2">
                  <Label>
                    <input
                      type="checkbox"
                      checked={defaultParams.allowSelling}
                      onChange={(e) =>
                        setDefaultParams((prev) => ({
                          ...prev,
                          allowSelling: e.target.checked,
                        }))
                      }
                      className="mr-2"
                    />
                    Allow Selling by Default
                  </Label>
                </div>

                {defaultParams.allowSelling && (
                  <div className="space-y-2">
                    <Label>Max Portfolio % to Sell</Label>
                    <Input
                      type="number"
                      value={defaultParams.sellMaximumPortfolioPercent}
                      onChange={(e) =>
                        setDefaultParams((prev) => ({
                          ...prev,
                          sellMaximumPortfolioPercent: Number(e.target.value),
                        }))
                      }
                      min="0"
                      max="1"
                      step="0.1"
                    />
                  </div>
                )}

                <div className="flex gap-2 pt-4">
                  <Button onClick={handleSaveDefaults} className="flex-1">
                    Save Defaults
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleResetDefaults}
                    className="flex-1"
                  >
                    Reset to Factory
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Application Info */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>About Vibe Investments</CardTitle>
            <CardDescription>
              DCA Strategy Simulator Application
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="font-medium">Version</p>
                <p className="text-muted-foreground">1.0.0</p>
              </div>
              <div>
                <p className="font-medium">Built with</p>
                <p className="text-muted-foreground">
                  Next.js, TypeScript, Tailwind CSS
                </p>
              </div>
              <div>
                <p className="font-medium">Chart Library</p>
                <p className="text-muted-foreground">Recharts</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
