import { useState, useEffect, useCallback } from "react";
import type { Household, Renovation, SearchResult } from "./types";
import * as api from "./api";
import { useToast } from "./hooks/useToast";
import ToastContainer from "./components/Toast";
import HouseholdSetup from "./components/HouseholdSetup";
import Overview from "./components/Overview";
import PropertyList from "./components/PropertyList";
import PropertyDetail from "./components/PropertyDetail";
import DocumentList from "./components/DocumentList";
import RenovationList from "./components/RenovationList";
import RenovationDetail from "./components/RenovationDetail";
import RenovationEditor from "./components/RenovationEditor";
import ApplianceList from "./components/ApplianceList";
import ContractorList from "./components/ContractorList";
import MaintenanceList from "./components/MaintenanceList";
import SearchBar from "./components/SearchBar";

type View =
  | { kind: "overview" }
  | { kind: "properties" }
  | { kind: "property-detail"; propertyId: string }
  | { kind: "documents" }
  | { kind: "projects" }
  | { kind: "project-detail"; renovationId: string }
  | { kind: "add-project" }
  | { kind: "edit-project"; renovation: Renovation }
  | { kind: "appliances" }
  | { kind: "contractors" }
  | { kind: "maintenance" };

type Tab = "overview" | "properties" | "documents" | "projects" | "appliances" | "contractors" | "maintenance";

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "overview", label: "Home", icon: "🏠" },
  { id: "properties", label: "Properties", icon: "🏡" },
  { id: "documents", label: "Docs", icon: "📄" },
  { id: "projects", label: "Projects", icon: "🔨" },
  { id: "appliances", label: "Appliances", icon: "⚡" },
  { id: "contractors", label: "Contacts", icon: "👷" },
  { id: "maintenance", label: "Tasks", icon: "🔧" },
];

export default function App() {
  const [household, setHousehold] = useState<Household | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View>({ kind: "overview" });
  const { toasts, showToast } = useToast();

  const loadHousehold = useCallback(async () => {
    try {
      const h = await api.getHousehold();
      setHousehold(h);
    } catch {
      setHousehold(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadHousehold(); }, [loadHousehold]);

  const currentTab: Tab =
    view.kind === "properties" || view.kind === "property-detail"
      ? "properties"
      : view.kind === "documents"
        ? "documents"
        : view.kind === "projects" || view.kind === "project-detail" || view.kind === "add-project" || view.kind === "edit-project"
          ? "projects"
          : view.kind === "appliances"
            ? "appliances"
            : view.kind === "contractors"
              ? "contractors"
              : view.kind === "maintenance"
                ? "maintenance"
                : "overview";

  const navigateTab = (tab: string) => {
    if (tab === "overview") setView({ kind: "overview" });
    else if (tab === "properties") setView({ kind: "properties" });
    else if (tab === "documents") setView({ kind: "documents" });
    else if (tab === "projects") setView({ kind: "projects" });
    else if (tab === "appliances") setView({ kind: "appliances" });
    else if (tab === "contractors") setView({ kind: "contractors" });
    else if (tab === "maintenance") setView({ kind: "maintenance" });
  };

  const handleSearchSelect = (result: SearchResult) => {
    if (result.kind === "property") setView({ kind: "property-detail", propertyId: result.id });
    else if (result.kind === "renovation") setView({ kind: "project-detail", renovationId: result.id });
    else if (result.kind === "document") setView({ kind: "documents" });
    else if (result.kind === "appliance") setView({ kind: "appliances" });
    else if (result.kind === "contractor") setView({ kind: "contractors" });
    else if (result.kind === "maintenance") setView({ kind: "maintenance" });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="apple-card rounded-2xl p-8 shadow-lg text-center">
          <div className="text-3xl mb-3">🏠</div>
          <p className="text-slate-400 dark:text-slate-500 text-sm">Loading DeedBox...</p>
        </div>
      </div>
    );
  }

  if (!household) {
    return (
      <div className="min-h-screen">
        <div className="max-w-lg mx-auto px-4 py-12">
          <HouseholdSetup onDone={(h) => setHousehold(h)} />
        </div>
        <ToastContainer toasts={toasts} />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-28">
      <ToastContainer toasts={toasts} />

      <div className="max-w-lg mx-auto px-4">
        {/* Header */}
        <div className="sticky top-0 z-10 pt-6 pb-4" style={{ background: "inherit" }}>
          <div className="text-center animate-fadeIn">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10" />
              <div>
                <h1
                  onClick={() => setView({ kind: "overview" })}
                  className="text-2xl font-bold cursor-pointer"
                >
                  <span className="text-gray-800 dark:text-gray-100">DeedBox</span>
                  <span className="text-teal-500 ml-0.5">.</span>
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{household.name}</p>
              </div>
              <button
                onClick={() => api.exportData()}
                className="w-10 h-10 rounded-full apple-card shadow-md flex items-center justify-center apple-button text-slate-500 hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
                title="Export Data"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </button>
            </div>

            {/* Search */}
            <div className="mb-4">
              <SearchBar onSelect={handleSearchSelect} />
            </div>

            {/* Tab Navigation — horizontal scroll pills */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => navigateTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-sm font-semibold whitespace-nowrap apple-button transition-all ${
                    currentTab === tab.id
                      ? "apple-card shadow-lg text-teal-700 dark:text-teal-300"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  }`}
                >
                  <span className="text-base">{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Views */}
        <div className="mt-4">
          {view.kind === "overview" && (
            <Overview household={household} onNavigate={navigateTab} />
          )}

          {view.kind === "properties" && (
            <PropertyList onSelectProperty={(p) => setView({ kind: "property-detail", propertyId: p.id })} />
          )}

          {view.kind === "property-detail" && (
            <PropertyDetail propertyId={view.propertyId} onBack={() => setView({ kind: "properties" })} />
          )}

          {view.kind === "documents" && <DocumentList />}

          {view.kind === "projects" && (
            <RenovationList
              onSelect={(r) => setView({ kind: "project-detail", renovationId: r.id })}
              onAdd={() => setView({ kind: "add-project" })}
            />
          )}

          {view.kind === "project-detail" && (
            <RenovationDetail
              renovationId={view.renovationId}
              onBack={() => setView({ kind: "projects" })}
              onEdit={(r) => setView({ kind: "edit-project", renovation: r })}
            />
          )}

          {view.kind === "add-project" && (
            <RenovationEditor
              renovation={null}
              onSaved={(r) => setView({ kind: "project-detail", renovationId: r.id })}
              onCancel={() => setView({ kind: "projects" })}
            />
          )}

          {view.kind === "edit-project" && (
            <RenovationEditor
              renovation={view.renovation}
              onSaved={(r) => setView({ kind: "project-detail", renovationId: r.id })}
              onCancel={() => setView({ kind: "project-detail", renovationId: view.renovation.id })}
            />
          )}

          {view.kind === "appliances" && <ApplianceList />}

          {view.kind === "contractors" && <ContractorList />}

          {view.kind === "maintenance" && <MaintenanceList />}
        </div>
      </div>
    </div>
  );
}
