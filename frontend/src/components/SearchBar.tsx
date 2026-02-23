import { useState } from "react";
import type { SearchResult } from "../types";
import * as api from "../api";

interface Props {
  onSelect: (result: SearchResult) => void;
}

const kindIcon: Record<string, string> = {
  property: "🏠",
  renovation: "🔨",
  appliance: "⚙️",
  contractor: "👷",
  document: "📄",
  maintenance: "🔧",
};

const kindColor: Record<string, string> = {
  property: "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-400",
  renovation: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400",
  appliance: "bg-slate-100 text-slate-700 dark:bg-slate-700/40 dark:text-slate-300",
  contractor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
  document: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400",
  maintenance: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400",
};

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

  return (
    <div className="relative">
      <input
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
        onFocus={() => results.length > 0 && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 200)}
        placeholder="Search everything..."
        className="modern-input w-full"
      />
      {open && results.length > 0 && (
        <div className="absolute z-50 top-full mt-2 w-full apple-card rounded-2xl shadow-md max-h-72 overflow-y-auto animate-fadeIn">
          {results.map((r) => (
            <button
              key={`${r.kind}-${r.id}`}
              onClick={() => { onSelect(r); setOpen(false); setQuery(""); }}
              className="w-full px-4 py-3 text-left hover:bg-slate-100/60 dark:hover:bg-slate-700/40 flex items-center gap-3 transition-colors first:rounded-t-2xl last:rounded-b-2xl"
            >
              <span className="text-lg">{kindIcon[r.kind] || "📌"}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">{r.title}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 truncate">
                  {r.snippet || ""}
                </p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${kindColor[r.kind] || "bg-slate-100 text-slate-600 dark:bg-slate-700/40 dark:text-slate-400"}`}>
                {r.kind}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
