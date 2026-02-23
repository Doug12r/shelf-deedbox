import { useState, useEffect } from "react";
import type { Appliance, Property } from "../types";
import * as api from "../api";
import ApplianceEditor from "./ApplianceEditor";

export default function ApplianceList() {
  const [appliances, setAppliances] = useState<Appliance[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [propertyFilter, setPropertyFilter] = useState("");
  const [editor, setEditor] = useState<{ show: boolean; appliance: Appliance | null }>({ show: false, appliance: null });

  const load = () => {
    api.getAppliances(propertyFilter || undefined).then(setAppliances).catch(() => {});
  };

  useEffect(() => { load(); }, [propertyFilter]);
  useEffect(() => { api.getProperties().then(setProperties).catch(() => {}); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this appliance?")) return;
    await api.deleteAppliance(id);
    load();
  };

  const warrantyStatus = (expiry: string | null): { label: string; dotColor: string; textColor: string } => {
    if (!expiry) return { label: "", dotColor: "", textColor: "" };
    const days = Math.floor((new Date(expiry).getTime() - Date.now()) / 86400000);
    if (days < 0) return { label: "Expired", dotColor: "bg-red-500", textColor: "text-red-500 dark:text-red-400" };
    if (days < 90) return { label: `${days}d left`, dotColor: "bg-amber-500", textColor: "text-amber-500 dark:text-amber-400" };
    return { label: "Active", dotColor: "bg-emerald-500", textColor: "text-emerald-500 dark:text-emerald-400" };
  };

  if (editor.show) {
    return (
      <ApplianceEditor
        appliance={editor.appliance}
        properties={properties}
        onSaved={() => { setEditor({ show: false, appliance: null }); load(); }}
        onCancel={() => setEditor({ show: false, appliance: null })}
      />
    );
  }

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Appliances</h2>
        <button
          onClick={() => setEditor({ show: true, appliance: null })}
          className="bg-gradient-to-r from-teal-500 to-teal-600 text-white px-5 py-3 rounded-xl font-semibold apple-button shadow-sm text-sm"
        >
          + Add Appliance
        </button>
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

      {/* Appliance Cards */}
      {appliances.length === 0 ? (
        <div className="apple-card rounded-2xl shadow-md p-12 text-center card-enter">
          <p className="text-4xl mb-3">{"\u2699\uFE0F"}</p>
          <p className="text-gray-800 dark:text-gray-100 font-medium">No appliances tracked yet</p>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Keep tabs on warranties, serial numbers, and more.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {appliances.map((a) => {
            const ws = warrantyStatus(a.warranty_expiry);
            return (
              <div key={a.id} className="apple-card rounded-2xl shadow-md p-4 card-enter">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-800 dark:text-gray-100">{a.name}</p>
                      {ws.label && (
                        <span className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${ws.dotColor}`}></span>
                          <span className={`text-xs font-medium ${ws.textColor}`}>{ws.label}</span>
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-2 gap-y-0.5 mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                      {a.brand && <span>{a.brand}</span>}
                      {a.model_number && (
                        <>
                          <span className="text-slate-300 dark:text-slate-600">{"\u00B7"}</span>
                          <span>{a.model_number}</span>
                        </>
                      )}
                      {a.location_in_home && (
                        <>
                          <span className="text-slate-300 dark:text-slate-600">{"\u00B7"}</span>
                          <span>{a.location_in_home}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setEditor({ show: true, appliance: a })}
                      className="apple-card rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 apple-button shadow-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(a.id)}
                      className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl px-3 py-1.5 text-xs font-medium apple-button"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
