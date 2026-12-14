from datetime import datetime

from pydantic import ConfigDict

from app.schemas import ApiSchema


class AttachmentResponse(ApiSchema):
    id: str
    task_id: str
    original_filename: str
    content_type: str
    file_size: int
    uploaded_by: str
    created_at: datetime