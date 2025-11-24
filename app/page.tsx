"use client";

import { useState } from "react";
import MemoryChart from "./components/MemoryChart";
import NetworkChart from "./components/NetworkChart";
import ProcessorChart from "./components/ProcessorChart";

export default function Home() {
  const [activeTab, setActiveTab] = useState<
    "memory" | "network" | "processor"
  >("memory");

  return (
    <div className="min-h-screen bg-zinc-50 font-sans dark:bg-black">
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            System Performance Monitor
          </h1>
          <p className="mt-2 text-lg text-zinc-600 dark:text-zinc-400">
            Windows Performance Monitor - Real-time System Analysis
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-8 border-b border-zinc-200 dark:border-zinc-800">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            <button
              onClick={() => setActiveTab("memory")}
              className={`${
                activeTab === "memory"
                  ? "border-blue-500 text-blue-600 dark:text-blue-400"
                  : "border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300"
              } whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium transition-colors`}
            >
              💾 Memory
            </button>
            <button
              onClick={() => setActiveTab("network")}
              className={`${
                activeTab === "network"
                  ? "border-blue-500 text-blue-600 dark:text-blue-400"
                  : "border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300"
              } whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium transition-colors`}
            >
              🌐 Network
            </button>
            <button
              onClick={() => setActiveTab("processor")}
              className={`${
                activeTab === "processor"
                  ? "border-blue-500 text-blue-600 dark:text-blue-400"
                  : "border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300"
              } whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium transition-colors`}
            >
              ⚙️ Processor
            </button>
          </nav>
        </div>

        {/* Content */}
        <div>
          {activeTab === "memory" && <MemoryChart />}
          {activeTab === "network" && <NetworkChart />}
          {activeTab === "processor" && <ProcessorChart />}
        </div>
      </main>
    </div>
  );
}
