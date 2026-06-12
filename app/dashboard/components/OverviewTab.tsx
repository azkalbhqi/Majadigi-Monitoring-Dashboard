import React from "react";
import { Activity, Clock, AlertTriangle, Users, Database, Globe, Cpu } from "lucide-react";

interface OverviewProps {
  data: {
    traffic: {
      totalRequests: number;
      errorRate: number;
      averageLatencyMs: number;
    };
    services: Array<{
      name: string;
      status: string;
      latencyMs: number;
    }>;
    system: {
      cpuLoadPercent: number;
      memoryUsagePercent: number;
      uptime: number;
    };
    database: {
      totalUsers: number;
      totalActivities: number;
    };
  } | null;
  loading: boolean;
}

export default function OverviewTab({ data, loading }: OverviewProps) {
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
        <AlertTriangle className="mx-auto mb-2" size={32} />
        <h3 className="font-semibold">Failed to load overview data</h3>
        <p className="text-sm text-zinc-500 mt-1">Please check if the backend service is running.</p>
      </div>
    );
  }

  const formatUptime = (seconds: number) => {
    const d = Math.floor(seconds / (3600*24));
    const h = Math.floor((seconds % (3600*24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    
    const parts = [];
    if (d > 0) parts.push(`${d}d`);
    if (h > 0) parts.push(`${h}h`);
    if (m > 0) parts.push(`${m}m`);
    parts.push(`${s}s`);
    return parts.join(" ");
  };

  return (
    <div className="space-y-6 text-zinc-700">
      
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        
        {/* Total Requests */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-zinc-500">Total Requests</span>
            <span className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <Activity size={20} />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-zinc-900">{data.traffic.totalRequests}</h3>
            <p className="text-xs text-zinc-400 mt-1">Captured requests since start</p>
          </div>
        </div>

        {/* Avg Latency */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-zinc-500">Avg Latency</span>
            <span className="rounded-lg bg-amber-50 p-2 text-amber-600">
              <Clock size={20} />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-zinc-900">{data.traffic.averageLatencyMs} ms</h3>
            <p className="text-xs text-zinc-400 mt-1">Average response duration</p>
          </div>
        </div>

        {/* Error Rate */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-zinc-500">Error Rate</span>
            <span className={`rounded-lg p-2 ${data.traffic.errorRate > 5 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
              <AlertTriangle size={20} />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-zinc-900">{data.traffic.errorRate}%</h3>
            <p className="text-xs text-zinc-400 mt-1">Status code 4xx & 5xx ratios</p>
          </div>
        </div>

        {/* Total Registered Users */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-zinc-500">Total DB Users</span>
            <span className="rounded-lg bg-purple-550 p-2 text-purple-600 bg-purple-50">
              <Users size={20} />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-zinc-900">{data.database.totalUsers}</h3>
            <p className="text-xs text-zinc-400 mt-1">Registered accounts in database</p>
          </div>
        </div>

      </div>

      {/* Services Health & System load */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        
        {/* Services Health Status Card */}
        <div className="lg:col-span-2 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-bold text-zinc-900 mb-4 flex items-center gap-2">
            <Globe size={18} className="text-emerald-500" />
            Integrasi Layanan & API Health Check
          </h3>
          
          <div className="space-y-4">
            {data.services.map((service, idx) => {
              const isUp = service.status === "UP";
              return (
                <div key={idx} className="flex items-center justify-between rounded-lg border border-zinc-100 bg-zinc-50/50 p-4">
                  <div className="flex items-center gap-3">
                    <span className={`relative flex h-2.5 w-2.5 rounded-full ${isUp ? 'bg-emerald-500' : 'bg-red-500'}`}>
                      {isUp && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-zinc-850">{service.name}</h4>
                      <p className="text-xs text-zinc-500">
                        {service.name.includes("Database") ? "Prisma PostgreSQL Client" : "HTTP External Gateway"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${isUp ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                      {service.status}
                    </span>
                    <p className="text-[10px] text-zinc-400 mt-1 font-medium">{service.latencyMs} ms latency</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* System Diagnostics & Database summary card */}
        <div className="space-y-6">
          
          {/* System Load */}
          <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-zinc-900 mb-4 flex items-center gap-2">
              <Cpu size={18} className="text-blue-500" />
              Resource Load
            </h3>
            <div className="space-y-4">
              
              {/* CPU Load bar */}
              <div>
                <div className="flex justify-between text-xs text-zinc-500 mb-1">
                  <span>CPU Load Average (1 min)</span>
                  <span className="text-zinc-900 font-semibold">{data.system.cpuLoadPercent.toFixed(2)}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                  <div 
                    className="h-full bg-blue-550 transition-all duration-500 bg-blue-500" 
                    style={{ width: `${Math.min(100, data.system.cpuLoadPercent * 20)}%` }} 
                  ></div>
                </div>
              </div>

              {/* Memory usage bar */}
              <div>
                <div className="flex justify-between text-xs text-zinc-500 mb-1">
                  <span>Host Memory Usage</span>
                  <span className="text-zinc-900 font-semibold">{data.system.memoryUsagePercent}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-500" 
                    style={{ width: `${data.system.memoryUsagePercent}%` }}
                  ></div>
                </div>
              </div>

              {/* Process Uptime */}
              <div className="flex justify-between border-t border-zinc-100 pt-3 text-xs text-zinc-500 font-medium">
                <span>Process Uptime</span>
                <span className="text-zinc-900 font-semibold">{formatUptime(data.system.uptime)}</span>
              </div>

            </div>
          </div>

          {/* Database Analytics summary */}
          <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-zinc-900 mb-4 flex items-center gap-2">
              <Database size={18} className="text-purple-500" />
              Database Analytics
            </h3>
            <div className="space-y-3 text-xs text-zinc-500">
              <div className="flex justify-between">
                <span>Total User Activities</span>
                <span className="text-zinc-800 font-semibold">{data.database.totalActivities} logs</span>
              </div>
              <div className="flex justify-between">
                <span>Database Client Status</span>
                <span className="text-emerald-600 font-bold">Healthy</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
