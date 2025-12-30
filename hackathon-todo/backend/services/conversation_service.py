"""
ConversationService for managing AI chatbot conversations.

This service provides CRUD operations for managing conversations and messages
between users and the AI chatbot, ensuring proper user data isolation and
following the same patterns as existing services.
"""

from datetime import datetime, UTC
from typing import List, Optional
import uuid
from sqlmodel import Session, select, and_, desc
from sqlalchemy.exc import SQLAlchemyError

from models import Conversation, Message, MessageRole


class ConversationService:
    """
    Service class for managing conversations and messages.
    Follows repository pattern and ensures user data isolation.
    """

    def __init__(self, session: Session):
        """
        Initialize the ConversationService with a database session.

        Args:
            session: SQLModel database session for operations
        """
        self.session = session

    def create_conversation(self, user_id: uuid.UUID) -> Conversation:
        """
        Creates a new conversation for the user.

        Args:
            user_id: UUID of the user creating the conversation

        Returns:
            Conversation: The newly created conversation object

        Raises:
            SQLAlchemyError: If database operation fails
        """
        conversation = Conversation(
            user_id=user_id,
            created_at=datetime.now(UTC),
            updated_at=datetime.now(UTC)
        )

        self.session.add(conversation)
        self.session.commit()
        self.session.refresh(conversation)

        return conversation

    def get_conversation(
        self,
        conversation_id: int,
        user_id: uuid.UUID
    ) -> Optional[Conversation]:
        """
        Retrieves a conversation with user isolation.
        Only returns the conversation if it belongs to the specified user.

        Args:
            conversation_id: ID of the conversation to retrieve
            user_id: UUID of the user requesting the conversation

        Returns:
            Optional[Conversation]: The conversation if found and owned by user, None otherwise
        """
        query = select(Conversation).where(
            and_(
                Conversation.id == conversation_id,
                Conversation.user_id == user_id
            )
        )

        return self.session.exec(query).first()

    def list_conversations(
        self,
        user_id: uuid.UUID,
        limit: int = 50,
        offset: int = 0
    ) -> List[Conversation]:
        """
        Lists all conversations for a user, ordered by updated_at descending.

        Args:
            user_id: UUID of the user whose conversations to retrieve
            limit: Maximum number of conversations to return (default: 50)
            offset: Number of conversations to skip (default: 0)

        Returns:
            List[Conversation]: List of conversations ordered by most recently updated
        """
        query = (
            select(Conversation)
            .where(Conversation.user_id == user_id)
            .order_by(desc(Conversation.updated_at))
            .limit(limit)
            .offset(offset)
        )

        return list(self.session.exec(query).all())

    def update_conversation(
        self,
        conversation_id: int,
        user_id: uuid.UUID
    ) -> Optional[Conversation]:
        """
        Updates the conversation's updated_at timestamp.
        Used when new messages are added to the conversation.

        Args:
            conversation_id: ID of the conversation to update
            user_id: UUID of the user updating the conversation

        Returns:
            Optional[Conversation]: The updated conversation if found and owned by user, None otherwise
        """
        conversation = self.get_conversation(conversation_id, user_id)

        if not conversation:
            return None

        conversation.updated_at = datetime.now(UTC)
        self.session.add(conversation)
        self.session.commit()
        self.session.refresh(conversation)

        return conversation

    def delete_conversation(
        self,
        conversation_id: int,
        user_id: uuid.UUID
    ) -> bool:
        """
        Deletes a conversation and all its associated messages.

        Args:
            conversation_id: ID of the conversation to delete
            user_id: UUID of the user deleting the conversation

        Returns:
            bool: True if conversation was deleted, False if not found or not owned by user
        """
        conversation = self.get_conversation(conversation_id, user_id)

        if not conversation:
            return False

        # Delete all messages in the conversation
        messages_query = select(Message).where(
            Message.conversation_id == conversation_id
        )
        messages = self.session.exec(messages_query).all()

        for message in messages:
            self.session.delete(message)

        # Delete the conversation
        self.session.delete(conversation)
        self.session.commit()

        return True

    def add_message(
        self,
        conversation_id: int,
        user_id: uuid.UUID,
        role: MessageRole,
        content: str
    ) -> Optional[Message]:
        """
        Adds a message to a conversation.

        Args:
            conversation_id: ID of the conversation to add the message to
            user_id: UUID of the user adding the message
            role: Role of the message sender (user or assistant)
            content: Content of the message

        Returns:
            Optional[Message]: The created message if successful, None if conversation not found

        Raises:
            ValueError: If content exceeds maximum length
        """
        # Verify conversation exists and belongs to user
        conversation = self.get_conversation(conversation_id, user_id)
        if not conversation:
            return None

        # Validate content length
        if len(content) > 10000:
            raise ValueError("Message content exceeds maximum length of 10000 characters")

        # Create the message
        message = Message(
            conversation_id=conversation_id,
            user_id=user_id,
            role=role,
            content=content,
            created_at=datetime.now(UTC)
        )

        self.session.add(message)

        # Update conversation's updated_at timestamp
        conversation.updated_at = datetime.now(UTC)
        self.session.add(conversation)

        self.session.commit()
        self.session.refresh(message)

        return message

    def get_conversation_messages(
        self,
        conversation_id: int,
        user_id: uuid.UUID,
        limit: Optional[int] = None,
        offset: int = 0
    ) -> List[Message]:
        """
        Retrieves all messages for a conversation with user isolation.

        Args:
            conversation_id: ID of the conversation to retrieve messages from
            user_id: UUID of the user requesting the messages
            limit: Maximum number of messages to return (optional)
            offset: Number of messages to skip (default: 0)

        Returns:
            List[Message]: List of messages ordered by creation time (oldest first)
        """
        # Verify conversation exists and belongs to user
        conversation = self.get_conversation(conversation_id, user_id)
        if not conversation:
            return []

        query = (
            select(Message)
            .where(
                and_(
                    Message.conversation_id == conversation_id,
                    Message.user_id == user_id
                )
            )
            .order_by(Message.created_at)
            .offset(offset)
        )

        if limit is not None:
            query = query.limit(limit)

        return list(self.session.exec(query).all())

    def get_conversation_with_messages(
        self,
        conversation_id: int,
        user_id: uuid.UUID,
        message_limit: Optional[int] = None
    ) -> Optional[tuple[Conversation, List[Message]]]:
        """
        Retrieves a conversation along with its messages.

        Args:
            conversation_id: ID of the conversation to retrieve
            user_id: UUID of the user requesting the conversation
            message_limit: Maximum number of messages to return (optional)

        Returns:
            Optional[tuple[Conversation, List[Message]]]: Tuple of (conversation, messages)
                if found and owned by user, None otherwise
        """
        conversation = self.get_conversation(conversation_id, user_id)
        if not conversation:
            return None

        messages = self.get_conversation_messages(
            conversation_id,
            user_id,
            limit=message_limit
        )

        return (conversation, messages)

    def count_user_conversations(self, user_id: uuid.UUID) -> int:
        """
        Counts the total number of conversations for a user.

        Args:
            user_id: UUID of the user

        Returns:
            int: Number of conversations owned by the user
        """
        from sqlalchemy import func as sql_func

        query = select(sql_func.count(Conversation.id)).where(
            Conversation.user_id == user_id
        )

        result = self.session.exec(query).one()
        return result

    def count_conversation_messages(
        self,
        conversation_id: int,
        user_id: uuid.UUID
    ) -> int:
        """
        Counts the total number of messages in a conversation.

        Args:
            conversation_id: ID of the conversation
            user_id: UUID of the user (for authorization)

        Returns:
            int: Number of messages in the conversation, 0 if conversation not found
        """
        # Verify conversation exists and belongs to user
        conversation = self.get_conversation(conversation_id, user_id)
        if not conversation:
            return 0

        from sqlalchemy import func as sql_func

        query = select(sql_func.count(Message.id)).where(
            and_(
                Message.conversation_id == conversation_id,
                Message.user_id == user_id
            )
        )

        result = self.session.exec(query).one()
        return result

    def get_user_conversations(
        self,
        user_id: uuid.UUID,
        limit: int = 50,
        offset: int = 0
    ) -> List[Conversation]:
        """
        Get all conversations for a user, ordered by updated_at descending.
        This is an alias for list_conversations for clarity in API context.

        Args:
            user_id: UUID of the user whose conversations to retrieve
            limit: Maximum number of conversations to return (default: 50)
            offset: Number of conversations to skip (default: 0)

        Returns:
            List[Conversation]: List of conversations ordered by most recently updated
        """
        return self.list_conversations(user_id, limit, offset)

    def get_latest_conversation(
        self,
        user_id: uuid.UUID
    ) -> Optional[Conversation]:
        """
        Get the most recent conversation for a user.

        Args:
            user_id: UUID of the user

        Returns:
            Optional[Conversation]: The most recently updated conversation, None if no conversations exist
        """
        conversations = self.list_conversations(user_id, limit=1, offset=0)
        return conversations[0] if conversations else None

    def format_conversation_history(
        self,
        conversation_id: int,
        user_id: uuid.UUID,
        max_messages: Optional[int] = 50
    ) -> List[dict]:
        """
        Format conversation history for AI context.
        Returns messages in {role, content} format suitable for OpenAI API.

        Args:
            conversation_id: ID of the conversation
            user_id: UUID of the user
            max_messages: Maximum number of recent messages to include (default: 50)

        Returns:
            List[dict]: List of messages formatted as {"role": "user|assistant", "content": "..."}
        """
        messages = self.get_conversation_messages(
            conversation_id,
            user_id,
            limit=max_messages
        )

        return [
            {
                "role": msg.role.value,
                "content": msg.content
            }
            for msg in messages
        ]
