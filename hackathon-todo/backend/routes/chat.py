"""
Chat API endpoints for AI chatbot integration.

Implements conversation management and message handling endpoints
with proper authentication and user isolation.
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlmodel import Session
from typing import List, Dict, Any
from datetime import datetime

from models import User, MessageRole
from database.session import get_session_dependency
from dependencies.auth import get_current_user
from services.conversation_service import ConversationService
from schemas.chat import (
    ChatMessageRequest,
    ChatMessageResponse,
    MessageResponse,
    ConversationSummary,
    ConversationDetail,
    ConversationsListResponse,
    MessageListResponse
)
from agent import get_agent

router = APIRouter()


@router.post("/chat", response_model=ChatMessageResponse, status_code=status.HTTP_200_OK)
async def send_chat_message(
    request: ChatMessageRequest,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session_dependency)
):
    """
    Send a chat message and receive AI response.

    Creates a new conversation if conversation_id is not provided,
    or continues an existing conversation. Stores both user and AI
    messages in the database.

    Args:
        request: Chat message request containing message content and optional conversation_id
        current_user: Authenticated user from JWT token
        session: Database session

    Returns:
        ChatMessageResponse: AI response message and conversation ID

    Raises:
        HTTPException 404: If specified conversation_id not found or doesn't belong to user
        HTTPException 503: If AI service is unavailable
    """
    conversation_service = ConversationService(session)

    try:
        # Get or create conversation
        if request.conversation_id:
            # Validate and retrieve existing conversation
            try:
                conversation_id_int = int(request.conversation_id)
            except ValueError:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid conversation_id format"
                )

            conversation = conversation_service.get_conversation(
                conversation_id_int,
                current_user.id
            )

            if not conversation:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Conversation {request.conversation_id} not found or access denied"
                )
        else:
            # Create new conversation
            conversation = conversation_service.create_conversation(current_user.id)

        # Save user message
        user_message = conversation_service.add_message(
            conversation_id=conversation.id,
            user_id=current_user.id,
            role=MessageRole.USER,
            content=request.message
        )

        if not user_message:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to save user message"
            )

        # Get conversation history for AI context
        conversation_history = conversation_service.format_conversation_history(
            conversation.id,
            current_user.id,
            max_messages=50
        )

        # Process message with AI agent
        try:
            agent = get_agent()

            ai_response_text = await agent.process_message(
                user_message=request.message,
                conversation_history=conversation_history[:-1],  # Exclude the message we just added
                user_id=str(current_user.id)
            )
        except Exception as e:
            # If AI service fails, save error and return user-friendly message
            import traceback
            import sys
            error_traceback = traceback.format_exc()

            # Force immediate output to console
            error_msg = f"""
{'=' * 80}
AI SERVICE ERROR - FULL DETAILS:
Error Type: {type(e).__name__}
Error Message: {str(e)}
User ID: {current_user.id}
Message: {request.message[:100]}

