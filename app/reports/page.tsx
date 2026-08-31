'use client';

import { useEffect, useState } from 'react';

interface ReportData {
  fleet_utilization_pct: number;
  crew_utilization_pct: number;
  total_active_routes: number;
  total_scheduled_trips: number;
  resolved_conflicts: number;
  open_conflicts: number;
}

export default function ReportsPage() {
  const [reports, setReports] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/reports')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch report metrics');
        return res.json();
      })
      .then((data: ReportData) => {
        setReports(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error loading reports:', err);
        setError('Could not fetch data from the FastAPI backend.');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-500 font-medium">
        Loading system reports...
      </div>
    );
  }

  if (error || !reports) {
    return (
      <div className="p-6 m-6 bg-red-50 border border-red-200 rounded-lg text-red-700">
        <h3 className="font-bold text-lg mb-1">Backend Connection Error</h3>
        <p className="text-sm">{error || 'Unable to retrieve reporting data.'}</p>
        <p className="text-xs text-gray-500 mt-2">
          Verify that Uvicorn is running at <code className="bg-gray-100 px-1 py-0.5 rounded">http://127.0.0.1:8000</code>.
        </p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">System Reports & Operations</h1>
        <p className="text-sm text-gray-500">
          Real-time metrics calculated from your active transit database.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Fleet Utilization</p>
          <p className="text-3xl font-bold text-blue-600 mt-2">{reports.fleet_utilization_pct}%</p>
          <p className="text-xs text-gray-500 mt-1">Active fleet vs total registered buses</p>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Crew Utilization</p>
          <p className="text-3xl font-bold text-emerald-600 mt-2">{reports.crew_utilization_pct}%</p>
          <p className="text-xs text-gray-500 mt-1">Assigned drivers & conductors</p>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Active Routes</p>
          <p className="text-3xl font-bold text-indigo-600 mt-2">{reports.total_active_routes}</p>
          <p className="text-xs text-gray-500 mt-1">Currently operating transit corridors</p>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Scheduled Trips</p>
          <p className="text-3xl font-bold text-purple-600 mt-2">{reports.total_scheduled_trips}</p>
          <p className="text-xs text-gray-500 mt-1">Dispatched trips for the active shift</p>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Open Conflicts</p>
          <p className="text-3xl font-bold text-amber-600 mt-2">{reports.open_conflicts}</p>
          <p className="text-xs text-gray-500 mt-1">Pending dispatch & duty overlaps</p>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Resolved Conflicts</p>
          <p className="text-3xl font-bold text-teal-600 mt-2">{reports.resolved_conflicts}</p>
          <p className="text-xs text-gray-500 mt-1">Total schedule adjustments completed</p>
        </div>
      </div>
    </div>
  );
}