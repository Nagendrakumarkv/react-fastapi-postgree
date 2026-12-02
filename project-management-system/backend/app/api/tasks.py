
from fastapi import APIRouter, Depends, HTTPException, Query, status
from math import ceil
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Task
from app.schemas import (
    TaskCreate,
    TaskResponse,
    TaskStatusUpdate,
    PaginatedTaskResponse,
)

router = APIRouter(prefix="/tasks", tags=["Tasks"])

@router.get("", response_model=PaginatedTaskResponse)
def get_tasks(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    search: str | None = Query(default=None),
    status: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    filters = []

    if search:
        filters.append(Task.title.ilike(f"%{search}%"))

    if status:
        if status not in ["Pending", "In Progress", "Completed"]:
            raise HTTPException(
                status_code=400,
                detail="Invalid task status",
            )

        filters.append(Task.status == status)

    total = db.scalar(
        select(func.count()).select_from(Task).where(*filters)
    ) or 0

    offset = (page - 1) * page_size

    items = db.scalars(
        select(Task)
        .where(*filters)
        .order_by(Task.created_at.desc())
        .offset(offset)
        .limit(page_size)
    ).all()

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": ceil(total / page_size) if total else 0,
    }


@router.post(
    "",
    response_model=TaskResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_task(
    data: TaskCreate,
    db: Session = Depends(get_db),
):
    task = Task(**data.model_dump())

    db.add(task)
    db.commit()
    db.refresh(task)

    return task


@router.patch("/{task_id}", response_model=TaskResponse)
def update_task_status(
    task_id: str,
    data: TaskStatusUpdate,
    db: Session = Depends(get_db),
):
    task = db.get(Task, task_id)

    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    task.status = data.status

    db.commit()
    db.refresh(task)

    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: str,
    db: Session = Depends(get_db),
):
    task = db.get(Task, task_id)

    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    db.delete(task)
    db.commit()

    return None