# Alembic Database Migrations

This directory contains Alembic database migrations for the Todo application.

## Setup

Alembic is configured to work with SQLModel and Neon PostgreSQL. The configuration automatically reads the `DATABASE_URL` from your `.env` file.

## Migration Files

Migrations are stored in the `versions/` directory. Each migration file contains:
- `upgrade()`: SQL commands to apply the migration
- `downgrade()`: SQL commands to rollback the migration

## Common Commands

### Check Current Migration Status
```bash
cd backend
alembic current
```

### View Migration History
```bash
alembic history --verbose
```

### Apply All Pending Migrations
```bash
alembic upgrade head
```

### Apply Specific Migration
```bash
alembic upgrade <revision_id>
```

### Rollback One Migration
```bash
alembic downgrade -1
```

### Rollback to Specific Migration
```bash
alembic downgrade <revision_id>
```

### Rollback All Migrations
```bash
alembic downgrade base
```

### Create New Migration (Auto-generate)
```bash
alembic revision --autogenerate -m "Description of changes"
```

### Create New Migration (Empty Template)
```bash
alembic revision -m "Description of changes"
```

## Current Migrations

### 001: Add conversations and messages tables
**Revision ID**: 001
**Created**: 2025-12-26

Creates the following tables for AI chatbot functionality:

#### conversation
- `id`: Integer, Primary Key, Auto-increment
- `user_id`: UUID, Foreign Key to user.id, Not Null, Indexed
- `created_at`: DateTime, Not Null, Indexed
- `updated_at`: DateTime, Not Null, Indexed

**Indexes**:
- `ix_conversation_user_id`: Single index on `user_id`
- `ix_conversation_user_updated`: Composite index on `(user_id, updated_at DESC)`
- `ix_conversation_created_at`: Single index on `created_at`
- `ix_conversation_updated_at`: Single index on `updated_at`

#### message
- `id`: Integer, Primary Key, Auto-increment
- `conversation_id`: Integer, Foreign Key to conversation.id, Not Null, Indexed, ON DELETE CASCADE
- `user_id`: UUID, Foreign Key to user.id, Not Null, Indexed
- `role`: String, Not Null (must be 'user' or 'assistant')
- `content`: String (max 10000 chars), Not Null
- `created_at`: DateTime, Not Null, Indexed

**Indexes**:
- `ix_message_conversation_id`: Single index on `conversation_id`
- `ix_message_conversation_created`: Composite index on `(conversation_id, created_at ASC)`
- `ix_message_user_id`: Single index on `user_id`
- `ix_message_created_at`: Single index on `created_at`

**Constraints**:
- `ck_message_role`: Check constraint ensuring role is either 'user' or 'assistant'

## Migration Workflow

### For Development
1. Make changes to SQLModel models in `models.py`
2. Generate migration: `alembic revision --autogenerate -m "description"`
3. Review the generated migration file in `versions/`
4. Edit if necessary to ensure correctness
5. Apply migration: `alembic upgrade head`
6. Test the changes

### For Production
1. Ensure all migrations are tested in development/staging
2. Backup database before applying migrations
3. Apply migrations: `alembic upgrade head`
4. Verify the changes
5. Monitor application logs

## Best Practices

1. **Always Review Auto-generated Migrations**: Alembic's autogenerate is helpful but not perfect. Always review and test generated migrations.

2. **Test Rollbacks**: Ensure `downgrade()` functions work correctly by testing them.

3. **Backup Before Migration**: Always backup your database before running migrations in production.

4. **One Migration Per Feature**: Keep migrations focused on a single feature or change for easier tracking and rollback.

5. **Document Complex Migrations**: Add comments to explain complex SQL operations or data transformations.

6. **Check Indexes**: Ensure proper indexes are created for performance, especially on foreign keys and frequently queried fields.

## Troubleshooting

### "Target database is not up to date"
This means there are pending migrations. Run `alembic upgrade head`.

### "Can't locate revision identified by 'xyz'"
The migration file may be missing or corrupted. Check the `versions/` directory.

### "FAILED: Target database is not up to date"
Your database schema doesn't match the migrations. You may need to:
1. Drop all tables and re-run migrations, OR
2. Manually fix schema mismatches

### Connection Issues
Ensure your `.env` file has the correct `DATABASE_URL` for your database.

## Configuration Files

- `alembic.ini`: Main Alembic configuration
- `env.py`: Python environment configuration
- `script.py.mako`: Template for new migration files
- `versions/`: Directory containing migration files

## Integration with SQLModel

This Alembic setup is configured to work with SQLModel. The `env.py` file:
- Imports all SQLModel models from `models.py`
- Uses `SQLModel.metadata` as the target metadata
- Automatically reads `DATABASE_URL` from settings

When creating new models:
1. Define them in `models.py` with `table=True`
2. Run `alembic revision --autogenerate -m "description"`
3. Review and apply the migration

## Database-Specific Notes

### Neon PostgreSQL
- Supports all standard PostgreSQL features
- Serverless architecture with auto-scaling
- Connection pooling is handled by Neon
- SSL is required (configured in DATABASE_URL)

### PostgreSQL Features Used
- UUID type for user IDs
- CASCADE delete for foreign keys
- CHECK constraints for data validation
- Composite indexes for query optimization
- Descending index ordering for sorting
