"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shield, Lock, User, AlertCircle, CheckCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");
  const [backendUrl] = useState("https://majadigi-backend-express.vercel.app");

  useEffect(() => {
    // Check connection to backend
    fetch(`${backendUrl}/health`)
      .then((res) => {
        if (res.ok) setBackendStatus("online");
        else setBackendStatus("offline");
      })
      .catch(() => setBackendStatus("offline"));
  }, [backendUrl]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier || !password) {
      setError("Please fill in NIK/Email and password");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${backendUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Login failed");
      }

      if (data.data.user.role !== "ADMIN") {
        throw new Error("Access denied: Admin role required");
      }

      localStorage.setItem("majadigi_admin_token", data.data.token);
      localStorage.setItem("majadigi_admin_user", JSON.stringify(data.data.user));
      localStorage.removeItem("majadigi_bypass_auth");

      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-zinc-100 to-slate-200 px-4 font-sans text-zinc-800">
      <div className="relative w-full max-w-md">
        
        {/* Decorative ambient light */}
        <div className="absolute -top-12 -left-12 -z-10 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl"></div>
        <div className="absolute -bottom-12 -right-12 -z-10 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl"></div>

        {/* Login Box */}
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-8 shadow-xl backdrop-blur-md">
          
          <div className="flex flex-col items-center mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 mb-3">
              <Shield size={24} className="animate-pulse" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Majadigi Admin</h1>
            <p className="text-sm text-zinc-500 mt-1">Portal Monitoring System</p>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            
            {/* Identifier Input */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                NIK or Email
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400">
                  <User size={18} />
                </span>
                <input
                  type="text"
                  placeholder="admin@majadigi.gov"
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pl-10 pr-4 text-sm text-zinc-800 placeholder-zinc-400 outline-none transition focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/5"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400">
                  <Lock size={18} />
                </span>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pl-10 pr-4 text-sm text-zinc-800 placeholder-zinc-400 outline-none transition focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/5"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-emerald-600 py-2.5 font-semibold text-white shadow-md shadow-emerald-600/10 transition hover:bg-emerald-500 active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Sign In"}
            </button>

          </form>

          {/* Connection status diagnostics */}
          <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-4 text-[11px] text-zinc-400">
            <span>Server Endpoint: <code className="text-zinc-500">{backendUrl}</code></span>
            <div className="flex items-center gap-1 font-semibold">
              {backendStatus === "checking" && (
                <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-yellow-500"></div>
              )}
              {backendStatus === "online" && (
                <>
                  <CheckCircle size={10} className="text-emerald-600" />
                  <span className="text-emerald-600">Online</span>
                </>
              )}
              {backendStatus === "offline" && (
                <>
                  <AlertCircle size={10} className="text-red-500" />
                  <span className="text-red-500">Offline</span>
                </>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
