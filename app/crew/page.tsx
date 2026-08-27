"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/layout/Sidebar";

type CrewMember = {
  id: number;
  employee_id: string;
  name: string;
  role: "DRIVER" | "CONDUCTOR";
  depot: string;
  availability: string;
  shift: string;
  working_hours: number;
  rest_status: string;
  current_assignment: string;
};

type CrewForm = {
  employee_id: string;
  name: string;
  role: "DRIVER" | "CONDUCTOR";
  depot: string;
  availability: string;
  shift: string;
  working_hours: number;
  rest_status: string;
  current_assignment: string;
};

const emptyForm: CrewForm = {
  employee_id: "",
  name: "",
  role: "DRIVER",
  depot: "",
  availability: "AVAILABLE",
  shift: "Morning",
  working_hours: 0,
  rest_status: "VALID",
  current_assignment: "Unassigned",
};

export default function CrewPage() {
  const [crew, setCrew] = useState<CrewMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<CrewForm>(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchCrew();
  }, []);

  async function fetchCrew() {
    try {
      const response = await fetch("http://localhost:8000/api/crew");
      if (!response.ok) throw new Error("Failed to fetch crew");
      const result = await response.json();
      setCrew(Array.isArray(result.data) ? result.data : Array.isArray(result) ? result : []);
    } catch (err) {
      console.error(err);
      setError("Unable to connect to the live PostgreSQL backend.");
    } finally {
      setLoading(false);
    }
  }

  function availabilityStyle(value: string) {
    if (value === "AVAILABLE") return "bg-green-100 text-green-700";
    if (value === "ON_DUTY" || value === "ON DUTY") return "bg-blue-100 text-blue-700";
    if (value === "REST") return "bg-orange-100 text-orange-700";
    return "bg-slate-100 text-slate-700";
  }

  function restStyle(value: string) {
    if (value === "VALID") return "text-green-600";
    if (value === "REQUIRED") return "text-orange-600";
    return "text-slate-600";
  }

  function openAddCrew() {
    setForm(emptyForm);
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setForm(emptyForm);
  }

  function handleChange(field: keyof CrewForm, value: string | number) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function addCrewMember() {
    if (!form.employee_id.trim() || !form.name.trim() || !form.depot.trim()) {
      alert("Please fill Employee ID, Name and Depot.");
      return;
    }

    setIsSubmitting(true);
    
    try {
      const response = await fetch("http://localhost:8000/api/crew", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          employee_id: form.employee_id.trim(),
          name: form.name.trim(),
          depot: form.depot.trim(),
          working_hours: Number(form.working_hours),
          current_assignment: form.current_assignment.trim() || "Unassigned",
        }),
      });

      if (!response.ok) throw new Error("Failed to add crew member");
      
      // Refresh list to pull updated DB data
      await fetchCrew();
      closeModal();
    } catch (err) {
      console.error(err);
      alert("Error saving crew member to database.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const drivers = crew.filter((m) => m.role === "DRIVER").length;
  const conductors = crew.filter((m) => m.role === "CONDUCTOR").length;
  const available = crew.filter((m) => m.availability === "AVAILABLE").length;
  const onDuty = crew.filter((m) => m.availability === "ON_DUTY" || m.availability === "ON DUTY").length;

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <Sidebar />

      <section className="lg:ml-64">
        {/* Header */}
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Workforce Management
            </p>
            <h1 className="text-xl font-bold">Crew Directory</h1>
          </div>
          <button
            onClick={openAddCrew}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-95"
          >
            + Add Crew
          </button>
        </header>

        <div className="p-5 md:p-8">
          {/* Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Total Crew</p>
              <p className="mt-2 text-3xl font-bold">{crew.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Drivers</p>
              <p className="mt-2 text-3xl font-bold text-blue-600">{drivers}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Conductors</p>
              <p className="mt-2 text-3xl font-bold">{conductors}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Available</p>
              <p className="mt-2 text-3xl font-bold text-green-600">{available}</p>
              <p className="mt-1 text-xs text-slate-400">{onDuty} currently on duty</p>
            </div>
          </div>

          {/* Crew Table */}
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-5 flex items-center justify-between">
              <div>
                <h2 className="font-bold">Live PostgreSQL Crew Directory</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Crew information used by the scheduling engine.
                </p>
              </div>
            </div>

            {loading && (
              <div className="p-8 text-center text-sm text-slate-500">
                Loading live crew data...
              </div>
            )}

            {error && (
              <div className="m-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                ⚠️ {error}
              </div>
            )}

            {!loading && !error && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-6 py-4">Employee</th>
                      <th className="px-6 py-4">Name</th>
                      <th className="px-6 py-4">Role</th>
                      <th className="px-6 py-4">Depot</th>
                      <th className="px-6 py-4">Availability</th>
                      <th className="px-6 py-4">Shift</th>
                      <th className="px-6 py-4">Hours</th>
                      <th className="px-6 py-4">Rest</th>
                      <th className="px-6 py-4">Assignment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {crew.map((member) => (
                      <tr key={member.id} className="transition hover:bg-slate-50">
                        <td className="px-6 py-5 font-bold">{member.employee_id}</td>
                        <td className="px-6 py-5">{member.name}</td>
                        <td className="px-6 py-5">
                          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold">
                            {member.role}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-slate-600">{member.depot}</td>
                        <td className="px-6 py-5">
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${availabilityStyle(member.availability)}`}>
                            {member.availability.replace("_", " ")}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-slate-600">{member.shift}</td>
                        <td className="px-6 py-5">{member.working_hours} hrs</td>
                        <td className="px-6 py-5">
                          <span className={`font-semibold ${restStyle(member.rest_status)}`}>
                            {member.rest_status}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-slate-600">{member.current_assignment}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {!loading && !error && crew.length === 0 && (
              <div className="p-10 text-center text-slate-500">
                No crew members found in the database.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ADD CREW MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                  Crew Management
                </p>
                <h2 className="mt-1 text-xl font-bold">Add New Crew Member</h2>
              </div>
              <button
                onClick={closeModal}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                ×
              </button>
            </div>

            {/* Form */}
            <div className="max-h-[60vh] overflow-y-auto p-6">
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="text-sm font-semibold">Employee ID</label>
                  <input
                    value={form.employee_id}
                    onChange={(e) => handleChange("employee_id", e.target.value)}
                    placeholder="e.g. EMP1042"
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold">Full Name</label>
                  <input
                    value={form.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    placeholder="Enter crew name"
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold">Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => handleChange("role", e.target.value as "DRIVER" | "CONDUCTOR")}
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="DRIVER">Driver</option>
                    <option value="CONDUCTOR">Conductor</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold">Depot</label>
                  <input
                    value={form.depot}
                    onChange={(e) => handleChange("depot", e.target.value)}
                    placeholder="e.g. Kashmere Gate"
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold">Availability</label>
                  <select
                    value={form.availability}
                    onChange={(e) => handleChange("availability", e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="AVAILABLE">Available</option>
                    <option value="ON_DUTY">On Duty</option>
                    <option value="REST">Rest</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold">Shift</label>
                  <select
                    value={form.shift}
                    onChange={(e) => handleChange("shift", e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="Morning">Morning</option>
                    <option value="Afternoon">Afternoon</option>
                    <option value="Evening">Evening</option>
                    <option value="Night">Night</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold">Working Hours</label>
                  <input
                    type="number"
                    min="0"
                    max="24"
                    value={form.working_hours}
                    onChange={(e) => handleChange("working_hours", Number(e.target.value))}
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold">Rest Status</label>
                  <select
                    value={form.rest_status}
                    onChange={(e) => handleChange("rest_status", e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="VALID">Valid</option>
                    <option value="REQUIRED">Required</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="text-sm font-semibold">Current Assignment</label>
                  <input
                    value={form.current_assignment}
                    onChange={(e) => handleChange("current_assignment", e.target.value)}
                    placeholder="e.g. Route 423"
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
              <button
                onClick={closeModal}
                disabled={isSubmitting}
                className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-200 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={addCrewMember}
                disabled={isSubmitting}
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
              >
                {isSubmitting ? "Saving..." : "Save Crew Member"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}