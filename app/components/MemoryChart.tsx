"use client";

import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface MemoryData {
  time: string;
  percentUsed: number;
  availableGB: number;
  committedGB: number;
}

export default function MemoryChart() {
  const [data, setData] = useState<MemoryData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCSV() {
      try {
        const response = await fetch("/Memory.csv");
        const text = await response.text();
        const lines = text.split("\n");

        // Skip header row and parse data
        const parsedData: MemoryData[] = [];
        for (let i = 1; i < lines.length; i++) {
          if (!lines[i].trim()) continue;

          // Parse CSV line (handling quoted fields)
          const matches = lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
          if (!matches || matches.length < 10) continue;

          const timestamp = matches[0].replace(/"/g, "");
          const percentUsed = parseFloat(matches[1].replace(/"/g, ""));
          const availableBytes = parseFloat(matches[2].replace(/"/g, ""));
          const committedBytes = parseFloat(matches[9].replace(/"/g, ""));

          if (
            isNaN(percentUsed) ||
            isNaN(availableBytes) ||
            isNaN(committedBytes)
          )
            continue;

          // Extract time only (HH:MM:SS)
          const timeOnly = timestamp.split(" ")[1]?.split(".")[0] || timestamp;

          parsedData.push({
            time: timeOnly,
            percentUsed: parseFloat(percentUsed.toFixed(2)),
            availableGB: parseFloat((availableBytes / 1024 ** 3).toFixed(2)),
            committedGB: parseFloat((committedBytes / 1024 ** 3).toFixed(2)),
          });
        }

        setData(parsedData);
        setLoading(false);
      } catch (error) {
        console.error("Error loading CSV:", error);
        setLoading(false);
      }
    }

    loadCSV();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-zinc-600 dark:text-zinc-400">
          Loading memory data...
        </p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-zinc-600 dark:text-zinc-400">No data available</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-8">
      {/* Memory Usage Percentage */}
      <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Memory Usage (% Committed Bytes)
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis
              dataKey="time"
              stroke="#9CA3AF"
              tick={{ fontSize: 12 }}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke="#9CA3AF"
              tick={{ fontSize: 12 }}
              domain={[50, 70]}
              label={{ value: "%", angle: -90, position: "insideLeft" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1F2937",
                border: "1px solid #374151",
                borderRadius: "8px",
                color: "#F9FAFB",
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="percentUsed"
              stroke="#3B82F6"
              strokeWidth={2}
              name="% Used"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Available vs Committed Memory */}
      <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Available vs Committed Memory (GB)
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis
              dataKey="time"
              stroke="#9CA3AF"
              tick={{ fontSize: 12 }}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke="#9CA3AF"
              tick={{ fontSize: 12 }}
              label={{ value: "GB", angle: -90, position: "insideLeft" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1F2937",
                border: "1px solid #374151",
                borderRadius: "8px",
                color: "#F9FAFB",
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="availableGB"
              stroke="#10B981"
              strokeWidth={2}
              name="Available Memory"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="committedGB"
              stroke="#EF4444"
              strokeWidth={2}
              name="Committed Memory"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Avg Memory Usage
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {(
              data.reduce((sum, d) => sum + d.percentUsed, 0) / data.length
            ).toFixed(2)}
            %
          </p>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Peak Memory Usage
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {Math.max(...data.map((d) => d.percentUsed)).toFixed(2)}%
          </p>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Min Available Memory
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {Math.min(...data.map((d) => d.availableGB)).toFixed(2)} GB
          </p>
        </div>
      </div>
    </div>
  );
}
