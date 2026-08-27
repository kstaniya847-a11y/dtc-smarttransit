"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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

export default function BusDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const [bus, setBus] = useState<Bus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchBus() {
      if (!params?.id) return;

      try {
        setLoading(true);
        const response = await fetch(`http://127.0.0.1:8000/api/buses/${params.id}`);

        if (!response.ok) throw new Error("Failed to fetch bus details");

        const data = await response.json();
        if (data.error) throw new Error(data.error);

        setBus(data.data || data);
      } catch (err) {
        console.error(err);
        setError("Unable to load bus details.");
      } finally {
        setLoading(false);
      }
    }

    fetchBus();
  }, [params?.id]);

  function getStatusStyle(status: string) {
    switch (status) {
      case "AVAILABLE":
        return "bg-green-100 text-green-700";
      case "ASSIGNED":
        return "bg-blue-100 text-blue-700";
      case "MAINTENANCE":
        return "bg-orange-100 text-orange-700";
      case "OUT_OF_SERVICE":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f7fb]">
        <p className="text-sm font-semibold text-slate-500">Loading bus details...</p>
      </main>
    );
  }

  if (error || !bus) {
    return (
      <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
        <Sidebar />
        <section className="lg:ml-64 p-8">
          <div className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-red-50 p-6">
            <h1 className="font-bold text-red-700">Bus Not Found</h1>
            <p className="mt-2 text-sm text-red-600">
              {error || "The requested bus could not be found."}
            </p>
            <button
              onClick={() => router.push("/buses")}
              className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Back to Buses
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <Sidebar />

      <section className="lg:ml-64">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-5xl px-5 py-6 md:px-8">
            <button
              onClick={() => router.push("/buses")}
              className="mb-4 text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              ← Back to Buses
            </button>

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                  DTC SMARTTRANSIT AI
                </p>
                <h1 className="mt-1 text-3xl font-bold">{bus.fleet_number}</h1>
                <p className="mt-1 text-sm text-slate-500">Bus details and operational status</p>
              </div>

              <span
                className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${getStatusStyle(
                  bus.status
                )}`}
              >
                {bus.status.replace("_", " ")}
              </span>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-5xl px-5 py-8 md:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold">Vehicle Information</h2>
              <div className="mt-6 space-y-5">
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-400">Fleet Number</p>
                  <p className="mt-1 font-semibold">{bus.fleet_number}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-400">Registration Number</p>
                  <p className="mt-1 font-semibold">{bus.registration_number}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-400">Bus Type</p>
                  <p className="mt-1 font-semibold">{bus.bus_type}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-400">Passenger Capacity</p>
                  <p className="mt-1 font-semibold">{bus.capacity} seats</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold">Operational Information</h2>
              <div className="mt-6 space-y-5">
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-400">Depot Assignment</p>
                  <p className="mt-1 font-semibold">{bus.depot}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-400">Current Status</p>
                  <span
                    className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                      bus.status
                    )}`}
                  >
                    {bus.status.replace("_", " ")}
                  </span>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-400">Maintenance Status</p>
                  {bus.maintenance === "Yes" ? (
                    <p className="mt-1 font-semibold text-orange-600">Maintenance Required</p>
                  ) : (
                    <p className="mt-1 font-semibold text-green-600">No Maintenance Required</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}