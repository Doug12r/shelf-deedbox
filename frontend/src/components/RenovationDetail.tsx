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

export default function RenovationDetail({ renovationId, onBack, onEdit }: Props) {
  const [reno, setReno] = useState<Renovation | null>(null);

  useEffect(() => {
    api.getRenovation(renovationId).then(setReno).catch(() => {});
  }, [renovationId]);

  if (!reno) return <p className="text-slate-500">Loading...</p>;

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
    <div>
      <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-300 mb-4">← Projects</button>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-100">{reno.title}</h2>
          <span className="text-xs text-teal-400 mt-1 inline-block">{STATUS_LABELS[reno.status] || reno.status}</span>
        </div>
        <div className="flex gap-2">
          <button onClick={() => onEdit(reno)} className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 transition-colors">
            Edit
          </button>
          <button onClick={handleDelete} className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 text-red-400 hover:bg-slate-700 transition-colors">
            Delete
          </button>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {reno.start_date && (
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/40">
            <p className="text-xs text-slate-500">Started</p>
            <p className="text-sm text-slate-200 mt-0.5">{reno.start_date}</p>
          </div>
        )}
        {reno.end_date && (
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/40">
            <p className="text-xs text-slate-500">Completed</p>
            <p className="text-sm text-slate-200 mt-0.5">{reno.end_date}</p>
          </div>
        )}
        {reno.budget != null && (
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/40">
            <p className="text-xs text-slate-500">Budget</p>
            <p className="text-sm text-slate-200 mt-0.5">${reno.budget.toLocaleString()}</p>
          </div>
        )}
        {reno.actual_cost != null && (
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/40">
            <p className="text-xs text-slate-500">Actual Cost</p>
            <p className={`text-sm mt-0.5 font-medium ${reno.budget && reno.actual_cost > reno.budget ? "text-red-400" : "text-green-400"}`}>
              ${reno.actual_cost.toLocaleString()}
            </p>
          </div>
        )}
      </div>

      {reno.description && (
        <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/40 mb-6">
          <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{reno.description}</p>
        </div>
      )}

      {reno.notes && (
        <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/40 mb-6">
          <p className="text-xs text-slate-500 mb-1">Notes</p>
          <p className="text-sm text-slate-400">{reno.notes}</p>
        </div>
      )}

      {/* Photos */}
      {reno.photos.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-slate-400 mb-3">Photos ({reno.photos.length})</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {reno.photos.map((p) => (
              <div key={p.id} className="relative group">
                <img
                  src={api.renovationPhotoUrl(p.id)}
                  alt={p.caption || p.filename}
                  className="w-full h-40 object-cover rounded-xl"
                />
                <button
                  onClick={() => handleDeletePhoto(p.id)}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 text-red-400 text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                >
                  ×
                </button>
                {p.caption && (
                  <p className="text-xs text-slate-500 mt-1 truncate">{p.caption}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
