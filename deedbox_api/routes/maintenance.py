from uuid import UUID
from datetime import date, timedelta
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from shelf_auth_middleware import get_current_user, ShelfUser

from ..database import get_db
from ..models import MaintenanceTask
from ..schemas import MaintenanceCreate, MaintenanceUpdate, MaintenanceResponse
from .household import get_user_household

router = APIRouter(prefix="/api", tags=["maintenance"])


def _resp(t: MaintenanceTask) -> MaintenanceResponse:
    is_overdue = False
    if t.next_due:
        is_overdue = t.next_due < date.today()
    return MaintenanceResponse(
        id=str(t.id),
        property_id=str(t.property_id) if t.property_id else None,
        appliance_id=str(t.appliance_id) if t.appliance_id else None,
        title=t.title,
        description=t.description,
        frequency_days=t.frequency_days,
        last_completed=t.last_completed.isoformat() if t.last_completed else None,
        next_due=t.next_due.isoformat() if t.next_due else None,
        notes=t.notes,
        is_overdue=is_overdue,
        created_at=t.created_at.isoformat(),
    )


@router.get("/maintenance", response_model=list[MaintenanceResponse])
async def list_maintenance(
    property_id: str | None = None,
    overdue: bool | None = None,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    q = select(MaintenanceTask).where(MaintenanceTask.household_id == household.id)
    if property_id:
        q = q.where(MaintenanceTask.property_id == UUID(property_id))
    if overdue is True:
        q = q.where(MaintenanceTask.next_due < date.today())
    q = q.order_by(MaintenanceTask.next_due.asc().nullslast())
    result = await db.execute(q)
    return [_resp(t) for t in result.scalars().all()]


@router.post("/maintenance", response_model=MaintenanceResponse, status_code=201)
async def create_maintenance(
    data: MaintenanceCreate,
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
    if d.get("appliance_id"):
        d["appliance_id"] = UUID(d["appliance_id"])
    task = MaintenanceTask(household_id=household.id, **d)
    db.add(task)
    await db.commit()
    await db.refresh(task)
    return _resp(task)


@router.put("/maintenance/{task_id}", response_model=MaintenanceResponse)
async def update_maintenance(
    task_id: str,
    data: MaintenanceUpdate,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    task = (await db.execute(
        select(MaintenanceTask).where(MaintenanceTask.id == UUID(task_id), MaintenanceTask.household_id == household.id)
    )).scalar_one_or_none()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        if key in ("property_id", "appliance_id") and value:
            value = UUID(value)
        setattr(task, key, value)
    await db.commit()
    await db.refresh(task)
    return _resp(task)


@router.delete("/maintenance/{task_id}", status_code=204)
async def delete_maintenance(
    task_id: str,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    task = (await db.execute(
        select(MaintenanceTask).where(MaintenanceTask.id == UUID(task_id), MaintenanceTask.household_id == household.id)
    )).scalar_one_or_none()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    await db.delete(task)
    await db.commit()


@router.patch("/maintenance/{task_id}/complete", response_model=MaintenanceResponse)
async def complete_maintenance(
    task_id: str,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    task = (await db.execute(
        select(MaintenanceTask).where(MaintenanceTask.id == UUID(task_id), MaintenanceTask.household_id == household.id)
    )).scalar_one_or_none()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    today = date.today()
    task.last_completed = today
    if task.frequency_days:
        task.next_due = today + timedelta(days=task.frequency_days)
    else:
        task.next_due = None  # One-time task, no next due
    await db.commit()
    await db.refresh(task)
    return _resp(task)
