# Database Schema Diagram

## Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                            User Table                               │
├─────────────────────────────────────────────────────────────────────┤
│ PK  id                UUID                                          │
│     email             VARCHAR     UNIQUE, INDEXED                   │
│     username          VARCHAR     UNIQUE, INDEXED                   │
│     hashed_password   VARCHAR                                       │
│     is_active         BOOLEAN     DEFAULT TRUE                      │
│     created_at        DATETIME    INDEXED                           │
│     updated_at        DATETIME    INDEXED                           │
└─────────────────────────────────────────────────────────────────────┘
                    │                              │
                    │ 1                            │ 1
                    │                              │
                    │ *                            │ *
        ┌───────────┴──────────┐    ┌─────────────┴──────────────┐
        │                      │    │                             │
┌───────▼───────────────────┐  │    │  ┌──────────────────────────▼─────────┐
│   Conversation Table      │  │    │  │        Task Table                  │
├───────────────────────────┤  │    │  ├────────────────────────────────────┤
│ PK  id          INTEGER   │  │    │  │ PK  id              UUID           │
│ FK  user_id     UUID      │──┘    │  │ FK  user_id         UUID           │
│     created_at  DATETIME  │       │  │     title           VARCHAR(200)   │
│     updated_at  DATETIME  │       │  │     description     VARCHAR(1000)  │
└───────────────────────────┘       │  │     is_completed    BOOLEAN        │
           │                        │  │     priority        VARCHAR(20)    │
           │ 1                      │  │     due_date        DATETIME       │
           │                        │  │     tags            VARCHAR(500)   │
           │ *                      │  │     recurrence_rule VARCHAR(500)   │
           │                        │  │ FK  parent_task_id  UUID           │
┌──────────▼──────────────────┐     │  │     last_occurrence DATETIME       │
│    Message Table            │     │  │     created_at      DATETIME       │
├─────────────────────────────┤     │  │     updated_at      DATETIME       │
│ PK  id              INTEGER │     │  └────────────────────────────────────┘
│ FK  conversation_id INTEGER │─────┘
│ FK  user_id         UUID    │
│     role            VARCHAR │  CHECK (role IN ('user', 'assistant'))
│     content         VARCHAR(10000)
│     created_at      DATETIME
└─────────────────────────────┘
```

## Relationships

### User ← → Conversation (One-to-Many)
- One User can have multiple Conversations
- Each Conversation belongs to exactly one User
- Foreign Key: `conversation.user_id → user.id`

### Conversation ← → Message (One-to-Many)
- One Conversation can have multiple Messages
- Each Message belongs to exactly one Conversation
- Foreign Key: `message.conversation_id → conversation.id`
- **CASCADE DELETE**: Deleting a Conversation deletes all its Messages

### User ← → Message (One-to-Many)
- One User can have multiple Messages (across all conversations)
- Each Message is associated with exactly one User
- Foreign Key: `message.user_id → user.id`
- Purpose: User data isolation and filtering

### User ← → Task (One-to-Many)
- One User can have multiple Tasks
- Each Task belongs to exactly one User
- Foreign Key: `task.user_id → user.id`

### Task ← → Task (Self-referencing, One-to-Many)
- One Task (parent) can have multiple Tasks (children) for recurring tasks
- Foreign Key: `task.parent_task_id → task.id`

## Indexes

### User Table
```
PRIMARY KEY: id
UNIQUE INDEX: email
UNIQUE INDEX: username
INDEX: created_at
INDEX: updated_at
```

### Conversation Table
```
PRIMARY KEY: id
INDEX: ix_conversation_user_id (user_id)
INDEX: ix_conversation_created_at (created_at)
INDEX: ix_conversation_updated_at (updated_at)
COMPOSITE INDEX: ix_conversation_user_updated (user_id, updated_at DESC)
```

### Message Table
```
PRIMARY KEY: id
INDEX: ix_message_conversation_id (conversation_id)
INDEX: ix_message_user_id (user_id)
INDEX: ix_message_created_at (created_at)
COMPOSITE INDEX: ix_message_conversation_created (conversation_id, created_at ASC)
```

### Task Table
```
PRIMARY KEY: id
INDEX: user_id
INDEX: is_completed
INDEX: priority
INDEX: due_date
INDEX: tags
INDEX: parent_task_id
INDEX: created_at
INDEX: updated_at
```

## Table Details

### conversation
| Column | Type | Null | Default | Index | FK |
|--------|------|------|---------|-------|-----|
| id | INTEGER | NO | AUTO | PK | - |
| user_id | UUID | NO | - | YES | user.id |
| created_at | DATETIME | NO | NOW() | YES | - |
| updated_at | DATETIME | NO | NOW() | YES | - |

**Purpose**: Stores chat sessions between user and AI assistant.

**Indexes Rationale**:
- `user_id`: Fast filtering by user
- `created_at`: Chronological sorting
- `updated_at`: Sort by recent activity
- `(user_id, updated_at DESC)`: Optimized for "get user's recent conversations"

### message
| Column | Type | Null | Default | Index | FK | Constraint |
|--------|------|------|---------|-------|-----|------------|
| id | INTEGER | NO | AUTO | PK | - | - |
| conversation_id | INTEGER | NO | - | YES | conversation.id (CASCADE) | - |
| user_id | UUID | NO | - | YES | user.id | - |
| role | VARCHAR | NO | - | NO | - | CHECK ('user', 'assistant') |
| content | VARCHAR(10000) | NO | - | NO | - | - |
| created_at | DATETIME | NO | NOW() | YES | - | - |

**Purpose**: Stores individual messages within conversations.

**Indexes Rationale**:
- `conversation_id`: Fast filtering by conversation
- `user_id`: User data isolation
- `created_at`: Chronological sorting
- `(conversation_id, created_at ASC)`: Optimized for "get conversation messages chronologically"

**Check Constraint**:
- `role` must be either 'user' or 'assistant'

## Data Flow

### Creating a Conversation
```
1. User authenticated → user_id obtained
2. Create conversation record
   - conversation.user_id = authenticated user_id
   - conversation.created_at = NOW()
   - conversation.updated_at = NOW()
