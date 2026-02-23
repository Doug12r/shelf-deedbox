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

  return (
    <div className="animate-fadeIn">
      <button onClick={onCancel} className="text-sm text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 apple-button font-medium mb-4">
        ← Back
      </button>
      <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-5">
        {appliance ? "Edit Appliance" : "Add Appliance"}
      </h2>

      {error && <p className="text-red-500 text-sm mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/20">{error}</p>}

      <div className="apple-card rounded-2xl shadow-md p-4 card-enter">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Name *</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Kitchen Refrigerator" className="modern-input" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Brand</label>
              <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Samsung" className="modern-input" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Model Number</label>
              <input value={modelNumber} onChange={(e) => setModelNumber(e.target.value)} className="modern-input" />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Serial Number</label>
            <input value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} className="modern-input" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Purchase Date</label>
              <input type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} className="modern-input" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Warranty Expires</label>
              <input type="date" value={warrantyExpiry} onChange={(e) => setWarrantyExpiry(e.target.value)} className="modern-input" />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Location in Home</label>
            <input value={locationInHome} onChange={(e) => setLocationInHome(e.target.value)} placeholder="Kitchen, Garage, Basement..." className="modern-input" />
          </div>

          {properties.length > 0 && (
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Property</label>
              <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className="modern-input">
                <option value="">None</option>
                {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Manual URL</label>
            <input value={manualUrl} onChange={(e) => setManualUrl(e.target.value)} placeholder="https://..." className="modern-input" />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="modern-input" />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={saving || !name.trim()}
              className="flex-1 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-5 py-3 rounded-xl font-semibold apple-button shadow-sm disabled:opacity-50"
            >
              {saving ? "Saving..." : appliance ? "Update" : "Add Appliance"}
            </button>
            <button onClick={onCancel} className="apple-card rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 apple-button shadow-sm">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
