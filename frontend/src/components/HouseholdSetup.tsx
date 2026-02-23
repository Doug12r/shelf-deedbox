import { useState } from "react";
import type { Household } from "../types";
import * as api from "../api";

interface Props {
  onDone: (h: Household) => void;
}

export default function HouseholdSetup({ onDone }: Props) {
  const [mode, setMode] = useState<"choose" | "create" | "join">("choose");
  const [name, setName] = useState("Our Home");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) return;
    setLoading(true);
    setError("");
    try {
      const h = await api.createHousehold(name.trim());
      onDone(h);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setError("");
    try {
      const h = await api.joinHousehold(code.trim());
      onDone(h);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (mode === "choose") {
    return (
      <div className="max-w-md mx-auto text-center py-16">
        <p className="text-5xl mb-4">🏠</p>
        <h1 className="text-2xl font-bold text-slate-100 mb-2">Welcome to DeedBox</h1>
        <p className="text-slate-400 mb-8">
          Your home ownership command center — documents, renovations, appliances, and more.
        </p>
        <div className="space-y-3">
          <button
            onClick={() => setMode("create")}
            className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-medium transition-colors"
          >
            Set Up My Home
          </button>
          <button
            onClick={() => setMode("join")}
            className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-colors"
          >
            Join a Household
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto py-16">
      <button onClick={() => setMode("choose")} className="text-sm text-slate-500 hover:text-slate-300 mb-6">
        ← Back
      </button>
      <h2 className="text-xl font-bold text-slate-100 mb-6">
        {mode === "create" ? "Name Your Household" : "Join a Household"}
      </h2>

      {error && <p className="text-red-400 text-sm mb-4 p-3 rounded-lg bg-red-900/20">{error}</p>}

      {mode === "create" ? (
        <div className="space-y-4">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. The Smith House"
            className="w-full px-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-100 placeholder-slate-500 focus:border-teal-500/50 focus:outline-none"
          />
          <button
            onClick={handleCreate}
            disabled={loading || !name.trim()}
            className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-medium transition-colors disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Household"}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Enter invite code"
            className="w-full px-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-100 placeholder-slate-500 focus:border-teal-500/50 focus:outline-none text-center tracking-widest text-lg"
          />
          <button
            onClick={handleJoin}
            disabled={loading || !code.trim()}
            className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-medium transition-colors disabled:opacity-50"
          >
            {loading ? "Joining..." : "Join Household"}
          </button>
        </div>
      )}
    </div>
  );
}