Full Traceback:
{error_traceback}
{'=' * 80}
"""
            print(error_msg, flush=True)
            sys.stderr.write(error_msg + "\n")
            sys.stderr.flush()

            ai_response_text = (
                "I'm having trouble processing your request right now. "
                "The AI service is temporarily unavailable. "
                "Please try again later or use the traditional task management interface."
            )

        # Save AI response
        ai_message = conversation_service.add_message(
            conversation_id=conversation.id,
            user_id=current_user.id,
            role=MessageRole.ASSISTANT,
            content=ai_response_text
        )

        if not ai_message:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to save AI response"
            )

        # Commit the transaction
        session.commit()

        # Format response
        message_response = MessageResponse(
            id=str(ai_message.id),
            conversation_id=str(conversation.id),
            sender="assistant",
            content=ai_message.content,
            timestamp=ai_message.created_at,
            created_at=ai_message.created_at
        )

        return ChatMessageResponse(
            message=message_response,
            conversation_id=str(conversation.id)
        )

    except HTTPException:
        session.rollback()
        raise
    except Exception as e:
        session.rollback()
        print(f"Error in send_chat_message: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while processing your message"
        )


@router.get("/conversations", response_model=ConversationsListResponse)
async def get_conversations(
    limit: int = Query(50, ge=1, le=100, description="Maximum number of conversations to return"),
    offset: int = Query(0, ge=0, description="Number of conversations to skip"),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session_dependency)
):
    """
    Get all conversations for the authenticated user.

    Returns a paginated list of conversations ordered by most recently updated.
    Each conversation includes metadata and message count.

    Args:
        limit: Maximum number of conversations to return (1-100)
        offset: Number of conversations to skip for pagination
        current_user: Authenticated user from JWT token
        session: Database session

    Returns:
        ConversationsListResponse: List of conversations with pagination info
    """
    conversation_service = ConversationService(session)

    # Get conversations
    conversations = conversation_service.get_user_conversations(
        current_user.id,
        limit=limit,
        offset=offset
    )

    # Get total count
    total = conversation_service.count_user_conversations(current_user.id)

    # Format response with message counts
    conversation_summaries = []
    for conv in conversations:
        message_count = conversation_service.count_conversation_messages(
            conv.id,
            current_user.id
        )

        conversation_summaries.append(
            ConversationSummary(
                id=str(conv.id),
                user_id=str(conv.user_id),
                title=None,  # TODO: Implement conversation titles based on first message
                created_at=conv.created_at,
                updated_at=conv.updated_at,
                message_count=message_count
            )
        )

    return ConversationsListResponse(
        conversations=conversation_summaries,
        total=total,
        limit=limit,
        offset=offset
    )


@router.get("/conversations/{conversation_id}", response_model=ConversationDetail)
async def get_conversation(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session_dependency)
):
    """
    Get a specific conversation with all its messages.

    Args:
        conversation_id: ID of the conversation to retrieve
        current_user: Authenticated user from JWT token
        session: Database session

    Returns:
        ConversationDetail: Conversation with full message history

    Raises:
        HTTPException 404: If conversation not found or doesn't belong to user
    """
    conversation_service = ConversationService(session)

    # Get conversation with messages
    result = conversation_service.get_conversation_with_messages(
        conversation_id,
        current_user.id
    )

    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Conversation {conversation_id} not found or access denied"
        )

    conversation, messages = result

    # Format messages
    message_responses = [
        MessageResponse(
            id=str(msg.id),
            conversation_id=str(msg.conversation_id),
            sender=msg.role.value,
            content=msg.content,
            timestamp=msg.created_at,
            created_at=msg.created_at
        )
        for msg in messages
    ]

    return ConversationDetail(
        id=str(conversation.id),
        user_id=str(conversation.user_id),
        title=None,  # TODO: Implement conversation titles
        created_at=conversation.created_at,
        updated_at=conversation.updated_at,
        messages=message_responses
    )


@router.get("/conversations/{conversation_id}/messages", response_model=MessageListResponse)
async def get_conversation_messages(
    conversation_id: int,
    limit: int = Query(100, ge=1, le=200, description="Maximum number of messages to return"),
    offset: int = Query(0, ge=0, description="Number of messages to skip"),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session_dependency)
):
    """
    Get messages for a specific conversation.

    Returns messages in chronological order (oldest first).

    Args:
        conversation_id: ID of the conversation
        limit: Maximum number of messages to return (1-200)
        offset: Number of messages to skip for pagination
        current_user: Authenticated user from JWT token
        session: Database session

    Returns:
        MessageListResponse: List of messages with pagination info

    Raises:
        HTTPException 404: If conversation not found or doesn't belong to user
    """
    conversation_service = ConversationService(session)

    # Verify conversation exists and belongs to user
    conversation = conversation_service.get_conversation(conversation_id, current_user.id)
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Conversation {conversation_id} not found or access denied"
        )

    # Get messages
    messages = conversation_service.get_conversation_messages(
        conversation_id,
        current_user.id,
        limit=limit,
        offset=offset
    )

    # Get total count
    total = conversation_service.count_conversation_messages(
        conversation_id,
        current_user.id
    )

    # Format messages
    message_responses = [
        MessageResponse(
            id=str(msg.id),
            conversation_id=str(msg.conversation_id),
            sender=msg.role.value,
            content=msg.content,
            timestamp=msg.created_at,
            created_at=msg.created_at
        )
        for msg in messages
    ]

    return MessageListResponse(
        messages=message_responses,
        conversation_id=str(conversation_id),
        total=total
    )


@router.delete("/conversations/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_conversation(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session_dependency)
):
    """
    Delete a conversation and all its messages.

    Args:
        conversation_id: ID of the conversation to delete
        current_user: Authenticated user from JWT token
        session: Database session

    Raises:
        HTTPException 404: If conversation not found or doesn't belong to user
    """
    conversation_service = ConversationService(session)

    success = conversation_service.delete_conversation(
        conversation_id,
        current_user.id
    )

    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Conversation {conversation_id} not found or access denied"
        )

    # Commit the transaction
    session.commit()

    return None
