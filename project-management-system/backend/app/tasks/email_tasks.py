from celery import shared_task

from app.services.email_service import send_email


@shared_task(
    bind=True,
    name="app.tasks.email_tasks.send_email_task",
    max_retries=3,
    default_retry_delay=30,
)
def send_email_task(
    self,
    to_email: str,
    subject: str,
    body: str,
):
    try:
        send_email(
            to_email=to_email,
            subject=subject,
            body=body,
        )

        return {
            "status": "sent",
            "to": to_email,
        }

    except Exception as exc:
        raise self.retry(exc=exc)