from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from shelf_auth_middleware import get_current_user, ShelfUser

from ..database import get_db
from ..models import (
    Household, Property, Document, Renovation, RenovationPhoto,
    Appliance, Contractor, MaintenanceTask,
)
from .household import get_user_household

router = APIRouter(prefix="/api", tags=["export"])


@router.get("/export")
async def export_data(
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")

    hid = household.id

    properties = (await db.execute(select(Property).where(Property.household_id == hid))).scalars().all()
    documents = (await db.execute(select(Document).where(Document.household_id == hid))).scalars().all()
    renovations = (await db.execute(select(Renovation).where(Renovation.household_id == hid))).scalars().all()
    reno_ids = [r.id for r in renovations]
    reno_photos = []
    if reno_ids:
        reno_photos = (await db.execute(select(RenovationPhoto).where(RenovationPhoto.renovation_id.in_(reno_ids)))).scalars().all()
    appliances = (await db.execute(select(Appliance).where(Appliance.household_id == hid))).scalars().all()
    contractors = (await db.execute(select(Contractor).where(Contractor.household_id == hid))).scalars().all()
    tasks = (await db.execute(select(MaintenanceTask).where(MaintenanceTask.household_id == hid))).scalars().all()

    def _d(val):
        return val.isoformat() if val else None

    def _f(val):
        return float(val) if val is not None else None

    data = {
        "app": "deedbox",
        "version": "1.0.0",
        "household": {
            "id": str(household.id),
            "name": household.name,
            "created_at": _d(household.created_at),
        },
        "properties": [
            {
                "id": str(p.id), "name": p.name, "address": p.address,
                "city": p.city, "state": p.state, "zip_code": p.zip_code,
                "property_type": p.property_type,
                "purchase_date": _d(p.purchase_date), "purchase_price": _f(p.purchase_price),
                "sq_feet": p.sq_feet, "year_built": p.year_built, "notes": p.notes,
            }
            for p in properties
        ],
        "documents": [
            {
                "id": str(d.id), "property_id": str(d.property_id) if d.property_id else None,
                "title": d.title, "category": d.category, "filename": d.filename,
                "mime_type": d.mime_type, "size_bytes": d.size_bytes, "notes": d.notes,
                "uploaded_at": _d(d.uploaded_at),
            }
            for d in documents
        ],
        "renovations": [
            {
                "id": str(r.id), "property_id": str(r.property_id) if r.property_id else None,
                "title": r.title, "description": r.description, "status": r.status,
                "start_date": _d(r.start_date), "end_date": _d(r.end_date),
                "budget": _f(r.budget), "actual_cost": _f(r.actual_cost),
                "contractor_id": str(r.contractor_id) if r.contractor_id else None,
                "notes": r.notes, "photo_count": sum(1 for p in reno_photos if p.renovation_id == r.id),
            }
            for r in renovations
        ],
        "appliances": [
            {
                "id": str(a.id), "property_id": str(a.property_id) if a.property_id else None,
                "name": a.name, "brand": a.brand, "model_number": a.model_number,
                "serial_number": a.serial_number,
                "purchase_date": _d(a.purchase_date), "warranty_expiry": _d(a.warranty_expiry),
                "location_in_home": a.location_in_home, "manual_url": a.manual_url, "notes": a.notes,
            }
            for a in appliances
        ],
        "contractors": [
            {
                "id": str(c.id), "name": c.name, "company": c.company,
                "trade": c.trade, "phone": c.phone, "email": c.email,
                "website": c.website, "rating": c.rating, "notes": c.notes,
            }
            for c in contractors
        ],
        "maintenance_tasks": [
            {
                "id": str(t.id), "property_id": str(t.property_id) if t.property_id else None,
                "appliance_id": str(t.appliance_id) if t.appliance_id else None,
                "title": t.title, "description": t.description,
                "frequency_days": t.frequency_days,
                "last_completed": _d(t.last_completed), "next_due": _d(t.next_due), "notes": t.notes,
            }
            for t in tasks
        ],
    }

    return JSONResponse(
        content=data,
        headers={"Content-Disposition": "attachment; filename=deedbox-export.json"},
    )
