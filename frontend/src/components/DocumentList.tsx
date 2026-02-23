import { useState, useEffect } from "react";
import type { Document as Doc, Property } from "../types";
import * as api from "../api";
import DocumentUploader from "./DocumentUploader";

const CATEGORIES = ["all", "deed", "mortgage", "insurance", "warranty", "manual", "inspection", "tax", "receipt", "other"];

export default function DocumentList() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [category, setCategory] = useState("all");
  const [propertyFilter, setPropertyFilter] = useState<string>("");
  const [showUpload, setShowUpload] = useState(false);

  const load = () => {
    const params: { property_id?: string; category?: string } = {};
    if (category !== "all") params.category = category;
    if (propertyFilter) params.property_id = propertyFilter;
    api.getDocuments(params).then(setDocs).catch(() => {});
  };

  useEffect(() => { load(); }, [category, propertyFilter]);
  useEffect(() => { api.getProperties().then(setProperties).catch(() => {}); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this document?")) return;
    await api.deleteDocument(id);
    load();
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (showUpload) {
    return (
      <DocumentUploader
        properties={properties}
        onSaved={() => { setShowUpload(false); load(); }}
        onCancel={() => setShowUpload(false)}
      />
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-slate-100">Documents</h2>
        <button
          onClick={() => setShowUpload(true)}
          className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-medium transition-colors"
        >
          + Upload
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`px-3 py-1.5 rounded-full text-xs transition-colors ${
              category === c
                ? "bg-teal-600/20 text-teal-400 border border-teal-500/40"
                : "bg-slate-800/60 text-slate-500 border border-slate-700/40 hover:text-slate-300"
            }`}
          >
            {c === "all" ? "All" : c.charAt(0).toUpperCase() + c.slice(1)}
          </button>
        ))}
      </div>

      {properties.length > 1 && (
        <select
          value={propertyFilter}
          onChange={(e) => setPropertyFilter(e.target.value)}
          className="mb-4 px-3 py-2 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-300 text-sm focus:outline-none"
        >
          <option value="">All Properties</option>
          {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      )}

      {docs.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">📁</p>
          <p className="text-slate-400">No documents yet.</p>
          <p className="text-slate-500 text-sm mt-1">Upload deeds, warranties, manuals, and more.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {docs.map((d) => (
            <div key={d.id} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/60 flex items-center gap-3">
              <span className="text-2xl">{d.mime_type.includes("pdf") ? "📕" : d.mime_type.includes("image") ? "🖼️" : "📄"}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-200 truncate">{d.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {d.category} · {d.filename} · {formatSize(d.size_bytes)}
                </p>
                {d.notes && <p className="text-xs text-slate-600 mt-0.5 truncate">{d.notes}</p>}
              </div>
              <div className="flex gap-1 shrink-0">
                <a
                  href={api.documentUrl(d.id)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs px-2 py-1 rounded-lg bg-slate-800 text-teal-400 hover:bg-slate-700 transition-colors"
                >
                  View
                </a>
                <button
                  onClick={() => handleDelete(d.id)}
                  className="text-xs px-2 py-1 rounded-lg bg-slate-800 text-red-400 hover:bg-slate-700 transition-colors"
                >
                  Del
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
