import React from "react";
import { AlertCircle, UserPlus, Zap, Ambulance, Stethoscope, Building2 } from "lucide-react";

interface DatabaseProps {
  data: {
    users: {
      total: number;
      growth: {
        last24h: number;
        last7d: number;
        last30d: number;
      };
      active: {
        last24h: number;
        last7d: number;
      };
    };
    activities: {
      total: number;
      features: Array<{ feature: string; count: number }>;
    };
    tbcScreening: {
      total: number;
      results: {
        LOW: number;
        MEDIUM: number;
        HIGH: number;
      };
      recent: Array<{
        id: string;
        userName: string;
        userEmail: string;
        result: string;
        date: string;
      }>;
    };
    ambulance: {
      total: number;
      recent: Array<{
        id: string;
        userName: string;
        phoneNumber: string;
        keluhan: string;
        address: string;
        date: string;
      }>;
    };
    hospitalRegistrations: {
      soetomo: { total: number; pending: number; approved: number; rejected: number };
      hajiJatim: { total: number; pending: number; approved: number; rejected: number };
      karsahusada: { total: number; pending: number; approved: number; rejected: number };
      saifulAnwar: { total: number; pending: number; approved: number; rejected: number };
      dahaHusada: { total: number; pending: number; approved: number; rejected: number };
      totalAll: number;
    };
  } | null;
  loading: boolean;
}

