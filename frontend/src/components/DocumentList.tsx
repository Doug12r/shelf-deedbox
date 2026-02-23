import { useState, useEffect } from "react";
import type { Document as Doc, Property } from "../types";
import * as api from "../api";
import DocumentUploader from "./DocumentUploader";

const CATEGORIES = ["all", "deed", "mortgage", "insurance", "warranty", "manual", "inspection", "tax", "receipt", "other"];

const MIME_ICONS: Record<string, string> = {
  pdf: "\uD83D\uDCD5",
  image: "\uD83D\uDDBC\uFE0F",
  word: "\uD83D\uDCD8",
  text: "\uD83D\uDCC4",
  default: "\uD83D\uDCC1",
};

function getMimeIcon(mimeType: string): string {
  if (mimeType.includes("pdf")) return MIME_ICONS.pdf;
  if (mimeType.includes("image")) return MIME_ICONS.image;
  if (mimeType.includes("word") || mimeType.includes("doc")) return MIME_ICONS.word;
  if (mimeType.includes("text")) return MIME_ICONS.text;
  return MIME_ICONS.default;
}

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
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Documents</h2>
        <button
          onClick={() => setShowUpload(true)}
          className="bg-gradient-to-r from-teal-500 to-teal-600 text-white px-5 py-3 rounded-xl font-semibold apple-button shadow-sm text-sm"
        >
          + Upload
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-4">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={
              category === c
                ? "bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-full px-3.5 py-1.5 text-xs font-semibold apple-button shadow-sm"
                : "apple-card rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 apple-button"
            }
          >
            {c === "all" ? "All" : c.charAt(0).toUpperCase() + c.slice(1)}
          </button>
        ))}
      </div>

      {/* Property Filter */}
      {properties.length > 1 && (
        <select
          value={propertyFilter}
          onChange={(e) => setPropertyFilter(e.target.value)}
          className="modern-input mb-5 max-w-xs text-sm"
        >
          <option value="">All Properties</option>
          {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      )}

      {/* Document List */}
      {docs.length === 0 ? (
        <div className="apple-card rounded-2xl shadow-md p-12 text-center card-enter">
          <p className="text-4xl mb-3">{"\uD83D\uDCC1"}</p>
          <p className="text-gray-800 dark:text-gray-100 font-medium">No documents yet</p>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Upload deeds, warranties, manuals, and more.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {docs.map((d) => (
            <div key={d.id} className="apple-card rounded-2xl shadow-md p-4 card-enter flex items-center gap-4">
              <div className="text-3xl shrink-0 w-10 h-10 flex items-center justify-center">
                {getMimeIcon(d.mime_type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">{d.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <span className="capitalize">{d.category}</span>
                    <span className="text-slate-300 dark:text-slate-600">{"\u00B7"}</span>
                    <span className="truncate">{d.filename}</span>
                    <span className="text-slate-300 dark:text-slate-600">{"\u00B7"}</span>
                    <span className="whitespace-nowrap">{formatSize(d.size_bytes)}</span>
                  </span>
                </p>
                {d.notes && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 truncate">{d.notes}</p>}
              </div>
              <div className="flex gap-2 shrink-0">
                <a
                  href={api.documentUrl(d.id)}
                  target="_blank"
                  rel="noreferrer"
                  className="apple-card rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 apple-button shadow-sm"
                >
                  View
                </a>
                <button
                  onClick={() => handleDelete(d.id)}
                  className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl px-3 py-1.5 text-xs font-medium apple-button"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
