import { useState, useEffect } from "react";
import type { Renovation } from "../types";
import * as api from "../api";

interface Props {
  onSelect: (r: Renovation) => void;
  onAdd: () => void;
}

const STATUSES = ["all", "planned", "in_progress", "completed", "on_hold"];
const STATUS_LABELS: Record<string, string> = {
  planned: "Planned", in_progress: "In Progress", completed: "Completed", on_hold: "On Hold",
};
const STATUS_COLORS: Record<string, string> = {
  planned: "bg-slate-700 text-slate-300",
  in_progress: "bg-teal-900/40 text-teal-400",
  completed: "bg-green-900/40 text-green-400",
  on_hold: "bg-amber-900/40 text-amber-400",
};

export default function RenovationList({ onSelect, onAdd }: Props) {
  const [renovations, setRenovations] = useState<Renovation[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const params = statusFilter !== "all" ? { status: statusFilter } : undefined;
    api.getRenovations(params).then(setRenovations).catch(() => {});
  }, [statusFilter]);

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-slate-100">Projects</h2>
        <button
          onClick={onAdd}
          className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-medium transition-colors"
        >
          + New Project
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs transition-colors ${
              statusFilter === s
                ? "bg-teal-600/20 text-teal-400 border border-teal-500/40"
                : "bg-slate-800/60 text-slate-500 border border-slate-700/40 hover:text-slate-300"
            }`}
          >
            {s === "all" ? "All" : STATUS_LABELS[s] || s}
          </button>
        ))}
      </div>

      {renovations.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">🔨</p>
          <p className="text-slate-400">No projects yet.</p>
          <p className="text-slate-500 text-sm mt-1">Track your home improvement projects here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {renovations.map((r) => (
            <button
              key={r.id}
              onClick={() => onSelect(r)}
              className="w-full text-left p-4 rounded-xl bg-slate-900/80 border border-slate-800/60 hover:border-teal-700/40 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-slate-200">{r.title}</p>
                  {r.description && <p className="text-sm text-slate-500 mt-0.5 line-clamp-1">{r.description}</p>}
                  <div className="flex gap-3 mt-2 text-xs text-slate-500">
                    {r.start_date && <span>Started {r.start_date}</span>}
                    {r.photos.length > 0 && <span>{r.photos.length} photo{r.photos.length !== 1 ? "s" : ""}</span>}
                  </div>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  <span className={`text-xs px-2 py-1 rounded-full ${STATUS_COLORS[r.status] || "bg-slate-700 text-slate-300"}`}>
                    {STATUS_LABELS[r.status] || r.status}
                  </span>
                  {r.budget != null && (
                    <p className="text-xs text-slate-500 mt-1">
                      ${r.budget.toLocaleString()}
                      {r.actual_cost != null && (
                        <span className={r.actual_cost > r.budget ? " text-red-400" : " text-green-400"}>
                          {" "}/ ${r.actual_cost.toLocaleString()}
                        </span>
                      )}
                    </p>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
