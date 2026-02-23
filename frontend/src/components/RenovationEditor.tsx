import { useState, useEffect, useRef } from "react";
import type { Renovation, Property, Contractor } from "../types";
import * as api from "../api";

interface Props {
  renovation: Renovation | null;
  onSaved: (r: Renovation) => void;
  onCancel: () => void;
}

const STATUSES = ["planned", "in_progress", "completed", "on_hold"];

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

  const inputClass = "w-full px-3 py-2.5 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-100 placeholder-slate-500 focus:border-teal-500/50 focus:outline-none text-sm";

  return (
    <div>
      <button onClick={onCancel} className="text-sm text-slate-500 hover:text-slate-300 mb-4">← Back</button>
      <h2 className="text-lg font-bold text-slate-100 mb-5">
        {renovation ? "Edit Project" : "New Project"}
      </h2>

      {error && <p className="text-red-400 text-sm mb-4 p-3 rounded-lg bg-red-900/20">{error}</p>}

      <div className="space-y-4">
        <div>
          <label className="text-xs text-slate-400 mb-1 block">Title *</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Kitchen remodel" className={inputClass} />
        </div>

        <div>
          <label className="text-xs text-slate-400 mb-1 block">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Project details..." className={inputClass} />
        </div>

        <div>
          <label className="text-xs text-slate-400 mb-1 block">Status</label>
          <div className="flex gap-2">
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`px-3 py-2 rounded-xl text-xs transition-colors ${
                  status === s
                    ? "bg-teal-600 text-white"
                    : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                }`}
              >
                {s.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Start Date</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">End Date</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Budget</label>
            <input type="number" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="5000" className={inputClass} />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Actual Cost</label>
            <input type="number" value={actualCost} onChange={(e) => setActualCost(e.target.value)} className={inputClass} />
          </div>
        </div>

        {properties.length > 0 && (
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Property</label>
            <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className={inputClass}>
              <option value="">None</option>
              {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        )}

        {contractors.length > 0 && (
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Contractor</label>
            <select value={contractorId} onChange={(e) => setContractorId(e.target.value)} className={inputClass}>
              <option value="">None</option>
              {contractors.map((c) => <option key={c.id} value={c.id}>{c.name}{c.company ? ` (${c.company})` : ""}</option>)}
            </select>
          </div>
        )}

        <div>
          <label className="text-xs text-slate-400 mb-1 block">Notes</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className={inputClass} />
        </div>

        {/* Photo Upload */}
        <div>
          <label className="text-xs text-slate-400 mb-1 block">Photos</label>
          <button
            onClick={() => fileRef.current?.click()}
            className="w-full p-4 rounded-xl border border-dashed border-slate-700 hover:border-teal-600/50 text-sm text-slate-500 transition-colors"
          >
            {photos.length > 0 ? `${photos.length} photo${photos.length !== 1 ? "s" : ""} selected` : "Click to add photos"}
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

        <div className="flex gap-3">
          <button
            onClick={handleSave}
            disabled={saving || !title.trim()}
            className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-medium text-sm transition-colors disabled:opacity-50"
          >
            {saving ? "Saving..." : renovation ? "Update" : "Create Project"}
          </button>
          <button onClick={onCancel} className="px-6 py-2.5 rounded-xl bg-slate-800 text-slate-400 hover:bg-slate-700 text-sm transition-colors">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
