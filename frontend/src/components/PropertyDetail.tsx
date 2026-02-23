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
    return <p className="text-slate-500">Loading...</p>;
  }

  const handleDelete = async () => {
    if (!confirm("Delete this property? Documents and renovations linked to it will be unlinked.")) return;
    await api.deleteProperty(propertyId);
    onBack();
  };

  return (
    <div>
      <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-300 mb-4">← Properties</button>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-100">{property.name}</h2>
          {property.address && (
            <p className="text-sm text-slate-400 mt-1">
              {property.address}{property.city ? `, ${property.city}` : ""}{property.state ? `, ${property.state}` : ""} {property.zip_code || ""}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={() => setEditing(true)} className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 transition-colors">
            Edit
          </button>
          <button onClick={handleDelete} className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 text-red-400 hover:bg-slate-700 transition-colors">
            Delete
          </button>
        </div>
      </div>

      {/* Property Details */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {property.property_type && (
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/40">
            <p className="text-xs text-slate-500">Type</p>
            <p className="text-sm text-slate-200 capitalize mt-0.5">{property.property_type}</p>
          </div>
        )}
        {property.sq_feet && (
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/40">
            <p className="text-xs text-slate-500">Size</p>
            <p className="text-sm text-slate-200 mt-0.5">{property.sq_feet.toLocaleString()} sqft</p>
          </div>
        )}
        {property.year_built && (
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/40">
            <p className="text-xs text-slate-500">Built</p>
            <p className="text-sm text-slate-200 mt-0.5">{property.year_built}</p>
          </div>
        )}
        {property.purchase_price != null && (
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/40">
            <p className="text-xs text-slate-500">Price</p>
            <p className="text-sm text-teal-400 font-medium mt-0.5">${property.purchase_price.toLocaleString()}</p>
          </div>
        )}
      </div>

      {property.notes && (
        <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/40 mb-6">
          <p className="text-sm text-slate-300 leading-relaxed">{property.notes}</p>
        </div>
      )}

      {/* Linked Items */}
      <div className="space-y-4">
        {docs.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-slate-400 mb-2">Documents ({docs.length})</h3>
            <div className="space-y-1">
              {docs.map((d) => (
                <div key={d.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-900/40">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">📄</span>
                    <span className="text-sm text-slate-300">{d.title}</span>
                    <span className="text-xs text-slate-600">{d.category}</span>
                  </div>
                  <a href={api.documentUrl(d.id)} target="_blank" rel="noreferrer" className="text-xs text-teal-400 hover:text-teal-300">
                    View
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
        {renovations.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-slate-400 mb-2">Renovations ({renovations.length})</h3>
            <div className="space-y-1">
              {renovations.map((r) => (
                <div key={r.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-900/40">
                  <span className="text-sm text-slate-300">{r.title}</span>
                  <span className="text-xs text-slate-500 capitalize">{r.status.replace("_", " ")}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {appliances.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-slate-400 mb-2">Appliances ({appliances.length})</h3>
            <div className="space-y-1">
              {appliances.map((a) => (
                <div key={a.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-900/40">
                  <span className="text-sm text-slate-300">{a.name}</span>
                  <span className="text-xs text-slate-500">{a.brand || ""}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
