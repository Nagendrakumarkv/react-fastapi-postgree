from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Notification, Task, User
from app.websocket_manager import manager


async def notify_task_status_changed(
    db: Session,
    task: Task,
    actor: User,
    old_status: str,
):
    recipients = db.scalars(
        select(User).where(
            User.is_active.is_(True),
            User.id != actor.id,
        )
    ).all()

    notifications = []

    for recipient in recipients:
        notification = Notification(
            user_id=recipient.id,
            actor_id=actor.id,
            task_id=task.id,
            notification_type="task_status_changed",
            title="Task status updated",
            message=(
                f"{actor.name} changed '{task.title}' "
                f"from {old_status} to {task.status}."
            ),
            is_read=False,
        )

        db.add(notification)
        notifications.append(notification)

    if not notifications:
        return

    # Persist first. WebSocket delivery is best effort.
    db.commit()

    for notification in notifications:
        db.refresh(notification)

        await manager.send_to_user(
            notification.user_id,
            {
                "type": "notification",
                "data": {
                    "id": notification.id,
                    "userId": notification.user_id,
                    "actorId": notification.actor_id,
                    "taskId": notification.task_id,
                    "notificationType": notification.notification_type,
                    "title": notification.title,
                    "message": notification.message,
                    "isRead": notification.is_read,
                    "createdAt": notification.created_at.isoformat(),
                },
            },
        )