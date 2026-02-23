import { useState } from "react";
import type { Contractor } from "../types";
import * as api from "../api";

interface Props {
  contractor: Contractor | null;
  onSaved: () => void;
  onCancel: () => void;
}

const TRADES = ["general", "plumber", "electrician", "hvac", "roofing", "painting", "landscaping", "carpentry", "other"];

export default function ContractorEditor({ contractor, onSaved, onCancel }: Props) {
  const [name, setName] = useState(contractor?.name || "");
  const [company, setCompany] = useState(contractor?.company || "");
  const [trade, setTrade] = useState(contractor?.trade || "");
  const [phone, setPhone] = useState(contractor?.phone || "");
  const [email, setEmail] = useState(contractor?.email || "");
  const [website, setWebsite] = useState(contractor?.website || "");
  const [rating, setRating] = useState(contractor?.rating || 0);
  const [notes, setNotes] = useState(contractor?.notes || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    setError("");
    try {
      const data: Record<string, unknown> = {
        name: name.trim(),
        company: company || undefined,
        trade: trade || undefined,
        phone: phone || undefined,
        email: email || undefined,
        website: website || undefined,
        rating: rating > 0 ? rating : undefined,
        notes: notes || undefined,
      };
      if (contractor) {
        await api.updateContractor(contractor.id, data);
      } else {
        await api.createContractor(data);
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
        {contractor ? "Edit Contractor" : "Add Contractor"}
      </h2>

      {error && <p className="text-red-400 text-sm mb-4 p-3 rounded-lg bg-red-900/20">{error}</p>}

      <div className="space-y-4">
        <div>
          <label className="text-xs text-slate-400 mb-1 block">Name *</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="John Smith" className={inputClass} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Company</label>
            <input value={company} onChange={(e) => setCompany(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Trade</label>
            <select value={trade} onChange={(e) => setTrade(e.target.value)} className={inputClass}>
              <option value="">Select...</option>
              {TRADES.map((t) => <option key={t} value={t} className="capitalize">{t}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="555-0123" className={inputClass} />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" className={inputClass} />
          </div>
        </div>

        <div>
          <label className="text-xs text-slate-400 mb-1 block">Website</label>
          <input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://..." className={inputClass} />
        </div>

        <div>
          <label className="text-xs text-slate-400 mb-1 block">Rating</label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => setRating(rating === n ? 0 : n)}
                className={`text-2xl transition-colors ${n <= rating ? "text-amber-400" : "text-slate-700 hover:text-slate-500"}`}
              >
                ★
              </button>
            ))}
          </div>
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
            {saving ? "Saving..." : contractor ? "Update" : "Add Contractor"}
          </button>
          <button onClick={onCancel} className="px-6 py-2.5 rounded-xl bg-slate-800 text-slate-400 hover:bg-slate-700 text-sm transition-colors">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
