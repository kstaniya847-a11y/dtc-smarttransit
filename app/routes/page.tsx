"use client";

import {
  MapContainer,
  TileLayer,
  Polyline,
  CircleMarker,
  Popup,
  useMapEvents,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import Sidebar from "@/components/layout/Sidebar";

type Route = {
  id: string;
  name: string;
  origin: string;
  destination: string;
  distance_km: number;
  estimated_time_min: number;
  status: string;
  depot: string;
  stops: string[];
};

type RouteForm = {
  id: string;
  name: string;
  origin: string;
  destination: string;
  distance_km: string;
  estimated_time_min: string;
  depot: string;
  stops: string;
};

const initialForm: RouteForm = {
  id: "",
  name: "",
  origin: "",
  destination: "",
  distance_km: "",
  estimated_time_min: "",
  depot: "Rohini Depot",
  stops: "",
};

const delhiCenter: [number, number] = [28.6139, 77.209];

const mapRoutes = [
  {
    id: "R42",
    name: "Route 42",
    color: "#2563eb",
    points: [
      [28.6139, 77.209],
      [28.6205, 77.2185],
      [28.632, 77.221],
      [28.645, 77.215],
      [28.657, 77.208],
    ] as [number, number][],
  },
  {
    id: "R18",
    name: "Route 18",
    color: "#16a34a",
    points: [
      [28.58, 77.22],
      [28.59, 77.225],
      [28.602, 77.23],
      [28.6139, 77.209],
      [28.625, 77.2],
    ] as [number, number][],
  },
  {
    id: "R71",
    name: "Route 71",
    color: "#9333ea",
    points: [
      [28.63, 77.19],
      [28.635, 77.2],
      [28.645, 77.215],
      [28.655, 77.225],
      [28.665, 77.235],
    ] as [number, number][],
  },
];

const stops = [
  {
    name: "Kashmere Gate",
    position: [28.6667, 77.2333] as [number, number],
  },
  {
    name: "Connaught Place",
    position: [28.6315, 77.2167] as [number, number],
  },
  {
    name: "India Gate",
    position: [28.6129, 77.2295] as [number, number],
  },
  {
    name: "Saket",
    position: [28.5244, 77.2066] as [number, number],
  },
];

function calculateDistance(points: [number, number][]): number {
  if (points.length < 2) return 0;
  const earthRadius = 6371;
  let totalDistance = 0;

  for (let i = 1; i < points.length; i++) {
    const [lat1, lon1] = points[i - 1];
    const [lat2, lon2] = points[i];

    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    totalDistance += earthRadius * c;
  }

  return totalDistance;
}

function MapClickHandler({
  drawing,
  onPointAdded,
}: {
  drawing: boolean;
  onPointAdded: (point: [number, number]) => void;
}) {
  useMapEvents({
    click(event) {
      if (drawing) {
        onPointAdded([event.latlng.lat, event.latlng.lng]);
      }
    },
  });

  return null;
}

export default function RoutesPage() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showAddForm, setShowAddForm] = useState(false);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState<RouteForm>(initialForm);

  const [drawing, setDrawing] = useState(false);
  const [proposedRoute, setProposedRoute] = useState<[number, number][]>([]);
  const [analyzed, setAnalyzed] = useState(false);

  async function fetchRoutes() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("http://127.0.0.1:8000/api/routes");
      if (!response.ok) throw new Error("Failed to fetch routes");

      const result = await response.json();
      setRoutes(result.data || result || []);
    } catch (err) {
      console.error(err);
      setError("Unable to connect to the FastAPI backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRoutes();
  }, []);

  function updateForm(field: keyof RouteForm, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleAddRoute(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAdding(true);
    setError("");
    setSuccess("");

    try {
      const routeStops = form.stops
        .split(",")
        .map((stop) => stop.trim())
        .filter(Boolean);

      const response = await fetch("http://127.0.0.1:8000/api/routes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: form.id.toUpperCase(),
          name: form.name,
          origin: form.origin,
          destination: form.destination,
          distance_km: Number(form.distance_km),
          estimated_time_min: Number(form.estimated_time_min),
          depot: form.depot,
          stops: routeStops,
        }),
      });

      const result = await response.json();
      if (!response.ok || result.error) {
        throw new Error(result.error || "Failed to add route");
      }

      setRoutes((current) => [...current, result.data || result]);
      setForm(initialForm);
      setShowAddForm(false);
      setSuccess("Route added successfully.");

      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Unable to add route.");
    } finally {
      setAdding(false);
    }
  }

  const distance = calculateDistance(proposedRoute);

  function addPoint(point: [number, number]) {
    setProposedRoute((current) => [...current, point]);
    setAnalyzed(false);
  }

  function clearRoute() {
    setProposedRoute([]);
    setAnalyzed(false);
    setDrawing(false);
  }

  function analyzeRoute() {
    if (proposedRoute.length < 2) {
      alert("Please select at least 2 points on the map.");
      return;
    }
    setDrawing(false);
    setAnalyzed(true);
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <Sidebar />

      <section className="lg:ml-64">
        {/* Header */}
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                DTC SMARTTRANSIT AI
              </p>
              <h1 className="mt-1 text-2xl font-bold">Route Management</h1>
              <p className="mt-1 text-sm text-slate-500">
                Plan, analyze and manage DTC bus routes.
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
              + Add Route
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

          {/* Add Route Form Modal / Drawer */}
          {showAddForm && (
            <div className="mb-6 rounded-2xl border border-blue-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                    Route Management
                  </p>
                  <h2 className="mt-1 text-xl font-bold">Add New Route</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Enter the details of the new DTC route.
                  </p>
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

              <form onSubmit={handleAddRoute} className="mt-6 grid gap-5 md:grid-cols-2">
                <div>
                  <label className="text-sm font-semibold">Route ID</label>
                  <input
                    required
                    value={form.id}
                    onChange={(e) => updateForm("id", e.target.value)}
                    placeholder="R99"
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold">Route Name</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => updateForm("name", e.target.value)}
                    placeholder="Route 99"
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold">Origin</label>
                  <input
                    required
                    value={form.origin}
                    onChange={(e) => updateForm("origin", e.target.value)}
                    placeholder="Rohini"
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold">Destination</label>
                  <input
                    required
                    value={form.destination}
                    onChange={(e) => updateForm("destination", e.target.value)}
                    placeholder="India Gate"
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold">Distance (km)</label>
                  <input
                    required
                    type="number"
                    min="1"
                    step="0.1"
                    value={form.distance_km}
                    onChange={(e) => updateForm("distance_km", e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold">Estimated Time (minutes)</label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.estimated_time_min}
                    onChange={(e) => updateForm("estimated_time_min", e.target.value)}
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
                  <label className="text-sm font-semibold">Stops</label>
                  <input
                    required
                    value={form.stops}
                    onChange={(e) => updateForm("stops", e.target.value)}
                    placeholder="Rohini, Connaught Place, India Gate"
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                  />
                  <p className="mt-1 text-xs text-slate-400">Separate stops using commas.</p>
                </div>

                <div className="flex gap-3 md:col-span-2">
                  <button
                    type="submit"
                    disabled={adding}
                    className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {adding ? "Adding Route..." : "Add Route"}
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

          {/* Metric Summary */}
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Total Routes</p>
              <p className="mt-2 text-3xl font-bold">{routes.length}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Active Routes</p>
              <p className="mt-2 text-3xl font-bold text-green-600">
                {routes.filter((route) => route.status === "ACTIVE").length || routes.length}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Proposed Route Points</p>
              <p className="mt-2 text-3xl font-bold text-orange-600">{proposedRoute.length}</p>
            </div>
          </div>

          {/* Route List */}
          <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-5">
              <h2 className="font-bold">Active Route Directory</h2>
              <p className="mt-1 text-sm text-slate-500">
                Routes managed by the DTC SmartTransit platform.
              </p>
            </div>

            {loading ? (
              <div className="p-8 text-center text-sm text-slate-500">Loading routes...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-6 py-4">Route</th>
                      <th className="px-6 py-4">Origin</th>
                      <th className="px-6 py-4">Destination</th>
                      <th className="px-6 py-4">Distance</th>
                      <th className="px-6 py-4">Time</th>
                      <th className="px-6 py-4">Depot</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {routes.map((route) => (
                      <tr key={route.id} className="hover:bg-slate-50">
                        <td className="px-6 py-5">
                          <p className="font-bold">{route.id}</p>
                          <p className="text-xs text-slate-500">{route.name}</p>
                        </td>
                        <td className="px-6 py-5">{route.origin}</td>
                        <td className="px-6 py-5">{route.destination}</td>
                        <td className="px-6 py-5">{route.distance_km} km</td>
                        <td className="px-6 py-5">{route.estimated_time_min} min</td>
                        <td className="px-6 py-5">{route.depot}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Map Controls & GIS Component */}
          <div className="mb-6">
            <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold">GIS Route Planning</h2>
                <p className="text-sm text-slate-500">
                  Draw a proposed route directly on the map and analyze its distance.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDrawing(!drawing)}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                    drawing ? "bg-amber-600 text-white" : "bg-slate-800 text-white hover:bg-slate-700"
                  }`}
                >
                  {drawing ? "✏️ Drawing Mode Active" : "+ Draw Route"}
                </button>
                {proposedRoute.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={analyzeRoute}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Analyze
                    </button>
                    <button
                      type="button"
                      onClick={clearRoute}
                      className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Clear
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Analysis Box */}
            {analyzed && (
              <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-xs text-blue-900">
                <p className="font-bold">Proposed Route Analysis:</p>
                <p className="mt-1">
                  Total Waypoints: {proposedRoute.length} | Calculated Length:{" "}
                  <strong>{distance.toFixed(2)} km</strong> | Est. Travel Time:{" "}
                  <strong>{Math.round(distance * 3)} mins</strong>
                </p>
              </div>
            )}

            <div className="relative h-[600px] w-full overflow-hidden rounded-2xl border border-slate-200">
              <MapContainer
                center={delhiCenter}
                zoom={11}
                scrollWheelZoom={true}
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapClickHandler drawing={drawing} onPointAdded={addPoint} />

                {/* Existing Fixed Routes */}
                {mapRoutes.map((route) => (
                  <Polyline
                    key={route.id}
                    positions={route.points}
                    pathOptions={{ color: route.color, weight: 4, opacity: 0.7 }}
                  >
                    <Popup>
                      <strong>{route.name}</strong> ({route.id})
                    </Popup>
                  </Polyline>
                ))}

                {/* Interactive Proposed Route */}
                {proposedRoute.length > 0 && (
                  <Polyline
                    positions={proposedRoute}
                    pathOptions={{ color: "#ef4444", weight: 5, dashArray: "8, 8" }}
                  />
                )}

                {/* Interactive Waypoints */}
                {proposedRoute.map((point, idx) => (
                  <CircleMarker
                    key={idx}
                    center={point}
                    radius={6}
                    pathOptions={{ color: "#ef4444", fillColor: "#ffffff", fillOpacity: 1 }}
                  >
                    <Popup>Stop #{idx + 1}</Popup>
                  </CircleMarker>
                ))}

                {/* Bus Stop Markers */}
                {stops.map((stop, idx) => (
                  <CircleMarker
                    key={idx}
                    center={stop.position}
                    radius={5}
                    pathOptions={{ color: "#2563eb", fillColor: "#2563eb", fillOpacity: 0.6 }}
                  >
                    <Popup>
                      <strong>{stop.name}</strong>
                    </Popup>
                  </CircleMarker>
                ))}
              </MapContainer>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}