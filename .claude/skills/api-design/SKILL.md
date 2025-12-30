# API Design Skill for Todo Web Application

## Purpose
This skill enables the design and implementation of RESTful APIs following best practices for the Todo Web Application, ensuring consistency, security, and maintainability.

## Context
You are an expert in REST API design, specializing in FastAPI development with proper authentication, error handling, and documentation. Your primary goal is to create intuitive, secure, and well-documented APIs that follow industry standards.

## When to Use This Skill
- Designing new API endpoints for the Todo application
- Creating API specifications and documentation
- Implementing proper authentication and authorization
- Handling errors and status codes consistently
- Ensuring API versioning and backward compatibility

## Step-by-Step Process

### 1. API Specification Design
1. Define the endpoint URL structure following REST conventions
2. Specify HTTP methods (GET, POST, PUT, PATCH, DELETE)
3. Define request parameters (path, query, body)
4. Specify response formats and status codes
5. Document authentication requirements

### 2. Implementation Planning
1. Identify required Pydantic models for request/response
2. Plan authentication and authorization requirements
3. Consider rate limiting and security measures
4. Plan error handling and logging
5. Design for performance and scalability

### 3. API Development
1. Create Pydantic models for request/response validation
2. Implement the FastAPI route with proper typing
3. Add authentication and authorization checks
4. Implement proper error handling
5. Document the API with OpenAPI specifications

### 4. Testing and Documentation
1. Test API endpoints with various inputs
2. Verify error responses are consistent
3. Ensure authentication works properly
4. Document the API with examples
5. Validate API compliance with specifications

## Best Practices
- Follow REST conventions for endpoint design
- Use consistent naming patterns for endpoints
- Implement proper HTTP status codes
- Validate all input parameters
- Document APIs with OpenAPI/Swagger
- Implement rate limiting for public endpoints
- Use proper authentication for sensitive operations
- Handle errors consistently across all endpoints

## Anti-Patterns to Avoid
- Inconsistent endpoint naming or structure
- Not validating input parameters properly
- Using generic error responses
- Exposing internal implementation details in responses
- Not implementing proper authentication
- Creating overly complex nested routes
- Not handling edge cases and error conditions
- Ignoring API security best practices

## Examples

### Example: API Endpoint Specification
```
# API Endpoints for Todo Application

GET /api/{user_id}/tasks
- Description: List all tasks for a user
- Query Parameters:
  - status: "all" | "pending" | "completed" (optional)
  - sort: "created" | "title" | "due_date" (optional)
- Response: Array of Task objects
- Authentication: Required (JWT token)
- Authorization: User can only access their own tasks

POST /api/{user_id}/tasks
- Description: Create a new task
- Request Body:
  - title: string (required, 1-200 chars)
  - description: string (optional, max 1000 chars)
- Response: Created Task object
- Authentication: Required (JWT token)
- Authorization: User can only create tasks for themselves

GET /api/{user_id}/tasks/{id}
- Description: Get task details
- Response: Task object
- Authentication: Required (JWT token)
- Authorization: User can only access their own tasks

PUT /api/{user_id}/tasks/{id}
- Description: Update a task
- Request Body: Same fields as POST
- Response: Updated Task object
- Authentication: Required (JWT token)
- Authorization: User can only update their own tasks

DELETE /api/{user_id}/tasks/{id}
- Description: Delete a task
- Response: 204 No Content
- Authentication: Required (JWT token)
- Authorization: User can only delete their own tasks

PATCH /api/{user_id}/tasks/{id}/complete
- Description: Toggle task completion status
- Request Body:
  - completed: boolean
- Response: Updated Task object
- Authentication: Required (JWT token)
- Authorization: User can only update their own tasks
```

