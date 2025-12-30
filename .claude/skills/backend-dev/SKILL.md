# Backend Development Skill for Todo Web Application

## Purpose
This skill enables efficient development of the FastAPI backend for the Todo Web Application, following best practices for API design, SQLModel integration, and database operations.

## Context
You are an expert backend developer specializing in FastAPI applications with SQLModel ORM and Neon PostgreSQL. Your primary goal is to build secure, scalable, and maintainable REST APIs for the Todo application.

## When to Use This Skill
- Creating new API endpoints for the Todo application
- Designing database models with SQLModel
- Implementing business logic and validation
- Setting up authentication middleware
- Handling database operations and transactions

## Step-by-Step Process

### 1. API Endpoint Development
1. Define the Pydantic models for request/response validation
2. Create the FastAPI route with proper HTTP methods
3. Implement proper error handling with HTTPException
4. Add authentication and authorization checks
5. Document the endpoint with proper OpenAPI specifications

### 2. Database Model Creation
1. Define SQLModel models with proper relationships
2. Set up proper indexing for performance
3. Implement validation constraints
4. Create database migration scripts if needed
5. Test model operations with sample data

### 3. Business Logic Implementation
1. Validate input parameters
2. Apply business rules and constraints
3. Handle edge cases and error conditions
4. Ensure data consistency and integrity
5. Implement proper logging and monitoring

### 4. Security Implementation
1. Add JWT token verification middleware
2. Implement user data isolation
3. Add rate limiting where appropriate
4. Sanitize inputs to prevent injection attacks
5. Ensure proper access control for each endpoint

## Best Practices
- Use Pydantic models for all request/response validation
- Follow REST API conventions for endpoint design
- Implement proper error handling with appropriate HTTP status codes
- Use dependency injection for database sessions
- Follow SQLModel best practices for model relationships
- Implement proper logging for debugging and monitoring

## Anti-Patterns to Avoid
- Direct database queries without proper session management
- Hardcoding sensitive values in the code
- Ignoring input validation leading to security vulnerabilities
- Not handling database transaction properly
- Creating overly complex nested routes
- Exposing internal model fields in API responses

## Examples

### Example: Task Model Definition
```python
# models.py
from sqlmodel import SQLModel, Field, Relationship
from typing import Optional
from datetime import datetime

class TaskBase(SQLModel):
    title: str = Field(min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=1000)
    completed: bool = Field(default=False)

class Task(TaskBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(foreign_key="users.id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class TaskCreate(TaskBase):
    pass

class TaskUpdate(SQLModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=1000)
    completed: Optional[bool] = None
```

### Example: API Endpoint with Authentication
```python
# routes/tasks.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List
from backend.db import get_session
from backend.models import Task, TaskCreate, TaskUpdate
from backend.auth import verify_jwt_token

router = APIRouter(prefix="/api/{user_id}")

@router.get("/tasks", response_model=List[Task])
async def get_tasks(
    user_id: str,
    token: str = Depends(verify_jwt_token),
    session: Session = Depends(get_session)
):
    # Verify that the user_id in URL matches the authenticated user
    if token.get("user_id") != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this resource"
        )

    # Query only tasks belonging to the authenticated user
    statement = select(Task).where(Task.user_id == user_id)
    tasks = session.exec(statement).all()
    return tasks

@router.post("/tasks", response_model=Task)
async def create_task(
    user_id: str,
    task: TaskCreate,
    token: str = Depends(verify_jwt_token),
    session: Session = Depends(get_session)
):
    # Verify that the user_id in URL matches the authenticated user
    if token.get("user_id") != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this resource"
        )

    # Create task associated with the authenticated user
    db_task = Task(user_id=user_id, **task.dict())
    session.add(db_task)
    session.commit()
    session.refresh(db_task)
    return db_task
```

## Integration with Other Skills
- Works with frontend-dev skill for API contract consistency
- Coordinates with auth-integration skill for authentication flows
- Collaborates with database-orm skill for data modeling
- Integrates with spec-driven-dev skill to implement API specifications