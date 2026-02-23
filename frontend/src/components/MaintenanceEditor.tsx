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

  return (
    <div className="animate-fadeIn">
      <button onClick={onCancel} className="text-sm text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 apple-button font-medium mb-4">
        ← Back
      </button>
      <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-5">
        {task ? "Edit Task" : "Add Maintenance Task"}
      </h2>

      {error && <p className="text-red-500 text-sm mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/20">{error}</p>}

      {/* Quick Add */}
      {!task && (
        <div className="mb-5 animate-fadeIn">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">Quick add</p>
          <div className="grid grid-cols-2 gap-2">
            {COMMON_TASKS.map((ct) => (
              <button
                key={ct.title}
                onClick={() => { setTitle(ct.title); setFrequencyDays(ct.frequency.toString()); }}
                className="apple-card rounded-2xl shadow-md p-4 text-left apple-button card-enter hover:border-teal-500/30 transition-colors"
              >
                <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{ct.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Every {ct.frequency} days</p>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="apple-card rounded-2xl shadow-md p-4 card-enter">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Replace HVAC filter" className="modern-input" />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="modern-input" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Frequency (days)</label>
              <input type="number" value={frequencyDays} onChange={(e) => setFrequencyDays(e.target.value)} placeholder="90" className="modern-input" />
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Leave empty for one-time tasks</p>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Next Due</label>
              <input type="date" value={nextDue} onChange={(e) => setNextDue(e.target.value)} className="modern-input" />
            </div>
          </div>

          {properties.length > 0 && (
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Property</label>
              <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className="modern-input">
                <option value="">None</option>
                {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          )}

          {appliances.length > 0 && (
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Linked Appliance</label>
              <select value={applianceId} onChange={(e) => setApplianceId(e.target.value)} className="modern-input">
                <option value="">None</option>
                {appliances.map((a) => <option key={a.id} value={a.id}>{a.name}{a.brand ? ` (${a.brand})` : ""}</option>)}
              </select>
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="modern-input" />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={saving || !title.trim()}
              className="flex-1 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-5 py-3 rounded-xl font-semibold apple-button shadow-sm disabled:opacity-50"
            >
              {saving ? "Saving..." : task ? "Update" : "Add Task"}
            </button>
            <button onClick={onCancel} className="apple-card rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 apple-button shadow-sm">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
