import { useState } from "react";
import type { Property } from "../types";
import * as api from "../api";

interface Props {
  property: Property | null;
  onSaved: () => void;
  onCancel: () => void;
}

const PROPERTY_TYPES = ["house", "condo", "townhouse", "apartment", "land", "other"];

export default function PropertyEditor({ property, onSaved, onCancel }: Props) {
  const [name, setName] = useState(property?.name || "");
  const [address, setAddress] = useState(property?.address || "");
  const [city, setCity] = useState(property?.city || "");
  const [state, setState] = useState(property?.state || "");
  const [zipCode, setZipCode] = useState(property?.zip_code || "");
  const [propertyType, setPropertyType] = useState(property?.property_type || "");
  const [purchaseDate, setPurchaseDate] = useState(property?.purchase_date || "");
  const [purchasePrice, setPurchasePrice] = useState(property?.purchase_price?.toString() || "");
  const [sqFeet, setSqFeet] = useState(property?.sq_feet?.toString() || "");
  const [yearBuilt, setYearBuilt] = useState(property?.year_built?.toString() || "");
  const [notes, setNotes] = useState(property?.notes || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    setError("");
    try {
      const data: Partial<Property> = {
        name: name.trim(),
        address: address || undefined,
        city: city || undefined,
        state: state || undefined,
        zip_code: zipCode || undefined,
        property_type: propertyType || undefined,
        purchase_date: purchaseDate || undefined,
        purchase_price: purchasePrice ? parseFloat(purchasePrice) : undefined,
        sq_feet: sqFeet ? parseInt(sqFeet) : undefined,
        year_built: yearBuilt ? parseInt(yearBuilt) : undefined,
        notes: notes || undefined,
      };
      if (property) {
        await api.updateProperty(property.id, data);
      } else {
        await api.createProperty(data);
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
        {property ? "Edit Property" : "Add Property"}
      </h2>

      {error && <p className="text-red-400 text-sm mb-4 p-3 rounded-lg bg-red-900/20">{error}</p>}

      <div className="space-y-4">
        <div>
          <label className="text-xs text-slate-400 mb-1 block">Property Name *</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Main House" className={inputClass} />
        </div>

        <div>
          <label className="text-xs text-slate-400 mb-1 block">Address</label>
          <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St" className={inputClass} />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">City</label>
            <input value={city} onChange={(e) => setCity(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">State</label>
            <input value={state} onChange={(e) => setState(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">ZIP</label>
            <input value={zipCode} onChange={(e) => setZipCode(e.target.value)} className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Type</label>
            <select value={propertyType} onChange={(e) => setPropertyType(e.target.value)} className={inputClass}>
              <option value="">Select...</option>
              {PROPERTY_TYPES.map((t) => <option key={t} value={t} className="capitalize">{t}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Year Built</label>
            <input type="number" value={yearBuilt} onChange={(e) => setYearBuilt(e.target.value)} className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Purchase Date</label>
            <input type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Purchase Price</label>
            <input type="number" value={purchasePrice} onChange={(e) => setPurchasePrice(e.target.value)} placeholder="250000" className={inputClass} />
          </div>
        </div>

        <div>
          <label className="text-xs text-slate-400 mb-1 block">Square Footage</label>
          <input type="number" value={sqFeet} onChange={(e) => setSqFeet(e.target.value)} className={inputClass} />
        </div>

        <div>
          <label className="text-xs text-slate-400 mb-1 block">Notes</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className={inputClass} />
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleSave}
            disabled={saving || !name.trim()}
            className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-medium text-sm transition-colors disabled:opacity-50"
          >
            {saving ? "Saving..." : property ? "Update" : "Add Property"}
          </button>
          <button onClick={onCancel} className="px-6 py-2.5 rounded-xl bg-slate-800 text-slate-400 hover:bg-slate-700 text-sm transition-colors">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
