'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
} from 'recharts';
import { PricePoint, SimulationOperation } from '@/types/simulation';

interface PriceChartProps {
  data: PricePoint[];
  operations?: SimulationOperation[];
  title?: string;
}

export function PriceChart({ data, operations, title }: PriceChartProps) {
  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString();
  };

  const formatPrice = (price: number) => {
    return `$${price.toLocaleString()}`;
  };

  // Prepare chart data
  const chartData = data.map(point => ({
    timestamp: point.timestamp,
    price: point.price,
    date: formatTimestamp(point.timestamp),
  }));

  // Prepare operations data for scatter plot
  const operationsData = operations?.map(op => ({
    timestamp: op.timestamp,
    price: op.price,
    type: op.type,
    fiatSpent: Math.abs(op.fiatSpent),
    date: formatTimestamp(op.timestamp),
  })) || [];

  return (
    <div className="w-full h-96 p-4">
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="timestamp"
            domain={['dataMin', 'dataMax']}
            scale="time"
            type="number"
            tickFormatter={formatTimestamp}
          />
          <YAxis 
            tickFormatter={formatPrice}
            domain={['auto', 'auto']}
          />
          <Tooltip
            labelFormatter={(timestamp) => formatTimestamp(Number(timestamp))}
            formatter={(price: number) => [formatPrice(price), 'Price']}
          />
          <Line 
            type="monotone" 
            dataKey="price" 
            stroke="#2563eb" 
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>

      {operations && operations.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium mb-2">Operations</h4>
          <ResponsiveContainer width="100%" height={200}>
            <ScatterChart data={operationsData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="timestamp"
                domain={['dataMin', 'dataMax']}
                scale="time"
                type="number"
                tickFormatter={formatTimestamp}
              />
              <YAxis 
                tickFormatter={formatPrice}
                domain={['auto', 'auto']}
              />
              <Tooltip
                labelFormatter={(timestamp) => formatTimestamp(Number(timestamp))}
                formatter={(value: any, name: string, props: any) => {
                  if (name === 'price') return [formatPrice(Number(value)), 'Price'];
                  if (name === 'fiatSpent') return [`$${Number(value).toFixed(2)}`, 'Amount'];
                  return [value, name];
                }}
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length > 0) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-white p-3 border rounded shadow">
                        <p className="font-medium">{data.date}</p>
                        <p>Type: <span className="font-semibold">{data.type}</span></p>
                        <p>Price: <span className="font-semibold">{formatPrice(data.price)}</span></p>
                        <p>Amount: <span className="font-semibold">${data.fiatSpent.toFixed(2)}</span></p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Scatter
                dataKey="price"
                fill="#3b82f6"
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}