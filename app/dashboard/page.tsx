"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import Sidebar from "@/components/layout/Sidebar";

const RouteMap = dynamic(
  () => import("@/components/maps/RouteMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[600px] items-center justify-center rounded-2xl bg-slate-900 text-sm text-slate-400">
        Loading Delhi GIS Map...
      </div>
    ),
  }
);

type DashboardData = {
  total_buses: number;
  available_buses: number;
  scheduled_buses: number;
  maintenance_buses: number;
  total_crew: number;
  available_crew: number;
  active_routes: number;
  today_trips: number;
  scheduling_conflicts: number;
  data_type: string;
};

const emptyData: DashboardData = {
  total_buses: 0,
  available_buses: 0,
  scheduled_buses: 0,
  maintenance_buses: 0,
  total_crew: 0,
  available_crew: 0,
  active_routes: 0,
  today_trips: 0,
  scheduling_conflicts: 0,
  data_type: "",
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [todayDate, setTodayDate] = useState("");

  useEffect(() => {
    // Format live date dynamically
    const now = new Date();
    setTodayDate(
      now.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    );

    async function loadDashboard() {
      try {
        const response = await fetch("http://localhost:8000/api/dashboard");
        if (!response.ok) {
          throw new Error("Backend request failed");
        }
        const result = await response.json();
        setData(result);
      } catch (err) {
        console.error(err);
        setError("Unable to connect to the FastAPI backend.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const availabilityPercentage =
    data.total_buses > 0
      ? Math.round((data.available_buses / data.total_buses) * 100)
      : 0;

  const scheduledPercentage =
    data.total_buses > 0
      ? Math.min(Math.round((data.scheduled_buses / data.total_buses) * 100), 100)
      : 0;

  const maintenancePercentage =
    data.total_buses > 0
      ? Math.min(Math.round((data.maintenance_buses / data.total_buses) * 100), 100)
      : 0;

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <Sidebar />

      <section className="lg:ml-64">
        {/* HEADER */}
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Government of NCT of Delhi
            </p>
            <h1 className="text-xl font-bold">DTC SmartTransit AI</h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">Admin User</p>
              <p className="text-xs text-slate-500">Operations Manager</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
              A
            </div>
          </div>
        </header>

        {/* MAIN CONTENT */}
        <div className="p-5 md:p-8">
          {/* TITLE */}
          <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-1 text-sm font-medium text-blue-600">
                TRANSPORT OPERATIONS
              </p>
              <h2 className="text-3xl font-bold tracking-tight">
                Operations Dashboard
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Monitor fleet, crew, routes and scheduling in real-time.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm">
              <span className="text-slate-400">Today</span>
              <span className="ml-2 font-semibold">{todayDate || "Loading..."}</span>
            </div>
          </div>

          {/* BACKEND STATUS */}
          {loading && (
            <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 px-5 py-4 text-sm text-blue-700">
              Connecting to DTC SmartTransit AI backend...
            </div>
          )}

          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
              ⚠️ {error}
            </div>
          )}

          {/* STATISTICS */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-500">Total Buses</p>
                  <p className="mt-2 text-3xl font-bold">
                    {data.total_buses.toLocaleString()}
                  </p>
                  <p className="mt-2 text-xs text-green-600">Live PostgreSQL Fleet</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl">
                  🚌
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-500">Available Buses</p>
                  <p className="mt-2 text-3xl font-bold">
                    {data.available_buses.toLocaleString()}
                  </p>
                  <p className="mt-2 text-xs text-green-600">
                    {availabilityPercentage}% of total fleet
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-xl">
                  ✓
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-500">Active Routes</p>
                  <p className="mt-2 text-3xl font-bold">
                    {data.active_routes.toLocaleString()}
                  </p>
                  <p className="mt-2 text-xs text-blue-600">Operational network</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-xl">
                  ↗
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-500">Total Crew</p>
                  <p className="mt-2 text-3xl font-bold">
                    {data.total_crew.toLocaleString()}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    {data.available_crew.toLocaleString()} available
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-xl">
                  👥
                </div>
              </div>
            </div>
          </div>

          {/* MIDDLE SECTION */}
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold">Fleet Status</h3>
                  <p className="text-xs text-slate-500">
                    Current bus availability
                  </p>
                </div>
                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                  Live DB
                </span>
              </div>

              <div className="mt-6 space-y-6">
                <div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span>Available</span>
                    <span className="font-semibold">
                      {data.available_buses.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${availabilityPercentage}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span>Scheduled</span>
                    <span className="font-semibold">
                      {data.scheduled_buses.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-500"
                      style={{ width: `${scheduledPercentage}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span>Maintenance</span>
                    <span className="font-semibold">
                      {data.maintenance_buses.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-orange-500"
                      style={{ width: `${maintenancePercentage}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold">Today&apos;s Operations</h3>
                  <p className="text-xs text-slate-500">
                    Real-time operational summary
                  </p>
                </div>
                <span className="text-2xl">📊</span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-slate-50 p-5">
                  <p className="text-xs text-slate-500">Today&apos;s Trips</p>
                  <p className="mt-2 text-2xl font-bold">
                    {data.today_trips.toLocaleString()}
                  </p>
                </div>

                <div className="rounded-xl bg-orange-50 p-5">
                  <p className="text-xs text-orange-600">Conflicts</p>
                  <p className="mt-2 text-2xl font-bold text-orange-700">
                    {data.scheduling_conflicts}
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-5">
                  <p className="text-xs text-green-600">Available Crew</p>
                  <p className="mt-2 text-2xl font-bold text-green-700">
                    {data.available_crew.toLocaleString()}
                  </p>
                </div>

                <div className="rounded-xl bg-blue-50 p-5">
                  <p className="text-xs text-blue-600">Active Routes</p>
                  <p className="mt-2 text-2xl font-bold text-blue-700">
                    {data.active_routes}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* GIS SECTION */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-950 p-6 text-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">
                  GIS Operations
                </p>
                <h3 className="mt-1 text-2xl font-bold">Delhi Network Map</h3>
                <p className="mt-1 text-sm text-slate-400">
                  Interactive route planning and GIS visualization.
                </p>
              </div>

              <div className="rounded-full bg-white/10 px-4 py-2 text-xs">
                {data.active_routes} Active Routes
              </div>
            </div>

            <div className="mt-6 overflow-hidden rounded-xl">
              <RouteMap />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}