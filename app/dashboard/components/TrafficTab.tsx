import React, { useState } from "react";
import { AlertCircle, Clock, Trash2, BarChart3 } from "lucide-react";

interface TrafficProps {
  data: {
    aggregated: {
      totalRequests: number;
      statusCodes: Record<string, any>;
      methods: Record<string, number>;
      endpoints: Record<string, { count: number; errorCount: number; avgLatency: number }>;
      hourlyTrends: number[];
      latency: {
        min: number;
        max: number;
        avg: number;
        p50: number;
        p90: number;
        p95: number;
        p99: number;
      };
    };
    recentLogs: Array<{
      timestamp: string;
      method: string;
      path: string;
      statusCode: number;
      latencyMs: number;
      ip: string;
      userAgent: string;
    }>;
  } | null;
  loading: boolean;
  onClearTraffic: () => Promise<void>;
}

export default function TrafficTab({ data, loading, onClearTraffic }: TrafficProps) {
  const [clearing, setClearing] = useState(false);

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
        <h3 className="font-semibold">Failed to load traffic metrics</h3>
      </div>
    );
  }

  const handleClear = async () => {
    if (confirm("Are you sure you want to clear all recorded traffic metrics? This cannot be undone.")) {
      setClearing(true);
      await onClearTraffic();
      setClearing(false);
    }
  };

  // Custom SVG graph generation based on hourly trends
  const hourlyTrends = data.aggregated.hourlyTrends || Array(24).fill(0);
  const maxTrend = Math.max(...hourlyTrends, 5);
  
  // Create SVG points
  const svgWidth = 600;
  const svgHeight = 150;
  const points = hourlyTrends
    .map((val, idx) => {
      const x = (idx / 23) * svgWidth;
      const y = svgHeight - (val / maxTrend) * (svgHeight - 20) - 10;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="space-y-6">
      
      {/* Top action block */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-zinc-900">Traffic Analysis</h3>
          <p className="text-xs text-zinc-500">Real-time HTTP traffic monitoring and API latency distribution</p>
        </div>
        <button
          onClick={handleClear}
          disabled={clearing}
          className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 active:scale-[0.98] disabled:opacity-50"
        >
          <Trash2 size={14} />
          {clearing ? "Clearing..." : "Clear Traffic Logs"}
        </button>
      </div>

      {/* Hourly Trend Line Chart */}
      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex justify-between mb-4">
          <span className="text-sm font-semibold text-zinc-800">Hourly Request Volume (Last 24 Hours)</span>
          <span className="text-xs text-zinc-400 font-medium">Max Peak: {maxTrend} req/hr</span>
        </div>
        
        {/* SVG Chart Wrapper */}
        <div className="relative h-[160px] w-full">
          <svg className="h-full w-full" viewBox={`0 0 ${svgWidth} ${svgHeight}`} preserveAspectRatio="none">
            <defs>
              <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
              </linearGradient>
            </defs>
            
            {/* Grid Lines */}
            <line x1="0" y1={svgHeight - 10} x2={svgWidth} y2={svgHeight - 10} stroke="#f1f5f9" strokeWidth="1" />
            <line x1="0" y1={svgHeight / 2} x2={svgWidth} y2={svgHeight / 2} stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4" />
            
            {/* Gradient Area under curve */}
            {points && (
              <polygon
                points={`0,${svgHeight - 10} ${points} ${svgWidth},${svgHeight - 10}`}
                fill="url(#chartGrad)"
              />
            )}
            
            {/* Trend line */}
            {points && (
              <polyline
                fill="none"
                stroke="#10b981"
                strokeWidth="2"
                points={points}
              />
            )}
            
            {/* Plot Circles */}
            {hourlyTrends.map((val, idx) => {
              const x = (idx / 23) * svgWidth;
              const y = svgHeight - (val / maxTrend) * (svgHeight - 20) - 10;
              return (
                <circle
                  key={idx}
                  cx={x}
                  cy={y}
                  r="3.5"
                  className="fill-emerald-500 stroke-white stroke-2 cursor-pointer hover:r-5 transition-all"
                >
                  <title>{`${val} requests at hour ${idx}:00`}</title>
                </circle>
              );
            })}
          </svg>
        </div>

        {/* X-Axis labels */}
        <div className="flex justify-between text-[10px] text-zinc-400 mt-2 font-mono px-1">
          <span>00:00</span>
          <span>04:00</span>
          <span>08:00</span>
          <span>12:00</span>
          <span>16:00</span>
          <span>20:00</span>
          <span>23:00</span>
        </div>
      </div>

      {/* Latency Percentiles & Methods */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        
        {/* Latency Percentiles */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h4 className="text-sm font-semibold text-zinc-800 mb-4 flex items-center gap-1.5">
            <Clock size={16} className="text-amber-500" />
            Latency Percentiles & Distribution
          </h4>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg bg-zinc-50 p-3 border border-zinc-100">
              <span className="text-zinc-500">Min Latency</span>
              <p className="text-lg font-bold text-zinc-800 mt-1">{data.aggregated.latency.min} ms</p>
            </div>
            <div className="rounded-lg bg-zinc-50 p-3 border border-zinc-100">
              <span className="text-zinc-500">Max Latency</span>
              <p className="text-lg font-bold text-zinc-800 mt-1">{data.aggregated.latency.max} ms</p>
            </div>
            <div className="rounded-lg bg-zinc-50 p-3 border border-zinc-100">
              <span className="text-zinc-500">Median (p50)</span>
              <p className="text-lg font-bold text-zinc-800 mt-1">{data.aggregated.latency.p50} ms</p>
            </div>
            <div className="rounded-lg bg-zinc-50 p-3 border border-zinc-100">
              <span className="text-zinc-500">p99 (High Spikes)</span>
              <p className="text-lg font-bold text-red-500 mt-1">{data.aggregated.latency.p99} ms</p>
            </div>
          </div>
        </div>

        {/* HTTP Methods & Status codes Summary */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h4 className="text-sm font-semibold text-zinc-800 mb-4 flex items-center gap-1.5">
            <BarChart3 size={16} className="text-blue-500" />
            Response Codes & HTTP Methods
          </h4>
          
          <div className="space-y-4">
            
            {/* Status code badges grid */}
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 block mb-2">Response status groups</span>
              <div className="flex gap-2">
                {Object.entries(data.aggregated.statusCodes || {})
                  .filter(([code]) => code !== "details")
                  .map(([code, count]) => (
                    <div key={code} className="flex-1 rounded-lg bg-zinc-50 p-2.5 text-center border border-zinc-100">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        code.startsWith("2") ? "bg-emerald-100 text-emerald-700" :
                        code.startsWith("3") ? "bg-blue-100 text-blue-700" :
                        code.startsWith("4") ? "bg-amber-100 text-amber-700" :
                        "bg-red-100 text-red-700"
                      }`}>
                        {code}
                      </span>
                      <p className="text-sm font-bold text-zinc-800 mt-1.5">{count as React.ReactNode}</p>
                    </div>
                  ))}
              </div>
            </div>

            {/* Methods bar list */}
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 block mb-2">HTTP Methods load</span>
              <div className="space-y-2 text-xs">
                {Object.entries(data.aggregated.methods || {}).map(([method, val]) => {
                  const percent = data.aggregated.totalRequests > 0 ? (val / data.aggregated.totalRequests) * 100 : 0;
                  return (
                    <div key={method} className="flex items-center gap-3">
                      <span className="w-10 font-bold font-mono text-zinc-500">{method}</span>
                      <div className="h-2 flex-1 rounded-full bg-zinc-100 overflow-hidden">
                        <div className="h-full bg-blue-500" style={{ width: `${percent}%` }}></div>
                      </div>
                      <span className="w-8 text-right font-semibold text-zinc-800">{val}</span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Endpoints Hit Frequency Table */}
      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm overflow-hidden">
        <h4 className="text-sm font-semibold text-zinc-800 mb-4">Route Path Hit Rankings</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-600">
            <thead className="border-b border-zinc-100 bg-zinc-50 text-zinc-500">
              <tr>
                <th className="py-2.5 px-4 font-semibold uppercase">Endpoint Path</th>
                <th className="py-2.5 px-4 text-center font-semibold uppercase">Hits</th>
                <th className="py-2.5 px-4 text-center font-semibold uppercase">Errors</th>
                <th className="py-2.5 px-4 text-right font-semibold uppercase">Avg Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {Object.entries(data.aggregated.endpoints || {}).length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-zinc-400">No route hit data recorded yet.</td>
                </tr>
              ) : (
                Object.entries(data.aggregated.endpoints)
                  .sort((a, b) => b[1].count - a[1].count)
                  .slice(0, 10)
                  .map(([path, stats], index) => (
                    <tr key={index} className="hover:bg-zinc-50/50">
                      <td className="py-3 px-4 font-mono font-medium text-zinc-800">{path}</td>
                      <td className="py-3 px-4 text-center font-semibold text-zinc-950">{stats.count}</td>
                      <td className="py-3 px-4 text-center font-semibold text-red-500">{stats.errorCount}</td>
                      <td className="py-3 px-4 text-right font-medium text-amber-600">{stats.avgLatency} ms</td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Request Logs */}
      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm overflow-hidden">
        <h4 className="text-sm font-semibold text-zinc-800 mb-4 flex items-center justify-between">
          <span>Live Requests Log (Last 100)</span>
          <span className="text-[10px] text-zinc-400 font-mono font-medium">Real-time update feed</span>
        </h4>
        <div className="overflow-x-auto max-h-[350px] overflow-y-auto">
          <table className="w-full text-left text-xs text-zinc-600 font-mono">
            <thead className="sticky top-0 z-10 border-b border-zinc-200 bg-zinc-50 text-zinc-500">
              <tr>
                <th className="py-2 px-4 uppercase font-sans">Time</th>
                <th className="py-2 px-4 uppercase font-sans">Method</th>
                <th className="py-2 px-4 uppercase font-sans">Path</th>
                <th className="py-2 px-4 text-center uppercase font-sans">Code</th>
                <th className="py-2 px-4 text-right uppercase font-sans">Latency</th>
                <th className="py-2 px-4 uppercase font-sans">Client IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {data.recentLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-zinc-400 font-sans">Waiting for request logs...</td>
                </tr>
              ) : (
                data.recentLogs.map((log, index) => {
                  const code = log.statusCode;
                  const codeColor = 
                    code >= 200 && code < 300 ? "text-emerald-700 bg-emerald-50" :
                    code >= 300 && code < 400 ? "text-blue-700 bg-blue-50" :
                    code >= 400 && code < 500 ? "text-amber-700 bg-amber-50" :
                    "text-red-700 bg-red-50";
                  
                  const formattedTime = new Date(log.timestamp).toLocaleTimeString();

                  return (
                    <tr key={index} className="hover:bg-zinc-50/50">
                      <td className="py-2.5 px-4 text-zinc-400">{formattedTime}</td>
                      <td className="py-2.5 px-4 font-bold text-zinc-700">{log.method}</td>
                      <td className="py-2.5 px-4 text-zinc-800 max-w-[200px] truncate" title={log.path}>{log.path}</td>
                      <td className="py-2.5 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${codeColor}`}>{code}</span>
                      </td>
                      <td className="py-2.5 px-4 text-right font-semibold text-amber-600">{log.latencyMs} ms</td>
                      <td className="py-2.5 px-4 text-zinc-400 text-[10px]">{log.ip}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
