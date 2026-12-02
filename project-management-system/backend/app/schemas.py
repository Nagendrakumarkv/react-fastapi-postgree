from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


def to_camel(value: str) -> str:
    first, *rest = value.split("_")
    return first + "".join(word.capitalize() for word in rest)


class ApiSchema(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
    )


class MilestoneSchema(ApiSchema):
    title: str
    due_date: date


class ProjectCreate(ApiSchema):
    project_name: str = Field(min_length=3, max_length=80)
    description: str = Field(min_length=10, max_length=500)
    start_date: date
    end_date: date
    manager_id: str
    priority: Literal["Low", "Medium", "High"]
    milestones: list[MilestoneSchema] = Field(default_factory=list)

    @model_validator(mode="after")
    def validate_dates(self):
        if self.end_date < self.start_date:
            raise ValueError("End date must be after or equal to start date")

        for milestone in self.milestones:
            if not self.start_date <= milestone.due_date <= self.end_date:
                raise ValueError(
                    "Milestone date must be within project dates"
                )

        if len(self.milestones) > 10:
            raise ValueError("Maximum 10 milestones are allowed")

        return self


class ProjectResponse(ApiSchema):
    id: str
    project_name: str
    description: str
    start_date: date
    end_date: date
    manager_id: str
    priority: str
    milestones: list[MilestoneSchema]
    created_at: datetime


class TaskCreate(ApiSchema):
    title: str = Field(min_length=1, max_length=200)
    status: Literal["Pending", "In Progress", "Completed"] = "Pending"


class TaskStatusUpdate(ApiSchema):
    status: Literal["Pending", "In Progress", "Completed"]


class TaskResponse(ApiSchema):
    id: str
    title: str
    status: str
    created_at: datetime
    
class PaginatedTaskResponse(ApiSchema):
    items: list[TaskResponse]
    total: int
    page: int
    page_size: int
    total_pages: int    