"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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

type BusForm = {
  fleet_number: string;
  registration_number: string;
  bus_type: string;
  capacity: string;
  depot: string;
  status: string;
};

const initialForm: BusForm = {
  fleet_number: "",
  registration_number: "",
  bus_type: "Electric",
  capacity: "50",
  depot: "Rohini Depot",
  status: "AVAILABLE",
};

export default function BusesPage() {
  const router = useRouter();
  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState<BusForm>(initialForm);
  const [adding, setAdding] = useState(false);
  const [success, setSuccess] = useState("");

  async function fetchBuses() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("http://127.0.0.1:8000/api/buses");
      if (!response.ok) throw new Error("Failed to fetch buses");

      const result = await response.json();
      setBuses(Array.isArray(result) ? result : result.data || []);
    } catch (err) {
      console.error(err);
      setError("Unable to connect to the FastAPI backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBuses();
  }, []);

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

  function updateForm(field: keyof BusForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleAddBus(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAdding(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("http://127.0.0.1:8000/api/buses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          capacity: Number(form.capacity),
        }),
      });

      if (!response.ok) throw new Error("Failed to add bus");

      const result = await response.json();
      const newBus = result.data || result;

      setBuses((current) => [...current, newBus]);
      setForm(initialForm);
      setShowAddForm(false);
      setSuccess("Bus added successfully.");

      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error(err);
      setError("Unable to add bus. Make sure the FastAPI backend is running.");
    } finally {
      setAdding(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <Sidebar />

      <section className="lg:ml-64">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                DTC SMARTTRANSIT AI
              </p>
              <h1 className="mt-1 text-2xl font-bold">Bus Management</h1>
              <p className="mt-1 text-sm text-slate-500">
                Manage fleet inventory, status, capacity, and depot assignments.
              </p>
            </div>

            <button
              onClick={() => {
                setShowAddForm(true);
                setError("");
                setSuccess("");
              }}
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              + Add Bus
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-5 py-8 md:px-8">
          {success && (
            <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-medium text-green-700">
              ✓ {success}
            </div>
          )}

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
              ⚠️ {error}
            </div>
          )}

          {showAddForm && (
            <div className="mb-6 rounded-2xl border border-blue-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                    Fleet Management
                  </p>
                  <h2 className="mt-1 text-xl font-bold">Add New Bus</h2>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setForm(initialForm);
                  }}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100"
                >
                  ✕ Close
                </button>
              </div>

              <form onSubmit={handleAddBus} className="mt-6 grid gap-5 md:grid-cols-2">
                <div>
                  <label className="text-sm font-semibold">Fleet Number</label>
                  <input
                    required
                    value={form.fleet_number}
                    onChange={(e) => updateForm("fleet_number", e.target.value)}
                    placeholder="B109"
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold">Registration Number</label>
                  <input
                    required
                    value={form.registration_number}
                    onChange={(e) => updateForm("registration_number", e.target.value)}
                    placeholder="DL01AB1009"
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold">Bus Type</label>
                  <select
                    value={form.bus_type}
                    onChange={(e) => updateForm("bus_type", e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
                  >
                    <option>Electric</option>
                    <option>CNG</option>
                    <option>Diesel</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold">Capacity</label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.capacity}
                    onChange={(e) => updateForm("capacity", e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold">Depot</label>
                  <select
                    value={form.depot}
                    onChange={(e) => updateForm("depot", e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
                  >
                    <option>Rohini Depot</option>
                    <option>Kashmere Gate Depot</option>
                    <option>Dwarka Depot</option>
                    <option>Anand Vihar Depot</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => updateForm("status", e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
                  >
                    <option value="AVAILABLE">AVAILABLE</option>
                    <option value="ASSIGNED">ASSIGNED</option>
                    <option value="MAINTENANCE">MAINTENANCE</option>
                    <option value="OUT_OF_SERVICE">OUT OF SERVICE</option>
                  </select>
                </div>

                <div className="flex gap-3 md:col-span-2">
                  <button
                    type="submit"
                    disabled={adding}
                    className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {adding ? "Adding Bus..." : "Add Bus"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setForm(initialForm);
                    }}
                    className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Metrics Overview */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Total Buses</p>
              <p className="mt-2 text-3xl font-bold">{buses.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Available</p>
              <p className="mt-2 text-3xl font-bold text-green-600">
                {buses.filter((b) => b.status === "AVAILABLE").length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Assigned</p>
              <p className="mt-2 text-3xl font-bold text-blue-600">
                {buses.filter((b) => b.status === "ASSIGNED").length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Maintenance</p>
              <p className="mt-2 text-3xl font-bold text-orange-600">
                {buses.filter((b) => b.status === "MAINTENANCE").length}
              </p>
            </div>
          </div>

          {/* Bus Table */}
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-5">
              <h2 className="font-bold">Fleet Inventory</h2>
              <p className="mt-1 text-sm text-slate-500">
                Click any row to inspect individual vehicle telemetry and operational details.
              </p>
            </div>

            {loading ? (
              <div className="p-8 text-center text-sm text-slate-500">Loading buses...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-6 py-4">Fleet No.</th>
                      <th className="px-6 py-4">Registration</th>
                      <th className="px-6 py-4">Type</th>
                      <th className="px-6 py-4">Capacity</th>
                      <th className="px-6 py-4">Depot</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Maintenance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {buses.map((bus) => (
                      <tr
                        key={bus.id}
                        onClick={() => router.push(`/buses/${bus.id}`)}
                        className="cursor-pointer transition hover:bg-slate-50"
                      >
                        <td className="px-6 py-5 font-bold text-blue-600">{bus.fleet_number}</td>
                        <td className="px-6 py-5 text-slate-600">{bus.registration_number}</td>
                        <td className="px-6 py-5">{bus.bus_type}</td>
                        <td className="px-6 py-5">{bus.capacity} seats</td>
                        <td className="px-6 py-5 text-slate-600">{bus.depot}</td>
                        <td className="px-6 py-5">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                              bus.status
                            )}`}
                          >
                            {bus.status.replace("_", " ")}
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          {bus.maintenance === "Yes" ? (
                            <span className="font-medium text-orange-600">Required</span>
                          ) : (
                            <span className="text-green-600">Clear</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}