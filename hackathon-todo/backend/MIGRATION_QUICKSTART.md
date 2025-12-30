# Database Migration Quick Start

## TL;DR - Just Run This

To apply the conversations and messages tables migration:

```bash
cd hackathon-todo/backend
alembic upgrade head
```

That's it! The migration will create the `conversation` and `message` tables with all necessary indexes and constraints.

## What Was Created

### Alembic Setup
- `alembic.ini` - Alembic configuration file
- `alembic/env.py` - Environment configuration (reads from your .env file)
- `alembic/script.py.mako` - Template for new migrations
- `alembic/versions/` - Directory for migration files
- `alembic/versions/001_add_conversations_and_messages_tables.py` - The migration

### Helper Scripts
- `scripts/migrate.py` - Python helper for common operations
- `scripts/test_migration.py` - Test script to verify migration

### Documentation
- `alembic/README.md` - Detailed Alembic documentation
- `DATABASE_MIGRATIONS.md` - Comprehensive migration guide
- `MIGRATION_QUICKSTART.md` - This file

## Quick Commands

### Apply Migration
```bash
cd hackathon-todo/backend
alembic upgrade head
```

### Check Status
```bash
alembic current
```

### View History
```bash
alembic history
```

### Rollback
```bash
alembic downgrade -1
```

### Using Helper Script
```bash
# Apply migrations
python scripts/migrate.py upgrade

# Check status
python scripts/migrate.py status

# View history
python scripts/migrate.py history

# Rollback
python scripts/migrate.py downgrade
```

## What the Migration Does

Creates two tables for AI chatbot functionality:

### conversation table
- Stores chat sessions between users and AI
- Links to user via foreign key
- Tracks creation and update timestamps
- Indexed for fast user-based queries

### message table
- Stores individual messages in conversations
- Links to conversation (with CASCADE delete)
- Links to user
- Role must be 'user' or 'assistant'
- Indexed for fast conversation-based queries

## Verifying the Migration

### Option 1: Check with Alembic
```bash
alembic current
```

Should show: `001 (head)`

### Option 2: Run Test Script
```bash
python scripts/test_migration.py
```

This will:
- Test database connection
- Verify tables exist
- Check indexes
- Validate foreign keys
- Test CRUD operations
- Verify constraints

### Option 3: Check Database Directly

Using psql (PostgreSQL):
```bash
psql $DATABASE_URL -c "\dt"  # List tables
psql $DATABASE_URL -c "\d conversation"  # Describe conversation table
psql $DATABASE_URL -c "\d message"  # Describe message table
```

## Next Steps

After running the migration:

1. **Verify it worked**: Run `alembic current` or `python scripts/test_migration.py`

2. **Start using the tables**: The SQLModel models in `models.py` are ready to use:
   ```python
   from models import Conversation, Message
   ```

3. **Implement chat endpoints**: Create API endpoints that use these models

4. **Test the integration**: Write tests for your chat functionality

## Troubleshooting

### "No such file or directory: alembic"
Make sure you're in the `backend` directory:
```bash
cd hackathon-todo/backend
```

### "Target database is not up to date"
This is good! It means there are pending migrations. Run:
```bash
alembic upgrade head
```

### "Can't connect to database"
Check your `.env` file has the correct `DATABASE_URL`

### "Table already exists"
The migration already ran. Check with:
```bash
alembic current
```

### Need to rollback?
```bash
alembic downgrade -1
```

## File Locations

All migration-related files are in `hackathon-todo/backend/`:

```
backend/
├── alembic.ini                    # Alembic config
├── alembic/
│   ├── env.py                     # Environment setup
│   ├── script.py.mako             # Migration template
│   ├── versions/
│   │   └── 001_add_conversations_and_messages_tables.py
│   └── README.md                  # Detailed Alembic docs
├── scripts/
│   ├── migrate.py                 # Helper script
│   └── test_migration.py          # Test script
├── DATABASE_MIGRATIONS.md         # Full migration guide
└── MIGRATION_QUICKSTART.md        # This file
```

## Need More Help?

- **Detailed guide**: Read `DATABASE_MIGRATIONS.md`
- **Alembic specifics**: Read `alembic/README.md`
- **Database schema**: Check `models.py`
- **Configuration**: Check `alembic/env.py`

## Important Notes

1. **Backup first** (for production): Always backup before running migrations in production

2. **Test in dev**: Always test migrations in development before production

3. **Review before running**: Check the migration file to understand what it does

4. **Commit migrations**: Migration files should be committed to version control

5. **Don't modify existing migrations**: Create new ones to fix issues

## Summary

You now have:
- ✓ Alembic initialized and configured
- ✓ Migration created for conversations and messages tables
- ✓ Helper scripts for easy migration management
- ✓ Test script to verify everything works
- ✓ Comprehensive documentation

**Just run `alembic upgrade head` and you're good to go!**
