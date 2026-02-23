from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from shelf_auth_middleware import get_current_user, ShelfUser

from ..database import get_db
from ..models import Property
from ..schemas import PropertyCreate, PropertyUpdate, PropertyResponse
from .household import get_user_household

router = APIRouter(prefix="/api", tags=["properties"])


def _resp(p: Property) -> PropertyResponse:
    return PropertyResponse(
        id=str(p.id),
        name=p.name,
        address=p.address,
        city=p.city,
        state=p.state,
        zip_code=p.zip_code,
        property_type=p.property_type,
        purchase_date=p.purchase_date.isoformat() if p.purchase_date else None,
        purchase_price=float(p.purchase_price) if p.purchase_price is not None else None,
        sq_feet=p.sq_feet,
        year_built=p.year_built,
        notes=p.notes,
        created_at=p.created_at.isoformat(),
    )


@router.get("/properties", response_model=list[PropertyResponse])
async def list_properties(
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    result = await db.execute(
        select(Property).where(Property.household_id == household.id).order_by(Property.created_at)
    )
    return [_resp(p) for p in result.scalars().all()]


@router.post("/properties", response_model=PropertyResponse, status_code=201)
async def create_property(
    data: PropertyCreate,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    prop = Property(household_id=household.id, **data.model_dump())
    db.add(prop)
    await db.commit()
    await db.refresh(prop)
    return _resp(prop)


@router.get("/properties/{property_id}", response_model=PropertyResponse)
async def get_property(
    property_id: str,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    prop = (await db.execute(
        select(Property).where(Property.id == UUID(property_id), Property.household_id == household.id)
    )).scalar_one_or_none()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    return _resp(prop)


@router.put("/properties/{property_id}", response_model=PropertyResponse)
async def update_property(
    property_id: str,
    data: PropertyUpdate,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    prop = (await db.execute(
        select(Property).where(Property.id == UUID(property_id), Property.household_id == household.id)
    )).scalar_one_or_none()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(prop, key, value)
    await db.commit()
    await db.refresh(prop)
    return _resp(prop)


@router.delete("/properties/{property_id}", status_code=204)
async def delete_property(
    property_id: str,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    prop = (await db.execute(
        select(Property).where(Property.id == UUID(property_id), Property.household_id == household.id)
    )).scalar_one_or_none()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    await db.delete(prop)
    await db.commit()
