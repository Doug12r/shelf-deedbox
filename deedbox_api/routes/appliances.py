from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from shelf_auth_middleware import get_current_user, ShelfUser

from ..database import get_db
from ..models import Appliance
from ..schemas import ApplianceCreate, ApplianceUpdate, ApplianceResponse
from .household import get_user_household

router = APIRouter(prefix="/api", tags=["appliances"])


def _resp(a: Appliance) -> ApplianceResponse:
    return ApplianceResponse(
        id=str(a.id),
        property_id=str(a.property_id) if a.property_id else None,
        name=a.name,
        brand=a.brand,
        model_number=a.model_number,
        serial_number=a.serial_number,
        purchase_date=a.purchase_date.isoformat() if a.purchase_date else None,
        warranty_expiry=a.warranty_expiry.isoformat() if a.warranty_expiry else None,
        location_in_home=a.location_in_home,
        manual_url=a.manual_url,
        notes=a.notes,
        created_at=a.created_at.isoformat(),
    )


@router.get("/appliances", response_model=list[ApplianceResponse])
async def list_appliances(
    property_id: str | None = None,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    q = select(Appliance).where(Appliance.household_id == household.id)
    if property_id:
        q = q.where(Appliance.property_id == UUID(property_id))
    q = q.order_by(Appliance.name)
    result = await db.execute(q)
    return [_resp(a) for a in result.scalars().all()]


@router.post("/appliances", response_model=ApplianceResponse, status_code=201)
async def create_appliance(
    data: ApplianceCreate,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    d = data.model_dump()
    if d.get("property_id"):
        d["property_id"] = UUID(d["property_id"])
    appliance = Appliance(household_id=household.id, **d)
    db.add(appliance)
    await db.commit()
    await db.refresh(appliance)
    return _resp(appliance)


@router.put("/appliances/{appliance_id}", response_model=ApplianceResponse)
async def update_appliance(
    appliance_id: str,
    data: ApplianceUpdate,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    appliance = (await db.execute(
        select(Appliance).where(Appliance.id == UUID(appliance_id), Appliance.household_id == household.id)
    )).scalar_one_or_none()
    if not appliance:
        raise HTTPException(status_code=404, detail="Appliance not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        if key == "property_id" and value:
            value = UUID(value)
        setattr(appliance, key, value)
    await db.commit()
    await db.refresh(appliance)
    return _resp(appliance)


@router.delete("/appliances/{appliance_id}", status_code=204)
async def delete_appliance(
    appliance_id: str,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    appliance = (await db.execute(
        select(Appliance).where(Appliance.id == UUID(appliance_id), Appliance.household_id == household.id)
    )).scalar_one_or_none()
    if not appliance:
        raise HTTPException(status_code=404, detail="Appliance not found")
    await db.delete(appliance)
    await db.commit()
