'use client';

import { useState, useEffect } from 'react';
import { usePresetStore } from '@/store/presets';
import { useSimulationStore } from '@/store/simulation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StrategyPreset, PresetTemplate } from '@/types/preset';

interface PresetManagerProps {
  onApplyPreset?: (parameters: any) => void;
  currentParams?: any;
}

export function PresetManager({ onApplyPreset, currentParams }: PresetManagerProps) {
  const { presets, templates, addPreset, removePreset, initializeTemplates } = usePresetStore();
  const { updateParams } = useSimulationStore();
  
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');
  const [newPresetDescription, setNewPresetDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    initializeTemplates();
  }, [initializeTemplates]);

  const handleCreatePreset = () => {
    if (!newPresetName.trim() || !currentParams) return;

    addPreset({
      name: newPresetName.trim(),
      description: newPresetDescription.trim() || undefined,
      parameters: {
        baseBuyAmount: currentParams.baseBuyAmount,
        buyIntervalMs: currentParams.buyIntervalMs,
        lookBackMs: currentParams.lookBackMs,
        dipMultiplier: currentParams.dipMultiplier,
        riseMultiplier: currentParams.riseMultiplier,
        dipThresholdPercent: currentParams.dipThresholdPercent,
        dipExtraMultiple: currentParams.dipExtraMultiple,
        allowSelling: currentParams.allowSelling,
        sellMaximumPortfolioPercent: currentParams.sellMaximumPortfolioPercent,
      },
    });

    setNewPresetName('');
    setNewPresetDescription('');
    setShowCreateForm(false);
  };

  const handleApplyTemplate = (template: PresetTemplate) => {
    if (onApplyPreset) {
      onApplyPreset(template.parameters);
    } else {
      updateParams(template.parameters);
    }
  };

  const handleApplyPreset = (preset: StrategyPreset) => {
    if (onApplyPreset) {
      onApplyPreset(preset.parameters);
    } else {
      updateParams(preset.parameters);
    }
  };

  const handleExportPresets = () => {
    const data = JSON.stringify(presets, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `strategy-presets-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportPresets = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedPresets: StrategyPreset[] = JSON.parse(e.target?.result as string);
        importedPresets.forEach(preset => {
          addPreset({
            name: `${preset.name} (imported)`,
            description: preset.description,
            parameters: preset.parameters,
            tags: preset.tags,
          });
        });
        alert(`Imported ${importedPresets.length} presets successfully`);
      } catch (error) {
        alert('Error importing presets. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  const filteredTemplates = selectedCategory === 'all' 
    ? templates 
    : templates.filter(t => t.category === selectedCategory);

  return (
    <div className="space-y-6">
      {/* Built-in Templates */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Strategy Templates</CardTitle>
              <CardDescription>Pre-configured strategies for different risk profiles</CardDescription>
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="conservative">Conservative</SelectItem>
                <SelectItem value="balanced">Balanced</SelectItem>
                <SelectItem value="aggressive">Aggressive</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {filteredTemplates.map((template) => (
              <div key={template.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-semibold">{template.name}</h4>
                    <p className="text-sm text-muted-foreground capitalize">
                      {template.category} • {template.isBuiltIn ? 'Built-in' : 'Custom'}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleApplyTemplate(template)}
                  >
                    Apply
                  </Button>
                </div>
                <p className="text-sm mb-3">{template.description}</p>
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                  <span>DIP: {template.parameters.dipMultiplier}x</span>
                  <span>Rise: {template.parameters.riseMultiplier}x</span>
                  <span>Threshold: {template.parameters.dipThresholdPercent}%</span>
                  <span>Selling: {template.parameters.allowSelling ? 'Yes' : 'No'}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Custom Presets */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Custom Presets</CardTitle>
              <CardDescription>Your saved strategy configurations</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCreateForm(!showCreateForm)}
                disabled={!currentParams}
              >
                {showCreateForm ? 'Cancel' : 'Save Current'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportPresets}
                disabled={presets.length === 0}
              >
                Export
              </Button>
              <div>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportPresets}
                  className="hidden"
                  id="import-presets"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => document.getElementById('import-presets')?.click()}
                >
                  Import
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {showCreateForm && (
            <div className="mb-6 p-4 border rounded-lg bg-muted/50">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Preset Name</Label>
                  <Input
                    value={newPresetName}
                    onChange={(e) => setNewPresetName(e.target.value)}
                    placeholder="e.g., My Conservative Strategy"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description (optional)</Label>
                  <Input
                    value={newPresetDescription}
                    onChange={(e) => setNewPresetDescription(e.target.value)}
                    placeholder="Brief description of the strategy"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleCreatePreset}
                    disabled={!newPresetName.trim()}
                  >
                    Save Preset
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowCreateForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}

          {presets.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {presets.map((preset) => (
                <div key={preset.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-semibold">{preset.name}</h4>
                      <p className="text-xs text-muted-foreground">
                        Created {new Date(preset.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        onClick={() => handleApplyPreset(preset)}
                      >
                        Apply
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => removePreset(preset.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                  {preset.description && (
                    <p className="text-sm mb-3">{preset.description}</p>
                  )}
                  <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                    <span>DIP: {preset.parameters.dipMultiplier}x</span>
                    <span>Rise: {preset.parameters.riseMultiplier}x</span>
                    <span>Threshold: {preset.parameters.dipThresholdPercent}%</span>
                    <span>Selling: {preset.parameters.allowSelling ? 'Yes' : 'No'}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No custom presets saved yet. Configure your strategy and save it as a preset.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}