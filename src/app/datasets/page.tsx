'use client';

import { useState, useEffect } from 'react';
import { useSimulationStore } from '@/store/simulation';
import { createDatasetFromBTC, parseCSVToDataset, parseJSONToDataset, exportDatasetToCSV } from '@/lib/datasets';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dataset } from '@/types/simulation';

export default function DatasetsPage() {
  const { datasets, addDataset, removeDataset, setDatasets } = useSimulationStore();
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    // Initialize with BTC data if no datasets exist
    if (datasets.length === 0) {
      const btcDataset = createDatasetFromBTC();
      setDatasets([btcDataset]);
    }
  }, [datasets.length, setDatasets]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadFile(file);
    setUploading(true);

    try {
      const content = await file.text();
      const fileName = file.name.replace(/\.[^/.]+$/, "");
      
      let dataset: Dataset | null = null;
      
      if (file.name.toLowerCase().endsWith('.csv')) {
        dataset = parseCSVToDataset(content, fileName);
      } else if (file.name.toLowerCase().endsWith('.json')) {
        dataset = parseJSONToDataset(content, fileName);
      }

      if (dataset) {
        addDataset(dataset);
        setUploadFile(null);
        e.target.value = '';
      } else {
        alert('Failed to parse file. Please check the format.');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Error uploading file');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = (dataset: Dataset) => {
    const csvContent = exportDatasetToCSV(dataset);
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${dataset.name}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString();
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Dataset Manager</h1>
        
        {/* Upload Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Upload New Dataset</CardTitle>
            <CardDescription>
              Upload CSV (timestamp,price) or JSON (PricePoint[]) files to add custom datasets.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Input
                type="file"
                accept=".csv,.json"
                onChange={handleFileUpload}
                disabled={uploading}
              />
              {uploading && (
                <p className="text-sm text-muted-foreground">Uploading and processing...</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Datasets List */}
        <div className="space-y-4">
          {datasets.map((dataset) => (
            <Card key={dataset.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">{dataset.name}</CardTitle>
                    <CardDescription>
                      {dataset.metadata.pointCount.toLocaleString()} data points • {' '}
                      {formatDate(dataset.metadata.startDate)} to {' '}
                      {formatDate(dataset.metadata.endDate)} • {' '}
                      {dataset.metadata.frequency}
                    </CardDescription>
                  </div>
                  <div className="space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(dataset)}
                    >
                      Download CSV
                    </Button>
                    {dataset.id !== 'btc-daily' && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => removeDataset(dataset.id)}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="font-medium">Points</p>
                    <p className="text-muted-foreground">{dataset.metadata.pointCount.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="font-medium">Start</p>
                    <p className="text-muted-foreground">{formatDate(dataset.metadata.startDate)}</p>
                  </div>
                  <div>
                    <p className="font-medium">End</p>
                    <p className="text-muted-foreground">{formatDate(dataset.metadata.endDate)}</p>
                  </div>
                  <div>
                    <p className="font-medium">Frequency</p>
                    <p className="text-muted-foreground">{dataset.metadata.frequency}</p>
                  </div>
                </div>
                
                {/* Price range info */}
                <div className="mt-4 pt-4 border-t">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="font-medium">Min Price</p>
                      <p className="text-muted-foreground">
                        ${Math.min(...dataset.data.map(p => p.price)).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium">Max Price</p>
                      <p className="text-muted-foreground">
                        ${Math.max(...dataset.data.map(p => p.price)).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {datasets.length === 0 && (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">No datasets available. Upload a file to get started.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}