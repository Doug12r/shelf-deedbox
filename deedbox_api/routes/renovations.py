import uuid as uuid_mod
from uuid import UUID
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from shelf_auth_middleware import get_current_user, ShelfUser

from ..config import settings
from ..database import get_db
from ..models import Renovation, RenovationPhoto
from ..schemas import RenovationCreate, RenovationUpdate, RenovationResponse, RenovationPhotoResponse
from .household import get_user_household

router = APIRouter(prefix="/api", tags=["renovations"])

ALLOWED_PHOTO_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
MAX_PHOTO_SIZE = 10 * 1024 * 1024
PHOTO_EXT = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif"}


def _photo_resp(p: RenovationPhoto) -> RenovationPhotoResponse:
    return RenovationPhotoResponse(
        id=str(p.id),
        filename=p.filename,
        mime_type=p.mime_type,
        size_bytes=p.size_bytes,
        caption=p.caption,
        sort_order=p.sort_order,
        uploaded_at=p.uploaded_at.isoformat(),
    )


def _resp(r: Renovation, photos: list[RenovationPhoto] | None = None) -> RenovationResponse:
    return RenovationResponse(
        id=str(r.id),
        property_id=str(r.property_id) if r.property_id else None,
        title=r.title,
        description=r.description,
        status=r.status,
        start_date=r.start_date.isoformat() if r.start_date else None,
        end_date=r.end_date.isoformat() if r.end_date else None,
        budget=float(r.budget) if r.budget is not None else None,
        actual_cost=float(r.actual_cost) if r.actual_cost is not None else None,
        contractor_id=str(r.contractor_id) if r.contractor_id else None,
        notes=r.notes,
        photos=[_photo_resp(p) for p in (photos or [])],
        created_at=r.created_at.isoformat(),
    )


