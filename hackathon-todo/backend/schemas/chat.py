"""
Pydantic schemas for chat API endpoints.

Defines request/response models for chat operations including
message sending, conversation retrieval, and message history.
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class MessageRole(str, Enum):
    """Enum for message roles"""
    USER = "user"
    ASSISTANT = "assistant"


class ChatMessageRequest(BaseModel):
    """Request schema for sending a chat message"""
    message: str = Field(..., min_length=1, max_length=10000, description="The user's message content")
    conversation_id: Optional[str] = Field(None, description="Optional conversation ID to continue existing conversation")

    class Config:
        json_schema_extra = {
            "example": {
                "message": "Add a new task: Buy groceries",
                "conversation_id": "123"
            }
        }


class MessageResponse(BaseModel):
    """Response schema for a single message"""
    id: str = Field(..., description="Message ID")
    conversation_id: str = Field(..., description="Conversation ID this message belongs to")
    sender: str = Field(..., description="Message sender role (user or assistant)")
    content: str = Field(..., description="Message content")
    timestamp: datetime = Field(..., description="Message creation timestamp")
    created_at: datetime = Field(..., description="Message creation datetime")

    class Config:
        json_schema_extra = {
            "example": {
                "id": "456",
                "conversation_id": "123",
                "sender": "assistant",
                "content": "I've added 'Buy groceries' to your task list.",
                "timestamp": "2025-12-26T10:30:00Z",
                "created_at": "2025-12-26T10:30:00Z"
            }
        }


class ChatMessageResponse(BaseModel):
    """Response schema for chat message endpoint"""
    message: MessageResponse = Field(..., description="The assistant's response message")
    conversation_id: str = Field(..., description="The conversation ID")

    class Config:
        json_schema_extra = {
            "example": {
                "message": {
                    "id": "456",
                    "conversation_id": "123",
                    "sender": "assistant",
                    "content": "I've added 'Buy groceries' to your task list.",
                    "timestamp": "2025-12-26T10:30:00Z",
                    "created_at": "2025-12-26T10:30:00Z"
                },
                "conversation_id": "123"
            }
        }


class ConversationSummary(BaseModel):
    """Summary schema for a conversation (for list view)"""
    id: str = Field(..., description="Conversation ID")
    user_id: str = Field(..., description="User ID who owns this conversation")
    title: Optional[str] = Field(None, description="Optional conversation title")
    created_at: datetime = Field(..., description="Conversation creation datetime")
    updated_at: datetime = Field(..., description="Last update datetime")
    message_count: int = Field(0, description="Number of messages in this conversation")

    class Config:
        json_schema_extra = {
            "example": {
                "id": "123",
                "user_id": "user-uuid",
                "title": "Task Management Chat",
                "created_at": "2025-12-26T10:00:00Z",
                "updated_at": "2025-12-26T10:30:00Z",
                "message_count": 8
            }
        }


class ConversationDetail(BaseModel):
    """Detailed schema for a conversation (includes messages)"""
    id: str = Field(..., description="Conversation ID")
    user_id: str = Field(..., description="User ID who owns this conversation")
    title: Optional[str] = Field(None, description="Optional conversation title")
    created_at: datetime = Field(..., description="Conversation creation datetime")
    updated_at: datetime = Field(..., description="Last update datetime")
    messages: List[MessageResponse] = Field(default_factory=list, description="List of messages in this conversation")

    class Config:
        json_schema_extra = {
            "example": {
                "id": "123",
                "user_id": "user-uuid",
                "title": "Task Management Chat",
                "created_at": "2025-12-26T10:00:00Z",
                "updated_at": "2025-12-26T10:30:00Z",
                "messages": [
                    {
                        "id": "1",
                        "conversation_id": "123",
                        "sender": "user",
                        "content": "Add a new task",
                        "timestamp": "2025-12-26T10:00:00Z",
                        "created_at": "2025-12-26T10:00:00Z"
                    }
                ]
            }
        }


class ConversationsListResponse(BaseModel):
    """Response schema for listing conversations"""
    conversations: List[ConversationSummary] = Field(..., description="List of user's conversations")
    total: int = Field(..., description="Total number of conversations")
    limit: int = Field(..., description="Pagination limit")
    offset: int = Field(..., description="Pagination offset")

    class Config:
        json_schema_extra = {
            "example": {
                "conversations": [
                    {
                        "id": "123",
                        "user_id": "user-uuid",
                        "title": "Task Management Chat",
                        "created_at": "2025-12-26T10:00:00Z",
                        "updated_at": "2025-12-26T10:30:00Z",
                        "message_count": 8
                    }
                ],
                "total": 1,
                "limit": 50,
                "offset": 0
            }
        }


class MessageListResponse(BaseModel):
    """Response schema for listing messages in a conversation"""
    messages: List[MessageResponse] = Field(..., description="List of messages")
    conversation_id: str = Field(..., description="Conversation ID")
    total: int = Field(..., description="Total number of messages")

    class Config:
        json_schema_extra = {
            "example": {
                "messages": [],
                "conversation_id": "123",
                "total": 0
            }
        }
