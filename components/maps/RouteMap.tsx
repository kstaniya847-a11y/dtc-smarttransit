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
import { useState } from "react";

type Point = [number, number];

type Route = {
  id: string;
  name: string;
  color: string;
  points: Point[];
};

type Analysis = {
  distance: number;
  stops: number;
  travelTime: number;
  overlapPercentage: number;
  nearbyRoute: string;
  risk: "LOW" | "MEDIUM" | "HIGH";
};

const delhiCenter: Point = [28.6139, 77.209];

const routes: Route[] = [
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
    ],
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
    ],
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
    ],
  },
];

const stops = [
  {
    name: "Kashmere Gate",
    position: [28.6667, 77.2333] as Point,
  },
  {
    name: "Connaught Place",
    position: [28.6315, 77.2167] as Point,
  },
  {
    name: "India Gate",
    position: [28.6129, 77.2295] as Point,
  },
  {
    name: "Saket",
    position: [28.5244, 77.2066] as Point,
  },
];

/* =========================================================
   DISTANCE CALCULATION
   ========================================================= */

function calculateDistance(points: Point[]): number {
  if (points.length < 2) {
    return 0;
  }

  const earthRadius = 6371;
  let totalDistance = 0;

  for (let i = 1; i < points.length; i++) {
    const previous = points[i - 1];
    const current = points[i];

    if (!previous || !current) {
      continue;
    }

    const [lat1, lon1] = previous;
    const [lat2, lon2] = current;

    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;

    const c =
      2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    totalDistance += earthRadius * c;
  }

  return totalDistance;
}

/* =========================================================
   OVERLAP ANALYSIS
   ========================================================= */

function calculateOverlap(
  proposedRoute: Point[],
  existingRoutes: Route[]
): {
  routeName: string;
  overlapPercentage: number;
} {
  if (proposedRoute.length < 2) {
    return {
      routeName: "None",
      overlapPercentage: 0,
    };
  }

  let closestRoute = "None";
  let highestOverlap = 0;

  existingRoutes.forEach((route) => {
    if (!route.points || route.points.length === 0) {
      return;
    }

    let nearbyPoints = 0;

    proposedRoute.forEach((proposedPoint) => {
      const [lat1, lon1] = proposedPoint;

      route.points.forEach((existingPoint) => {
        const [lat2, lon2] = existingPoint;

        const latDifference = Math.abs(lat1 - lat2);
        const lonDifference = Math.abs(lon1 - lon2);

        if (
          latDifference < 0.008 &&
          lonDifference < 0.008
        ) {
          nearbyPoints++;
        }
      });
    });

    const possibleMatches =
      proposedRoute.length * route.points.length;

    const percentage =
      possibleMatches > 0
        ? Math.min(
            Math.round(
              (nearbyPoints / possibleMatches) * 100 * 4
            ),
            100
          )
        : 0;

    if (percentage > highestOverlap) {
      highestOverlap = percentage;
      closestRoute = route.name;
    }
  });

  return {
    routeName: closestRoute,
    overlapPercentage: highestOverlap,
  };
}

/* =========================================================
   MAP CLICK HANDLER
   ========================================================= */

function MapClickHandler({
  drawing,
  onPointAdded,
}: {
  drawing: boolean;
  onPointAdded: (point: Point) => void;
}) {
  useMapEvents({
    click(event) {
      if (!drawing) {
        return;
      }

      onPointAdded([
        event.latlng.lat,
        event.latlng.lng,
      ]);
    },
  });

  return null;
}

/* =========================================================
   ROUTE MAP
   ========================================================= */

