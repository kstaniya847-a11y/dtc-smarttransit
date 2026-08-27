"use client";

import { usePathname, useRouter } from "next/navigation";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: "⌂" },
  { name: "Buses", path: "/buses", icon: "🚌" },
  { name: "Crew", path: "/crew", icon: "👥" },
  { name: "Routes", path: "/routes", icon: "⌁" },
  { name: "Scheduling", path: "/scheduling", icon: "◷" },
  { name: "Conflicts", path: "/conflicts", icon: "⚠" },
  { name: "Simulation", path: "/simulation", icon: "◉" },
  { name: "AI Assistant", path: "/ai-assistant", icon: "✦" },
  { name: "Reports", path: "/reports", icon: "▤" },
];

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();

  function handleNavigation(path: string) {
    if (pathname !== path) {
      router.push(path);
    }
  }

  return (
    <aside className="fixed left-0 top-0 z-30 hidden h-screen w-64 border-r border-slate-800 bg-slate-950 text-white lg:block">
      
      {/* Logo */}
      <div className="flex h-20 items-center border-b border-slate-800 px-6">
        <div>
          <h1 className="text-lg font-bold tracking-wide">
            DTC SmartTransit
          </h1>

          <p className="text-xs text-slate-400">
            AI Operations Platform
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="px-3 py-6">
        {menuItems.map((item) => {
          const isActive =
            pathname === item.path ||
            (item.path === "/dashboard" && pathname === "/");

          return (
            <button
              key={item.name}
              type="button"
              onClick={() => handleNavigation(item.path)}
              className={`mb-1 flex w-full items-center rounded-lg px-4 py-3 text-left text-sm transition-all duration-200 ${
                isActive
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <span className="mr-3 flex w-5 items-center justify-center text-base">
                {item.icon}
              </span>

              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* System Status */}
      <div className="absolute bottom-0 w-full border-t border-slate-800 p-4">
        <div className="rounded-xl bg-slate-900 p-4">
          <p className="text-xs text-slate-400">
            SYSTEM STATUS
          </p>

          <div className="mt-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-green-400" />

            <span className="text-sm">
              All systems operational
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}