# Todo App Database Schema Specification

## Overview
This document specifies the database schema for the Todo application, designed to support all features from the hackathon requirements including basic, intermediate, and advanced functionality.

## Database Technology
- **Database**: Neon Serverless PostgreSQL
- **ORM**: SQLModel (for Python FastAPI backend)

## Tables

### 1. Users Table (Managed by Better Auth)
```
Table: users
```
- `id`: STRING (PRIMARY KEY) - User ID from Better Auth
- `email`: STRING (UNIQUE, NOT NULL) - User's email address
- `name`: STRING (NOT NULL) - User's full name
- `created_at`: TIMESTAMP (DEFAULT: NOW) - Account creation timestamp
- `updated_at`: TIMESTAMP (DEFAULT: NOW) - Last update timestamp

### 2. Tasks Table
```
Table: tasks
```
- `id`: INTEGER (PRIMARY KEY, AUTO_INCREMENT) - Unique task identifier
- `user_id`: STRING (FOREIGN KEY → users.id, NOT NULL) - Owner of the task
- `title`: STRING (NOT NULL, 1-200 characters) - Task title
- `description`: TEXT (NULLABLE, max 1000 characters) - Detailed task description
- `priority`: STRING (ENUM: 'low', 'medium', 'high', DEFAULT: 'medium') - Task priority level
- `completed`: BOOLEAN (DEFAULT: false) - Completion status
- `due_date`: TIMESTAMP (NULLABLE) - Task due date/time
- `created_at`: TIMESTAMP (DEFAULT: NOW) - Task creation timestamp
- `updated_at`: TIMESTAMP (DEFAULT: NOW) - Last update timestamp
- `recurrence_pattern`: STRING (ENUM: 'none', 'daily', 'weekly', 'monthly', 'yearly', DEFAULT: 'none') - Recurrence pattern
- `recurrence_end_date`: TIMESTAMP (NULLABLE) - End date for recurring tasks
- `next_occurrence`: TIMESTAMP (NULLABLE) - Next occurrence date for recurring tasks

### 3. Tags Table
```
Table: tags
```
- `id`: INTEGER (PRIMARY KEY, AUTO_INCREMENT) - Unique tag identifier
- `name`: STRING (NOT NULL, max 50 characters) - Tag name
- `user_id`: STRING (FOREIGN KEY → users.id, NOT NULL) - Owner of the tag
- `color`: STRING (DEFAULT: '#6366F1') - Color code for tag visualization
- `created_at`: TIMESTAMP (DEFAULT: NOW) - Tag creation timestamp
- `updated_at`: TIMESTAMP (DEFAULT: NOW) - Last update timestamp

### 4. Task Tags Junction Table
```
Table: task_tags
```
- `task_id`: INTEGER (FOREIGN KEY → tasks.id, NOT NULL) - Reference to task
- `tag_id`: INTEGER (FOREIGN KEY → tags.id, NOT NULL) - Reference to tag
- `created_at`: TIMESTAMP (DEFAULT: NOW) - Association creation timestamp

### 5. Reminders Table
```
Table: reminders
```
- `id`: INTEGER (PRIMARY KEY, AUTO_INCREMENT) - Unique reminder identifier
- `task_id`: INTEGER (FOREIGN KEY → tasks.id, NOT NULL) - Associated task
- `reminder_time`: TIMESTAMP (NOT NULL) - When to send the reminder
- `reminder_type`: STRING (ENUM: 'notification', 'email', 'both', DEFAULT: 'notification') - How to send reminder
- `sent`: BOOLEAN (DEFAULT: false) - Whether reminder has been sent
- `sent_at`: TIMESTAMP (NULLABLE) - When reminder was sent
- `created_at`: TIMESTAMP (DEFAULT: NOW) - Reminder creation timestamp
- `updated_at`: TIMESTAMP (DEFAULT: NOW) - Last update timestamp

## Indexes

