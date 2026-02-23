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

  return (
    <div className="animate-fadeIn">
      <button onClick={onCancel} className="text-sm text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 apple-button font-medium mb-4">
        ← Back
      </button>
      <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-5">
        {contractor ? "Edit Contractor" : "Add Contractor"}
      </h2>

      {error && <p className="text-red-500 text-sm mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/20">{error}</p>}

      <div className="apple-card rounded-2xl shadow-md p-4 card-enter">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Name *</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="John Smith" className="modern-input" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Company</label>
              <input value={company} onChange={(e) => setCompany(e.target.value)} className="modern-input" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Trade</label>
              <select value={trade} onChange={(e) => setTrade(e.target.value)} className="modern-input">
                <option value="">Select...</option>
                {TRADES.map((t) => <option key={t} value={t} className="capitalize">{t}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Phone</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="555-0123" className="modern-input" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" className="modern-input" />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Website</label>
            <input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://..." className="modern-input" />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">Rating</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onClick={() => setRating(rating === n ? 0 : n)}
                  className={`text-2xl apple-button transition-colors ${n <= rating ? "text-amber-400" : "text-slate-300 dark:text-slate-600 hover:text-slate-400 dark:hover:text-slate-500"}`}
                >
                  ★
                </button>
              ))}
            </div>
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
              {saving ? "Saving..." : contractor ? "Update" : "Add Contractor"}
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
