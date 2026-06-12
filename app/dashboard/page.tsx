"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  LogOut,
  RefreshCw,
  LayoutDashboard,
  Activity,
  Database,
  Server,
  UserCheck
} from "lucide-react";

// Import tabs components
import OverviewTab from "./components/OverviewTab";
import TrafficTab from "./components/TrafficTab";
import DatabaseTab from "./components/DatabaseTab";
import SystemTab from "./components/SystemTab";

type TabType = "overview" | "traffic" | "database" | "system";

export default function DashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [authorized, setAuthorized] = useState(false);
  const [adminUser, setAdminUser] = useState<any>(null);

  // States for subcomponents payloads
  const [overviewData, setOverviewData] = useState<any>(null);
  const [trafficData, setTrafficData] = useState<any>(null);
  const [dbData, setDbData] = useState<any>(null);
  const [systemData, setSystemData] = useState<any>(null);

  // Loading states
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [loadingTraffic, setLoadingTraffic] = useState(true);
  const [loadingDb, setLoadingDb] = useState(true);
  const [loadingSystem, setLoadingSystem] = useState(true);

  const [backendUrl] = useState("https://majadigi-backend-express.vercel.app");

  // Authentication validation on mount
  useEffect(() => {
    const token = localStorage.getItem("majadigi_admin_token");

    if (token) {
      setAuthorized(true);
      const savedUser = localStorage.getItem("majadigi_admin_user");
      if (savedUser) {
        setAdminUser(JSON.parse(savedUser));
      }
    } else {
      router.push("/login");
    }
  }, [router]);

  // Helper to generate correct fetch parameters
  const getAuthParams = useCallback(() => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const queryParams = "";

    const token = localStorage.getItem("majadigi_admin_token");

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    return { headers, queryParams };
  }, []);

  // API Call: Fetch Summary/Overview
  const fetchOverview = useCallback(async () => {
    try {
      const { headers, queryParams } = getAuthParams();
      const res = await fetch(`${backendUrl}/monitoring/summary${queryParams}`, { headers });
      if (!res.ok) throw new Error("Failed to fetch summary");
      const data = await res.json();
      if (data.success) {
        setOverviewData(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingOverview(false);
    }
  }, [backendUrl, getAuthParams]);

  // API Call: Fetch Traffic details
  const fetchTraffic = useCallback(async () => {
    try {
      const { headers, queryParams } = getAuthParams();
      const res = await fetch(`${backendUrl}/monitoring/traffic${queryParams}`, { headers });
      if (!res.ok) throw new Error("Failed to fetch traffic");
      const data = await res.json();
      if (data.success) {
        setTrafficData(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingTraffic(false);
    }
  }, [backendUrl, getAuthParams]);

  // API Call: Fetch Database stats
  const fetchDbMetrics = useCallback(async () => {
    try {
      const { headers, queryParams } = getAuthParams();
      const res = await fetch(`${backendUrl}/monitoring/admin-metrics${queryParams}`, { headers });
      if (!res.ok) throw new Error("Failed to fetch db metrics");
      const data = await res.json();
      if (data.success) {
        setDbData(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingDb(false);
    }
  }, [backendUrl, getAuthParams]);

  // API Call: Fetch System metrics
  const fetchSystemMetrics = useCallback(async () => {
    try {
      const { headers, queryParams } = getAuthParams();
      const res = await fetch(`${backendUrl}/monitoring/system${queryParams}`, { headers });
      if (!res.ok) throw new Error("Failed to fetch system stats");
      const data = await res.json();
      if (data.success) {
        setSystemData(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingSystem(false);
    }
  }, [backendUrl, getAuthParams]);

  // Handle traffic logs clearing
  const handleClearTraffic = async () => {
    try {
      const { headers, queryParams } = getAuthParams();
      const res = await fetch(`${backendUrl}/monitoring/traffic/clear${queryParams}`, {
        method: "POST",
        headers
      });
      if (res.ok) {
        fetchTraffic();
        fetchOverview();
      }
    } catch (e) {
      console.error("Failed to clear traffic:", e);
    }
  };

  // Trigger loading and polling intervals
  useEffect(() => {
    if (!authorized) return;

    fetchOverview();

    const overviewTimer = setInterval(fetchOverview, 5000);

    return () => {
      clearInterval(overviewTimer);
    };
  }, [authorized, fetchOverview]);

  // Polling details based on active tab selection
  useEffect(() => {
    if (!authorized) return;

    if (activeTab === "traffic") {
      fetchTraffic();
      const timer = setInterval(fetchTraffic, 5000);
      return () => clearInterval(timer);
    }

    if (activeTab === "database") {
      fetchDbMetrics();
      const timer = setInterval(fetchDbMetrics, 10000);
      return () => clearInterval(timer);
    }

    if (activeTab === "system") {
      fetchSystemMetrics();
      const timer = setInterval(fetchSystemMetrics, 5000);
      return () => clearInterval(timer);
    }
  }, [authorized, activeTab, fetchTraffic, fetchDbMetrics, fetchSystemMetrics]);

  const handleManualRefresh = () => {
    if (activeTab === "overview") {
      setLoadingOverview(true);
      fetchOverview();
    } else if (activeTab === "traffic") {
      setLoadingTraffic(true);
      fetchTraffic();
    } else if (activeTab === "database") {
      setLoadingDb(true);
      fetchDbMetrics();
    } else if (activeTab === "system") {
      setLoadingSystem(true);
      fetchSystemMetrics();
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("majadigi_admin_token");
    localStorage.removeItem("majadigi_admin_user");
    router.push("/login");
  };

  if (!authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-zinc-500 font-sans">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-200 border-t-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-zinc-800">

      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/85 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">

          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600 font-bold text-sm">
              MD
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-zinc-900 sm:text-base">Majadigi Admin</h1>
              <p className="text-[10px] text-zinc-500 font-semibold">System Dashboard Monitoring</p>
            </div>
          </div>

          <div className="flex items-center gap-4">

            {/* Logged in User Badge */}
            {adminUser && (
              <div className="hidden items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs sm:flex">
                <UserCheck size={14} className="text-emerald-600" />
                <span className="font-semibold text-zinc-700">{adminUser.name}</span>
              </div>
            )}

            {/* Refresh Trigger */}
            <button
              onClick={handleManualRefresh}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 transition"
              title="Manual Refresh"
            >
              <RefreshCw size={14} />
            </button>

            {/* Logout Trigger */}
            <button
              onClick={handleLogout}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 transition"
              title="Sign Out"
            >
              <LogOut size={14} />
            </button>

          </div>

        </div>
      </header>

      {/* Main dashboard content container */}
      <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8 space-y-6">

        {/* Navigation Tabs bar */}
        <div className="flex border-b border-zinc-200 text-sm">

          {/* Tab: Overview */}
          <button
            onClick={() => setActiveTab("overview")}
            className={`flex items-center gap-1.5 py-3 px-4 font-semibold border-b-2 transition ${activeTab === "overview"
              ? "border-emerald-600 text-emerald-600"
              : "border-transparent text-zinc-400 hover:text-zinc-700"
              }`}
          >
            <LayoutDashboard size={16} />
            Overview
          </button>

          {/* Tab: Traffic */}
          <button
            onClick={() => setActiveTab("traffic")}
            className={`flex items-center gap-1.5 py-3 px-4 font-semibold border-b-2 transition ${activeTab === "traffic"
              ? "border-emerald-600 text-emerald-600"
              : "border-transparent text-zinc-400 hover:text-zinc-700"
              }`}
          >
            <Activity size={16} />
            Traffic Logs
          </button>

          {/* Tab: Database */}
          <button
            onClick={() => setActiveTab("database")}
            className={`flex items-center gap-1.5 py-3 px-4 font-semibold border-b-2 transition ${activeTab === "database"
              ? "border-emerald-600 text-emerald-600"
              : "border-transparent text-zinc-400 hover:text-zinc-700"
              }`}
          >
            <Database size={16} />
            Database Stats
          </button>

          {/* Tab: System */}
          <button
            onClick={() => setActiveTab("system")}
            className={`flex items-center gap-1.5 py-3 px-4 font-semibold border-b-2 transition ${activeTab === "system"
              ? "border-emerald-600 text-emerald-600"
              : "border-transparent text-zinc-400 hover:text-zinc-700"
              }`}
          >
            <Server size={16} />
            System Load
          </button>

        </div>

        {/* Active Tab Screen Render */}
        <div className="py-2">
          {activeTab === "overview" && (
            <OverviewTab data={overviewData} loading={loadingOverview} />
          )}
          {activeTab === "traffic" && (
            <TrafficTab data={trafficData} loading={loadingTraffic} onClearTraffic={handleClearTraffic} />
          )}
          {activeTab === "database" && (
            <DatabaseTab data={dbData} loading={loadingDb} />
          )}
          {activeTab === "system" && (
            <SystemTab data={systemData} loading={loadingSystem} />
          )}
        </div>

      </main>

      {/* Footer copyright */}
      <footer className="border-t border-zinc-200 bg-white py-6 text-center text-xs text-zinc-500 shadow-inner">
        <p>&copy; {new Date().getFullYear()} Majadigi Portal. All rights reserved. Managed by GovTech Jatim.</p>
      </footer>

    </div>
  );
}