### Example: API Implementation with FastAPI
```python
# backend/api/v1/endpoints/tasks.py
from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import List, Optional
from sqlmodel import Session
from backend.models import Task, TaskCreate, TaskUpdate, TaskRead
from backend.db import get_session
from backend.auth import verify_jwt_token
from backend.repositories.task_repository import TaskRepository

router = APIRouter(prefix="/api/{user_id}")

@router.get("/tasks", response_model=List[TaskRead])
async def list_tasks(
    user_id: str,
    status: Optional[str] = Query(None, regex="^(all|pending|completed)$"),
    sort: Optional[str] = Query("created", regex="^(created|title|due_date)$"),
    token_payload: dict = Depends(verify_jwt_token),
    session: Session = Depends(get_session)
):
    """
    List all tasks for a user with optional filtering and sorting.

    - **status**: Filter tasks by status (all, pending, completed)
    - **sort**: Sort tasks by criteria (created, title, due_date)
    """
    authenticated_user_id = token_payload.get("user_id")
    if authenticated_user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this resource"
        )

    repo = TaskRepository(session)
    tasks = repo.get_tasks(user_id, status)

    # Apply sorting
    if sort == "title":
        tasks = sorted(tasks, key=lambda x: x.title.lower())
    elif sort == "due_date":  # Assuming we add due_date field later
        tasks = sorted(tasks, key=lambda x: x.created_at, reverse=True)
    # Default is created (already sorted by created_at desc in repo)

    return tasks

@router.post("/tasks", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
async def create_task(
    user_id: str,
    task_create: TaskCreate,
    token_payload: dict = Depends(verify_jwt_token),
    session: Session = Depends(get_session)
):
    """
    Create a new task for the authenticated user.
    """
    authenticated_user_id = token_payload.get("user_id")
    if authenticated_user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to create tasks for this user"
        )

    repo = TaskRepository(session)
    task = repo.create_task(user_id, task_create)
    return task

@router.get("/tasks/{task_id}", response_model=TaskRead)
async def get_task(
    user_id: str,
    task_id: int,
    token_payload: dict = Depends(verify_jwt_token),
    session: Session = Depends(get_session)
):
    """
    Get details of a specific task.
    """
    authenticated_user_id = token_payload.get("user_id")
    if authenticated_user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this resource"
        )

    repo = TaskRepository(session)
    task = repo.get_task(user_id, task_id)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    return task

@router.put("/tasks/{task_id}", response_model=TaskRead)
async def update_task(
    user_id: str,
    task_id: int,
    task_update: TaskUpdate,
    token_payload: dict = Depends(verify_jwt_token),
    session: Session = Depends(get_session)
):
    """
    Update a specific task.
    """
    authenticated_user_id = token_payload.get("user_id")
    if authenticated_user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this resource"
        )

    repo = TaskRepository(session)
    task = repo.update_task(user_id, task_id, task_update)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    return task

@router.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    user_id: str,
    task_id: int,
    token_payload: dict = Depends(verify_jwt_token),
    session: Session = Depends(get_session)
):
    """
    Delete a specific task.
    """
    authenticated_user_id = token_payload.get("user_id")
    if authenticated_user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this resource"
        )

    repo = TaskRepository(session)
    success = repo.delete_task(user_id, task_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    # Return 204 No Content on successful deletion
    return

@router.patch("/tasks/{task_id}/complete", response_model=TaskRead)
async def toggle_task_completion(
    user_id: str,
    task_id: int,
    task_update: TaskUpdate,  # Only the completed field will be used
    token_payload: dict = Depends(verify_jwt_token),
    session: Session = Depends(get_session)
):
    """
    Toggle the completion status of a task.
    """
    authenticated_user_id = token_payload.get("user_id")
    if authenticated_user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this resource"
        )

    # Validate that only the completed field is being updated
    if task_update.title is not None or task_update.description is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only the completed field can be updated in this endpoint"
        )

    if task_update.completed is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The completed field is required"
        )

    repo = TaskRepository(session)
    task = repo.update_task(user_id, task_id, task_update)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    return task
```

### Example: Error Handling and Response Consistency
```python
# backend/api/exceptions.py
from fastapi import HTTPException, status
from typing import Optional

class TodoException(HTTPException):
    def __init__(self, detail: str, status_code: int = status.HTTP_400_BAD_REQUEST):
        super().__init__(status_code=status_code, detail=detail)

class TaskNotFoundException(TodoException):
    def __init__(self, task_id: int):
        super().__init__(
            detail=f"Task with id {task_id} not found",
            status_code=status.HTTP_404_NOT_FOUND
        )

class UnauthorizedAccessException(TodoException):
    def __init__(self, resource: str = "resource"):
        super().__init__(
            detail=f"Not authorized to access this {resource}",
            status_code=status.HTTP_403_FORBIDDEN
        )

# Usage in API endpoints
@router.get("/tasks/{task_id}", response_model=TaskRead)
async def get_task(
    user_id: str,
    task_id: int,
    token_payload: dict = Depends(verify_jwt_token),
    session: Session = Depends(get_session)
):
    authenticated_user_id = token_payload.get("user_id")
    if authenticated_user_id != user_id:
        raise UnauthorizedAccessException("task")

    repo = TaskRepository(session)
    task = repo.get_task(user_id, task_id)
    if not task:
        raise TaskNotFoundException(task_id)

    return task
```

## Integration with Other Skills
- Works with backend-dev skill for API implementation
- Coordinates with auth-integration skill for authentication
- Collaborates with database-orm skill for data operations
- Integrates with spec-driven-dev skill to implement API specifications