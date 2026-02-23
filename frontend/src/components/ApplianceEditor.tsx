import { useState } from "react";
import type { Appliance, Property } from "../types";
import * as api from "../api";

interface Props {
  appliance: Appliance | null;
  properties: Property[];
  onSaved: () => void;
  onCancel: () => void;
}

export default function ApplianceEditor({ appliance, properties, onSaved, onCancel }: Props) {
  const [name, setName] = useState(appliance?.name || "");
  const [brand, setBrand] = useState(appliance?.brand || "");
  const [modelNumber, setModelNumber] = useState(appliance?.model_number || "");
  const [serialNumber, setSerialNumber] = useState(appliance?.serial_number || "");
  const [purchaseDate, setPurchaseDate] = useState(appliance?.purchase_date || "");
  const [warrantyExpiry, setWarrantyExpiry] = useState(appliance?.warranty_expiry || "");
  const [locationInHome, setLocationInHome] = useState(appliance?.location_in_home || "");
  const [manualUrl, setManualUrl] = useState(appliance?.manual_url || "");
  const [propertyId, setPropertyId] = useState(appliance?.property_id || "");
  const [notes, setNotes] = useState(appliance?.notes || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    setError("");
    try {
      const data: Record<string, unknown> = {
        name: name.trim(),
        brand: brand || undefined,
        model_number: modelNumber || undefined,
        serial_number: serialNumber || undefined,
        purchase_date: purchaseDate || undefined,
        warranty_expiry: warrantyExpiry || undefined,
        location_in_home: locationInHome || undefined,
        manual_url: manualUrl || undefined,
        property_id: propertyId || undefined,
        notes: notes || undefined,
      };
      if (appliance) {
        await api.updateAppliance(appliance.id, data);
      } else {
        await api.createAppliance(data);
      }
      onSaved();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full px-3 py-2.5 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-100 placeholder-slate-500 focus:border-teal-500/50 focus:outline-none text-sm";

  return (
    <div>
      <button onClick={onCancel} className="text-sm text-slate-500 hover:text-slate-300 mb-4">← Back</button>
      <h2 className="text-lg font-bold text-slate-100 mb-5">
        {appliance ? "Edit Appliance" : "Add Appliance"}
      </h2>

      {error && <p className="text-red-400 text-sm mb-4 p-3 rounded-lg bg-red-900/20">{error}</p>}

      <div className="space-y-4">
        <div>
          <label className="text-xs text-slate-400 mb-1 block">Name *</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Kitchen Refrigerator" className={inputClass} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Brand</label>
            <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Samsung" className={inputClass} />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Model Number</label>
            <input value={modelNumber} onChange={(e) => setModelNumber(e.target.value)} className={inputClass} />
          </div>
        </div>

        <div>
          <label className="text-xs text-slate-400 mb-1 block">Serial Number</label>
          <input value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} className={inputClass} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Purchase Date</label>
            <input type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Warranty Expires</label>
            <input type="date" value={warrantyExpiry} onChange={(e) => setWarrantyExpiry(e.target.value)} className={inputClass} />
          </div>
        </div>

        <div>
          <label className="text-xs text-slate-400 mb-1 block">Location in Home</label>
          <input value={locationInHome} onChange={(e) => setLocationInHome(e.target.value)} placeholder="Kitchen, Garage, Basement..." className={inputClass} />
        </div>

        {properties.length > 0 && (
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Property</label>
            <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className={inputClass}>
              <option value="">None</option>
              {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        )}

        <div>
          <label className="text-xs text-slate-400 mb-1 block">Manual URL</label>
          <input value={manualUrl} onChange={(e) => setManualUrl(e.target.value)} placeholder="https://..." className={inputClass} />
        </div>

        <div>
          <label className="text-xs text-slate-400 mb-1 block">Notes</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className={inputClass} />
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleSave}
            disabled={saving || !name.trim()}
            className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-medium text-sm transition-colors disabled:opacity-50"
          >
            {saving ? "Saving..." : appliance ? "Update" : "Add Appliance"}
          </button>
          <button onClick={onCancel} className="px-6 py-2.5 rounded-xl bg-slate-800 text-slate-400 hover:bg-slate-700 text-sm transition-colors">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
