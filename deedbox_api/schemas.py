from pydantic import BaseModel, Field
from typing import Optional
from datetime import date


# ── Household ───────────────────────────────────────────────────

class HouseholdCreate(BaseModel):
    name: str = Field("Our Home", max_length=200)

class HouseholdJoin(BaseModel):
    invite_code: str = Field(..., min_length=1, max_length=20)

class HouseholdUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=200)

class HouseholdResponse(BaseModel):
    id: str
    name: str
    invite_code: Optional[str]
    user_a_id: str
    user_b_id: Optional[str]
    created_at: str


# ── Property ────────────────────────────────────────────────────

class PropertyCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=300)
    address: Optional[str] = Field(None, max_length=500)
    city: Optional[str] = Field(None, max_length=200)
    state: Optional[str] = Field(None, max_length=100)
    zip_code: Optional[str] = Field(None, max_length=20)
    property_type: Optional[str] = Field(None, max_length=50)
    purchase_date: Optional[date] = None
    purchase_price: Optional[float] = None
    sq_feet: Optional[int] = None
    year_built: Optional[int] = None
    notes: Optional[str] = None

class PropertyUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=300)
    address: Optional[str] = Field(None, max_length=500)
    city: Optional[str] = Field(None, max_length=200)
    state: Optional[str] = Field(None, max_length=100)
    zip_code: Optional[str] = Field(None, max_length=20)
    property_type: Optional[str] = Field(None, max_length=50)
    purchase_date: Optional[date] = None
    purchase_price: Optional[float] = None
    sq_feet: Optional[int] = None
    year_built: Optional[int] = None
    notes: Optional[str] = None

class PropertyResponse(BaseModel):
    id: str
    name: str
    address: Optional[str]
    city: Optional[str]
    state: Optional[str]
    zip_code: Optional[str]
    property_type: Optional[str]
    purchase_date: Optional[str]
    purchase_price: Optional[float]
    sq_feet: Optional[int]
    year_built: Optional[int]
    notes: Optional[str]
    created_at: str


# ── Document ────────────────────────────────────────────────────

class DocumentResponse(BaseModel):
    id: str
    property_id: Optional[str]
    title: str
    category: str
    filename: str
    mime_type: str
    size_bytes: int
    notes: Optional[str]
    uploaded_at: str


# ── Renovation ──────────────────────────────────────────────────

class RenovationPhotoResponse(BaseModel):
    id: str
    filename: str
    mime_type: str
    size_bytes: int
    caption: Optional[str]
    sort_order: int
    uploaded_at: str

class RenovationCreate(BaseModel):
    property_id: Optional[str] = None
    title: str = Field(..., min_length=1, max_length=500)
    description: Optional[str] = None
    status: str = Field("planned", pattern=r"^(planned|in_progress|completed|on_hold)$")
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    budget: Optional[float] = None
    actual_cost: Optional[float] = None
    contractor_id: Optional[str] = None
    notes: Optional[str] = None

class RenovationUpdate(BaseModel):
    property_id: Optional[str] = None
    title: Optional[str] = Field(None, min_length=1, max_length=500)
    description: Optional[str] = None
    status: Optional[str] = Field(None, pattern=r"^(planned|in_progress|completed|on_hold)$")
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    budget: Optional[float] = None
    actual_cost: Optional[float] = None
    contractor_id: Optional[str] = None
    notes: Optional[str] = None

class RenovationResponse(BaseModel):
    id: str
    property_id: Optional[str]
    title: str
    description: Optional[str]
    status: str
    start_date: Optional[str]
    end_date: Optional[str]
    budget: Optional[float]
    actual_cost: Optional[float]
    contractor_id: Optional[str]
    notes: Optional[str]
    photos: list[RenovationPhotoResponse] = []
    created_at: str


# ── Appliance ───────────────────────────────────────────────────

class ApplianceCreate(BaseModel):
    property_id: Optional[str] = None
    name: str = Field(..., min_length=1, max_length=300)
    brand: Optional[str] = Field(None, max_length=200)
    model_number: Optional[str] = Field(None, max_length=200)
    serial_number: Optional[str] = Field(None, max_length=200)
    purchase_date: Optional[date] = None
    warranty_expiry: Optional[date] = None
    location_in_home: Optional[str] = Field(None, max_length=200)
    manual_url: Optional[str] = None
    notes: Optional[str] = None

class ApplianceUpdate(BaseModel):
    property_id: Optional[str] = None
    name: Optional[str] = Field(None, min_length=1, max_length=300)
    brand: Optional[str] = Field(None, max_length=200)
    model_number: Optional[str] = Field(None, max_length=200)
    serial_number: Optional[str] = Field(None, max_length=200)
    purchase_date: Optional[date] = None
    warranty_expiry: Optional[date] = None
    location_in_home: Optional[str] = Field(None, max_length=200)
    manual_url: Optional[str] = None
    notes: Optional[str] = None

class ApplianceResponse(BaseModel):
    id: str
    property_id: Optional[str]
    name: str
    brand: Optional[str]
    model_number: Optional[str]
    serial_number: Optional[str]
    purchase_date: Optional[str]
    warranty_expiry: Optional[str]
    location_in_home: Optional[str]
    manual_url: Optional[str]
    notes: Optional[str]
    created_at: str


# ── Contractor ──────────────────────────────────────────────────

class ContractorCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=300)
    company: Optional[str] = Field(None, max_length=300)
    trade: Optional[str] = Field(None, max_length=100)
    phone: Optional[str] = Field(None, max_length=30)
    email: Optional[str] = Field(None, max_length=300)
    website: Optional[str] = None
    rating: Optional[int] = Field(None, ge=1, le=5)
    notes: Optional[str] = None

class ContractorUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=300)
    company: Optional[str] = Field(None, max_length=300)
    trade: Optional[str] = Field(None, max_length=100)
    phone: Optional[str] = Field(None, max_length=30)
    email: Optional[str] = Field(None, max_length=300)
    website: Optional[str] = None
    rating: Optional[int] = Field(None, ge=1, le=5)
    notes: Optional[str] = None

class ContractorResponse(BaseModel):
    id: str
    name: str
    company: Optional[str]
    trade: Optional[str]
    phone: Optional[str]
    email: Optional[str]
    website: Optional[str]
    rating: Optional[int]
    notes: Optional[str]
    created_at: str


# ── Maintenance ─────────────────────────────────────────────────

class MaintenanceCreate(BaseModel):
    property_id: Optional[str] = None
    appliance_id: Optional[str] = None
    title: str = Field(..., min_length=1, max_length=500)
    description: Optional[str] = None
    frequency_days: Optional[int] = Field(None, ge=1)
    next_due: Optional[date] = None
    notes: Optional[str] = None

class MaintenanceUpdate(BaseModel):
    property_id: Optional[str] = None
    appliance_id: Optional[str] = None
    title: Optional[str] = Field(None, min_length=1, max_length=500)
    description: Optional[str] = None
    frequency_days: Optional[int] = Field(None, ge=1)
    next_due: Optional[date] = None
    notes: Optional[str] = None

class MaintenanceResponse(BaseModel):
    id: str
    property_id: Optional[str]
    appliance_id: Optional[str]
    title: str
    description: Optional[str]
    frequency_days: Optional[int]
    last_completed: Optional[str]
    next_due: Optional[str]
    notes: Optional[str]
    is_overdue: bool = False
    created_at: str


# ── Search ──────────────────────────────────────────────────────

class SearchResult(BaseModel):
    id: str
    kind: str  # property, renovation, appliance, contractor, document, maintenance
    title: str
    snippet: Optional[str]
