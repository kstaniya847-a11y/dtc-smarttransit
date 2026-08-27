"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";

export default function NewBusPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    fleet_number: "",
    registration_number: "",
    bus_type: "Electric",
    capacity: "50",
    depot: "Rohini Depot",
    status: "AVAILABLE",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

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

      router.push("/buses");
    } catch (err) {
      console.error(err);
      setError("Unable to add the bus. Make sure the FastAPI backend is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <Sidebar />

      <section className="lg:ml-64">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-4xl px-5 py-6 md:px-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              DTC SMARTTRANSIT AI
            </p>
            <h1 className="mt-1 text-2xl font-bold">Add New Bus</h1>
            <p className="mt-1 text-sm text-slate-500">
              Add a bus vehicle to the operational fleet database.
            </p>
          </div>
        </header>

        <div className="mx-auto max-w-4xl px-5 py-8 md:px-8">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8"
          >
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold">Fleet Number</label>
                <input
                  type="text"
                  name="fleet_number"
                  value={form.fleet_number}
                  onChange={handleChange}
                  placeholder="Example: B109"
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Registration Number</label>
                <input
                  type="text"
                  name="registration_number"
                  value={form.registration_number}
                  onChange={handleChange}
                  placeholder="Example: DL01AB1009"
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Bus Type</label>
                <select
                  name="bus_type"
                  value={form.bus_type}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option>Electric</option>
                  <option>CNG</option>
                  <option>Diesel</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Capacity</label>
                <input
                  type="number"
                  name="capacity"
                  value={form.capacity}
                  onChange={handleChange}
                  min="1"
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Depot</label>
                <select
                  name="depot"
                  value={form.depot}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option>Rohini Depot</option>
                  <option>Kashmere Gate Depot</option>
                  <option>Dwarka Depot</option>
                  <option>Anand Vihar Depot</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Status</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="AVAILABLE">AVAILABLE</option>
                  <option value="ASSIGNED">ASSIGNED</option>
                  <option value="MAINTENANCE">MAINTENANCE</option>
                  <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                ⚠️ {error}
              </div>
            )}

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => router.push("/buses")}
                className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                {loading ? "Adding Bus..." : "Add Bus"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}