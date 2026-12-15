from datetime import datetime

from app.schemas import ApiSchema


class NotificationResponse(ApiSchema):
    id: str
    user_id: str
    actor_id: str | None
    task_id: str | None
    notification_type: str
    title: str
    message: str
    is_read: bool
    created_at: datetime


class NotificationCountResponse(ApiSchema):
    unread_count: int