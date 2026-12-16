from fastapi import APIRouter, Depends, HTTPException
from app.schemas import ApiSchema

from app.auth_dependencies import get_current_user
from app.models import User
from app.tasks.email_tasks import send_email_task

router = APIRouter(prefix="/email", tags=["Email"])


class EmailJobResponse(ApiSchema):
    message: str
    task_id: str


@router.post("/test", response_model=EmailJobResponse, status_code=202)
def send_test_email(
    current_user: User = Depends(get_current_user),
):
    try:
        job = send_email_task.delay(
            to_email=current_user.email,
            subject="PMS email notification test",
            body=(
                f"Hello {current_user.name},\n\n"
                "Your Project Management System email "
                "notification service is working.\n\n"
                "Regards,\n"
                "Project Management System"
            ),
        )

        return {
            "message": "Email job queued successfully",
            "task_id": job.id,
        }

    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail="Unable to queue email job",
        ) from exc