export default function RouteMap() {
  const [drawing, setDrawing] = useState(false);

  const [proposedRoute, setProposedRoute] =
    useState<Point[]>([]);

  const [analyzed, setAnalyzed] = useState(false);

  const [analysis, setAnalysis] =
    useState<Analysis>({
      distance: 0,
      stops: 0,
      travelTime: 0,
      overlapPercentage: 0,
      nearbyRoute: "None",
      risk: "LOW",
    });

  const distance = calculateDistance(proposedRoute);

  /* =========================================================
     ADD POINT
     ========================================================= */

  function addPoint(point: Point) {
    setProposedRoute((current) => [
      ...current,
      point,
    ]);

    setAnalyzed(false);
  }

  /* =========================================================
     CLEAR ROUTE
     ========================================================= */

  function clearRoute() {
    setProposedRoute([]);
    setDrawing(false);
    setAnalyzed(false);

    setAnalysis({
      distance: 0,
      stops: 0,
      travelTime: 0,
      overlapPercentage: 0,
      nearbyRoute: "None",
      risk: "LOW",
    });
  }

  /* =========================================================
     ANALYZE ROUTE
     ========================================================= */

  function analyzeRoute() {
    if (proposedRoute.length < 2) {
      alert(
        "Please select at least 2 points on the map."
      );
      return;
    }

    const routeDistance =
      calculateDistance(proposedRoute);

    /*
      DEMO ESTIMATION

      Average speed = 25 km/h.

      Later this can be replaced by:
      - GIS road network
      - Traffic data
      - DTC historical travel time
      - AI optimization
    */

    const estimatedTravelTime = Math.max(
      1,
      Math.round(
        (routeDistance / 25) * 60
      )
    );

    const overlap = calculateOverlap(
      proposedRoute,
      routes
    );

    let risk: "LOW" | "MEDIUM" | "HIGH" =
      "LOW";

    if (overlap.overlapPercentage >= 50) {
      risk = "HIGH";
    } else if (
      overlap.overlapPercentage >= 25
    ) {
      risk = "MEDIUM";
    }

    setAnalysis({
      distance: routeDistance,
      stops: proposedRoute.length,
      travelTime: estimatedTravelTime,
      overlapPercentage:
        overlap.overlapPercentage,
      nearbyRoute: overlap.routeName,
      risk,
    });

    setDrawing(false);
    setAnalyzed(true);
  }

  return (
    <div className="relative h-[600px] w-full overflow-hidden rounded-2xl border border-slate-200">
      {/* =====================================================
          MAP
      ===================================================== */}

      <MapContainer
        center={delhiCenter}
        zoom={11}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler
          drawing={drawing}
          onPointAdded={addPoint}
        />

        {/* =================================================
            EXISTING ROUTES
        ================================================= */}

        {routes.map((route) => (
          <Polyline
            key={route.id}
            positions={route.points}
            pathOptions={{
              color: route.color,
              weight: 5,
              opacity: 0.8,
            }}
          >
            <Popup>
              <div>
                <strong>{route.name}</strong>
                <br />
                Route ID: {route.id}
              </div>
            </Popup>
          </Polyline>
        ))}

        {/* =================================================
            EXISTING STOPS
        ================================================= */}

        {stops.map((stop) => (
          <CircleMarker
            key={stop.name}
            center={stop.position}
            radius={7}
            pathOptions={{
              color: "#ffffff",
              fillColor: "#ef4444",
              fillOpacity: 1,
              weight: 2,
            }}
          >
            <Popup>
              <strong>{stop.name}</strong>
              <br />
              DTC Stop
            </Popup>
          </CircleMarker>
        ))}

        {/* =================================================
            PROPOSED ROUTE
        ================================================= */}

        {proposedRoute.length >= 2 && (
          <Polyline
            positions={proposedRoute}
            pathOptions={{
              color: "#f97316",
              weight: 6,
              opacity: 0.95,
              dashArray: "10 8",
            }}
          />
        )}

        {/* =================================================
            PROPOSED POINTS
        ================================================= */}

        {proposedRoute.map(
          (point, index) => (
            <CircleMarker
              key={`${point[0]}-${point[1]}-${index}`}
              center={point}
              radius={6}
              pathOptions={{
                color: "#ffffff",
                fillColor: "#f97316",
                fillOpacity: 1,
                weight: 2,
              }}
            >
              <Popup>
                <strong>
                  Proposed Stop {index + 1}
                </strong>
              </Popup>
            </CircleMarker>
          )
        )}
      </MapContainer>

      {/* =====================================================
          ROUTE PLANNER PANEL
      ===================================================== */}

      <div className="absolute left-4 top-4 z-[1000] w-[310px] max-h-[570px] overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Route Planner
        </p>

        <h3 className="mt-1 text-lg font-bold text-slate-900">
          Proposed Route
        </h3>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          Click points on the map to create and
          analyze a proposed route.
        </p>

        {/* =================================================
            BACKEND STATUS
        ================================================= */}

        <div className="mt-3 rounded-lg border border-green-200 bg-green-50 px-3 py-2">
          <p className="text-xs font-semibold text-green-700">
            ✓ 3 routes loaded
          </p>

          <p className="mt-1 text-[10px] text-green-600">
            GIS route data available for analysis
          </p>
        </div>

        {/* =================================================
            BUTTONS
        ================================================= */}

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            onClick={() =>
              setDrawing(
                (current) => !current
              )
            }
            className={`rounded-lg px-3 py-2 text-xs font-semibold text-white transition ${
              drawing
                ? "bg-orange-600 hover:bg-orange-700"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {drawing
              ? "Stop Drawing"
              : "Start Drawing"}
          </button>

          <button
            onClick={clearRoute}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Clear
          </button>
        </div>

        {/* =================================================
            ANALYZE
        ================================================= */}

        <button
          onClick={analyzeRoute}
          disabled={
            proposedRoute.length < 2
          }
          className="mt-2 w-full rounded-lg bg-slate-900 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Analyze Route
        </button>

        {/* =================================================
            BASIC STATISTICS
        ================================================= */}

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-[10px] font-medium uppercase text-slate-400">
              Points
            </p>

            <p className="mt-1 text-xl font-bold text-slate-900">
              {proposedRoute.length}
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-[10px] font-medium uppercase text-slate-400">
              Distance
            </p>

            <p className="mt-1 text-xl font-bold text-slate-900">
              {distance.toFixed(1)}
              <span className="ml-1 text-xs font-medium text-slate-500">
                km
              </span>
            </p>
          </div>
        </div>

        {/* =================================================
            DRAWING STATUS
        ================================================= */}

        {drawing && (
          <div className="mt-3 rounded-lg border border-orange-200 bg-orange-50 p-3">
            <p className="text-xs font-bold text-orange-800">
              🟠 Drawing mode active
            </p>

            <p className="mt-1 text-[11px] leading-4 text-orange-700">
              Click on the map to add route
              points.
            </p>
          </div>
        )}

        {/* =================================================
            ANALYSIS RESULTS
        ================================================= */}

        {analyzed && (
          <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-green-800">
                ✓ Route Analysis Complete
              </p>

              <span className="rounded-full bg-green-100 px-2 py-1 text-[10px] font-bold text-green-700">
                ANALYZED
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {/* Distance */}

              <div className="flex items-center justify-between border-b border-green-100 pb-2">
                <span className="text-xs text-slate-600">
                  Distance
                </span>

                <strong className="text-sm text-slate-900">
                  {analysis.distance.toFixed(1)} km
                </strong>
              </div>

              {/* Stops */}

              <div className="flex items-center justify-between border-b border-green-100 pb-2">
                <span className="text-xs text-slate-600">
                  Stops / Points
                </span>

                <strong className="text-sm text-slate-900">
                  {analysis.stops}
                </strong>
              </div>

              {/* Travel Time */}

              <div className="flex items-center justify-between border-b border-green-100 pb-2">
                <span className="text-xs text-slate-600">
                  Est. Travel Time
                </span>

                <strong className="text-sm text-slate-900">
                  {analysis.travelTime} min
                </strong>
              </div>

              {/* Overlap */}

              <div className="flex items-center justify-between border-b border-green-100 pb-2">
                <span className="text-xs text-slate-600">
                  Route Overlap
                </span>

                <strong className="text-sm text-slate-900">
                  {analysis.overlapPercentage}%
                </strong>
              </div>

              {/* Nearby Route */}

              <div className="flex items-center justify-between border-b border-green-100 pb-2">
                <span className="text-xs text-slate-600">
                  Nearby Route
                </span>

                <strong className="text-sm text-slate-900">
                  {analysis.nearbyRoute}
                </strong>
              </div>

              {/* Risk */}

              <div className="rounded-lg bg-white p-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Route Risk
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      analysis.risk === "HIGH"
                        ? "bg-red-100 text-red-700"
                        : analysis.risk ===
                          "MEDIUM"
                        ? "bg-orange-100 text-orange-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {analysis.risk}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =====================================================
          MAP LEGEND
      ===================================================== */}

      <div className="absolute bottom-4 right-4 z-[1000] rounded-xl bg-white p-4 text-xs shadow-xl">
        <p className="mb-3 font-bold text-slate-900">
          Map Legend
        </p>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-6 rounded bg-blue-600" />
            <span>Existing Route 42</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="h-1.5 w-6 rounded bg-green-600" />
            <span>Existing Route 18</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="h-1.5 w-6 rounded bg-purple-600" />
            <span>Existing Route 71</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="h-1.5 w-6 rounded bg-orange-500" />
            <span>Proposed Route</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-red-500" />
            <span>Existing Stop</span>
          </div>
        </div>
      </div>
    </div>
  );
}