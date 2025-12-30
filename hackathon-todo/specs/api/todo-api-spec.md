# Todo App API Specification

## Base URL
- Development: http://localhost:8000
- Production: https://api.todoapp.com

## Authentication
All endpoints require JWT token in header:
```
Authorization: Bearer <token>
```

## Core API Endpoints

### 1. Create Task
**POST** `/api/tasks`

#### Request Body
```json
{
  "title": "string (required, 1-200 characters)",
  "description": "string (optional, max 1000 characters)",
  "priority": "string (optional, default: 'medium', values: 'low', 'medium', 'high')",
  "due_date": "string (optional, ISO 8601 format)",
  "tags": "string[] (optional, array of tag names)",
  "recurrence_pattern": "string (optional, values: 'none', 'daily', 'weekly', 'monthly', 'yearly')",
  "recurrence_end_date": "string (optional, ISO 8601 format)"
}
```

#### Response
```json
{
  "id": "integer",
  "user_id": "string",
  "title": "string",
  "description": "string",
  "priority": "string",
  "completed": "boolean (default: false)",
  "due_date": "string (ISO 8601 format)",
  "created_at": "string (ISO 8601 format)",
  "updated_at": "string (ISO 8601 format)",
  "tags": "string[]",
  "recurrence_pattern": "string",
  "recurrence_end_date": "string (ISO 8601 format)",
  "next_occurrence": "string (ISO 8601 format, if recurring)"
}
```

### 2. Get All Tasks
**GET** `/api/tasks`

#### Query Parameters
```
status: string (optional, values: 'all', 'pending', 'completed', default: 'all')
priority: string (optional, values: 'low', 'medium', 'high')
search: string (optional, search in title/description)
sort: string (optional, values: 'due_date', 'priority', 'title', 'created', default: 'created')
order: string (optional, values: 'asc', 'desc', default: 'desc')
tags: string (optional, comma-separated tags)
page: integer (optional, default: 1)
limit: integer (optional, default: 20, max: 100)
```

#### Response
```json
{
  "tasks": [
    {
      "id": "integer",
      "user_id": "string",
      "title": "string",
      "description": "string",
      "priority": "string",
      "completed": "boolean",
      "due_date": "string (ISO 8601 format)",
      "created_at": "string (ISO 8601 format)",
      "updated_at": "string (ISO 8601 format)",
      "tags": "string[]",
      "recurrence_pattern": "string",
      "next_occurrence": "string (ISO 8601 format, if recurring)"
    }
  ],
  "pagination": {
    "page": "integer",
    "limit": "integer",
    "total": "integer",
    "total_pages": "integer"
  }
}
```

### 3. Get Single Task
**GET** `/api/tasks/{id}`

#### Response
```json
{
  "id": "integer",
  "user_id": "string",
  "title": "string",
  "description": "string",
  "priority": "string",
  "completed": "boolean",
  "due_date": "string (ISO 8601 format)",
  "created_at": "string (ISO 8601 format)",
  "updated_at": "string (ISO 8601 format)",
  "tags": "string[]",
  "recurrence_pattern": "string",
  "recurrence_end_date": "string (ISO 8601 format)",
  "next_occurrence": "string (ISO 8601 format, if recurring)"
}
```

### 4. Update Task
**PUT** `/api/tasks/{id}`

#### Request Body
```json
{
  "title": "string (optional)",
  "description": "string (optional)",
  "priority": "string (optional, values: 'low', 'medium', 'high')",
  "completed": "boolean (optional)",
  "due_date": "string (optional, ISO 8601 format)",
  "tags": "string[] (optional)",
  "recurrence_pattern": "string (optional, values: 'none', 'daily', 'weekly', 'monthly', 'yearly')",
  "recurrence_end_date": "string (optional, ISO 8601 format)"
}
```

#### Response
```json
{
  "id": "integer",
  "user_id": "string",
  "title": "string",
  "description": "string",
  "priority": "string",
  "completed": "boolean",
  "due_date": "string (ISO 8601 format)",
  "created_at": "string (ISO 8601 format)",
  "updated_at": "string (ISO 8601 format)",
  "tags": "string[]",
  "recurrence_pattern": "string",
  "recurrence_end_date": "string (ISO 8601 format)",
  "next_occurrence": "string (ISO 8601 format, if recurring)"
}
```

