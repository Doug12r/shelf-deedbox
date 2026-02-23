import { useState, useRef } from "react";
import type { Property } from "../types";
import * as api from "../api";

interface Props {
  properties: Property[];
  onSaved: () => void;
  onCancel: () => void;
}

const CATEGORIES = ["deed", "mortgage", "insurance", "warranty", "manual", "inspection", "tax", "receipt", "other"];

export default function DocumentUploader({ properties, onSaved, onCancel }: Props) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("other");
  const [propertyId, setPropertyId] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSave = async () => {
    if (!title.trim() || !file) return;
    setSaving(true);
    setError("");
    try {
      await api.uploadDocument(file, title.trim(), category, propertyId || undefined, notes || undefined);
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
      <h2 className="text-lg font-bold text-slate-100 mb-5">Upload Document</h2>

      {error && <p className="text-red-400 text-sm mb-4 p-3 rounded-lg bg-red-900/20">{error}</p>}

      <div className="space-y-4">
        {/* File Drop Zone */}
        <div
          onClick={() => fileRef.current?.click()}
          className="p-8 rounded-xl border-2 border-dashed border-slate-700 hover:border-teal-600/50 cursor-pointer transition-colors text-center"
        >
          {file ? (
            <div>
              <p className="text-3xl mb-2">📎</p>
              <p className="text-sm text-slate-200">{file.name}</p>
              <p className="text-xs text-slate-500 mt-1">{(file.size / 1024).toFixed(0)} KB</p>
            </div>
          ) : (
            <div>
              <p className="text-3xl mb-2">📂</p>
              <p className="text-sm text-slate-400">Click to select a file</p>
              <p className="text-xs text-slate-600 mt-1">PDF, images, DOC, TXT — up to 20MB</p>
            </div>
          )}
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.txt"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFile(f);
                if (!title) setTitle(f.name.replace(/\.[^.]+$/, ""));
              }
            }}
          />
        </div>

        <div>
          <label className="text-xs text-slate-400 mb-1 block">Title *</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Document title" className={inputClass} />
        </div>

        <div>
          <label className="text-xs text-slate-400 mb-1 block">Category *</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
        </div>

        {properties.length > 0 && (
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Property (optional)</label>
            <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className={inputClass}>
              <option value="">General (no property)</option>
              {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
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
            disabled={saving || !title.trim() || !file}
            className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-medium text-sm transition-colors disabled:opacity-50"
          >
            {saving ? "Uploading..." : "Upload Document"}
          </button>
          <button onClick={onCancel} className="px-6 py-2.5 rounded-xl bg-slate-800 text-slate-400 hover:bg-slate-700 text-sm transition-colors">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