export default function DatabaseTab({ data, loading }: DatabaseProps) {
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
        <h3 className="font-semibold">Failed to load database metrics</h3>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-zinc-700">
      
      {/* User Growth & Feature Activities Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        
        {/* User Growth Stats Card */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h4 className="text-sm font-bold text-zinc-800 mb-4 flex items-center gap-1.5">
            <UserPlus size={16} className="text-emerald-550 text-emerald-600" />
            User Growth Metrics
          </h4>
          <div className="space-y-3.5 text-xs text-zinc-500">
            <div className="flex justify-between border-b border-zinc-100 pb-2">
              <span className="font-semibold">Total Database Users</span>
              <span className="font-bold text-zinc-900 text-sm">{data.users.total}</span>
            </div>
            <div className="flex justify-between">
              <span>New Users (Last 24h)</span>
              <span className="font-bold text-emerald-600">+{data.users.growth.last24h}</span>
            </div>
            <div className="flex justify-between">
              <span>New Users (Last 7 Days)</span>
              <span className="font-bold text-emerald-600">+{data.users.growth.last7d}</span>
            </div>
            <div className="flex justify-between">
              <span>New Users (Last 30 Days)</span>
              <span className="font-bold text-emerald-600">+{data.users.growth.last30d}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-zinc-100 font-semibold text-zinc-655 text-zinc-600">
              <span>Active (24h Traffic)</span>
              <span className="font-semibold text-zinc-800">{data.users.active.last24h} active</span>
            </div>
            <div className="flex justify-between">
              <span>Active (7d Traffic)</span>
              <span className="font-semibold text-zinc-800">{data.users.active.last7d} active</span>
            </div>
          </div>
        </div>

        {/* Feature Usage Rankings Card */}
        <div className="md:col-span-2 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h4 className="text-sm font-bold text-zinc-800 mb-4 flex items-center gap-1.5">
            <Zap size={16} className="text-amber-500" />
            Feature hit metrics distribution
          </h4>
          <div className="space-y-3">
            {data.activities.features.length === 0 ? (
              <p className="text-xs text-zinc-400 text-center py-4">No activities logged in DB.</p>
            ) : (
              data.activities.features.slice(0, 5).map((item, idx) => {
                const total = data.activities.total || 1;
                const pct = (item.count / total) * 100;
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-zinc-705 text-zinc-700">{item.feature}</span>
                      <span className="text-zinc-400 font-mono font-medium">{item.count} hits ({pct.toFixed(1)}%)</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                      <div className="h-full bg-amber-500" style={{ width: `${pct}%` }}></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* Hospital Registrations Grid */}
      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h4 className="text-sm font-bold text-zinc-800 mb-4 flex items-center gap-2">
          <Building2 size={18} className="text-blue-500" />
          Registrasi Rumah Sakit (Hospitals Overview)
        </h4>
        
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Object.entries({
            "RSUD Dr. Soetomo": data.hospitalRegistrations.soetomo,
            "RSUD Haji Jatim": data.hospitalRegistrations.hajiJatim,
            "RSUD Karsahusada": data.hospitalRegistrations.karsahusada,
            "RSUD Saiful Anwar": data.hospitalRegistrations.saifulAnwar,
            "RSUD Daha Husada": data.hospitalRegistrations.dahaHusada
          }).map(([name, stats]) => (
            <div key={name} className="rounded-lg bg-zinc-50 p-3 border border-zinc-200/60 shadow-sm">
              <span className="text-[11px] font-bold text-zinc-600 block truncate" title={name}>{name}</span>
              <div className="mt-2.5">
                <span className="text-lg font-bold text-zinc-900">{stats.total}</span>
                <span className="text-[9px] text-zinc-400 ml-1 font-semibold">total</span>
              </div>
              
              <div className="grid grid-cols-3 gap-1 mt-2.5 pt-2 border-t border-zinc-200/80 text-[10px] text-center font-bold">
                <div className="bg-yellow-50 text-yellow-700 rounded py-0.5 border border-yellow-100" title="Pending">
                  P: {stats.pending}
                </div>
                <div className="bg-emerald-50 text-emerald-700 rounded py-0.5 border border-emerald-100" title="Approved">
                  A: {stats.approved}
                </div>
                <div className="bg-red-50 text-red-700 rounded py-0.5 border border-red-100" title="Rejected">
                  R: {stats.rejected}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="text-[11px] text-zinc-500 mt-4 text-right font-medium">
          Total All Hospital Registrations: <span className="font-bold text-zinc-900">{data.hospitalRegistrations.totalAll} registrations</span>
        </div>
      </div>

      {/* Screenings and Ambulance Logs Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        
        {/* TBC Screening Card */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h4 className="text-sm font-bold text-zinc-800 mb-4 flex items-center gap-1.5">
            <Stethoscope size={16} className="text-emerald-500" />
            TBC Screening Statistics
          </h4>
          
          <div className="space-y-4">
            
            {/* Screening Count Details */}
            <div className="flex gap-4">
              <div className="flex-1 rounded-lg bg-zinc-50 p-3 border border-zinc-100">
                <span className="text-[10px] text-zinc-400 block uppercase font-bold">Total Screenings</span>
                <span className="text-xl font-bold text-zinc-800 mt-1 block">{data.tbcScreening.total}</span>
              </div>
              <div className="flex-1 rounded-lg bg-zinc-50 p-3 border border-zinc-100">
                <span className="text-[10px] text-zinc-400 block uppercase font-bold">High Risk Ratio</span>
                <span className="text-xl font-bold text-red-650 text-red-655 text-red-600 mt-1 block">
                  {data.tbcScreening.total > 0 ? ((data.tbcScreening.results.HIGH / data.tbcScreening.total) * 100).toFixed(1) : 0}%
                </span>
              </div>
            </div>

            {/* Results spreads indicator bar */}
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 block mb-2">Severity Spread</span>
              
              <div className="h-4 w-full rounded-full bg-zinc-100 overflow-hidden flex text-[10px] font-bold text-white shadow-inner">
                {Object.entries(data.tbcScreening.results).map(([type, count]) => {
                  const total = data.tbcScreening.total || 1;
                  const pct = (count / total) * 100;
                  if (count === 0) return null;
                  
                  const bg = 
                    type === "LOW" ? "bg-emerald-500" :
                    type === "MEDIUM" ? "bg-yellow-500" :
                    "bg-red-550 bg-red-500";
                  
                  return (
                    <div 
                      key={type} 
                      className={`${bg} h-full flex items-center justify-center transition-all`} 
                      style={{ width: `${pct}%` }}
                      title={`${type}: ${count} (${pct.toFixed(1)}%)`}
                    >
                      {pct > 12 && type}
                    </div>
                  );
                })}
              </div>
              
              <div className="flex justify-between text-[10px] text-zinc-400 mt-2 font-medium">
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500"></span> Low Risk ({data.tbcScreening.results.LOW})</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-yellow-500"></span> Med Risk ({data.tbcScreening.results.MEDIUM})</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-red-500"></span> High Risk ({data.tbcScreening.results.HIGH})</span>
              </div>
            </div>

            {/* Recent Screenings Feed */}
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 block mb-2">Recent Screenings</span>
              <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                {data.tbcScreening.recent.length === 0 ? (
                  <p className="text-xs text-zinc-400 text-center py-2">No screenings recorded.</p>
                ) : (
                  data.tbcScreening.recent.map((s) => (
                    <div key={s.id} className="flex items-center justify-between rounded bg-zinc-50 px-3 py-1.5 text-[11px] border border-zinc-100">
                      <div className="truncate pr-4">
                        <span className="font-bold text-zinc-700">{s.userName}</span>
                        <span className="text-zinc-450 text-zinc-400 ml-1.5 font-medium">({s.userEmail})</span>
                      </div>
                      <span className={`px-1.5 py-0.5 rounded font-extrabold text-[9px] ${
                        s.result === "LOW" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                        s.result === "MEDIUM" ? "bg-yellow-50 text-yellow-750 text-yellow-700 border border-yellow-100" :
                        "bg-red-50 text-red-700 border border-red-100"
                      }`}>{s.result}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Ambulance Requests Card */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h4 className="text-sm font-bold text-zinc-800 mb-4 flex items-center gap-1.5">
            <Ambulance size={16} className="text-red-500" />
            Ambulance Emergency Pings
          </h4>
          
          <div className="space-y-4">
            <div className="rounded-lg bg-zinc-50 p-3 border border-zinc-100">
              <span className="text-[10px] text-zinc-400 block uppercase font-bold">Total Request Events</span>
              <span className="text-xl font-bold text-zinc-800 mt-1 block">{data.ambulance.total} calls</span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 block mb-2">Recent Ambulances Pings Feed</span>
              <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                {data.ambulance.recent.length === 0 ? (
                  <p className="text-xs text-zinc-400 text-center py-4 font-medium">No emergency ambulance requests.</p>
                ) : (
                  data.ambulance.recent.map((req) => (
                    <div key={req.id} className="rounded-lg bg-zinc-50 p-3 border border-zinc-100 text-[11px] space-y-1.5 shadow-sm">
                      <div className="flex justify-between font-bold">
                        <span className="text-zinc-805 text-zinc-800">{req.userName}</span>
                        <span className="text-red-600">{req.phoneNumber}</span>
                      </div>
                      <p className="text-zinc-600"><span className="text-zinc-400 font-bold">Complaint:</span> {req.keluhan}</p>
                      <p className="text-zinc-600"><span className="text-zinc-400 font-bold">Address:</span> {req.address}</p>
                      <div className="text-right text-[9px] text-zinc-400 font-medium">
                        {new Date(req.date).toLocaleString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