### 5. Toggle Task Completion
**PATCH** `/api/tasks/{id}/complete`

#### Request Body
```json
{
  "completed": "boolean (required)"
}
```

#### Response
```json
{
  "id": "integer",
  "completed": "boolean"
}
```

### 6. Delete Task
**DELETE** `/api/tasks/{id}`

#### Response
```
Status: 204 No Content
```

## Advanced API Endpoints

### 7. Search Tasks
**GET** `/api/tasks/search`

#### Query Parameters
```
q: string (required, search query)
status: string (optional, values: 'all', 'pending', 'completed')
priority: string (optional, values: 'low', 'medium', 'high')
tags: string (optional, comma-separated tags)
limit: integer (optional, default: 10, max: 50)
```

#### Response
```json
{
  "tasks": [
    {
      "id": "integer",
      "title": "string",
      "description": "string",
      "priority": "string",
      "completed": "boolean",
      "due_date": "string (ISO 8601 format)",
      "relevance_score": "number"
    }
  ]
}
```

### 8. Get Tasks by Tag
**GET** `/api/tasks/tags/{tag_name}`

#### Response
```json
{
  "tasks": [
    {
      "id": "integer",
      "title": "string",
      "description": "string",
      "priority": "string",
      "completed": "boolean",
      "due_date": "string (ISO 8601 format)"
    }
  ]
}
```

### 9. Get Recurring Tasks
**GET** `/api/tasks/recurring`

#### Response
```json
{
  "tasks": [
    {
      "id": "integer",
      "title": "string",
      "recurrence_pattern": "string",
      "next_occurrence": "string (ISO 8601 format)"
    }
  ]
}
```

### 10. Create Task Reminder
**POST** `/api/tasks/{id}/reminders`

#### Request Body
```json
{
  "reminder_time": "string (required, ISO 8601 format)",
  "reminder_type": "string (optional, default: 'notification', values: 'notification', 'email', 'both')"
}
```

#### Response
```json
{
  "id": "integer",
  "task_id": "integer",
  "reminder_time": "string (ISO 8601 format)",
  "reminder_type": "string",
  "created_at": "string (ISO 8601 format)"
}
```

## Error Responses

### Common Error Formats
```json
{
  "error": "string",
  "message": "string",
  "status_code": "integer"
}
```

### Specific Error Cases
- `400 Bad Request`: Invalid input data
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: User trying to access another user's tasks
- `404 Not Found`: Task not found
- `422 Unprocessable Entity`: Validation errors
- `500 Internal Server Error`: Server-side errors

## Database Schema

### Tasks Table
```
id: INTEGER (PRIMARY KEY)
user_id: STRING (FOREIGN KEY -> users.id)
title: STRING (NOT NULL)
description: TEXT (NULLABLE)
priority: STRING (ENUM: 'low', 'medium', 'high', DEFAULT: 'medium')
completed: BOOLEAN (DEFAULT: false)
due_date: TIMESTAMP (NULLABLE)
created_at: TIMESTAMP (DEFAULT: NOW)
updated_at: TIMESTAMP (DEFAULT: NOW)
recurrence_pattern: STRING (ENUM: 'none', 'daily', 'weekly', 'monthly', 'yearly', DEFAULT: 'none')
recurrence_end_date: TIMESTAMP (NULLABLE)
next_occurrence: TIMESTAMP (NULLABLE)
```

### Tags Table
```
id: INTEGER (PRIMARY KEY)
name: STRING (NOT NULL, UNIQUE)
user_id: STRING (FOREIGN KEY -> users.id)
created_at: TIMESTAMP (DEFAULT: NOW)
```

### Task Tags Junction Table
```
task_id: INTEGER (FOREIGN KEY -> tasks.id)
tag_id: INTEGER (FOREIGN KEY -> tags.id)
```

### Reminders Table
```
id: INTEGER (PRIMARY KEY)
task_id: INTEGER (FOREIGN KEY -> tasks.id)
reminder_time: TIMESTAMP (NOT NULL)
reminder_type: STRING (ENUM: 'notification', 'email', 'both', DEFAULT: 'notification')
created_at: TIMESTAMP (DEFAULT: NOW)
```

## Security Considerations
- JWT token validation on all endpoints
- User ID verification in URL parameters against token
- Input validation and sanitization
- Rate limiting for API endpoints
- SQL injection prevention via ORM