import { useState, useEffect } from "react";
import type { Property, Document as Doc, Renovation, Appliance } from "../types";
import * as api from "../api";
import PropertyEditor from "./PropertyEditor";

interface Props {
  propertyId: string;
  onBack: () => void;
}

export default function PropertyDetail({ propertyId, onBack }: Props) {
  const [property, setProperty] = useState<Property | null>(null);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [renovations, setRenovations] = useState<Renovation[]>([]);
  const [appliances, setAppliances] = useState<Appliance[]>([]);
  const [editing, setEditing] = useState(false);

  const load = () => {
    api.getProperty(propertyId).then(setProperty).catch(() => {});
    api.getDocuments({ property_id: propertyId }).then(setDocs).catch(() => {});
    api.getRenovations({ property_id: propertyId }).then(setRenovations).catch(() => {});
    api.getAppliances(propertyId).then(setAppliances).catch(() => {});
  };

  useEffect(() => { load(); }, [propertyId]);

  if (editing && property) {
    return (
      <PropertyEditor
        property={property}
        onSaved={() => { setEditing(false); load(); }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  if (!property) {
    return <p className="text-slate-500 dark:text-slate-400">Loading...</p>;
  }

  const handleDelete = async () => {
    if (!confirm("Delete this property? Documents and renovations linked to it will be unlinked.")) return;
    await api.deleteProperty(propertyId);
    onBack();
  };

  return (
    <div className="animate-fadeIn">
      <button
        onClick={onBack}
        className="text-sm text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 apple-button font-medium mb-4"
      >
        ← Properties
      </button>

      {/* Header Card */}
      <div className="apple-card rounded-2xl shadow-md p-6 mb-6 card-enter">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">{property.name}</h2>
            {property.address && (
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {property.address}{property.city ? `, ${property.city}` : ""}{property.state ? `, ${property.state}` : ""} {property.zip_code || ""}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setEditing(true)}
              className="apple-card rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 apple-button shadow-sm"
            >
              Edit
            </button>
            <button
              onClick={handleDelete}
              className="apple-card rounded-xl px-4 py-2.5 text-sm font-medium text-red-500 dark:text-red-400 apple-button shadow-sm"
            >
              Delete
            </button>
          </div>
        </div>
      </div>

      {/* Property Details Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {property.property_type && (
          <div className="apple-card rounded-2xl shadow-md p-4 card-enter">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Type</p>
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 capitalize">{property.property_type}</p>
          </div>
        )}
        {property.sq_feet && (
          <div className="apple-card rounded-2xl shadow-md p-4 card-enter">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Size</p>
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{property.sq_feet.toLocaleString()} sqft</p>
          </div>
        )}
        {property.year_built && (
          <div className="apple-card rounded-2xl shadow-md p-4 card-enter">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Built</p>
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{property.year_built}</p>
          </div>
        )}
        {property.purchase_price != null && (
          <div className="apple-card rounded-2xl shadow-md p-4 card-enter">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Price</p>
            <p className="text-sm font-semibold text-teal-600 dark:text-teal-400">${property.purchase_price.toLocaleString()}</p>
          </div>
        )}
      </div>

      {/* Notes */}
      {property.notes && (
        <div className="apple-card rounded-2xl shadow-md p-4 mb-6 card-enter">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Notes</p>
          <p className="text-sm text-gray-800 dark:text-gray-100 leading-relaxed">{property.notes}</p>
        </div>
      )}

      {/* Linked Items */}
      <div className="space-y-5">
        {docs.length > 0 && (
          <div className="animate-fadeIn">
            <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">
              Documents ({docs.length})
            </h3>
            <div className="apple-card rounded-2xl shadow-md divide-y divide-slate-200/60 dark:divide-slate-700/40 card-enter">
              {docs.map((d) => (
                <div key={d.id} className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-base">📄</span>
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate block">{d.title}</span>
                      {d.category && (
                        <span className="text-xs text-slate-400 dark:text-slate-500">{d.category}</span>
                      )}
                    </div>
                  </div>
                  <a
                    href={api.documentUrl(d.id)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-medium text-teal-600 dark:text-teal-400 hover:text-teal-500 dark:hover:text-teal-300 apple-button shrink-0 ml-3"
                  >
                    View
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {renovations.length > 0 && (
          <div className="animate-fadeIn">
            <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">
              Renovations ({renovations.length})
            </h3>
            <div className="apple-card rounded-2xl shadow-md divide-y divide-slate-200/60 dark:divide-slate-700/40 card-enter">
              {renovations.map((r) => (
                <div key={r.id} className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-100">{r.title}</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-700/50 dark:text-slate-300 font-medium capitalize">
                    {r.status.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {appliances.length > 0 && (
          <div className="animate-fadeIn">
            <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">
              Appliances ({appliances.length})
            </h3>
            <div className="apple-card rounded-2xl shadow-md divide-y divide-slate-200/60 dark:divide-slate-700/40 card-enter">
              {appliances.map((a) => (
                <div key={a.id} className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-100">{a.name}</span>
                  {a.brand && (
                    <span className="text-xs text-slate-400 dark:text-slate-500">{a.brand}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