3. Return conversation.id
```

### Adding Messages to Conversation
```
1. User sends message
   - Verify conversation belongs to user (user_id match)
   - Create user message:
     * message.conversation_id = conversation.id
     * message.user_id = authenticated user_id
     * message.role = 'user'
     * message.content = user's input
     * message.created_at = NOW()

2. AI processes and responds
   - Create assistant message:
     * message.conversation_id = conversation.id
     * message.user_id = authenticated user_id (for isolation)
     * message.role = 'assistant'
     * message.content = AI's response
     * message.created_at = NOW()

3. Update conversation
   - conversation.updated_at = NOW()
```

### Retrieving Conversation History
```
1. Get user's conversations
   SELECT * FROM conversation
   WHERE user_id = ?
   ORDER BY updated_at DESC
   LIMIT 20
   -- Uses: ix_conversation_user_updated

2. Get messages for a conversation
   SELECT * FROM message
   WHERE conversation_id = ?
     AND user_id = ?  -- Additional security
   ORDER BY created_at ASC
   -- Uses: ix_message_conversation_created
```

## Query Patterns

### User's Recent Conversations
```sql
SELECT c.id, c.created_at, c.updated_at,
       COUNT(m.id) as message_count
FROM conversation c
LEFT JOIN message m ON c.id = m.conversation_id
WHERE c.user_id = :user_id
GROUP BY c.id
ORDER BY c.updated_at DESC
LIMIT 20;
```
**Indexes Used**: `ix_conversation_user_updated`, `ix_message_conversation_id`

### Conversation with Messages
```sql
SELECT c.*, m.id as msg_id, m.role, m.content, m.created_at as msg_time
FROM conversation c
INNER JOIN message m ON c.id = m.conversation_id
WHERE c.id = :conversation_id
  AND c.user_id = :user_id  -- Security: ensure user owns conversation
ORDER BY m.created_at ASC;
```
**Indexes Used**: `PK conversation.id`, `ix_message_conversation_created`

### Last N Messages in Conversation
```sql
SELECT * FROM message
WHERE conversation_id = :conversation_id
  AND user_id = :user_id
ORDER BY created_at DESC
LIMIT :n;
```
**Indexes Used**: `ix_message_conversation_created`

## Security Considerations

### User Data Isolation
All queries include `user_id` filter to ensure users can only access their own data:
```sql
-- Always include user_id filter
WHERE user_id = :authenticated_user_id
```

### Foreign Key Constraints
Prevent orphaned records and maintain referential integrity:
- Conversation must have valid user
- Message must have valid conversation
- Message must have valid user

### Check Constraints
Enforce business rules at database level:
- Message role must be 'user' or 'assistant'

### Cascade Deletes
Automatically clean up dependent records:
- Deleting conversation → deletes all messages
- Prevents orphaned messages

## Performance Considerations

### Index Coverage
All foreign keys are indexed:
- `conversation.user_id` → `user.id`
- `message.conversation_id` → `conversation.id`
- `message.user_id` → `user.id`

### Composite Indexes
Optimized for common query patterns:
- `(user_id, updated_at DESC)` on conversation
- `(conversation_id, created_at ASC)` on message

### Index Selectivity
- High selectivity: `user_id`, `conversation_id` (good for filtering)
- Low selectivity: `role` (only 2 values, not indexed)

### Query Optimization
- Use LIMIT for pagination
- Use composite indexes for sorting
- Avoid N+1 queries (use JOINs or batch loading)

## Storage Estimates

### Conversation
- id: 4 bytes
- user_id: 16 bytes
- created_at: 8 bytes
- updated_at: 8 bytes
- **Total**: ~36 bytes per row + index overhead

### Message
- id: 4 bytes
- conversation_id: 4 bytes
- user_id: 16 bytes
- role: ~10 bytes
- content: variable (avg ~500 bytes, max 10000)
- created_at: 8 bytes
- **Total**: ~542 bytes per row + index overhead

### Example Calculation
- 1000 users
- 10 conversations per user
- 20 messages per conversation average

**Storage**:
- Conversations: 10,000 × 36 bytes = ~360 KB
- Messages: 200,000 × 542 bytes = ~108 MB
- Indexes: ~20-30% overhead = ~27 MB
- **Total**: ~135 MB

## Migration Path

### Initial State (Before Migration)
```
user ──< task
```

### After Migration 001
```
user ──< task
 │
 ├──< conversation ──< message
 │                      │
 └──────────────────────┘
```

### Future Migrations
Future enhancements might include:
- Conversation title/summary
- Message metadata (tokens, cost)
- Conversation tags/categories
- Message attachments
- Conversation sharing
- Message reactions

## Rollback Impact

Running `alembic downgrade -1` will:
1. Drop `message` table → All messages deleted
2. Drop `conversation` table → All conversations deleted
3. Remove all indexes
4. Remove all foreign keys

**Data Loss**: All conversation and message data will be permanently deleted!

**Recommendation**: Backup database before any migration operations in production.

## Next Steps

1. Apply migration: `alembic upgrade head`
2. Verify tables: `python scripts/test_migration.py`
3. Implement chat API using these tables
4. Test with sample data
5. Monitor query performance
6. Adjust indexes if needed based on real usage patterns
