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
      <div className="min-h-[60vh] flex items-center justify-center animate-fadeIn">
        <div className="apple-card rounded-2xl shadow-md p-8 max-w-md w-full text-center card-enter">
          <p className="text-5xl mb-4">🏠</p>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">
            Welcome to DeedBox
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
            Your home ownership command center — documents, renovations, appliances, and more.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => setMode("create")}
              className="w-full bg-gradient-to-r from-teal-500 to-teal-600 text-white px-5 py-3 rounded-xl font-semibold apple-button shadow-sm disabled:opacity-50"
            >
              Set Up My Home
            </button>
            <button
              onClick={() => setMode("join")}
              className="w-full apple-card rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 apple-button shadow-sm"
            >
              Join a Household
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center animate-fadeIn">
      <div className="apple-card rounded-2xl shadow-md p-8 max-w-md w-full card-enter">
        <button
          onClick={() => setMode("choose")}
          className="text-sm text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 apple-button font-medium mb-6"
        >
          ← Back
        </button>
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-6">
          {mode === "create" ? "Name Your Household" : "Join a Household"}
        </h2>

        {error && (
          <p className="text-red-500 text-sm mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/20">
            {error}
          </p>
        )}

        {mode === "create" ? (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">
                Household Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. The Smith House"
                className="modern-input w-full"
              />
            </div>
            <button
              onClick={handleCreate}
              disabled={loading || !name.trim()}
              className="w-full bg-gradient-to-r from-teal-500 to-teal-600 text-white px-5 py-3 rounded-xl font-semibold apple-button shadow-sm disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Household"}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 block">
                Invite Code
              </label>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="Enter invite code"
                className="modern-input w-full text-center tracking-widest text-lg"
              />
            </div>
            <button
              onClick={handleJoin}
              disabled={loading || !code.trim()}
              className="w-full bg-gradient-to-r from-teal-500 to-teal-600 text-white px-5 py-3 rounded-xl font-semibold apple-button shadow-sm disabled:opacity-50"
            >
              {loading ? "Joining..." : "Join Household"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
