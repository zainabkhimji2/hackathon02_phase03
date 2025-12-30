# Todo App Backend

This is the FastAPI backend for the Todo application with JWT authentication and SQLModel ORM.

## Project Structure

```
backend/
├── main.py              # FastAPI app entry point
├── models.py            # SQLModel database models
├── routes/              # API route handlers
│   ├── auth.py          # Authentication endpoints
│   ├── tasks.py         # Task management endpoints
│   └── __init__.py
├── auth/                # JWT authentication middleware
│   ├── jwt_handler.py
│   └── middleware.py
├── database/            # Database connection and session management
│   ├── connection.py
│   └── session.py
├── schemas/             # Pydantic schemas for request/response validation
│   ├── task.py
│   ├── user.py
│   └── auth.py
├── dependencies/        # FastAPI dependency injection
│   └── auth.py
├── config/              # Configuration settings
│   └── settings.py
└── tests/               # Backend tests
    ├── test_auth.py
    ├── test_tasks.py
    └── conftest.py
```

## Installation

```bash
pip install -r requirements.txt
```

## Environment Variables

Create a `.env` file in the backend directory with the following variables:

```env
DATABASE_URL=postgresql://user:password@localhost/todo_db
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

## Running the Application

```bash
cd backend
uvicorn main:app --reload --port 8000
```

## Running Tests

```bash
cd backend
pytest
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register a new user
- `POST /api/v1/auth/login` - Login and get access token
- `GET /api/v1/auth/me` - Get current user info

### Tasks
- `POST /api/v1/tasks/` - Create a new task
- `GET /api/v1/tasks/` - Get all tasks for current user
- `GET /api/v1/tasks/{task_id}` - Get a specific task
- `PUT /api/v1/tasks/{task_id}` - Update a task
- `PATCH /api/v1/tasks/{task_id}/complete` - Toggle task completion
- `DELETE /api/v1/tasks/{task_id}` - Delete a task

### AI Chatbot
- `POST /api/chat` - Send chat message and receive AI response
  - Request: `{"message": "string", "conversation_id": "string (optional)"}`
  - Response: `{"message": {...}, "conversation_id": "string"}`
  - Authentication: Required (JWT token)
  - Returns: AI assistant response and conversation ID

- `GET /api/conversations` - Get all user conversations
  - Query params: `limit` (default: 50), `offset` (default: 0)
  - Response: `{"conversations": [...], "total": int, "limit": int, "offset": int}`
  - Authentication: Required

- `GET /api/conversations/{conversation_id}` - Get conversation with messages
  - Response: `{"id": "string", "messages": [...]}`
  - Authentication: Required
  - Error: 404 if conversation not found or access denied

- `GET /api/conversations/{conversation_id}/messages` - Get conversation messages
  - Query params: `limit` (default: 100), `offset` (default: 0)
  - Response: `{"messages": [...], "conversation_id": "string", "total": int}`
  - Authentication: Required

- `DELETE /api/conversations/{conversation_id}` - Delete conversation
  - Authentication: Required
  - Returns: 204 No Content on success
  - Error: 404 if conversation not found or access denied