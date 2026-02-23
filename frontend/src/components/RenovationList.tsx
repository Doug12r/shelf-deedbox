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
const STATUS_BADGE: Record<string, string> = {
  planned: "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400",
  in_progress: "bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400",
  completed: "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400",
  on_hold: "bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400",
};

export default function RenovationList({ onSelect, onAdd }: Props) {
  const [renovations, setRenovations] = useState<Renovation[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const params = statusFilter !== "all" ? { status: statusFilter } : undefined;
    api.getRenovations(params).then(setRenovations).catch(() => {});
  }, [statusFilter]);

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Projects</h2>
        <button
          onClick={onAdd}
          className="bg-gradient-to-r from-teal-500 to-teal-600 text-white px-5 py-3 rounded-xl font-semibold apple-button shadow-sm text-sm"
        >
          + New Project
        </button>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-5">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={
              statusFilter === s
                ? "bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-full px-3.5 py-1.5 text-xs font-semibold apple-button shadow-sm"
                : "apple-card rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 apple-button"
            }
          >
            {s === "all" ? "All" : STATUS_LABELS[s] || s}
          </button>
        ))}
      </div>

      {/* Renovation Cards */}
      {renovations.length === 0 ? (
        <div className="apple-card rounded-2xl shadow-md p-12 text-center card-enter">
          <p className="text-4xl mb-3">{"\uD83D\uDD28"}</p>
          <p className="text-gray-800 dark:text-gray-100 font-medium">No projects yet</p>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Track your home improvement projects here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {renovations.map((r) => (
            <button
              key={r.id}
              onClick={() => onSelect(r)}
              className="w-full text-left apple-card rounded-2xl shadow-md p-4 card-enter apple-button hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-800 dark:text-gray-100">{r.title}</p>
                  {r.description && (
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">{r.description}</p>
                  )}
                  <div className="flex gap-3 mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {r.start_date && <span>Started {r.start_date}</span>}
                    {r.photos.length > 0 && (
                      <span>{r.photos.length} photo{r.photos.length !== 1 ? "s" : ""}</span>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0 space-y-2">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${STATUS_BADGE[r.status] || "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"}`}>
                    {STATUS_LABELS[r.status] || r.status}
                  </span>
                  {r.budget != null && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      <span className="font-medium">${r.budget.toLocaleString()}</span>
                      {r.actual_cost != null && (
                        <span className={r.actual_cost > r.budget ? " text-red-500 dark:text-red-400 font-semibold" : " text-emerald-500 dark:text-emerald-400 font-semibold"}>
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
