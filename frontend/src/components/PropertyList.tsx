import { useState, useEffect } from "react";
import type { Property } from "../types";
import * as api from "../api";
import PropertyEditor from "./PropertyEditor";

interface Props {
  onSelectProperty: (p: Property) => void;
}

export default function PropertyList({ onSelectProperty }: Props) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [showEditor, setShowEditor] = useState(false);

  const load = () => {
    api.getProperties().then(setProperties).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  if (showEditor) {
    return (
      <PropertyEditor
        property={null}
        onSaved={() => { setShowEditor(false); load(); }}
        onCancel={() => setShowEditor(false)}
      />
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-slate-100">Properties</h2>
        <button
          onClick={() => setShowEditor(true)}
          className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-medium transition-colors"
        >
          + Add Property
        </button>
      </div>

      {properties.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">🏠</p>
          <p className="text-slate-400">No properties yet.</p>
          <p className="text-slate-500 text-sm mt-1">Add your first property to start organizing.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {properties.map((p) => (
            <button
              key={p.id}
              onClick={() => onSelectProperty(p)}
              className="w-full text-left p-4 rounded-xl bg-slate-900/80 border border-slate-800/60 hover:border-teal-700/40 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-slate-200">{p.name}</p>
                  {p.address && (
                    <p className="text-sm text-slate-500 mt-0.5">
                      {p.address}{p.city ? `, ${p.city}` : ""}{p.state ? `, ${p.state}` : ""}
                    </p>
                  )}
                  <div className="flex gap-3 mt-2 text-xs text-slate-500">
                    {p.property_type && <span className="capitalize">{p.property_type}</span>}
                    {p.sq_feet && <span>{p.sq_feet.toLocaleString()} sqft</span>}
                    {p.year_built && <span>Built {p.year_built}</span>}
                  </div>
                </div>
                {p.purchase_price != null && (
                  <span className="text-sm font-medium text-teal-400 tabular-nums">
                    ${p.purchase_price.toLocaleString()}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
