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

  const warrantyStatus = (expiry: string | null): { label: string; color: string } => {
    if (!expiry) return { label: "", color: "" };
    const days = Math.floor((new Date(expiry).getTime() - Date.now()) / 86400000);
    if (days < 0) return { label: "Expired", color: "text-red-400" };
    if (days < 90) return { label: `${days}d left`, color: "text-amber-400" };
    return { label: "Active", color: "text-green-400" };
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
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-slate-100">Appliances</h2>
        <button
          onClick={() => setEditor({ show: true, appliance: null })}
          className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-medium transition-colors"
        >
          + Add Appliance
        </button>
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

      {appliances.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">⚙️</p>
          <p className="text-slate-400">No appliances tracked yet.</p>
          <p className="text-slate-500 text-sm mt-1">Keep tabs on warranties, serial numbers, and more.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {appliances.map((a) => {
            const ws = warrantyStatus(a.warranty_expiry);
            return (
              <div key={a.id} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/60">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-200">{a.name}</p>
                    <div className="flex gap-2 mt-1 text-xs text-slate-500">
                      {a.brand && <span>{a.brand}</span>}
                      {a.model_number && <span>· {a.model_number}</span>}
                      {a.location_in_home && <span>· {a.location_in_home}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {ws.label && <span className={`text-xs font-medium ${ws.color}`}>{ws.label}</span>}
                    <button
                      onClick={() => setEditor({ show: true, appliance: a })}
                      className="text-xs px-2 py-1 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(a.id)}
                      className="text-xs px-2 py-1 rounded-lg bg-slate-800 text-red-400 hover:bg-slate-700 transition-colors"
                    >
                      Del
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
