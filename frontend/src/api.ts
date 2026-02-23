import type {
  Household, Property, Document, Renovation, RenovationPhoto,
  Appliance, Contractor, MaintenanceTask, SearchResult,
} from "./types";

const BASE = "/api";

async function request<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...opts.headers },
  });
  if (res.status === 401) {
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || res.statusText);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Household ──────────────────────────────────────────────────
export const getHousehold = () => request<Household>("/household");
export const createHousehold = (name: string) =>
  request<Household>("/household", { method: "POST", body: JSON.stringify({ name }) });
export const joinHousehold = (invite_code: string) =>
  request<Household>("/household/join", { method: "POST", body: JSON.stringify({ invite_code }) });
export const updateHousehold = (data: { name?: string }) =>
  request<Household>("/household", { method: "PUT", body: JSON.stringify(data) });
export const regenerateInvite = () =>
  request<Household>("/household/regenerate-invite", { method: "POST" });

// ── Properties ─────────────────────────────────────────────────
export const getProperties = () => request<Property[]>("/properties");
export const getProperty = (id: string) => request<Property>(`/properties/${id}`);
export const createProperty = (data: Partial<Property>) =>
  request<Property>("/properties", { method: "POST", body: JSON.stringify(data) });
export const updateProperty = (id: string, data: Partial<Property>) =>
  request<Property>(`/properties/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteProperty = (id: string) =>
  request<void>(`/properties/${id}`, { method: "DELETE" });

// ── Documents ──────────────────────────────────────────────────
export const getDocuments = (params?: { property_id?: string; category?: string }) => {
  const sp = new URLSearchParams();
  if (params?.property_id) sp.set("property_id", params.property_id);
  if (params?.category) sp.set("category", params.category);
  const qs = sp.toString();
  return request<Document[]>(`/documents${qs ? `?${qs}` : ""}`);
};

export const uploadDocument = async (
  file: File, title: string, category: string,
  propertyId?: string, notes?: string,
): Promise<Document> => {
  const form = new FormData();
  form.append("file", file);
  form.append("title", title);
  form.append("category", category);
  if (propertyId) form.append("property_id", propertyId);
  if (notes) form.append("notes", notes);
  const res = await fetch(`${BASE}/documents`, {
    method: "POST",
    credentials: "include",
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || res.statusText);
  }
  return res.json();
};

export const documentUrl = (id: string) => `${BASE}/documents/${id}/file`;
export const deleteDocument = (id: string) =>
  request<void>(`/documents/${id}`, { method: "DELETE" });

// ── Renovations ────────────────────────────────────────────────
export const getRenovations = (params?: { property_id?: string; status?: string }) => {
  const sp = new URLSearchParams();
  if (params?.property_id) sp.set("property_id", params.property_id);
  if (params?.status) sp.set("status", params.status);
  const qs = sp.toString();
  return request<Renovation[]>(`/renovations${qs ? `?${qs}` : ""}`);
};
export const getRenovation = (id: string) => request<Renovation>(`/renovations/${id}`);
export const createRenovation = (data: Partial<Renovation>) =>
  request<Renovation>("/renovations", { method: "POST", body: JSON.stringify(data) });
export const updateRenovation = (id: string, data: Partial<Renovation>) =>
  request<Renovation>(`/renovations/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteRenovation = (id: string) =>
  request<void>(`/renovations/${id}`, { method: "DELETE" });

export const uploadRenovationPhotos = async (renoId: string, files: File[]): Promise<RenovationPhoto[]> => {
  const form = new FormData();
  files.forEach((f) => form.append("files", f));
  const res = await fetch(`${BASE}/renovations/${renoId}/photos`, {
    method: "POST",
    credentials: "include",
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || res.statusText);
  }
  return res.json();
};
export const renovationPhotoUrl = (id: string) => `${BASE}/renovation-photos/${id}/file`;
export const deleteRenovationPhoto = (id: string) =>
  request<void>(`/renovation-photos/${id}`, { method: "DELETE" });

// ── Appliances ─────────────────────────────────────────────────
export const getAppliances = (property_id?: string) => {
  const qs = property_id ? `?property_id=${property_id}` : "";
  return request<Appliance[]>(`/appliances${qs}`);
};
export const createAppliance = (data: Partial<Appliance>) =>
  request<Appliance>("/appliances", { method: "POST", body: JSON.stringify(data) });
export const updateAppliance = (id: string, data: Partial<Appliance>) =>
  request<Appliance>(`/appliances/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteAppliance = (id: string) =>
  request<void>(`/appliances/${id}`, { method: "DELETE" });

// ── Contractors ────────────────────────────────────────────────
export const getContractors = (trade?: string) => {
  const qs = trade ? `?trade=${trade}` : "";
  return request<Contractor[]>(`/contractors${qs}`);
};
export const createContractor = (data: Partial<Contractor>) =>
  request<Contractor>("/contractors", { method: "POST", body: JSON.stringify(data) });
export const updateContractor = (id: string, data: Partial<Contractor>) =>
  request<Contractor>(`/contractors/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteContractor = (id: string) =>
  request<void>(`/contractors/${id}`, { method: "DELETE" });

// ── Maintenance ────────────────────────────────────────────────
export const getMaintenance = (params?: { property_id?: string; overdue?: boolean }) => {
  const sp = new URLSearchParams();
  if (params?.property_id) sp.set("property_id", params.property_id);
  if (params?.overdue) sp.set("overdue", "true");
  const qs = sp.toString();
  return request<MaintenanceTask[]>(`/maintenance${qs ? `?${qs}` : ""}`);
};
export const createMaintenance = (data: Partial<MaintenanceTask>) =>
  request<MaintenanceTask>("/maintenance", { method: "POST", body: JSON.stringify(data) });
export const updateMaintenance = (id: string, data: Partial<MaintenanceTask>) =>
  request<MaintenanceTask>(`/maintenance/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteMaintenance = (id: string) =>
  request<void>(`/maintenance/${id}`, { method: "DELETE" });
export const completeMaintenance = (id: string) =>
  request<MaintenanceTask>(`/maintenance/${id}/complete`, { method: "PATCH" });

// ── Search + Export ────────────────────────────────────────────
export const search = (q: string) => request<SearchResult[]>(`/search?q=${encodeURIComponent(q)}`);
export const exportData = () => {
  window.open(`${BASE}/export`, "_blank");
};
