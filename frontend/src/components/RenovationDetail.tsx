import { useState, useEffect } from "react";
import type { Renovation } from "../types";
import * as api from "../api";

interface Props {
  renovationId: string;
  onBack: () => void;
  onEdit: (r: Renovation) => void;
}

const STATUS_LABELS: Record<string, string> = {
  planned: "Planned", in_progress: "In Progress", completed: "Completed", on_hold: "On Hold",
};
const STATUS_BADGE: Record<string, string> = {
  planned: "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400",
  in_progress: "bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400",
  completed: "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400",
  on_hold: "bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400",
};

export default function RenovationDetail({ renovationId, onBack, onEdit }: Props) {
  const [reno, setReno] = useState<Renovation | null>(null);

  useEffect(() => {
    api.getRenovation(renovationId).then(setReno).catch(() => {});
  }, [renovationId]);

  if (!reno) return <p className="text-slate-500 dark:text-slate-400">Loading...</p>;

  const handleDelete = async () => {
    if (!confirm("Delete this project and all its photos?")) return;
    await api.deleteRenovation(renovationId);
    onBack();
  };

  const handleDeletePhoto = async (photoId: string) => {
    await api.deleteRenovationPhoto(photoId);
    api.getRenovation(renovationId).then(setReno).catch(() => {});
  };

  return (
    <div className="animate-fadeIn">
      <button onClick={onBack} className="text-sm text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 apple-button font-medium mb-4">
        {"\u2190"} Projects
      </button>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{reno.title}</h2>
          <span className={`inline-block text-xs px-2.5 py-1 rounded-full font-semibold mt-2 ${STATUS_BADGE[reno.status] || "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"}`}>
            {STATUS_LABELS[reno.status] || reno.status}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(reno)}
            className="apple-card rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 apple-button shadow-sm"
          >
            Edit
          </button>
          <button
            onClick={handleDelete}
            className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl px-3 py-1.5 text-xs font-medium apple-button"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {reno.start_date && (
          <div className="apple-card rounded-2xl shadow-md p-4 card-enter">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Started</p>
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{reno.start_date}</p>
          </div>
        )}
        {reno.end_date && (
          <div className="apple-card rounded-2xl shadow-md p-4 card-enter">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Completed</p>
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{reno.end_date}</p>
          </div>
        )}
        {reno.budget != null && (
          <div className="apple-card rounded-2xl shadow-md p-4 card-enter">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Budget</p>
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">${reno.budget.toLocaleString()}</p>
          </div>
        )}
        {reno.actual_cost != null && (
          <div className="apple-card rounded-2xl shadow-md p-4 card-enter">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Actual Cost</p>
            <p className={`text-sm font-bold ${reno.budget && reno.actual_cost > reno.budget ? "text-red-500 dark:text-red-400" : "text-emerald-500 dark:text-emerald-400"}`}>
              ${reno.actual_cost.toLocaleString()}
            </p>
          </div>
        )}
      </div>

      {/* Description */}
      {reno.description && (
        <div className="apple-card rounded-2xl shadow-md p-5 mb-5 card-enter">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2">Description</p>
          <p className="text-sm text-gray-800 dark:text-gray-100 leading-relaxed whitespace-pre-wrap">{reno.description}</p>
        </div>
      )}

      {/* Notes */}
      {reno.notes && (
        <div className="apple-card rounded-2xl shadow-md p-5 mb-5 card-enter">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2">Notes</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{reno.notes}</p>
        </div>
      )}

      {/* Photos */}
      {reno.photos.length > 0 && (
        <div className="card-enter">
          <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">
            Photos ({reno.photos.length})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {reno.photos.map((p) => (
              <div key={p.id} className="relative group">
                <img
                  src={api.renovationPhotoUrl(p.id)}
                  alt={p.caption || p.filename}
                  className="w-full h-40 object-cover rounded-2xl shadow-md transition-transform hover:scale-[1.02]"
                />
                <button
                  onClick={() => handleDeletePhoto(p.id)}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 backdrop-blur-sm text-red-400 text-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center apple-button"
                >
                  {"\u00D7"}
                </button>
                {p.caption && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 truncate">{p.caption}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
