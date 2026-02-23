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
    <div className="space-y-6">
      {/* Hero */}
      <div className="p-6 rounded-xl bg-gradient-to-br from-teal-900/30 to-slate-900 border border-teal-800/20">
        <h2 className="text-xl font-bold text-slate-100">{household.name}</h2>
        <p className="text-sm text-slate-400 mt-1">
          {properties.length} {properties.length === 1 ? "property" : "properties"} tracked
        </p>
        {household.invite_code && !household.user_b_id && (
          <div className="mt-4 p-3 rounded-lg bg-slate-800/60 border border-slate-700/40">
            <p className="text-xs text-slate-500 mb-1">Invite your partner</p>
            <p className="text-lg font-mono font-bold text-teal-400 tracking-widest">{household.invite_code}</p>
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
            className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/60 hover:border-teal-700/40 transition-colors text-left"
          >
            <span className="text-2xl">{s.icon}</span>
            <p className="text-2xl font-bold text-slate-100 mt-2 tabular-nums">{s.value}</p>
            <p className="text-xs text-slate-500">{s.label}</p>
          </button>
        ))}
      </div>

      {/* Overdue Maintenance */}
      {overdueTasks.length > 0 && (
        <div className="p-4 rounded-xl bg-red-950/30 border border-red-800/30">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-red-400">Overdue Maintenance</h3>
            <button onClick={() => onNavigate("maintenance")} className="text-xs text-slate-500 hover:text-slate-300">
              View all →
            </button>
          </div>
          <div className="space-y-2">
            {overdueTasks.slice(0, 3).map((t) => (
              <div key={t.id} className="flex items-center justify-between">
                <span className="text-sm text-slate-300">{t.title}</span>
                <span className="text-xs text-red-400">Due {t.next_due}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Renovations */}
      {activeRenos.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-slate-400">Active Projects</h3>
            <button onClick={() => onNavigate("projects")} className="text-xs text-slate-500 hover:text-slate-300">
              View all →
            </button>
          </div>
          <div className="space-y-2">
            {activeRenos.slice(0, 3).map((r) => (
              <div key={r.id} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/40 flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-200">{r.title}</p>
                  {r.budget != null && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      Budget: ${r.budget.toLocaleString()}
                      {r.actual_cost != null && ` · Spent: $${r.actual_cost.toLocaleString()}`}
                    </p>
                  )}
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-teal-900/40 text-teal-400">In Progress</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Properties Quick List */}
      {properties.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-slate-400">Your Properties</h3>
            <button onClick={() => onNavigate("properties")} className="text-xs text-slate-500 hover:text-slate-300">
              View all →
            </button>
          </div>
          <div className="space-y-2">
            {properties.map((p) => (
              <div key={p.id} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/40">
                <p className="text-sm font-medium text-slate-200">{p.name}</p>
                {p.address && <p className="text-xs text-slate-500 mt-0.5">{p.address}{p.city ? `, ${p.city}` : ""}{p.state ? `, ${p.state}` : ""}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {properties.length === 0 && overdueTasks.length === 0 && (
        <div className="text-center py-12">
          <p className="text-4xl mb-3">🏡</p>
          <p className="text-slate-400">Add your first property to get started.</p>
          <button
            onClick={() => onNavigate("properties")}
            className="mt-4 px-6 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-medium transition-colors"
          >
            Add Property
          </button>
        </div>
      )}
    </div>
  );
}
