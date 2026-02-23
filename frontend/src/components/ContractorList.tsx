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
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Contractors</h2>
        <button
          onClick={() => setEditor({ show: true, contractor: null })}
          className="bg-gradient-to-r from-teal-500 to-teal-600 text-white px-5 py-3 rounded-xl font-semibold apple-button shadow-sm text-sm"
        >
          + Add Contact
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {TRADES.map((t) => (
          <button
            key={t}
            onClick={() => setTradeFilter(t)}
            className={
              tradeFilter === t
                ? "bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-full px-3.5 py-1.5 text-xs font-semibold apple-button shadow-sm"
                : "apple-card rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 apple-button"
            }
          >
            {t === "all" ? "All" : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {contractors.length === 0 ? (
        <div className="apple-card rounded-2xl shadow-md p-12 text-center card-enter">
          <p className="text-4xl mb-3">👷</p>
          <p className="text-slate-500 dark:text-slate-400">No contractors yet.</p>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Build your home services address book.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {contractors.map((c) => (
            <div key={c.id} className="apple-card rounded-2xl shadow-md p-4 card-enter">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-gray-800 dark:text-gray-100">{c.name}</p>
                  <div className="flex gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {c.company && <span>{c.company}</span>}
                    {c.trade && <span className="capitalize">· {c.trade}</span>}
                  </div>
                  <div className="flex gap-3 mt-2 text-xs">
                    {c.phone && (
                      <a href={`tel:${c.phone}`} className="text-teal-600 dark:text-teal-400 hover:text-teal-500 dark:hover:text-teal-300 font-medium">{c.phone}</a>
                    )}
                    {c.email && (
                      <a href={`mailto:${c.email}`} className="text-teal-600 dark:text-teal-400 hover:text-teal-500 dark:hover:text-teal-300 font-medium">{c.email}</a>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {c.rating && (
                    <span className="text-2xl">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span key={n} className={n <= c.rating! ? "text-amber-400" : "text-slate-300 dark:text-slate-600"}>★</span>
                      ))}
                    </span>
                  )}
                  <button
                    onClick={() => setEditor({ show: true, contractor: c })}
                    className="apple-card rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 apple-button shadow-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl px-3 py-1.5 text-xs font-medium apple-button"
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
