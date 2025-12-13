import { Dataset, PricePoint } from "@/types/simulation";

// Import existing BTC data
import { data as btcData } from "./data/btc-daily/data";

export function createDatasetFromBTC(): Dataset {
  const data: PricePoint[] = btcData.map((point) => ({
    timestamp: point.timestamp,
    price: point.price,
  }));

  return {
    id: "btc-daily",
    name: "Bitcoin (BTC) - Daily",
    data,
    metadata: {
      pointCount: data.length,
      startDate: data[0]?.timestamp || 0,
      endDate: data[data.length - 1]?.timestamp || 0,
      frequency: "daily",
    },
  };
}

export function parseCSVToDataset(
  csvContent: string,
  name: string
): Dataset | null {
  try {
    const lines = csvContent.split("\n").filter((line) => line.trim());
    const data: PricePoint[] = [];

    // Skip header if exists
    const startIndex = lines[0]?.toLowerCase().includes("timestamp") ? 1 : 0;

    for (let i = startIndex; i < lines.length; i++) {
      const [timestampStr, priceStr] = lines[i].split(",").map((s) => s.trim());

      const timestamp = parseInt(timestampStr) || Date.parse(timestampStr);
      const price = parseFloat(priceStr);

      if (!isNaN(timestamp) && !isNaN(price)) {
        data.push({ timestamp, price });
      }
    }

    if (data.length === 0) {
      return null;
    }

    // Sort by timestamp
    data.sort((a, b) => a.timestamp - b.timestamp);

    return {
      id: `custom-${Date.now()}`,
      name,
      data,
      metadata: {
        pointCount: data.length,
        startDate: data[0].timestamp,
        endDate: data[data.length - 1].timestamp,
        frequency: "daily", // Assume daily for now
      },
    };
  } catch (error) {
    console.error("Error parsing CSV:", error);
    return null;
  }
}

export function parseJSONToDataset(
  jsonContent: string,
  name: string
): Dataset | null {
  try {
    const parsed = JSON.parse(jsonContent);

    // Expect array of PricePoint objects
    if (!Array.isArray(parsed)) {
      return null;
    }

    const data: PricePoint[] = parsed
      .map((item) => ({
        timestamp: item.timestamp,
        price: item.price,
      }))
      .filter((item) => !isNaN(item.timestamp) && !isNaN(item.price));

    if (data.length === 0) {
      return null;
    }

    // Sort by timestamp
    data.sort((a, b) => a.timestamp - b.timestamp);

    return {
      id: `custom-${Date.now()}`,
      name,
      data,
      metadata: {
        pointCount: data.length,
        startDate: data[0].timestamp,
        endDate: data[data.length - 1].timestamp,
        frequency: "daily",
      },
    };
  } catch (error) {
    console.error("Error parsing JSON:", error);
    return null;
  }
}

export function exportDatasetToCSV(dataset: Dataset): string {
  const header = "timestamp,price\n";
  const rows = dataset.data
    .map((point) => `${point.timestamp},${point.price}`)
    .join("\n");

  return header + rows;
}

export function exportDatasetToJSON(dataset: Dataset): string {
  return JSON.stringify(dataset.data, null, 2);
}
