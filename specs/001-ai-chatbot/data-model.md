# Data Model: AI Chatbot Integration

## Entities

### Conversation
Represents a single chat session between user and AI, containing metadata and association with user.

**Fields**:
- `id` (integer): Primary key, auto-incrementing
- `user_id` (string): Foreign key to users table, ensures user isolation
- `created_at` (timestamp): When conversation was created
- `updated_at` (timestamp): When conversation was last updated

**Relationships**:
- One-to-many with Message (one conversation can have many messages)

**Validation**:
- `user_id` is required and must reference existing user
- `created_at` defaults to current timestamp
- `updated_at` updates automatically on modification

### Message
Represents an individual message within a conversation, including sender (user/assistant), content, and timestamp.

**Fields**:
- `id` (integer): Primary key, auto-incrementing
- `conversation_id` (integer): Foreign key to conversations table
- `user_id` (string): Foreign key to users table, ensures user isolation
- `role` (string): Enum of "user" or "assistant", indicates message sender
- `content` (text): The actual message content
- `created_at` (timestamp): When message was created

**Relationships**:
- Many-to-one with Conversation (many messages belong to one conversation)

**Validation**:
- `conversation_id` is required and must reference existing conversation
- `user_id` is required and must match the conversation owner
- `role` must be either "user" or "assistant"
- `content` is required and has reasonable length limits
- `created_at` defaults to current timestamp

### Task (Existing Entity)
Existing entity from the todo application that represents user tasks with title, status, and user association.

**Fields** (unchanged):
- `id` (integer): Primary key
- `user_id` (string): Foreign key to users table
- `title` (string): Task title
- `description` (text): Optional task description
- `completed` (boolean): Task completion status
- `created_at` (timestamp): Creation timestamp
- `updated_at` (timestamp): Last update timestamp

**Note**: This entity remains unchanged to maintain maximum code reuse as per architectural principles.

## State Transitions

### Conversation
- Created when user initiates new chat session
- Updated when new messages are added to the conversation
- No explicit end state - conversations persist for user access

### Message
- Created when user sends message or AI responds
- Immutable after creation (no updates/deletes in basic implementation)
- Associated with a specific conversation and user

### Task
- Follows existing state transitions from the original todo application
- No changes to existing state management patterns