# Database Migrations Guide

This guide explains how to manage database migrations using Alembic for the Todo application.

## Overview

The application uses Alembic for database schema migrations. Alembic provides version control for your database schema, allowing you to:
- Track schema changes over time
- Apply changes to the database in a controlled manner
- Rollback changes if needed
- Keep development, staging, and production databases in sync

## Quick Start

### Prerequisites

Ensure you have:
1. Python virtual environment activated
2. All dependencies installed: `pip install -r requirements.txt`
3. `.env` file configured with `DATABASE_URL`

### Apply Migrations

To apply all pending migrations and create the conversations and messages tables:

```bash
cd backend
alembic upgrade head
```

This will create:
- `conversation` table
- `message` table
- All necessary indexes and constraints

### Verify Migration

Check the current migration status:

```bash
alembic current
```

You should see: `001 (head)` indicating the migration was applied successfully.

## Migration Details

### Migration 001: Add Conversations and Messages Tables

This migration creates the database schema for the AI chatbot feature.

#### Tables Created

**conversation**
```sql
CREATE TABLE conversation (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES user(id),
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);
```

**message**
```sql
CREATE TABLE message (
    id SERIAL PRIMARY KEY,
    conversation_id INTEGER NOT NULL REFERENCES conversation(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES user(id),
    role VARCHAR NOT NULL CHECK (role IN ('user', 'assistant')),
    content VARCHAR(10000) NOT NULL,
    created_at TIMESTAMP NOT NULL
);
```

#### Indexes Created

**conversation table:**
- `ix_conversation_user_id` on `user_id` - For filtering conversations by user
- `ix_conversation_user_updated` on `(user_id, updated_at DESC)` - For sorted user conversation list
- `ix_conversation_created_at` on `created_at` - For chronological sorting
- `ix_conversation_updated_at` on `updated_at` - For recent activity sorting

**message table:**
- `ix_message_conversation_id` on `conversation_id` - For filtering messages by conversation
- `ix_message_conversation_created` on `(conversation_id, created_at ASC)` - For chronological message ordering
- `ix_message_user_id` on `user_id` - For filtering messages by user
- `ix_message_created_at` on `created_at` - For chronological sorting

#### Constraints

1. **Foreign Keys:**
   - `conversation.user_id` → `user.id`
   - `message.conversation_id` → `conversation.id` (CASCADE DELETE)
   - `message.user_id` → `user.id`

2. **Check Constraints:**
   - `message.role` must be either 'user' or 'assistant'

## Common Commands

### Apply All Migrations
```bash
alembic upgrade head
```

### Apply Specific Migration
```bash
alembic upgrade 001
```

### Rollback One Migration
```bash
alembic downgrade -1
```

### Rollback to Specific Migration
```bash
alembic downgrade 001
```

### Rollback All Migrations
```bash
alembic downgrade base
```

### Check Current Status
```bash
alembic current
```

### View Migration History
```bash
alembic history --verbose
```

### Create New Migration (Auto-generate)
```bash
alembic revision --autogenerate -m "Description of changes"
```

## Using the Helper Script

A Python helper script is provided for convenience:

```bash
# Apply migrations
python scripts/migrate.py upgrade

# Rollback one migration
python scripts/migrate.py downgrade

# Check status
python scripts/migrate.py status

# View history
python scripts/migrate.py history

# Create new migration
python scripts/migrate.py create "Description of changes"

# Show help
python scripts/migrate.py help
```

## Migration Workflow

### Creating a New Migration

1. **Modify SQLModel models** in `models.py`:
   ```python
   class NewTable(SQLModel, table=True):
       id: int = Field(primary_key=True)
       name: str
   ```

2. **Generate migration**:
   ```bash
   alembic revision --autogenerate -m "Add new_table"
   ```

3. **Review the generated migration** in `alembic/versions/`:
   - Check the `upgrade()` function
   - Check the `downgrade()` function
   - Verify indexes and constraints
   - Add any custom SQL if needed

4. **Test the migration**:
   ```bash
   # Apply
   alembic upgrade head

   # Test rollback
   alembic downgrade -1

   # Re-apply
   alembic upgrade head
   ```

5. **Commit the migration file** to version control

### Production Deployment

1. **Backup the database** before applying migrations

2. **Test migrations** in staging environment

3. **Apply migrations** to production:
   ```bash
   alembic upgrade head
   ```

4. **Verify** the migration was successful:
   ```bash
   alembic current
   ```

5. **Monitor** application logs for any issues

## Troubleshooting

### Issue: "Target database is not up to date"

**Solution:** Apply pending migrations:
```bash
alembic upgrade head
```

### Issue: "Can't locate revision"

**Solution:** Ensure all migration files are present in `alembic/versions/` directory

### Issue: Migration fails with SQL error

**Solution:**
1. Check the error message for details
2. Review the migration file for errors
3. Manually fix the database if needed
4. Use `alembic downgrade` to rollback if possible

### Issue: Database and migrations out of sync

**Solution:**
1. **For development**: Drop all tables and re-run migrations
2. **For production**: Manually fix schema differences or stamp the database:
   ```bash
   alembic stamp head  # Mark database as current without running migrations
   ```

### Issue: Connection errors

**Solution:**
1. Verify `.env` file has correct `DATABASE_URL`
2. Check database is running and accessible
3. Verify network connectivity (for cloud databases like Neon)

## File Structure

```
backend/
├── alembic/
│   ├── versions/           # Migration files
│   │   ├── .gitkeep
│   │   └── 001_add_conversations_and_messages_tables.py
│   ├── env.py             # Alembic environment configuration
│   ├── script.py.mako     # Template for new migrations
│   └── README.md          # Alembic documentation
├── alembic.ini            # Alembic configuration
├── scripts/
│   └── migrate.py         # Helper script for migrations
├── models.py              # SQLModel models
└── DATABASE_MIGRATIONS.md # This file
```

## Best Practices

1. **Always review auto-generated migrations** - Alembic's autogenerate is helpful but not perfect

2. **Test migrations in development first** - Never run untested migrations in production

3. **Create small, focused migrations** - One feature or change per migration

4. **Include both upgrade and downgrade** - Always ensure rollback is possible

5. **Backup before migration** - Always backup production database before applying migrations

6. **Document complex migrations** - Add comments explaining non-obvious changes

7. **Use descriptive migration names** - Make it clear what each migration does

8. **Commit migrations to version control** - Migrations are part of your codebase

9. **Don't modify existing migrations** - Create new migrations to fix issues

10. **Test rollbacks** - Ensure `downgrade()` works correctly

## Integration with Application

The application automatically uses the database schema created by migrations. No code changes are needed after running migrations.

### In Code

```python
from models import Conversation, Message
from database.session import get_session

# Use the models normally
async def create_conversation(user_id: str):
    with get_session() as session:
        conversation = Conversation(user_id=user_id)
        session.add(conversation)
        session.commit()
        session.refresh(conversation)
        return conversation
```

## References

- [Alembic Documentation](https://alembic.sqlalchemy.org/)
- [SQLModel Documentation](https://sqlmodel.tiangolo.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Neon Documentation](https://neon.tech/docs)

## Support

For issues or questions:
1. Check this documentation
2. Review `alembic/README.md` for detailed information
3. Check Alembic logs for error details
4. Consult the database-orm skill documentation
