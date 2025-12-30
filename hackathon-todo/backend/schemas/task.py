from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from uuid import UUID


class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    is_completed: Optional[bool] = False
    priority: Optional[str] = "medium"  # low, medium, high
    due_date: Optional[datetime] = None
    tags: Optional[str] = None  # comma-separated tags


class TaskCreate(TaskBase):
    title: str
    pass


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    is_completed: Optional[bool] = None
    priority: Optional[str] = None  # low, medium, high
    due_date: Optional[datetime] = None
    tags: Optional[str] = None  # comma-separated tags


class TaskRead(TaskBase):
    id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True