@router.get("/renovations", response_model=list[RenovationResponse])
async def list_renovations(
    property_id: str | None = None,
    status: str | None = None,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    q = select(Renovation).where(Renovation.household_id == household.id)
    if property_id:
        q = q.where(Renovation.property_id == UUID(property_id))
    if status:
        q = q.where(Renovation.status == status)
    q = q.order_by(Renovation.created_at.desc())
    renovations = (await db.execute(q)).scalars().all()

    # Batch load photos
    reno_ids = [r.id for r in renovations]
    photos_by_reno: dict[UUID, list[RenovationPhoto]] = {rid: [] for rid in reno_ids}
    if reno_ids:
        photo_result = await db.execute(
            select(RenovationPhoto).where(RenovationPhoto.renovation_id.in_(reno_ids)).order_by(RenovationPhoto.sort_order)
        )
        for p in photo_result.scalars().all():
            photos_by_reno[p.renovation_id].append(p)

    return [_resp(r, photos_by_reno.get(r.id, [])) for r in renovations]


@router.post("/renovations", response_model=RenovationResponse, status_code=201)
async def create_renovation(
    data: RenovationCreate,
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
    if d.get("contractor_id"):
        d["contractor_id"] = UUID(d["contractor_id"])
    reno = Renovation(household_id=household.id, **d)
    db.add(reno)
    await db.commit()
    await db.refresh(reno)
    return _resp(reno)


@router.get("/renovations/{reno_id}", response_model=RenovationResponse)
async def get_renovation(
    reno_id: str,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    reno = (await db.execute(
        select(Renovation).where(Renovation.id == UUID(reno_id), Renovation.household_id == household.id)
    )).scalar_one_or_none()
    if not reno:
        raise HTTPException(status_code=404, detail="Renovation not found")
    photos = (await db.execute(
        select(RenovationPhoto).where(RenovationPhoto.renovation_id == reno.id).order_by(RenovationPhoto.sort_order)
    )).scalars().all()
    return _resp(reno, list(photos))


@router.put("/renovations/{reno_id}", response_model=RenovationResponse)
async def update_renovation(
    reno_id: str,
    data: RenovationUpdate,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    reno = (await db.execute(
        select(Renovation).where(Renovation.id == UUID(reno_id), Renovation.household_id == household.id)
    )).scalar_one_or_none()
    if not reno:
        raise HTTPException(status_code=404, detail="Renovation not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        if key in ("property_id", "contractor_id") and value:
            value = UUID(value)
        setattr(reno, key, value)
    await db.commit()
    await db.refresh(reno)
    photos = (await db.execute(
        select(RenovationPhoto).where(RenovationPhoto.renovation_id == reno.id).order_by(RenovationPhoto.sort_order)
    )).scalars().all()
    return _resp(reno, list(photos))


@router.delete("/renovations/{reno_id}", status_code=204)
async def delete_renovation(
    reno_id: str,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    reno = (await db.execute(
        select(Renovation).where(Renovation.id == UUID(reno_id), Renovation.household_id == household.id)
    )).scalar_one_or_none()
    if not reno:
        raise HTTPException(status_code=404, detail="Renovation not found")
    # Delete photo files
    photos = (await db.execute(
        select(RenovationPhoto).where(RenovationPhoto.renovation_id == reno.id)
    )).scalars().all()
    for p in photos:
        fp = Path(settings.data_dir) / p.file_path
        if fp.exists():
            fp.unlink()
    await db.delete(reno)
    await db.commit()


# ── Renovation Photos ───────────────────────────────────────────

@router.post("/renovations/{reno_id}/photos", response_model=list[RenovationPhotoResponse], status_code=201)
async def upload_renovation_photos(
    reno_id: str,
    files: list[UploadFile] = File(...),
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    reno = (await db.execute(
        select(Renovation).where(Renovation.id == UUID(reno_id), Renovation.household_id == household.id)
    )).scalar_one_or_none()
    if not reno:
        raise HTTPException(status_code=404, detail="Renovation not found")

    max_order = (await db.execute(
        select(func.coalesce(func.max(RenovationPhoto.sort_order), -1)).where(
            RenovationPhoto.renovation_id == reno.id
        )
    )).scalar() or -1

    photos_dir = Path(settings.data_dir) / "photos"
    photos_dir.mkdir(parents=True, exist_ok=True)
    results = []

    for i, f in enumerate(files):
        if f.content_type not in ALLOWED_PHOTO_TYPES:
            raise HTTPException(status_code=400, detail=f"File type {f.content_type} not allowed")
        content = await f.read()
        if len(content) > MAX_PHOTO_SIZE:
            raise HTTPException(status_code=400, detail="File too large (max 10MB)")
        ext = PHOTO_EXT.get(f.content_type, ".bin")
        file_id = uuid_mod.uuid4()
        relative_path = f"photos/{file_id}{ext}"
        (Path(settings.data_dir) / relative_path).write_bytes(content)
        photo = RenovationPhoto(
            renovation_id=reno.id,
            file_path=relative_path,
            filename=f.filename or f"photo{ext}",
            mime_type=f.content_type,
            size_bytes=len(content),
            sort_order=max_order + 1 + i,
        )
        db.add(photo)
        results.append(photo)

    await db.commit()
    for p in results:
        await db.refresh(p)
    return [_photo_resp(p) for p in results]


@router.get("/renovation-photos/{photo_id}/file")
async def serve_renovation_photo(
    photo_id: str,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    photo = (await db.execute(select(RenovationPhoto).where(RenovationPhoto.id == UUID(photo_id)))).scalar_one_or_none()
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")
    reno = (await db.execute(
        select(Renovation).where(Renovation.id == photo.renovation_id, Renovation.household_id == household.id)
    )).scalar_one_or_none()
    if not reno:
        raise HTTPException(status_code=404, detail="Photo not found")
    fp = Path(settings.data_dir) / photo.file_path
    if not fp.exists():
        raise HTTPException(status_code=404, detail="File not found on disk")
    return FileResponse(path=str(fp), media_type=photo.mime_type, filename=photo.filename)


@router.delete("/renovation-photos/{photo_id}", status_code=204)
async def delete_renovation_photo(
    photo_id: str,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    photo = (await db.execute(select(RenovationPhoto).where(RenovationPhoto.id == UUID(photo_id)))).scalar_one_or_none()
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")
    reno = (await db.execute(
        select(Renovation).where(Renovation.id == photo.renovation_id, Renovation.household_id == household.id)
    )).scalar_one_or_none()
    if not reno:
        raise HTTPException(status_code=404, detail="Photo not found")
    fp = Path(settings.data_dir) / photo.file_path
    if fp.exists():
        fp.unlink()
    await db.delete(photo)
    await db.commit()
