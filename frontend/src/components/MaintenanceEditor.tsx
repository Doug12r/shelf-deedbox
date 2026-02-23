import { useState, useEffect } from "react";
import type { MaintenanceTask, Property, Appliance } from "../types";
import * as api from "../api";

interface Props {
  task: MaintenanceTask | null;
  onSaved: () => void;
  onCancel: () => void;
}

const COMMON_TASKS = [
  { title: "Replace HVAC filter", frequency: 90 },
  { title: "Clean gutters", frequency: 180 },
  { title: "Test smoke detectors", frequency: 180 },
  { title: "Service water heater", frequency: 365 },
  { title: "Inspect roof", frequency: 365 },
  { title: "Treat pest prevention", frequency: 90 },
];

export default function MaintenanceEditor({ task, onSaved, onCancel }: Props) {
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [frequencyDays, setFrequencyDays] = useState(task?.frequency_days?.toString() || "");
  const [nextDue, setNextDue] = useState(task?.next_due || "");
  const [propertyId, setPropertyId] = useState(task?.property_id || "");
  const [applianceId, setApplianceId] = useState(task?.appliance_id || "");
  const [notes, setNotes] = useState(task?.notes || "");
  const [properties, setProperties] = useState<Property[]>([]);
  const [appliances, setAppliances] = useState<Appliance[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getProperties().then(setProperties).catch(() => {});
    api.getAppliances().then(setAppliances).catch(() => {});
  }, []);

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);
    setError("");
    try {
      const data: Record<string, unknown> = {
        title: title.trim(),
        description: description || undefined,
        frequency_days: frequencyDays ? parseInt(frequencyDays) : undefined,
        next_due: nextDue || undefined,
        property_id: propertyId || undefined,
        appliance_id: applianceId || undefined,
        notes: notes || undefined,
      };
      if (task) {
        await api.updateMaintenance(task.id, data);
      } else {
        await api.createMaintenance(data);
      }
      onSaved();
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
        {task ? "Edit Task" : "Add Maintenance Task"}
      </h2>

      {error && <p className="text-red-400 text-sm mb-4 p-3 rounded-lg bg-red-900/20">{error}</p>}

      {/* Quick Add */}
      {!task && (
        <div className="mb-5">
          <p className="text-xs text-slate-500 mb-2">Quick add:</p>
          <div className="flex flex-wrap gap-2">
            {COMMON_TASKS.map((ct) => (
              <button
                key={ct.title}
                onClick={() => { setTitle(ct.title); setFrequencyDays(ct.frequency.toString()); }}
                className="px-3 py-1.5 rounded-full text-xs bg-slate-800/60 text-slate-400 border border-slate-700/40 hover:text-teal-400 hover:border-teal-600/40 transition-colors"
              >
                {ct.title}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="text-xs text-slate-400 mb-1 block">Title *</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Replace HVAC filter" className={inputClass} />
        </div>

        <div>
          <label className="text-xs text-slate-400 mb-1 block">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className={inputClass} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Frequency (days)</label>
            <input type="number" value={frequencyDays} onChange={(e) => setFrequencyDays(e.target.value)} placeholder="90" className={inputClass} />
            <p className="text-xs text-slate-600 mt-1">Leave empty for one-time tasks</p>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Next Due</label>
            <input type="date" value={nextDue} onChange={(e) => setNextDue(e.target.value)} className={inputClass} />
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

        {appliances.length > 0 && (
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Linked Appliance</label>
            <select value={applianceId} onChange={(e) => setApplianceId(e.target.value)} className={inputClass}>
              <option value="">None</option>
              {appliances.map((a) => <option key={a.id} value={a.id}>{a.name}{a.brand ? ` (${a.brand})` : ""}</option>)}
            </select>
          </div>
        )}

        <div>
          <label className="text-xs text-slate-400 mb-1 block">Notes</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className={inputClass} />
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleSave}
            disabled={saving || !title.trim()}
            className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-medium text-sm transition-colors disabled:opacity-50"
          >
            {saving ? "Saving..." : task ? "Update" : "Add Task"}
          </button>
          <button onClick={onCancel} className="px-6 py-2.5 rounded-xl bg-slate-800 text-slate-400 hover:bg-slate-700 text-sm transition-colors">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
