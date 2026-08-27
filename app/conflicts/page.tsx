"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/layout/Sidebar";

type Conflict = {
  id: number;
  title: string;
  description: string;
  type: "CRITICAL" | "WARNING" | "RESOLVED";
  entity_id?: string;
  timestamp?: string;
};

export default function ConflictsPage() {
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState<"ALL" | "CRITICAL" | "WARNING" | "RESOLVED">("ALL");

  useEffect(() => {
    fetchConflicts();
  }, []);

  async function fetchConflicts() {
    try {
      const res = await fetch("http://localhost:8000/api/conflicts");
      if (!res.ok) throw new Error("Failed to fetch conflicts");
      const data = await res.json();
      setConflicts(Array.isArray(data.data) ? data.data : Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError("Unable to connect to the FastAPI conflict service.");
    } finally {
      setLoading(false);
    }
  }

  async function resolveConflict(id: number) {
    try {
      const res = await fetch(`http://localhost:8000/api/conflicts/${id}/resolve`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to resolve conflict");
      
      // Update state locally or refresh from server
      setConflicts((prev) =>
        prev.map((c) => (c.id === id ? { ...c, type: "RESOLVED" } : c))
      );
    } catch (err) {
      console.error(err);
      alert("Error resolving conflict on server.");
    }
  }

  const criticalCount = conflicts.filter((c) => c.type === "CRITICAL").length;
  const warningCount = conflicts.filter((c) => c.type === "WARNING").length;
  const resolvedCount = conflicts.filter((c) => c.type === "RESOLVED").length;

  const filteredConflicts = conflicts.filter((c) => {
    if (activeFilter === "ALL") return true;
    return c.type === activeFilter;
  });

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <Sidebar />

      <section className="lg:ml-64">
        {/* Header */}
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              DTC SmartTransit AI
            </p>
            <h1 className="text-xl font-bold">Conflict Detection</h1>
          </div>
          <button
            onClick={fetchConflicts}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            🔄 Refresh
          </button>
        </header>

        {/* Content */}
        <div className="p-5 md:p-8">
          <p className="text-sm font-medium text-orange-600">
            SCHEDULING INTELLIGENCE
          </p>

          <h2 className="mt-1 text-3xl font-bold">Scheduling Conflicts</h2>

          <p className="mt-2 text-sm text-slate-500">
            Detect and resolve bus, crew, timing, and operational conflicts in real-time.
          </p>

          {/* Error Message */}
          {error && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              ⚠️ {error}
            </div>
          )}

          {/* Metric Cards */}
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <div
              onClick={() => setActiveFilter("CRITICAL")}
              className={`cursor-pointer rounded-2xl border p-6 shadow-sm transition hover:-translate-y-1 ${
                activeFilter === "CRITICAL" ? "border-red-500 bg-red-50/30" : "border-red-200 bg-white"
              }`}
            >
              <p className="text-sm text-slate-500">Critical Conflicts</p>
              <p className="mt-2 text-4xl font-bold text-red-600">{criticalCount}</p>
              <p className="mt-2 text-xs text-slate-500">Require immediate attention</p>
            </div>

            <div
              onClick={() => setActiveFilter("WARNING")}
              className={`cursor-pointer rounded-2xl border p-6 shadow-sm transition hover:-translate-y-1 ${
                activeFilter === "WARNING" ? "border-orange-500 bg-orange-50/30" : "border-orange-200 bg-white"
              }`}
            >
              <p className="text-sm text-slate-500">Warnings</p>
              <p className="mt-2 text-4xl font-bold text-orange-600">{warningCount}</p>
              <p className="mt-2 text-xs text-slate-500">Operational warnings</p>
            </div>

            <div
              onClick={() => setActiveFilter("RESOLVED")}
              className={`cursor-pointer rounded-2xl border p-6 shadow-sm transition hover:-translate-y-1 ${
                activeFilter === "RESOLVED" ? "border-green-500 bg-green-50/30" : "border-green-200 bg-white"
              }`}
            >
              <p className="text-sm text-slate-500">Resolved</p>
              <p className="mt-2 text-4xl font-bold text-green-600">{resolvedCount}</p>
              <p className="mt-2 text-xs text-slate-500 font-medium">Successfully resolved</p>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="mt-6 flex items-center gap-2">
            {(["ALL", "CRITICAL", "WARNING", "RESOLVED"] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                  activeFilter === filter
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* Detected Conflicts List */}
          <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold">
              Detected Conflicts {activeFilter !== "ALL" && `(${activeFilter})`}
            </h3>

            {loading ? (
              <div className="py-8 text-center text-sm text-slate-400">
                Scanning backend for conflicts...
              </div>
            ) : filteredConflicts.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-400">
                No conflicts found for this selection.
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {filteredConflicts.map((c) => (
                  <div
                    key={c.id}
                    className={`flex flex-col gap-3 rounded-xl border p-4 md:flex-row md:items-center md:justify-between ${
                      c.type === "CRITICAL"
                        ? "border-red-200 bg-red-50"
                        : c.type === "WARNING"
                        ? "border-orange-200 bg-orange-50"
                        : "border-green-200 bg-green-50"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p
                          className={`font-semibold ${
                            c.type === "CRITICAL"
                              ? "text-red-900"
                              : c.type === "WARNING"
                              ? "text-orange-900"
                              : "text-green-900"
                          }`}
                        >
                          {c.title}
                        </p>
                        {c.entity_id && (
                          <span className="rounded bg-white/60 px-2 py-0.5 text-xs font-mono font-medium text-slate-700">
                            {c.entity_id}
                          </span>
                        )}
                      </div>

                      <p
                        className={`mt-1 text-xs ${
                          c.type === "CRITICAL"
                            ? "text-red-700"
                            : c.type === "WARNING"
                            ? "text-orange-700"
                            : "text-green-700"
                        }`}
                      >
                        {c.description}
                      </p>
                    </div>

                    {c.type !== "RESOLVED" ? (
                      <button
                        type="button"
                        onClick={() => resolveConflict(c.id)}
                        className={`rounded-lg px-4 py-2 text-xs font-semibold text-white transition ${
                          c.type === "CRITICAL"
                            ? "bg-red-600 hover:bg-red-700"
                            : "bg-orange-600 hover:bg-orange-700"
                        }`}
                      >
                        Resolve Conflict
                      </button>
                    ) : (
                      <span className="rounded-lg bg-green-200/60 px-3 py-1 text-xs font-bold text-green-800">
                        ✓ Resolved
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}