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
  AreaChart,
  Area,
} from "recharts";

interface ProcessorData {
  time: string;
  totalProcessorTime: number;
  totalIdleTime: number;
  totalPrivilegedTime: number;
  totalUserTime: number;
  totalInterruptTime: number;
}

export default function ProcessorChart() {
  const [data, setData] = useState<ProcessorData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCSV() {
      try {
        const response = await fetch("/Processor.csv");
        const text = await response.text();
        const lines = text.split("\n");

        const parsedData: ProcessorData[] = [];
        for (let i = 1; i < lines.length; i++) {
          if (!lines[i].trim()) continue;

          const matches = lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
          if (!matches || matches.length < 100) continue;

          const timestamp = matches[0].replace(/"/g, "");

          // Column indexes for _Total metrics
          const idleTime = parseFloat(matches[53]?.replace(/"/g, "") || "0");
          const processorTime = parseFloat(
            matches[93]?.replace(/"/g, "") || "0"
          );
          const privilegedTime = parseFloat(
            matches[80]?.replace(/"/g, "") || "0"
          );
          const userTime = parseFloat(matches[106]?.replace(/"/g, "") || "0");
          const interruptTime = parseFloat(
            matches[66]?.replace(/"/g, "") || "0"
          );

          if (isNaN(processorTime) || isNaN(idleTime)) continue;

          const timeOnly = timestamp.split(" ")[1]?.split(".")[0] || timestamp;

          parsedData.push({
            time: timeOnly,
            totalProcessorTime: parseFloat(processorTime.toFixed(2)),
            totalIdleTime: parseFloat(idleTime.toFixed(2)),
            totalPrivilegedTime: parseFloat(privilegedTime.toFixed(2)),
            totalUserTime: parseFloat(userTime.toFixed(2)),
            totalInterruptTime: parseFloat(interruptTime.toFixed(2)),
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
          Loading processor data...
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

  const avgCPU = (
    data.reduce((sum, d) => sum + d.totalProcessorTime, 0) / data.length
  ).toFixed(2);
  const peakCPU = Math.max(...data.map((d) => d.totalProcessorTime)).toFixed(2);
  const avgIdle = (
    data.reduce((sum, d) => sum + d.totalIdleTime, 0) / data.length
  ).toFixed(2);

  return (
    <div className="w-full space-y-8">
      {/* CPU Usage */}
      <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          CPU Usage (%)
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorCPU" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#EF4444" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#EF4444" stopOpacity={0.1} />
              </linearGradient>
            </defs>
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
              domain={[0, 100]}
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
            <Area
              type="monotone"
              dataKey="totalProcessorTime"
              stroke="#EF4444"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorCPU)"
              name="CPU Usage"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* CPU Time Distribution */}
      <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          CPU Time Distribution (%)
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
              domain={[0, 100]}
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
              dataKey="totalUserTime"
              stroke="#3B82F6"
              strokeWidth={2}
              name="User Time"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="totalPrivilegedTime"
              stroke="#F59E0B"
              strokeWidth={2}
              name="Privileged Time"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="totalInterruptTime"
              stroke="#8B5CF6"
              strokeWidth={2}
              name="Interrupt Time"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="totalIdleTime"
              stroke="#10B981"
              strokeWidth={2}
              name="Idle Time"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Avg CPU Usage
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {avgCPU}%
          </p>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Peak CPU Usage
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {peakCPU}%
          </p>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Avg Idle Time
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {avgIdle}%
          </p>
        </div>
      </div>
    </div>
  );
}
