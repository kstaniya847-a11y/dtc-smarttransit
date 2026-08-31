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

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/reports')
      .then((res) => res.json())
      .then((data) => {
        setReports(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching reports:', err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-8 font-sans">Loading system reports...</div>;

  return (
    <div className="p-8 font-sans max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">System Operational Reports</h1>
      {reports && (
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 border rounded shadow-sm">
            <p className="text-gray-500">Fleet Utilization</p>
            <p className="text-2xl font-bold">{reports.fleet_utilization_pct}%</p>
          </div>
          <div className="p-4 border rounded shadow-sm">
            <p className="text-gray-500">Crew Utilization</p>
            <p className="text-2xl font-bold">{reports.crew_utilization_pct}%</p>
          </div>
          <div className="p-4 border rounded shadow-sm">
            <p className="text-gray-500">Active Routes</p>
            <p className="text-2xl font-bold">{reports.total_active_routes}</p>
          </div>
          <div className="p-4 border rounded shadow-sm">
            <p className="text-gray-500">Open Conflicts</p>
            <p className="text-2xl font-bold">{reports.open_conflicts}</p>
          </div>
        </div>
      )}
    </div>
  );
}