import { useState, useEffect } from "react";
import type { Household, Property, MaintenanceTask, Renovation } from "../types";
import * as api from "../api";

interface Props {
  household: Household;
  onNavigate: (tab: string) => void;
}

export default function Overview({ household, onNavigate }: Props) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [overdueTasks, setOverdueTasks] = useState<MaintenanceTask[]>([]);
  const [activeRenos, setActiveRenos] = useState<Renovation[]>([]);
  const [docCount, setDocCount] = useState(0);
  const [applianceCount, setApplianceCount] = useState(0);

  useEffect(() => {
    api.getProperties().then(setProperties).catch(() => {});
    api.getMaintenance({ overdue: true }).then(setOverdueTasks).catch(() => {});
    api.getRenovations({ status: "in_progress" }).then(setActiveRenos).catch(() => {});
    api.getDocuments().then((d) => setDocCount(d.length)).catch(() => {});
    api.getAppliances().then((a) => setApplianceCount(a.length)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Hero */}
      <div className="apple-card rounded-2xl shadow-md p-6 bg-gradient-to-br from-teal-500/10 to-teal-600/5 dark:from-teal-500/20 dark:to-teal-800/10 card-enter">
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">{household.name}</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {properties.length} {properties.length === 1 ? "property" : "properties"} tracked
        </p>
        {household.invite_code && !household.user_b_id && (
          <div className="mt-4 apple-card rounded-xl p-3 shadow-sm">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Invite your partner</p>
            <p className="text-lg font-mono font-bold text-teal-600 dark:text-teal-400 tracking-widest">{household.invite_code}</p>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Properties", value: properties.length, icon: "🏠", tab: "properties" },
          { label: "Documents", value: docCount, icon: "📄", tab: "documents" },
          { label: "Appliances", value: applianceCount, icon: "⚙️", tab: "appliances" },
          { label: "Projects", value: activeRenos.length, icon: "🔨", tab: "projects" },
        ].map((s) => (
          <button
            key={s.tab}
            onClick={() => onNavigate(s.tab)}
            className="apple-card rounded-2xl shadow-md p-4 text-left apple-button hover:scale-[1.02] transition-transform card-enter"
          >
            <span className="text-2xl">{s.icon}</span>
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100 mt-2 tabular-nums">{s.value}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
          </button>
        ))}
      </div>

      {/* Overdue Maintenance */}
      {overdueTasks.length > 0 && (
        <div className="rounded-2xl shadow-md p-4 bg-red-50/80 dark:bg-red-950/30 backdrop-blur-xl border border-red-200/50 dark:border-red-800/30 card-enter">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-red-600 dark:text-red-400">Overdue Maintenance</h3>
            <button
              onClick={() => onNavigate("maintenance")}
              className="text-xs text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 apple-button font-medium"
            >
              View all →
            </button>
          </div>
          <div className="space-y-2">
            {overdueTasks.slice(0, 3).map((t) => (
              <div key={t.id} className="flex items-center justify-between py-1">
                <span className="text-sm text-gray-800 dark:text-gray-100">{t.title}</span>
                <span className="text-xs font-medium text-red-500 dark:text-red-400">Due {t.next_due}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Renovations */}
      {activeRenos.length > 0 && (
        <div className="animate-fadeIn">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300">Active Projects</h3>
            <button
              onClick={() => onNavigate("projects")}
              className="text-xs text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 apple-button font-medium"
            >
              View all →
            </button>
          </div>
          <div className="space-y-2">
            {activeRenos.slice(0, 3).map((r) => (
              <div key={r.id} className="apple-card rounded-2xl shadow-md p-4 flex items-center justify-between card-enter">
                <div>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{r.title}</p>
                  {r.budget != null && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Budget: ${r.budget.toLocaleString()}
                      {r.actual_cost != null && ` · Spent: $${r.actual_cost.toLocaleString()}`}
                    </p>
                  )}
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-400 font-medium">
                  In Progress
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Properties Quick List */}
      {properties.length > 0 && (
        <div className="animate-fadeIn">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300">Your Properties</h3>
            <button
              onClick={() => onNavigate("properties")}
              className="text-xs text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 apple-button font-medium"
            >
              View all →
            </button>
          </div>
          <div className="space-y-2">
            {properties.map((p) => (
              <div key={p.id} className="apple-card rounded-2xl shadow-md p-4 card-enter">
                <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{p.name}</p>
                {p.address && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {p.address}{p.city ? `, ${p.city}` : ""}{p.state ? `, ${p.state}` : ""}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {properties.length === 0 && overdueTasks.length === 0 && (
        <div className="apple-card rounded-2xl shadow-md p-12 text-center card-enter">
          <p className="text-4xl mb-3">🏡</p>
          <p className="text-gray-800 dark:text-gray-100 font-medium">No properties yet</p>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Add your first property to get started.</p>
          <button
            onClick={() => onNavigate("properties")}
            className="mt-6 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-5 py-3 rounded-xl font-semibold apple-button shadow-sm"
          >
            Add Property
          </button>
        </div>
      )}
    </div>
  );
}
