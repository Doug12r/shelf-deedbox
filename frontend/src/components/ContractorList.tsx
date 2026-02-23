import { useState, useEffect } from "react";
import type { Contractor } from "../types";
import * as api from "../api";
import ContractorEditor from "./ContractorEditor";

const TRADES = ["all", "general", "plumber", "electrician", "hvac", "roofing", "painting", "landscaping", "other"];

export default function ContractorList() {
  const [contractors, setContractors] = useState<Contractor[]>([]);
  const [tradeFilter, setTradeFilter] = useState("all");
  const [editor, setEditor] = useState<{ show: boolean; contractor: Contractor | null }>({ show: false, contractor: null });

  const load = () => {
    const trade = tradeFilter !== "all" ? tradeFilter : undefined;
    api.getContractors(trade).then(setContractors).catch(() => {});
  };

  useEffect(() => { load(); }, [tradeFilter]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this contractor?")) return;
    await api.deleteContractor(id);
    load();
  };

  if (editor.show) {
    return (
      <ContractorEditor
        contractor={editor.contractor}
        onSaved={() => { setEditor({ show: false, contractor: null }); load(); }}
        onCancel={() => setEditor({ show: false, contractor: null })}
      />
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-slate-100">Contractors</h2>
        <button
          onClick={() => setEditor({ show: true, contractor: null })}
          className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-medium transition-colors"
        >
          + Add Contact
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {TRADES.map((t) => (
          <button
            key={t}
            onClick={() => setTradeFilter(t)}
            className={`px-3 py-1.5 rounded-full text-xs transition-colors ${
              tradeFilter === t
                ? "bg-teal-600/20 text-teal-400 border border-teal-500/40"
                : "bg-slate-800/60 text-slate-500 border border-slate-700/40 hover:text-slate-300"
            }`}
          >
            {t === "all" ? "All" : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {contractors.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">👷</p>
          <p className="text-slate-400">No contractors yet.</p>
          <p className="text-slate-500 text-sm mt-1">Build your home services address book.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {contractors.map((c) => (
            <div key={c.id} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/60">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-slate-200">{c.name}</p>
                  <div className="flex gap-2 mt-1 text-xs text-slate-500">
                    {c.company && <span>{c.company}</span>}
                    {c.trade && <span className="capitalize">· {c.trade}</span>}
                  </div>
                  <div className="flex gap-3 mt-2 text-xs">
                    {c.phone && (
                      <a href={`tel:${c.phone}`} className="text-teal-400 hover:text-teal-300">{c.phone}</a>
                    )}
                    {c.email && (
                      <a href={`mailto:${c.email}`} className="text-teal-400 hover:text-teal-300">{c.email}</a>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {c.rating && (
                    <span className="text-sm text-amber-400">
                      {"★".repeat(c.rating)}{"☆".repeat(5 - c.rating)}
                    </span>
                  )}
                  <button
                    onClick={() => setEditor({ show: true, contractor: c })}
                    className="text-xs px-2 py-1 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="text-xs px-2 py-1 rounded-lg bg-slate-800 text-red-400 hover:bg-slate-700 transition-colors"
                  >
                    Del
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
