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

  return (
    <div className="animate-fadeIn">
      <button
        onClick={onCancel}
        className="text-sm text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 apple-button font-medium mb-4"
      >
        ← Back
      </button>
      <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-5">
        {property ? "Edit Property" : "Add Property"}
      </h2>

      <div className="apple-card rounded-2xl shadow-md p-6 card-enter">
        {error && (
          <p className="text-red-500 text-sm mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/20">
            {error}
          </p>
        )}

        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">
              Property Name *
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Main House"
              className="modern-input w-full"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">
              Address
            </label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="123 Main St"
              className="modern-input w-full"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">
                City
              </label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="modern-input w-full"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">
                State
              </label>
              <input
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="modern-input w-full"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">
                ZIP
              </label>
              <input
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
                className="modern-input w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">
                Type
              </label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="modern-input w-full"
              >
                <option value="">Select...</option>
                {PROPERTY_TYPES.map((t) => <option key={t} value={t} className="capitalize">{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">
                Year Built
              </label>
              <input
                type="number"
                value={yearBuilt}
                onChange={(e) => setYearBuilt(e.target.value)}
                className="modern-input w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">
                Purchase Date
              </label>
              <input
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="modern-input w-full"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">
                Purchase Price
              </label>
              <input
                type="number"
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(e.target.value)}
                placeholder="250000"
                className="modern-input w-full"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">
              Square Footage
            </label>
            <input
              type="number"
              value={sqFeet}
              onChange={(e) => setSqFeet(e.target.value)}
              className="modern-input w-full"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="modern-input w-full"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={saving || !name.trim()}
              className="flex-1 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-5 py-3 rounded-xl font-semibold apple-button shadow-sm disabled:opacity-50"
            >
              {saving ? "Saving..." : property ? "Update" : "Add Property"}
            </button>
            <button
              onClick={onCancel}
              className="apple-card rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 apple-button shadow-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
