"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/layout/Sidebar";

type Bus = {
  id: number;
  fleet_number: string;
  registration_number: string;
  bus_type: string;
  capacity: number;
  depot: string;
  status: string;
  maintenance: string;
};

export default function BusesPage() {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function fetchBuses() {
      try {
        const res = await fetch("http://localhost:8000/api/buses");
        if (!res.ok) throw new Error("Failed to fetch buses");
        const data = await res.json();
        setBuses(data);
      } catch (err) {
        console.error(err);
        setError("Could not connect to FastAPI backend.");
      } finally {
        setLoading(false);
      }
    }
    fetchBuses();
  }, []);

  const totalBuses = buses.length;
  const availableBuses = buses.filter((b) => b.status === "AVAILABLE").length;
  const scheduledBuses = buses.filter((b) => b.status === "SCHEDULED" || b.status === "ASSIGNED").length;
  const maintenanceBuses = buses.filter((b) => b.status === "MAINTENANCE").length;

  const filteredBuses = buses.filter(
    (b) =>
      b.fleet_number.toLowerCase().includes(search.toLowerCase()) ||
      b.registration_number.toLowerCase().includes(search.toLowerCase()) ||
      b.depot.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <Sidebar />

      <section className="lg:ml-64">
        {/* Header */}
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Fleet Management
            </p>
            <h1 className="text-xl font-bold">Bus Management</h1>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
            A
          </div>
        </header>

        {/* Content */}
        <div className="p-5 md:p-8">
          {/* Title */}
          <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-1 text-sm font-medium text-blue-600">
                FLEET OPERATIONS
              </p>
              <h2 className="text-3xl font-bold tracking-tight">Buses</h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage the DTC bus fleet, availability and maintenance.
              </p>
            </div>
          </div>

          {/* Backend Connection Status */}
          {loading && (
            <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 px-5 py-4 text-sm text-blue-700">
              Loading live fleet data from backend...
            </div>
          )}

          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
              ⚠️ {error}
            </div>
          )}

          {/* Live Statistics */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Total Buses</p>
              <p className="mt-2 text-3xl font-bold">{totalBuses}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Available</p>
              <p className="mt-2 text-3xl font-bold text-green-600">
                {availableBuses}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Scheduled / Assigned</p>
              <p className="mt-2 text-3xl font-bold text-blue-600">
                {scheduledBuses}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Maintenance</p>
              <p className="mt-2 text-3xl font-bold text-orange-500">
                {maintenanceBuses}
              </p>
            </div>
          </div>

          {/* Bus Table */}
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-100 p-6 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="font-bold">Live Fleet Database</h3>
                <p className="text-xs text-slate-500">
                  Synchronized with PostgreSQL
                </p>
              </div>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search fleet, reg #, or depot..."
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-6 py-4">Fleet No</th>
                    <th className="px-6 py-4">Registration</th>
                    <th className="px-6 py-4">Bus Type</th>
                    <th className="px-6 py-4">Capacity</th>
                    <th className="px-6 py-4">Depot</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredBuses.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                        No buses found.
                      </td>
                    </tr>
                  ) : (
                    filteredBuses.map((bus) => (
                      <tr key={bus.id} className="transition hover:bg-slate-50">
                        <td className="px-6 py-4 font-semibold">
                          {bus.fleet_number}
                        </td>
                        <td className="px-6 py-4">{bus.registration_number}</td>
                        <td className="px-6 py-4">{bus.bus_type}</td>
                        <td className="px-6 py-4">{bus.capacity} seats</td>
                        <td className="px-6 py-4">{bus.depot}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              bus.status === "AVAILABLE"
                                ? "bg-green-50 text-green-700"
                                : bus.status === "SCHEDULED" || bus.status === "ASSIGNED"
                                ? "bg-blue-50 text-blue-700"
                                : "bg-orange-50 text-orange-700"
                            }`}
                          >
                            {bus.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}