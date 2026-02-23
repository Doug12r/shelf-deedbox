from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from shelf_auth_middleware import get_current_user, ShelfUser

from ..database import get_db
from ..models import Contractor
from ..schemas import ContractorCreate, ContractorUpdate, ContractorResponse
from .household import get_user_household

router = APIRouter(prefix="/api", tags=["contractors"])


def _resp(c: Contractor) -> ContractorResponse:
    return ContractorResponse(
        id=str(c.id),
        name=c.name,
        company=c.company,
        trade=c.trade,
        phone=c.phone,
        email=c.email,
        website=c.website,
        rating=c.rating,
        notes=c.notes,
        created_at=c.created_at.isoformat(),
    )


@router.get("/contractors", response_model=list[ContractorResponse])
async def list_contractors(
    trade: str | None = None,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    q = select(Contractor).where(Contractor.household_id == household.id)
    if trade:
        q = q.where(Contractor.trade == trade)
    q = q.order_by(Contractor.name)
    result = await db.execute(q)
    return [_resp(c) for c in result.scalars().all()]


@router.post("/contractors", response_model=ContractorResponse, status_code=201)
async def create_contractor(
    data: ContractorCreate,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    contractor = Contractor(household_id=household.id, **data.model_dump())
    db.add(contractor)
    await db.commit()
    await db.refresh(contractor)
    return _resp(contractor)


@router.put("/contractors/{contractor_id}", response_model=ContractorResponse)
async def update_contractor(
    contractor_id: str,
    data: ContractorUpdate,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    contractor = (await db.execute(
        select(Contractor).where(Contractor.id == UUID(contractor_id), Contractor.household_id == household.id)
    )).scalar_one_or_none()
    if not contractor:
        raise HTTPException(status_code=404, detail="Contractor not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(contractor, key, value)
    await db.commit()
    await db.refresh(contractor)
    return _resp(contractor)


@router.delete("/contractors/{contractor_id}", status_code=204)
async def delete_contractor(
    contractor_id: str,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    contractor = (await db.execute(
        select(Contractor).where(Contractor.id == UUID(contractor_id), Contractor.household_id == household.id)
    )).scalar_one_or_none()
    if not contractor:
        raise HTTPException(status_code=404, detail="Contractor not found")
    await db.delete(contractor)
    await db.commit()
