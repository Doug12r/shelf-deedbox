export interface Household {
  id: string;
  name: string;
  invite_code: string | null;
  user_a_id: string;
  user_b_id: string | null;
  created_at: string;
}

export interface Property {
  id: string;
  name: string;
  address: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  property_type: string | null;
  purchase_date: string | null;
  purchase_price: number | null;
  sq_feet: number | null;
  year_built: number | null;
  notes: string | null;
  created_at: string;
}

export interface Document {
  id: string;
  property_id: string | null;
  title: string;
  category: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  notes: string | null;
  uploaded_at: string;
}

export interface RenovationPhoto {
  id: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  caption: string | null;
  sort_order: number;
  uploaded_at: string;
}

export interface Renovation {
  id: string;
  property_id: string | null;
  title: string;
  description: string | null;
  status: string;
  start_date: string | null;
  end_date: string | null;
  budget: number | null;
  actual_cost: number | null;
  contractor_id: string | null;
  notes: string | null;
  photos: RenovationPhoto[];
  created_at: string;
}

export interface Appliance {
  id: string;
  property_id: string | null;
  name: string;
  brand: string | null;
  model_number: string | null;
  serial_number: string | null;
  purchase_date: string | null;
  warranty_expiry: string | null;
  location_in_home: string | null;
  manual_url: string | null;
  notes: string | null;
  created_at: string;
}

export interface Contractor {
  id: string;
  name: string;
  company: string | null;
  trade: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  rating: number | null;
  notes: string | null;
  created_at: string;
}

export interface MaintenanceTask {
  id: string;
  property_id: string | null;
  appliance_id: string | null;
  title: string;
  description: string | null;
  frequency_days: number | null;
  last_completed: string | null;
  next_due: string | null;
  notes: string | null;
  is_overdue: boolean;
  created_at: string;
}

export interface SearchResult {
  id: string;
  kind: string;
  title: string;
  snippet: string | null;
}
