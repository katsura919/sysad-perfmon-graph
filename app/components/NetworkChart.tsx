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

interface NetworkData {
  time: string;
  bytesReceivedKB: number;
  bytesSentKB: number;
  totalKB: number;
  packetsReceived: number;
  packetsSent: number;
}

export default function NetworkChart() {
  const [data, setData] = useState<NetworkData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCSV() {
      try {
        const response = await fetch("/Network.csv");
        const text = await response.text();
        const lines = text.split("\n");

        const parsedData: NetworkData[] = [];
        for (let i = 1; i < lines.length; i++) {
          if (!lines[i].trim()) continue;

          const matches = lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
          if (!matches || matches.length < 18) continue;

          const timestamp = matches[0].replace(/"/g, "");
          const bytesReceived = parseFloat(matches[1].replace(/"/g, ""));
          const bytesSent = parseFloat(matches[2].replace(/"/g, ""));
          const bytesTotal = parseFloat(matches[3].replace(/"/g, ""));
          const packetsReceived = parseFloat(matches[14].replace(/"/g, ""));
          const packetsSent = parseFloat(matches[17].replace(/"/g, ""));

          if (isNaN(bytesReceived) || isNaN(bytesSent) || isNaN(bytesTotal))
            continue;

          const timeOnly = timestamp.split(" ")[1]?.split(".")[0] || timestamp;

          parsedData.push({
            time: timeOnly,
            bytesReceivedKB: parseFloat((bytesReceived / 1024).toFixed(2)),
            bytesSentKB: parseFloat((bytesSent / 1024).toFixed(2)),
            totalKB: parseFloat((bytesTotal / 1024).toFixed(2)),
            packetsReceived: parseFloat((packetsReceived || 0).toFixed(2)),
            packetsSent: parseFloat((packetsSent || 0).toFixed(2)),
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
          Loading network data...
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

  const avgReceived = (
    data.reduce((sum, d) => sum + d.bytesReceivedKB, 0) / data.length
  ).toFixed(2);
  const avgSent = (
    data.reduce((sum, d) => sum + d.bytesSentKB, 0) / data.length
  ).toFixed(2);
  const peakTraffic = Math.max(...data.map((d) => d.totalKB)).toFixed(2);

  return (
    <div className="w-full space-y-8">
      {/* Network Traffic */}
      <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Network Traffic (KB/sec)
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
              label={{ value: "KB/s", angle: -90, position: "insideLeft" }}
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
              dataKey="bytesReceivedKB"
              stroke="#10B981"
              strokeWidth={2}
              name="Received"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="bytesSentKB"
              stroke="#F59E0B"
              strokeWidth={2}
              name="Sent"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="totalKB"
              stroke="#3B82F6"
              strokeWidth={2}
              name="Total"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Packets */}
      <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Network Packets (packets/sec)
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
              label={{ value: "Packets/s", angle: -90, position: "insideLeft" }}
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
              dataKey="packetsReceived"
              stroke="#8B5CF6"
              strokeWidth={2}
              name="Packets Received"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="packetsSent"
              stroke="#EC4899"
              strokeWidth={2}
              name="Packets Sent"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Avg Received
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {avgReceived} KB/s
          </p>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Avg Sent</p>
          <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {avgSent} KB/s
          </p>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Peak Traffic
          </p>
          <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {peakTraffic} KB/s
          </p>
        </div>
      </div>
    </div>
  );
}
