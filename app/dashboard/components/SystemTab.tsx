import React from "react";
import { AlertCircle, Server, Terminal, HardDrive, Cpu, Hourglass } from "lucide-react";

interface SystemProps {
  data: {
    os: {
      platform: string;
      release: string;
      arch: string;
      hostname: string;
      uptime: number;
      totalMemoryBytes: number;
      usedMemoryBytes: number;
      freeMemoryBytes: number;
      memoryUsagePercent: number;
      cpuModel: string;
      cpuCores: number;
      loadAverage: number[];
    };
    process: {
      pid: number;
      nodeVersion: string;
      uptime: number;
      memoryUsage: {
        rss: number;
        heapTotal: number;
        heapUsed: number;
        external: number;
        arrayBuffers: number;
      };
    };
  } | null;
  loading: boolean;
}

export default function SystemTab({ data, loading }: SystemProps) {
  if (loading && !data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-200 border-t-emerald-500"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-600">
        <AlertCircle className="mx-auto mb-2" size={32} />
        <h3 className="font-semibold">Failed to load system diagnostics</h3>
      </div>
    );
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatSeconds = (seconds: number) => {
    const days = Math.floor(seconds / (3600 * 24));
    const hours = Math.floor((seconds % (3600 * 24)) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    const parts = [];
    if (days > 0) parts.push(`${days} days`);
    if (hours > 0) parts.push(`${hours} hours`);
    if (minutes > 0) parts.push(`${minutes} minutes`);
    parts.push(`${secs} seconds`);
    return parts.join(", ");
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 text-zinc-700">
      
      {/* OS & Hardware Specifications */}
      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm space-y-6">
        <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
          <Server size={18} className="text-blue-500" />
          Operating System & Server Specifications
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-zinc-50 p-3.5 border border-zinc-200/60 shadow-sm">
            <span className="text-[10px] text-zinc-400 block uppercase font-bold">Host Platform</span>
            <span className="text-sm font-bold text-zinc-800 mt-1 block">{data.os.platform} ({data.os.arch})</span>
            <span className="text-[10px] text-zinc-400 block mt-0.5 font-medium">Kernel Release: {data.os.release}</span>
          </div>
          <div className="rounded-lg bg-zinc-50 p-3.5 border border-zinc-200/60 shadow-sm">
            <span className="text-[10px] text-zinc-400 block uppercase font-bold">Hostname</span>
            <span className="text-sm font-bold text-zinc-800 mt-1 block truncate" title={data.os.hostname}>
              {data.os.hostname}
            </span>
          </div>
        </div>

        {/* CPU parameters */}
        <div className="rounded-lg bg-zinc-50 p-4 border border-zinc-200/60 shadow-sm space-y-3">
          <span className="text-[10px] text-zinc-400 block uppercase font-bold flex items-center gap-1">
            <Cpu size={12} /> CPU Info
          </span>
          <div className="text-xs space-y-1 text-zinc-650">
            <p className="text-zinc-600"><span className="text-zinc-400 font-bold">Model Name:</span> {data.os.cpuModel}</p>
            <p className="text-zinc-600"><span className="text-zinc-400 font-bold">CPU Core Layout:</span> {data.os.cpuCores} cores (Logical threads)</p>
            <div className="flex gap-4 pt-1 text-zinc-400 font-medium">
              <span>Load 1m: <code className="text-zinc-600 font-bold">{data.os.loadAverage[0].toFixed(2)}</code></span>
              <span>Load 5m: <code className="text-zinc-600 font-bold">{data.os.loadAverage[1].toFixed(2)}</code></span>
              <span>Load 15m: <code className="text-zinc-600 font-bold">{data.os.loadAverage[2].toFixed(2)}</code></span>
            </div>
          </div>
        </div>

        {/* OS Host Memory */}
        <div className="rounded-lg bg-zinc-50 p-4 border border-zinc-200/60 shadow-sm space-y-3">
          <span className="text-[10px] text-zinc-400 block uppercase font-bold flex items-center gap-1">
            <HardDrive size={12} /> Memory allocation (RAM)
          </span>
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-500 font-medium">Memory Allocation Index</span>
              <span className="text-zinc-800 font-bold">{data.os.memoryUsagePercent}% used</span>
            </div>
            <div className="h-2 w-full rounded-full bg-zinc-200/80 overflow-hidden">
              <div className="h-full bg-blue-500" style={{ width: `${data.os.memoryUsagePercent}%` }}></div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[10px] pt-1 text-center font-bold text-zinc-400">
              <div>
                <span className="block text-zinc-450 uppercase font-bold text-[9px] text-zinc-500">Total RAM</span>
                <span className="text-zinc-700">{formatBytes(data.os.totalMemoryBytes)}</span>
              </div>
              <div>
                <span className="block text-zinc-450 uppercase font-bold text-[9px] text-zinc-500">Used RAM</span>
                <span className="text-zinc-700">{formatBytes(data.os.usedMemoryBytes)}</span>
              </div>
              <div>
                <span className="block text-zinc-450 uppercase font-bold text-[9px] text-zinc-500">Free RAM</span>
                <span className="text-emerald-600">{formatBytes(data.os.freeMemoryBytes)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="text-[10px] text-zinc-500 flex items-center gap-1.5 font-mono bg-zinc-50 px-3 py-2 rounded border border-zinc-200/40">
          <Hourglass size={12} />
          <span>Server OS Uptime: {formatSeconds(data.os.uptime)}</span>
        </div>

      </div>

      {/* Node.js Process Diagnostics */}
      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm space-y-6">
        <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
          <Terminal size={18} className="text-emerald-500" />
          Node.js Process Performance Details
        </h3>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-lg bg-zinc-50 p-3.5 border border-zinc-200/60 shadow-sm">
            <span className="text-[10px] text-zinc-400 block uppercase font-bold">Process ID (PID)</span>
            <span className="text-sm font-bold text-zinc-800 mt-1 block font-mono">{data.process.pid}</span>
          </div>
          <div className="rounded-lg bg-zinc-50 p-3.5 border border-zinc-200/60 shadow-sm">
            <span className="text-[10px] text-zinc-400 block uppercase font-bold">Node.js Engine</span>
            <span className="text-sm font-bold text-zinc-800 mt-1 block font-mono">{data.process.nodeVersion}</span>
          </div>
        </div>

        {/* Node Process Memory heap breakdown */}
        <div className="rounded-lg bg-zinc-50 p-4 border border-zinc-200/60 shadow-sm space-y-3">
          <span className="text-[10px] text-zinc-400 block uppercase font-bold">V8 Engine RAM Distribution</span>
          
          <div className="space-y-3 text-xs text-zinc-650">
            {/* RSS */}
            <div className="flex items-center justify-between border-b border-zinc-200/80 pb-1.5">
              <div>
                <span className="font-bold text-zinc-700">RSS (Resident Set Size)</span>
                <p className="text-[10px] text-zinc-400 font-medium">Total process memory footprints allocation</p>
              </div>
              <span className="font-mono text-zinc-800 font-bold">{formatBytes(data.process.memoryUsage.rss)}</span>
            </div>

            {/* Heap Total */}
            <div className="flex items-center justify-between border-b border-zinc-200/80 pb-1.5">
              <div>
                <span className="font-bold text-zinc-700">Heap Total</span>
                <p className="text-[10px] text-zinc-400 font-medium">Allocated memory by V8 engine</p>
              </div>
              <span className="font-mono text-zinc-800 font-bold">{formatBytes(data.process.memoryUsage.heapTotal)}</span>
            </div>

            {/* Heap Used */}
            <div className="flex items-center justify-between border-b border-zinc-200/80 pb-1.5">
              <div>
                <span className="font-bold text-zinc-700">Heap Used</span>
                <p className="text-[10px] text-zinc-400 font-medium">Used memory occupied by objects/closures</p>
              </div>
              <span className="font-mono text-emerald-600 font-bold">{formatBytes(data.process.memoryUsage.heapUsed)}</span>
            </div>

            {/* External / buffers */}
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-zinc-700">External Buffers</span>
                <p className="text-[10px] text-zinc-400 font-medium">C++ objects memory bound to JS engines</p>
              </div>
              <span className="font-mono text-zinc-800 font-bold">{formatBytes(data.process.memoryUsage.external)}</span>
            </div>
          </div>
        </div>

        <div className="text-[10px] text-zinc-500 flex items-center gap-1.5 font-mono bg-zinc-50 px-3 py-2 rounded border border-zinc-200/40">
          <Hourglass size={12} />
          <span>Active Application Process Uptime: {formatSeconds(data.process.uptime)}</span>
        </div>

      </div>

    </div>
  );
}
