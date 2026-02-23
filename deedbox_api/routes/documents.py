import uuid as uuid_mod
from uuid import UUID
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from shelf_auth_middleware import get_current_user, ShelfUser

from ..config import settings
from ..database import get_db
from ..models import Document
from ..schemas import DocumentResponse
from .household import get_user_household

router = APIRouter(prefix="/api", tags=["documents"])

ALLOWED_TYPES = {
    "application/pdf",
    "image/jpeg", "image/png", "image/webp",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
}
MAX_FILE_SIZE = 20 * 1024 * 1024  # 20MB

EXT_MAP = {
    "application/pdf": ".pdf",
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "application/msword": ".doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
    "text/plain": ".txt",
}

VALID_CATEGORIES = {"deed", "mortgage", "insurance", "warranty", "manual", "inspection", "tax", "receipt", "other"}


def _resp(d: Document) -> DocumentResponse:
    return DocumentResponse(
        id=str(d.id),
        property_id=str(d.property_id) if d.property_id else None,
        title=d.title,
        category=d.category,
        filename=d.filename,
        mime_type=d.mime_type,
        size_bytes=d.size_bytes,
        notes=d.notes,
        uploaded_at=d.uploaded_at.isoformat(),
    )


@router.get("/documents", response_model=list[DocumentResponse])
async def list_documents(
    property_id: str | None = None,
    category: str | None = None,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    q = select(Document).where(Document.household_id == household.id)
    if property_id:
        q = q.where(Document.property_id == UUID(property_id))
    if category:
        q = q.where(Document.category == category)
    q = q.order_by(Document.uploaded_at.desc())
    result = await db.execute(q)
    return [_resp(d) for d in result.scalars().all()]


@router.post("/documents", response_model=DocumentResponse, status_code=201)
async def upload_document(
    file: UploadFile = File(...),
    title: str = Form(...),
    category: str = Form(...),
    property_id: str | None = Form(None),
    notes: str | None = Form(None),
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")

    if category not in VALID_CATEGORIES:
        raise HTTPException(status_code=400, detail=f"Invalid category. Use: {', '.join(sorted(VALID_CATEGORIES))}")

    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail=f"File type {file.content_type} not allowed")

    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large (max 20MB)")

    ext = EXT_MAP.get(file.content_type, ".bin")
    file_id = uuid_mod.uuid4()
    relative_path = f"documents/{file_id}{ext}"
    disk_path = Path(settings.data_dir) / relative_path
    disk_path.parent.mkdir(parents=True, exist_ok=True)
    disk_path.write_bytes(content)

    doc = Document(
        household_id=household.id,
        property_id=UUID(property_id) if property_id else None,
        title=title.strip(),
        category=category,
        file_path=relative_path,
        filename=file.filename or f"document{ext}",
        mime_type=file.content_type,
        size_bytes=len(content),
        notes=notes,
    )
    db.add(doc)
    await db.commit()
    await db.refresh(doc)
    return _resp(doc)


@router.get("/documents/{doc_id}", response_model=DocumentResponse)
async def get_document(
    doc_id: str,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    doc = (await db.execute(
        select(Document).where(Document.id == UUID(doc_id), Document.household_id == household.id)
    )).scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return _resp(doc)


@router.get("/documents/{doc_id}/file")
async def serve_document(
    doc_id: str,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    doc = (await db.execute(
        select(Document).where(Document.id == UUID(doc_id), Document.household_id == household.id)
    )).scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    file_path = Path(settings.data_dir) / doc.file_path
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found on disk")
    return FileResponse(path=str(file_path), media_type=doc.mime_type, filename=doc.filename)


@router.delete("/documents/{doc_id}", status_code=204)
async def delete_document(
    doc_id: str,
    user: ShelfUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    uid = UUID(user.id)
    household = await get_user_household(uid, db)
    if not household:
        raise HTTPException(status_code=404, detail="No household found")
    doc = (await db.execute(
        select(Document).where(Document.id == UUID(doc_id), Document.household_id == household.id)
    )).scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    file_path = Path(settings.data_dir) / doc.file_path
    if file_path.exists():
        file_path.unlink()
    await db.delete(doc)
    await db.commit()
