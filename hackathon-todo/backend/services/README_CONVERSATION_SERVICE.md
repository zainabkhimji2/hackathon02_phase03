# ConversationService Documentation

## Overview
The `ConversationService` provides CRUD operations for managing AI chatbot conversations and messages with proper user data isolation and security.

## Architecture

### Data Models

#### Conversation
Represents a single chat session between a user and the AI chatbot.

**Fields:**
- `id` (int): Primary key, auto-incrementing
- `user_id` (UUID): Foreign key to users table
- `created_at` (datetime): When conversation was created
- `updated_at` (datetime): When conversation was last updated

**Relationships:**
- One-to-many with Message
- Many-to-one with User

#### Message
Represents an individual message within a conversation.

**Fields:**
- `id` (int): Primary key, auto-incrementing
- `conversation_id` (int): Foreign key to conversations table
- `user_id` (UUID): Foreign key to users table
- `role` (MessageRole): Enum of "user" or "assistant"
- `content` (str): Message content (max 10,000 characters)
- `created_at` (datetime): When message was created

**Relationships:**
- Many-to-one with Conversation

## Service Methods

### Conversation Management

#### `create_conversation(user_id: UUID) -> Conversation`
Creates a new conversation for a user.

**Parameters:**
- `user_id`: UUID of the user creating the conversation

**Returns:**
- The newly created Conversation object

**Example:**
```python
from services.conversation_service import ConversationService
from database.session import get_session_dependency

with get_session() as session:
    service = ConversationService(session)
    conversation = service.create_conversation(user_id)
    print(f"Created conversation ID: {conversation.id}")
```

#### `get_conversation(conversation_id: int, user_id: UUID) -> Optional[Conversation]`
Retrieves a conversation with user isolation.

**Parameters:**
- `conversation_id`: ID of the conversation to retrieve
- `user_id`: UUID of the user requesting the conversation

**Returns:**
- The Conversation if found and owned by user, None otherwise

**Example:**
```python
conversation = service.get_conversation(conversation_id=1, user_id=user_id)
if conversation:
    print(f"Found conversation: {conversation.id}")
else:
    print("Conversation not found or unauthorized")
```

#### `list_conversations(user_id: UUID, limit: int = 50, offset: int = 0) -> List[Conversation]`
Lists all conversations for a user, ordered by updated_at descending.

**Parameters:**
- `user_id`: UUID of the user whose conversations to retrieve
- `limit`: Maximum number of conversations to return (default: 50)
- `offset`: Number of conversations to skip (default: 0)

**Returns:**
- List of Conversation objects

**Example:**
```python
# Get first 10 conversations
conversations = service.list_conversations(user_id, limit=10)

# Get next 10 conversations (pagination)
conversations_page2 = service.list_conversations(user_id, limit=10, offset=10)
```

#### `update_conversation(conversation_id: int, user_id: UUID) -> Optional[Conversation]`
Updates the conversation's updated_at timestamp.

**Parameters:**
- `conversation_id`: ID of the conversation to update
- `user_id`: UUID of the user updating the conversation

**Returns:**
- The updated Conversation if found and owned by user, None otherwise

**Example:**
```python
updated_conv = service.update_conversation(conversation_id=1, user_id=user_id)
```

#### `delete_conversation(conversation_id: int, user_id: UUID) -> bool`
Deletes a conversation and all its associated messages.

**Parameters:**
- `conversation_id`: ID of the conversation to delete
- `user_id`: UUID of the user deleting the conversation

**Returns:**
- True if conversation was deleted, False if not found or not owned by user

**Example:**
```python
deleted = service.delete_conversation(conversation_id=1, user_id=user_id)
if deleted:
    print("Conversation deleted successfully")
```

### Message Management

#### `add_message(conversation_id: int, user_id: UUID, role: MessageRole, content: str) -> Optional[Message]`
Adds a message to a conversation.

**Parameters:**
- `conversation_id`: ID of the conversation to add the message to
- `user_id`: UUID of the user adding the message
- `role`: Role of the message sender (MessageRole.USER or MessageRole.ASSISTANT)
- `content`: Content of the message (max 10,000 characters)

**Returns:**
- The created Message if successful, None if conversation not found

**Raises:**
- `ValueError`: If content exceeds maximum length

**Example:**
```python
from models import MessageRole

# User message
user_msg = service.add_message(
    conversation_id=1,
    user_id=user_id,
    role=MessageRole.USER,
    content="Show me my pending tasks"
)

# AI response
ai_msg = service.add_message(
    conversation_id=1,
    user_id=user_id,
    role=MessageRole.ASSISTANT,
    content="Here are your pending tasks: ..."
)
```

#### `get_conversation_messages(conversation_id: int, user_id: UUID, limit: Optional[int] = None, offset: int = 0) -> List[Message]`
Retrieves all messages for a conversation with user isolation.

**Parameters:**
- `conversation_id`: ID of the conversation to retrieve messages from
- `user_id`: UUID of the user requesting the messages
- `limit`: Maximum number of messages to return (optional)
- `offset`: Number of messages to skip (default: 0)

**Returns:**
- List of Message objects ordered by creation time (oldest first)

**Example:**
```python
# Get all messages
messages = service.get_conversation_messages(conversation_id=1, user_id=user_id)

# Get last 10 messages
messages = service.get_conversation_messages(conversation_id=1, user_id=user_id, limit=10)
```

