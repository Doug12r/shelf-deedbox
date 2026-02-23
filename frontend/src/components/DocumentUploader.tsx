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

  return (
    <div className="animate-fadeIn">
      <button onClick={onCancel} className="text-sm text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 apple-button font-medium mb-4">
        {"\u2190"} Back
      </button>
      <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-6">Upload Document</h2>

      {error && (
        <div className="text-red-500 text-sm mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/20">{error}</div>
      )}

      <div className="apple-card rounded-2xl shadow-md p-6 card-enter">
        <div className="space-y-5">
          {/* File Drop Zone */}
          <div
            onClick={() => fileRef.current?.click()}
            className="p-10 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-teal-400 dark:hover:border-teal-500 cursor-pointer transition-all text-center apple-button"
          >
            {file ? (
              <div>
                <p className="text-4xl mb-3">{"\uD83D\uDCCE"}</p>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{file.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{(file.size / 1024).toFixed(0)} KB</p>
              </div>
            ) : (
              <div>
                <p className="text-4xl mb-3">{"\uD83D\uDCC2"}</p>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-100">Click to select a file</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">PDF, images, DOC, TXT — up to 20MB</p>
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
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Document title" className="modern-input w-full" />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Category *</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="modern-input w-full">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
            </select>
          </div>

          {properties.length > 0 && (
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Property (optional)</label>
              <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className="modern-input w-full">
                <option value="">General (no property)</option>
                {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="modern-input w-full" />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={saving || !title.trim() || !file}
              className="flex-1 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-5 py-3 rounded-xl font-semibold apple-button shadow-sm disabled:opacity-50"
            >
              {saving ? "Uploading..." : "Upload Document"}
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
