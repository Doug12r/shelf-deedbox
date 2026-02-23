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
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Properties</h2>
        <button
          onClick={() => setShowEditor(true)}
          className="bg-gradient-to-r from-teal-500 to-teal-600 text-white px-5 py-3 rounded-xl font-semibold apple-button shadow-sm text-sm"
        >
          + Add Property
        </button>
      </div>

      {properties.length === 0 ? (
        <div className="apple-card rounded-2xl shadow-md p-12 text-center card-enter">
          <p className="text-4xl mb-3">🏠</p>
          <p className="text-gray-800 dark:text-gray-100 font-medium">No properties yet</p>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Add your first property to start organizing.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {properties.map((p) => (
            <button
              key={p.id}
              onClick={() => onSelectProperty(p)}
              className="w-full text-left apple-card rounded-2xl shadow-md p-4 apple-button hover:scale-[1.01] transition-transform card-enter"
            >
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-800 dark:text-gray-100">{p.name}</p>
                  {p.address && (
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                      {p.address}{p.city ? `, ${p.city}` : ""}{p.state ? `, ${p.state}` : ""}
                    </p>
                  )}
                  <div className="flex gap-2 mt-2.5 flex-wrap">
                    {p.property_type && (
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-700/50 dark:text-slate-300 font-medium capitalize">
                        {p.property_type}
                      </span>
                    )}
                    {p.sq_feet && (
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-700/50 dark:text-slate-300 font-medium">
                        {p.sq_feet.toLocaleString()} sqft
                      </span>
                    )}
                    {p.year_built && (
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-700/50 dark:text-slate-300 font-medium">
                        Built {p.year_built}
                      </span>
                    )}
                  </div>
                </div>
                {p.purchase_price != null && (
                  <span className="text-sm font-semibold text-teal-600 dark:text-teal-400 tabular-nums ml-3 shrink-0">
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