#### `get_conversation_with_messages(conversation_id: int, user_id: UUID, message_limit: Optional[int] = None) -> Optional[tuple[Conversation, List[Message]]]`
Retrieves a conversation along with its messages.

**Parameters:**
- `conversation_id`: ID of the conversation to retrieve
- `user_id`: UUID of the user requesting the conversation
- `message_limit`: Maximum number of messages to return (optional)

**Returns:**
- Tuple of (Conversation, List[Message]) if found and owned by user, None otherwise

**Example:**
```python
result = service.get_conversation_with_messages(conversation_id=1, user_id=user_id)
if result:
    conversation, messages = result
    print(f"Conversation has {len(messages)} messages")
```

### Utility Methods

#### `count_user_conversations(user_id: UUID) -> int`
Counts the total number of conversations for a user.

**Example:**
```python
count = service.count_user_conversations(user_id)
print(f"User has {count} conversations")
```

#### `count_conversation_messages(conversation_id: int, user_id: UUID) -> int`
Counts the total number of messages in a conversation.

**Example:**
```python
count = service.count_conversation_messages(conversation_id=1, user_id=user_id)
print(f"Conversation has {count} messages")
```

## Security and User Isolation

The ConversationService implements strict user data isolation:

1. **All queries filter by user_id**: Every operation checks that the user owns the resource
2. **Foreign key constraints**: Database enforces relationships between users, conversations, and messages
3. **Authorization checks**: Users cannot access or modify other users' conversations or messages
4. **Consistent user_id validation**: All methods verify user ownership before performing operations

## Usage Patterns

### Creating a New Chat Session
```python
from services.conversation_service import ConversationService
from database.session import get_session_dependency

def start_new_chat(user_id: UUID):
    with get_session() as session:
        service = ConversationService(session)

        # Create new conversation
        conversation = service.create_conversation(user_id)

        # Add initial user message
        service.add_message(
            conversation.id,
            user_id,
            MessageRole.USER,
            "Hello! I need help with my tasks."
        )

        return conversation
```

### Handling a Chat Message
```python
def handle_chat_message(conversation_id: int, user_id: UUID, user_message: str, ai_response: str):
    with get_session() as session:
        service = ConversationService(session)

        # Add user message
        service.add_message(
            conversation_id,
            user_id,
            MessageRole.USER,
            user_message
        )

        # Add AI response
        service.add_message(
            conversation_id,
            user_id,
            MessageRole.ASSISTANT,
            ai_response
        )

        # Conversation's updated_at is automatically updated
```

### Loading Conversation History
```python
def load_conversation_history(conversation_id: int, user_id: UUID):
    with get_session() as session:
        service = ConversationService(session)

        result = service.get_conversation_with_messages(conversation_id, user_id)

        if not result:
            raise ValueError("Conversation not found")

        conversation, messages = result

        # Format messages for display
        formatted_messages = [
            {
                "role": msg.role.value,
                "content": msg.content,
                "timestamp": msg.created_at.isoformat()
            }
            for msg in messages
        ]

        return formatted_messages
```

## Integration with FastAPI

### Example API Endpoint
```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session
from typing import List
import uuid

from database.session import get_session_dependency
from services.conversation_service import ConversationService
from models import MessageRole
from dependencies.auth import get_current_user

router = APIRouter(prefix="/api/conversations", tags=["conversations"])

@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_conversation(
    user_id: uuid.UUID = Depends(get_current_user),
    session: Session = Depends(get_session_dependency)
):
    """Create a new conversation for the authenticated user"""
    service = ConversationService(session)
    conversation = service.create_conversation(user_id)
    return {"conversation_id": conversation.id, "created_at": conversation.created_at}

@router.get("/{conversation_id}/messages")
async def get_messages(
    conversation_id: int,
    user_id: uuid.UUID = Depends(get_current_user),
    session: Session = Depends(get_session_dependency)
):
    """Get all messages in a conversation"""
    service = ConversationService(session)

    result = service.get_conversation_with_messages(conversation_id, user_id)

    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )

    conversation, messages = result

    return {
        "conversation_id": conversation.id,
        "messages": [
            {
                "id": msg.id,
                "role": msg.role.value,
                "content": msg.content,
                "created_at": msg.created_at
            }
            for msg in messages
        ]
    }
```

## Testing

Run the test suite to verify the service works correctly:

```bash
cd backend
python test_conversation_service_standalone.py
```

This runs comprehensive tests covering:
- Conversation creation and retrieval
- User data isolation
- Message management
- Pagination
- Content validation
- Count operations
- Delete operations

## Error Handling

The service handles the following error scenarios:

1. **Conversation not found**: Returns None for get operations
2. **Unauthorized access**: Returns None when user doesn't own the resource
3. **Content too long**: Raises ValueError for messages exceeding 10,000 characters
4. **Database errors**: SQLAlchemy errors propagate up to the caller

## Performance Considerations

1. **Indexes**: All foreign keys and frequently queried fields are indexed
2. **Pagination**: Use limit and offset parameters for large datasets
3. **Bulk operations**: Consider batching operations for multiple messages
4. **Connection pooling**: Use database session management from `database.session`

## Best Practices

1. Always use the service within a database session context
2. Handle None return values for authorization failures
3. Validate user input before calling service methods
4. Use pagination for listing operations
5. Implement proper error handling in API endpoints
6. Consider caching for frequently accessed conversations
