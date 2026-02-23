import { useState } from "react";
import type { SearchResult } from "../types";
import * as api from "../api";

interface Props {
  onSelect: (result: SearchResult) => void;
}

export default function SearchBar({ onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);

  const handleSearch = async (q: string) => {
    setQuery(q);
    if (q.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }
    try {
      const r = await api.search(q);
      setResults(r);
      setOpen(true);
    } catch {
      setResults([]);
    }
  };

  const kindIcon: Record<string, string> = {
    property: "🏠",
    renovation: "🔨",
    appliance: "⚙️",
    contractor: "👷",
    document: "📄",
    maintenance: "🔧",
  };

  return (
    <div className="relative">
      <input
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
        onFocus={() => results.length > 0 && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 200)}
        placeholder="Search everything..."
        className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-800/60 text-slate-200 placeholder-slate-500 focus:border-teal-500/50 focus:outline-none text-sm"
      />
      {open && results.length > 0 && (
        <div className="absolute z-50 top-full mt-1 w-full rounded-xl bg-slate-900 border border-slate-800 shadow-xl max-h-64 overflow-y-auto">
          {results.map((r) => (
            <button
              key={`${r.kind}-${r.id}`}
              onClick={() => { onSelect(r); setOpen(false); setQuery(""); }}
              className="w-full px-4 py-3 text-left hover:bg-slate-800/60 flex items-center gap-3 transition-colors"
            >
              <span className="text-lg">{kindIcon[r.kind] || "📌"}</span>
              <div className="min-w-0">
                <p className="text-sm text-slate-200 truncate">{r.title}</p>
                <p className="text-xs text-slate-500 truncate">
                  {r.kind}{r.snippet ? ` · ${r.snippet}` : ""}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
