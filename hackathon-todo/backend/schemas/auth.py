from pydantic import BaseModel
from typing import Optional
from .user import UserRead
from uuid import UUID


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    user_id: Optional[str] = None


class UserResponse(BaseModel):
    id: UUID
    email: str
    username: str
    is_active: bool

    class Config:
        from_attributes = True