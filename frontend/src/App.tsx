import { useState, useEffect, useCallback } from "react";
import type { Household, Renovation, SearchResult } from "./types";
import * as api from "./api";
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

export default function App() {
  const [household, setHousehold] = useState<Household | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View>({ kind: "overview" });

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
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <p className="text-slate-500">Loading...</p>
      </div>
    );
  }

  if (!household) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <HouseholdSetup onDone={(h) => setHousehold(h)} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <header className="mb-8 flex items-start justify-between">
          <div>
            <h1
              onClick={() => setView({ kind: "overview" })}
              className="text-2xl font-bold text-slate-100 cursor-pointer hover:text-teal-300 transition-colors"
            >
              DeedBox <span className="text-teal-500">.</span>
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">{household.name}</p>
          </div>
          <button
            onClick={() => api.exportData()}
            className="text-xs px-3 py-1.5 rounded-xl bg-slate-800/60 text-slate-400 hover:bg-slate-700 hover:text-slate-200 transition-colors"
          >
            Export Data
          </button>
        </header>

        {/* Search */}
        <div className="mb-6">
          <SearchBar onSelect={handleSearchSelect} />
        </div>

        {/* Nav */}
        <nav className="flex gap-1 mb-8 border-b border-slate-800/60 pb-px overflow-x-auto">
          {([
            { id: "overview", label: "Home" },
            { id: "properties", label: "Properties" },
            { id: "documents", label: "Docs" },
            { id: "projects", label: "Projects" },
            { id: "appliances", label: "Appliances" },
            { id: "contractors", label: "Contacts" },
            { id: "maintenance", label: "Tasks" },
          ] as { id: Tab; label: string }[]).map((tab) => (
            <button
              key={tab.id}
              onClick={() => navigateTab(tab.id)}
              className={`px-3 py-2.5 text-sm rounded-t-xl transition-colors whitespace-nowrap ${
                currentTab === tab.id
                  ? "text-teal-400 border-b-2 border-teal-400 -mb-px"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Views */}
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
  );
}
