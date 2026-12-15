from math import ceil

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import asc, desc, func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Task, User
from app.schemas import (
    PaginatedTaskResponse,
    TaskCreate,
    TaskResponse,
    TaskStatusUpdate,
)
from app.auth_dependencies import get_current_user

router = APIRouter(prefix="/tasks", tags=["Tasks"])

VALID_STATUSES = ["Pending", "In Progress", "Completed"]

SORT_COLUMNS = {
    "title": Task.title,
    "status": Task.status,
    "created_at": Task.created_at,
}


@router.get("", response_model=PaginatedTaskResponse)
def get_tasks(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    search: str | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    sort_by: str = Query(default="created_at"),
    sort_order: str = Query(default="desc"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if sort_by not in SORT_COLUMNS:
        raise HTTPException(
            status_code=400,
            detail="Invalid sort field",
        )

    if sort_order not in ["asc", "desc"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid sort order",
        )

    filters = []

    if search:
        filters.append(Task.title.ilike(f"%{search}%"))

    if status_filter:
        if status_filter not in VALID_STATUSES:
            raise HTTPException(
                status_code=400,
                detail="Invalid task status",
            )

        filters.append(Task.status == status_filter)

    total = (
        db.scalar(
            select(func.count())
            .select_from(Task)
            .where(*filters)
        )
        or 0
    )

    sort_column = SORT_COLUMNS[sort_by]
    ordering = asc(sort_column) if sort_order == "asc" else desc(sort_column)

    offset = (page - 1) * page_size

    tasks = db.scalars(
        select(Task)
        .where(*filters)
        .order_by(ordering)
        .offset(offset)
        .limit(page_size)
    ).all()

    return {
        "items": tasks,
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
    current_user: User = Depends(get_current_user),
):
    task = Task(
        title=data.title,
        status="Pending",
    )

    db.add(task)
    db.commit()
    db.refresh(task)

    return task

@router.patch("/{task_id}", response_model=TaskResponse)
async def update_task_status(
    task_id: str,
    data: TaskStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if data.status not in VALID_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Invalid task status",
        )

    task = db.get(Task, task_id)

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found",
        )

    old_status = task.status

    if old_status == data.status:
        return task

    task.status = data.status

    db.commit()
    db.refresh(task)

    from app.notification_service import (
        notify_task_status_changed,
    )

    await notify_task_status_changed(
        db=db,
        task=task,
        actor=current_user,
        old_status=old_status,
    )

    return task

@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = db.get(Task, task_id)

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found",
        )

    db.delete(task)
    db.commit()

    return None