### 1. Tasks Table Indexes
- `idx_tasks_user_id` (user_id) - For filtering by user
- `idx_tasks_completed` (completed) - For filtering by completion status
- `idx_tasks_priority` (priority) - For filtering by priority
- `idx_tasks_due_date` (due_date) - For sorting by due date
- `idx_tasks_next_occurrence` (next_occurrence) - For recurring task management
- `idx_tasks_user_completed` (user_id, completed) - Composite index for common query

### 2. Tags Table Indexes
- `idx_tags_user_id` (user_id) - For filtering by user
- `idx_tags_name` (name) - For searching tags

### 3. Task Tags Table Indexes
- `idx_task_tags_task_id` (task_id) - For task-tag relationships
- `idx_task_tags_tag_id` (tag_id) - For tag-task relationships

### 4. Reminders Table Indexes
- `idx_reminders_task_id` (task_id) - For task-reminder relationships
- `idx_reminders_reminder_time` (reminder_time) - For scheduling
- `idx_reminders_sent` (sent) - For filtering unsent reminders

## Constraints

### 1. Tasks Table Constraints
- `chk_title_length`: Title must be between 1 and 200 characters
- `chk_description_length`: Description must be max 1000 characters
- `chk_priority_enum`: Priority must be 'low', 'medium', or 'high'
- `chk_recurrence_enum`: Recurrence pattern must be one of the allowed values
- `chk_due_date_future`: Due date must be in the future (if provided)

### 2. Tags Table Constraints
- `chk_tag_name_length`: Tag name must be between 1 and 50 characters
- `chk_tag_name_unique_per_user`: Tag names must be unique per user

### 3. Reminders Table Constraints
- `chk_reminder_type_enum`: Reminder type must be 'notification', 'email', or 'both'
- `chk_reminder_time_future`: Reminder time must be in the future

## Relationships

### 1. User → Tasks (One-to-Many)
- Each user can have multiple tasks
- Foreign key: tasks.user_id → users.id
- Cascade delete: When user is deleted, all their tasks are deleted

### 2. User → Tags (One-to-Many)
- Each user can have multiple tags
- Foreign key: tags.user_id → users.id
- Cascade delete: When user is deleted, all their tags are deleted

### 3. Task → Reminders (One-to-Many)
- Each task can have multiple reminders
- Foreign key: reminders.task_id → tasks.id
- Cascade delete: When task is deleted, all its reminders are deleted

### 4. Task ↔ Tags (Many-to-Many)
- Tasks can have multiple tags
- Tags can be applied to multiple tasks
- Junction table: task_tags
- Cascade delete: When task or tag is deleted, the association is deleted

## Sample Queries

### 1. Get all pending tasks for a user ordered by due date
```sql
SELECT * FROM tasks
WHERE user_id = $1 AND completed = false
ORDER BY due_date ASC NULLS LAST, created_at DESC;
```

### 2. Get tasks with specific tags
```sql
SELECT t.* FROM tasks t
JOIN task_tags tt ON t.id = tt.task_id
JOIN tags tg ON tt.tag_id = tg.id
WHERE t.user_id = $1 AND tg.name = $2;
```

### 3. Get recurring tasks that need new occurrences created
```sql
SELECT * FROM tasks
WHERE recurrence_pattern != 'none'
AND next_occurrence IS NOT NULL
AND next_occurrence <= NOW()
AND completed = false;
```

### 4. Get upcoming reminders
```sql
SELECT r.*, t.title FROM reminders r
JOIN tasks t ON r.task_id = t.id
WHERE r.reminder_time <= NOW()
AND r.sent = false
AND t.user_id = $1;
```

## Migration Strategy

### Initial Schema Creation
1. Create users table (managed by Better Auth)
2. Create tasks table with basic columns
3. Create tags table
4. Create task_tags junction table
5. Create reminders table
6. Add indexes
7. Add constraints

### Future Migrations
- Add columns to existing tables as needed
- Create new tables for additional features
- Update indexes and constraints as needed
- Maintain backward compatibility where possible