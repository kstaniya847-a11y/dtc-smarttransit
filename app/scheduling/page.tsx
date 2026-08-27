"use client";

import React, { useState, useEffect } from "react";

interface Schedule {
  id: number;
  trip_id: string;
  bus_number: string;
  route_name: string;
  driver_name: string;
  conductor_name: string;
  duty_type: string;
  time: string;
  status: string;
}

export default function SchedulingPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [dutyType, setDutyType] = useState<string>("LINKED");
  const [loading, setLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");

  // Fetch schedules from backend without client or server caching
  const fetchSchedules = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/schedules", {
        cache: "no-store",
        headers: {
          "Pragma": "no-cache",
          "Cache-Control": "no-cache",
        },
      });
      if (!res.ok) throw new Error("Failed to fetch schedules");
      const data = await res.json();
      setSchedules(data);
    } catch (err) {
      console.error("Error loading schedules:", err);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  // Handler to generate duty-specific schedules
  const handleGenerateSchedule = async () => {
    setLoading(true);
    setMessage("");

    try {
      // 1. Post duty_type payload to generation endpoint
      const response = await fetch("http://localhost:8000/api/schedules/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ duty_type: dutyType }),
      });

      if (!response.ok) {
        throw new Error("Generation failed");
      }

      const result = await response.json();
      setMessage(result.message);

      // 2. Refresh schedules state immediately
      await fetchSchedules();
    } catch (err) {
      console.error("Error generating schedules:", err);
      setMessage("Failed to generate schedule. Check backend server logs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Bus & Crew Schedule Management</h1>

      {/* Control Panel */}
      <div className="flex flex-wrap items-center gap-4 mb-6 bg-gray-50 p-4 rounded-lg border">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Duty Type
          </label>
          <select
            value={dutyType}
            onChange={(e) => setDutyType(e.target.value)}
            className="border rounded p-2 bg-white text-black min-w-[180px]"
          >
            <option value="LINKED">Linked Duty</option>
            <option value="UNLINKED">Unlinked Duty</option>
          </select>
        </div>

        <div className="self-end">
          <button
            onClick={handleGenerateSchedule}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded disabled:opacity-50"
          >
            {loading ? "Generating..." : "Generate Schedule"}
          </button>
        </div>
      </div>

      {message && (
        <div className="mb-4 p-3 bg-blue-50 text-blue-700 border border-blue-200 rounded">
          {message}
        </div>
      )}

      {/* Schedules Data Table */}
      <div className="overflow-x-auto border rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-100 border-b">
              <th className="p-3 font-semibold">Trip ID</th>
              <th className="p-3 font-semibold">Duty Type</th>
              <th className="p-3 font-semibold">Bus Fleet</th>
              <th className="p-3 font-semibold">Route</th>
              <th className="p-3 font-semibold">Driver</th>
              <th className="p-3 font-semibold">Conductor</th>
              <th className="p-3 font-semibold">Time Window</th>
              <th className="p-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {schedules.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-4 text-center text-gray-500">
                  No active schedules found. Select a duty type and click generate.
                </td>
              </tr>
            ) : (
              schedules.map((item) => (
                <tr key={item.id} className="border-b hover:bg-gray-50">
                  <td className="p-3 font-mono text-sm">{item.trip_id}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded ${
                        item.duty_type === "UNLINKED"
                          ? "bg-purple-100 text-purple-800"
                          : "bg-green-100 text-green-800"
                      }`}
                    >
                      {item.duty_type}
                    </span>
                  </td>
                  <td className="p-3">{item.bus_number}</td>
                  <td className="p-3">{item.route_name}</td>
                  <td className="p-3">{item.driver_name}</td>
                  <td className="p-3">{item.conductor_name}</td>
                  <td className="p-3 text-sm text-gray-600">{item.time}</td>
                  <td className="p-3">
                    <span className="px-2 py-1 text-xs bg-gray-200 text-gray-800 rounded">
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}