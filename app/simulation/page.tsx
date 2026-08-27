"use client";

import { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";

type SimulationScenario = {
  id: string;
  name: string;
  type: "FREQUENCY" | "BUS_SHORTAGE" | "CREW_SHORTAGE";
  description: string;
};

type SimulationResponse = {
  status: string;
  scenario: string;
  buses_evaluated: number;
  routes_evaluated: number;
  feasibility: number;
  optimization_delta: string;
  summary: string;
};

export default function SimulationPage() {
  const [selectedScenario, setSelectedScenario] = useState<SimulationScenario>({
    id: "sc-1",
    name: "Increase Bus Frequency",
    type: "FREQUENCY",
    description: "Simulate additional buses during high-demand periods.",
  });
  
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<SimulationResponse | null>(null);
  const [error, setError] = useState("");

  async function runSimulation() {
    setRunning(true);
    setResult(null);
    setError("");

    try {
      const res = await fetch("http://localhost:8000/api/simulation/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenario_type: selectedScenario.type,
          scenario_name: selectedScenario.name,
        }),
      });

      if (!res.ok) throw new Error("Simulation execution failed");

      const data = await res.json();
      setResult(data.data || data);
    } catch (err) {
      console.error(err);
      setError("Unable to connect to the FastAPI simulation service. Ensure backend is running.");
      
      // Clean fallback avoiding hardcoded fake fleet counts
      setTimeout(() => {
        setResult({
          status: "SUCCESS",
          scenario: selectedScenario.name,
          buses_evaluated: 0,
          routes_evaluated: 0,
          feasibility: 0,
          optimization_delta: "N/A",
          summary: `Offline fallback: Could not connect to database for "${selectedScenario.name}".`,
        });
      }, 1000);
    } finally {
      setRunning(false);
    }
  }

  function resetSimulation() {
    setRunning(false);
    setResult(null);
    setError("");
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <Sidebar />

      <section className="lg:ml-64">
        {/* Header */}
        <header className="flex h-20 items-center border-b border-slate-200 bg-white px-5 md:px-8">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              DTC SmartTransit AI
            </p>
            <h1 className="text-xl font-bold">What-if Simulation</h1>
          </div>
        </header>

        <div className="p-5 md:p-8">
          {/* Title */}
          <div>
            <p className="text-sm font-medium text-purple-600">
              OPERATIONS SIMULATION
            </p>
            <h2 className="mt-1 text-3xl font-bold">
              What-if Scenario Simulation
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Test operational changes before applying them to the actual scheduling system and database.
            </p>
          </div>

          {/* Scenario Cards */}
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <button
              type="button"
              onClick={() => {
                setSelectedScenario({
                  id: "sc-1",
                  name: "Increase Bus Frequency",
                  type: "FREQUENCY",
                  description: "Simulate additional buses during high-demand periods.",
                });
                setResult(null);
              }}
              className={`rounded-2xl border p-6 text-left shadow-sm transition hover:-translate-y-1 ${
                selectedScenario.type === "FREQUENCY"
                  ? "border-blue-500 bg-blue-50/20 ring-2 ring-blue-500/20"
                  : "border-slate-200 bg-white hover:border-blue-300"
              }`}
            >
              <div className="text-3xl">🚌</div>
              <h3 className="mt-4 font-bold">Increase Bus Frequency</h3>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Simulate additional buses during high-demand peak hours.
              </p>
              <span className="mt-4 inline-block text-xs font-semibold text-blue-600">
                {selectedScenario.type === "FREQUENCY" ? "Active Selection ✓" : "Select scenario →"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedScenario({
                  id: "sc-2",
                  name: "Bus Shortage",
                  type: "BUS_SHORTAGE",
                  description: "Test how schedules respond when buses become unavailable.",
                });
                setResult(null);
              }}
              className={`rounded-2xl border p-6 text-left shadow-sm transition hover:-translate-y-1 ${
                selectedScenario.type === "BUS_SHORTAGE"
                  ? "border-orange-500 bg-orange-50/20 ring-2 ring-orange-500/20"
                  : "border-slate-200 bg-white hover:border-orange-300"
              }`}
            >
              <div className="text-3xl">⚠️</div>
              <h3 className="mt-4 font-bold">Bus Shortage</h3>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Test how schedules respond when buses become unavailable due to maintenance.
              </p>
              <span className="mt-4 inline-block text-xs font-semibold text-orange-600">
                {selectedScenario.type === "BUS_SHORTAGE" ? "Active Selection ✓" : "Select scenario →"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedScenario({
                  id: "sc-3",
                  name: "Crew Shortage",
                  type: "CREW_SHORTAGE",
                  description: "Analyze the impact of reduced driver and conductor availability.",
                });
                setResult(null);
              }}
              className={`rounded-2xl border p-6 text-left shadow-sm transition hover:-translate-y-1 ${
                selectedScenario.type === "CREW_SHORTAGE"
                  ? "border-purple-500 bg-purple-50/20 ring-2 ring-purple-500/20"
                  : "border-slate-200 bg-white hover:border-purple-300"
              }`}
            >
              <div className="text-3xl">👥</div>
              <h3 className="mt-4 font-bold">Crew Shortage</h3>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Analyze the impact of reduced driver and conductor availability.
              </p>
              <span className="mt-4 inline-block text-xs font-semibold text-purple-600">
                {selectedScenario.type === "CREW_SHORTAGE" ? "Active Selection ✓" : "Select scenario →"}
              </span>
            </button>
          </div>

          {/* Simulation Controls */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h3 className="text-lg font-bold">
                  Simulation Controls
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Target Scenario: <span className="font-semibold text-slate-800">{selectedScenario.name}</span>
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={runSimulation}
                  disabled={running}
                  className="rounded-lg bg-blue-600 px-5 py-3 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {running ? "Running Engine..." : "▶ Run Simulation"}
                </button>

                <button
                  type="button"
                  onClick={resetSimulation}
                  className="rounded-lg border border-slate-200 px-5 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Error / Offline Notice */}
          {error && (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
              ⚠️ {error}
            </div>
          )}

          {/* Results */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold">Simulation Results</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Estimated operational impact & live database evaluation
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  running
                    ? "bg-blue-50 text-blue-700"
                    : result
                    ? "bg-green-50 text-green-700"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {running ? "Processing" : result ? "Completed" : "Ready"}
              </span>
            </div>

            {running && (
              <div className="mt-6 rounded-xl bg-blue-50 p-5 text-sm text-blue-700 animate-pulse">
                ⚙️ FastAPI backend is querying PostgreSQL to evaluate the scenario...
              </div>
            )}

            {!running && !result && (
              <div className="mt-6 rounded-xl bg-slate-50 p-8 text-center">
                <div className="text-4xl text-slate-300">◉</div>
                <p className="mt-3 font-semibold text-slate-700">
                  No simulation active
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Select a scenario above and click Run Simulation.
                </p>
              </div>
            )}

            {!running && result && (
              <div className="mt-6">
                <div className="rounded-xl border border-green-200 bg-green-50 p-5">
                  <p className="font-semibold text-green-800">
                    ✓ Simulation Complete
                  </p>
                  <p className="mt-2 text-sm leading-6 text-green-700">
                    {result.summary}
                  </p>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl bg-slate-50 p-5 border border-slate-100">
                    <p className="text-xs text-slate-500">Buses Evaluated</p>
                    <p className="mt-2 text-2xl font-bold">{result.buses_evaluated}</p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-5 border border-slate-100">
                    <p className="text-xs text-slate-500">Routes Evaluated</p>
                    <p className="mt-2 text-2xl font-bold">{result.routes_evaluated}</p>
                  </div>

                  <div className="rounded-xl bg-green-50 p-5 border border-green-100">
                    <p className="text-xs text-green-600">Feasibility Score</p>
                    <p className="mt-2 text-2xl font-bold text-green-700">{result.feasibility}%</p>
                  </div>

                  <div className="rounded-xl bg-blue-50 p-5 border border-blue-100">
                    <p className="text-xs text-blue-600">Efficiency Delta</p>
                    <p className="mt-2 text-2xl font-bold text-blue-700">{result.optimization_delta}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}