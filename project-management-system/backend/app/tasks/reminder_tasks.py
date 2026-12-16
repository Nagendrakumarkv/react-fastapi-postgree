from sqlalchemy import func, select

from app.celery_app import celery_app
from app.database import SessionLocal
from app.models import Notification, User
from app.tasks.email_tasks import send_email_task


@celery_app.task(
    name="app.tasks.reminder_tasks.send_daily_digest"
)
def send_daily_digest():

    db = SessionLocal()

    try:
        active_users = db.scalars(
            select(User).where(User.is_active.is_(True))
        ).all()

        queued_count = 0

        for user in active_users:

            unread_count = db.scalar(
                select(func.count(Notification.id)).where(
                    Notification.user_id == user.id,
                    Notification.is_read.is_(False),
                )
            ) or 0

            if unread_count == 0:
                continue

            subject = "Your daily project notification summary"

            body = (
                f"Hello {user.name},\n\n"
                f"You have {unread_count} unread notifications "
                "in your Project Management System.\n\n"
                "Please log in to review your latest updates.\n\n"
                "Regards,\n"
                "Project Management System"
            )

            send_email_task.delay(
                to_email=user.email,
                subject=subject,
                body=body,
            )

            queued_count += 1

        return {
            "status": "completed",
            "emails_queued": queued_count,
        }

    finally:
        db.close()