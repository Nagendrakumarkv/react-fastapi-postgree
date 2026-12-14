from pathlib import Path

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
    status,
)
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Attachment, Task, User
from app.attachment_schemas import AttachmentResponse
from app.auth_dependencies import get_current_user
from app.storage import (
    ALLOWED_FILES,
    MAX_FILE_SIZE,
    ensure_upload_directory,
    generate_stored_filename,
    get_storage_path,
    validate_file,
)

router = APIRouter(
    prefix="/tasks/{task_id}/attachments",
    tags=["Task Attachments"],
)

CHUNK_SIZE = 1024 * 1024  # 1 MB


def get_task_or_404(task_id: str, db: Session) -> Task:
    task = db.get(Task, task_id)

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found",
        )

    return task


@router.post(
    "",
    response_model=AttachmentResponse,
    status_code=status.HTTP_201_CREATED,
)
def upload_attachment(
    task_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_task_or_404(task_id, db)

    original_filename = Path(file.filename or "").name.strip()

    if not original_filename or len(original_filename) > 255:
        raise HTTPException(
            status_code=400,
            detail="Invalid filename",
        )

    try:
        validate_file(
            original_filename,
            file.content_type or "",
        )
    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    ensure_upload_directory()

    stored_filename = generate_stored_filename(
        original_filename
    )

    storage_path = get_storage_path(stored_filename)

    total_size = 0

    try:
        with storage_path.open("xb") as destination:
            while True:
                chunk = file.file.read(CHUNK_SIZE)

                if not chunk:
                    break

                total_size += len(chunk)

                if total_size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="File size cannot exceed 10 MB",
                    )

                destination.write(chunk)

        if total_size == 0:
            raise HTTPException(
                status_code=400,
                detail="Empty files are not allowed",
            )

        attachment = Attachment(
            task_id=task_id,
            original_filename=original_filename,
            stored_filename=stored_filename,
            content_type=file.content_type or "application/octet-stream",
            file_size=total_size,
            uploaded_by=current_user.id,
        )

        db.add(attachment)
        db.commit()
        db.refresh(attachment)

        return attachment

    except Exception:
        db.rollback()

        if storage_path.exists():
            storage_path.unlink()

        raise

    finally:
        file.file.close()


@router.get(
    "",
    response_model=list[AttachmentResponse],
)
def get_task_attachments(
    task_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_task_or_404(task_id, db)

    attachments = db.scalars(
        select(Attachment)
        .where(Attachment.task_id == task_id)
        .order_by(Attachment.created_at.desc())
    ).all()

    return attachments


@router.get("/{attachment_id}/download")
def download_attachment(
    task_id: str,
    attachment_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    attachment = db.scalar(
        select(Attachment).where(
            Attachment.id == attachment_id,
            Attachment.task_id == task_id,
        )
    )

    if not attachment:
        raise HTTPException(
            status_code=404,
            detail="Attachment not found",
        )

    storage_path = get_storage_path(
        attachment.stored_filename
    )

    if not storage_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="File is missing from storage",
        )

    return FileResponse(
        path=storage_path,
        media_type=attachment.content_type,
        filename=attachment.original_filename,
        content_disposition_type="attachment",
        headers={
            "X-Content-Type-Options": "nosniff",
        },
    )


@router.delete(
    "/{attachment_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_attachment(
    task_id: str,
    attachment_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    attachment = db.scalar(
        select(Attachment).where(
            Attachment.id == attachment_id,
            Attachment.task_id == task_id,
        )
    )

    if not attachment:
        raise HTTPException(
            status_code=404,
            detail="Attachment not found",
        )

    storage_path = get_storage_path(
        attachment.stored_filename
    )

    db.delete(attachment)
    db.commit()

    if storage_path.is_file():
        storage_path.unlink()

    return None