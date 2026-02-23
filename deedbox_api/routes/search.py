from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, text, literal_column
from shelf_auth_middleware import get_current_user, ShelfUser

from ..database import get_db
from ..models import Property, Renovation, Appliance, Contractor, Document, MaintenanceTask
from ..schemas import SearchResult
from .household import get_user_household

router = APIRouter(prefix="/api", tags=["search"])


@router.get("/search", response_model=list[SearchResult])
async def search(
    q: str = Query(..., min_length=1),
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")

    hid = str(household.id)
    results: list[SearchResult] = []

    # Properties
    rows = (await db.execute(
        text("""
            SELECT id, name, address
            FROM deedbox.properties
            WHERE household_id = :hid
              AND to_tsvector('english', coalesce(name,'') || ' ' || coalesce(address,'') || ' ' || coalesce(notes,''))
              @@ plainto_tsquery('english', :q)
            LIMIT 10
        """),
        {"hid": hid, "q": q},
    )).all()
    for r in rows:
        results.append(SearchResult(id=str(r[0]), kind="property", title=r[1], snippet=r[2]))

    # Renovations
    rows = (await db.execute(
        text("""
            SELECT id, title, description
            FROM deedbox.renovations
            WHERE household_id = :hid
              AND to_tsvector('english', coalesce(title,'') || ' ' || coalesce(description,'') || ' ' || coalesce(notes,''))
              @@ plainto_tsquery('english', :q)
            LIMIT 10
        """),
        {"hid": hid, "q": q},
    )).all()
    for r in rows:
        results.append(SearchResult(id=str(r[0]), kind="renovation", title=r[1], snippet=(r[2] or "")[:120]))

    # Appliances
    rows = (await db.execute(
        text("""
            SELECT id, name, brand
            FROM deedbox.appliances
            WHERE household_id = :hid
              AND to_tsvector('english', coalesce(name,'') || ' ' || coalesce(brand,'') || ' ' || coalesce(model_number,'') || ' ' || coalesce(notes,''))
              @@ plainto_tsquery('english', :q)
            LIMIT 10
        """),
        {"hid": hid, "q": q},
    )).all()
    for r in rows:
        results.append(SearchResult(id=str(r[0]), kind="appliance", title=r[1], snippet=r[2]))

    # Contractors
    rows = (await db.execute(
        text("""
            SELECT id, name, company
            FROM deedbox.contractors
            WHERE household_id = :hid
              AND to_tsvector('english', coalesce(name,'') || ' ' || coalesce(company,'') || ' ' || coalesce(trade,'') || ' ' || coalesce(notes,''))
              @@ plainto_tsquery('english', :q)
            LIMIT 10
        """),
        {"hid": hid, "q": q},
    )).all()
    for r in rows:
        results.append(SearchResult(id=str(r[0]), kind="contractor", title=r[1], snippet=r[2]))

    # Documents
    rows = (await db.execute(
        text("""
            SELECT id, title, category
            FROM deedbox.documents
            WHERE household_id = :hid
              AND to_tsvector('english', coalesce(title,'') || ' ' || coalesce(notes,''))
              @@ plainto_tsquery('english', :q)
            LIMIT 10
        """),
        {"hid": hid, "q": q},
    )).all()
    for r in rows:
        results.append(SearchResult(id=str(r[0]), kind="document", title=r[1], snippet=r[2]))

    # Maintenance tasks
    rows = (await db.execute(
        text("""
            SELECT id, title, description
            FROM deedbox.maintenance_tasks
            WHERE household_id = :hid
              AND to_tsvector('english', coalesce(title,'') || ' ' || coalesce(description,'') || ' ' || coalesce(notes,''))
              @@ plainto_tsquery('english', :q)
            LIMIT 10
        """),
        {"hid": hid, "q": q},
    )).all()
    for r in rows:
        results.append(SearchResult(id=str(r[0]), kind="maintenance", title=r[1], snippet=(r[2] or "")[:120]))

    return results
