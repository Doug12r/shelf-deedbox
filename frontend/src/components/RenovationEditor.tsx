import { useState, useEffect, useRef } from "react";
import type { Renovation, Property, Contractor } from "../types";
import * as api from "../api";

interface Props {
  renovation: Renovation | null;
  onSaved: (r: Renovation) => void;
  onCancel: () => void;
}

const STATUSES = ["planned", "in_progress", "completed", "on_hold"];
const STATUS_LABELS: Record<string, string> = {
  planned: "Planned", in_progress: "In Progress", completed: "Completed", on_hold: "On Hold",
};
const STATUS_ACTIVE: Record<string, string> = {
  planned: "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 ring-1 ring-blue-300 dark:ring-blue-700",
  in_progress: "bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400 ring-1 ring-teal-300 dark:ring-teal-700",
  completed: "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-300 dark:ring-emerald-700",
  on_hold: "bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 ring-1 ring-amber-300 dark:ring-amber-700",
};

export default function RenovationEditor({ renovation, onSaved, onCancel }: Props) {
  const [title, setTitle] = useState(renovation?.title || "");
  const [description, setDescription] = useState(renovation?.description || "");
  const [status, setStatus] = useState(renovation?.status || "planned");
  const [startDate, setStartDate] = useState(renovation?.start_date || "");
  const [endDate, setEndDate] = useState(renovation?.end_date || "");
  const [budget, setBudget] = useState(renovation?.budget?.toString() || "");
  const [actualCost, setActualCost] = useState(renovation?.actual_cost?.toString() || "");
  const [propertyId, setPropertyId] = useState(renovation?.property_id || "");
  const [contractorId, setContractorId] = useState(renovation?.contractor_id || "");
  const [notes, setNotes] = useState(renovation?.notes || "");
  const [photos, setPhotos] = useState<File[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [contractors, setContractors] = useState<Contractor[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.getProperties().then(setProperties).catch(() => {});
    api.getContractors().then(setContractors).catch(() => {});
  }, []);

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);
    setError("");
    try {
      const data: Record<string, unknown> = {
        title: title.trim(),
        description: description || undefined,
        status,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        budget: budget ? parseFloat(budget) : undefined,
        actual_cost: actualCost ? parseFloat(actualCost) : undefined,
        property_id: propertyId || undefined,
        contractor_id: contractorId || undefined,
        notes: notes || undefined,
      };
      let saved: Renovation;
      if (renovation) {
        saved = await api.updateRenovation(renovation.id, data);
      } else {
        saved = await api.createRenovation(data);
      }
      if (photos.length > 0) {
        await api.uploadRenovationPhotos(saved.id, photos);
      }
      onSaved(saved);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fadeIn">
      <button onClick={onCancel} className="text-sm text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 apple-button font-medium mb-4">
        {"\u2190"} Back
      </button>
      <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-6">
        {renovation ? "Edit Project" : "New Project"}
      </h2>

      {error && (
        <div className="text-red-500 text-sm mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/20">{error}</div>
      )}

      <div className="apple-card rounded-2xl shadow-md p-6 card-enter">
        <div className="space-y-5">
          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Kitchen remodel" className="modern-input w-full" />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Project details..." className="modern-input w-full" />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Status</label>
            <div className="flex gap-2 flex-wrap">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold apple-button transition-all ${
                    status === s
                      ? STATUS_ACTIVE[s]
                      : "apple-card text-slate-500 dark:text-slate-400 shadow-sm"
                  }`}
                >
                  {STATUS_LABELS[s] || s.replace("_", " ")}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Start Date</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="modern-input w-full" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">End Date</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="modern-input w-full" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Budget</label>
              <input type="number" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="5000" className="modern-input w-full" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Actual Cost</label>
              <input type="number" value={actualCost} onChange={(e) => setActualCost(e.target.value)} className="modern-input w-full" />
            </div>
          </div>

          {properties.length > 0 && (
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Property</label>
              <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className="modern-input w-full">
                <option value="">None</option>
                {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          )}

          {contractors.length > 0 && (
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Contractor</label>
              <select value={contractorId} onChange={(e) => setContractorId(e.target.value)} className="modern-input w-full">
                <option value="">None</option>
                {contractors.map((c) => <option key={c.id} value={c.id}>{c.name}{c.company ? ` (${c.company})` : ""}</option>)}
              </select>
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="modern-input w-full" />
          </div>

          {/* Photo Upload */}
          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Photos</label>
            <button
              onClick={() => fileRef.current?.click()}
              className="w-full p-5 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-teal-400 dark:hover:border-teal-500 text-sm apple-button transition-all text-center"
            >
              {photos.length > 0 ? (
                <span className="font-medium text-gray-800 dark:text-gray-100">
                  {"\uD83D\uDCF7"} {photos.length} photo{photos.length !== 1 ? "s" : ""} selected
                </span>
              ) : (
                <span className="text-slate-500 dark:text-slate-400">
                  {"\uD83D\uDCF7"} Click to add photos
                </span>
              )}
            </button>
            <input
              ref={fileRef}
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => setPhotos(Array.from(e.target.files || []))}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={saving || !title.trim()}
              className="flex-1 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-5 py-3 rounded-xl font-semibold apple-button shadow-sm disabled:opacity-50"
            >
              {saving ? "Saving..." : renovation ? "Update" : "Create Project"}
            </button>
            <button
              onClick={onCancel}
              className="apple-card rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 apple-button shadow-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
