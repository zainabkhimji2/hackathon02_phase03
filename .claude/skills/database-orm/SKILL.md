# Database ORM Skill for Todo Web Application

## Purpose
This skill enables efficient database modeling and operations using SQLModel ORM with Neon Serverless PostgreSQL for the Todo Web Application.

## Context
You are an expert in database design and ORM operations, specializing in SQLModel with PostgreSQL. Your primary goal is to create efficient, maintainable, and secure database models and operations for the Todo application.

## When to Use This Skill
- Designing database models and relationships
- Creating database migration scripts
- Implementing complex queries and data operations
- Optimizing database performance
- Ensuring data integrity and consistency

## Step-by-Step Process

### 1. Model Design
1. Identify the entities needed for the application
2. Define relationships between entities
3. Set up proper constraints and validations
4. Create appropriate indexes for performance
5. Consider data privacy and security requirements

### 2. Model Implementation
1. Create SQLModel classes with proper inheritance
2. Define field types, constraints, and validation rules
3. Set up relationships between models
4. Implement proper serialization/deserialization
5. Test model creation and validation

### 3. Database Operations
1. Implement CRUD operations following repository pattern
2. Handle database sessions and transactions properly
3. Implement proper error handling for database operations
4. Optimize queries for performance
5. Test operations with sample data

### 4. Performance Optimization
1. Add proper indexes for frequently queried fields
2. Optimize queries to avoid N+1 problems
3. Implement connection pooling
4. Monitor query performance
5. Handle large datasets efficiently

## Best Practices
- Use SQLModel's built-in validation features
- Implement proper database session management
- Follow ACID principles for transactions
- Use connection pooling for performance
- Implement proper error handling for database operations
- Use indexes for frequently queried fields
- Follow database security best practices

## Anti-Patterns to Avoid
- Writing raw SQL queries when ORM methods would suffice
- Not handling database sessions properly leading to connection leaks
- Creating N+1 query problems
- Not validating input data before database operations
- Hardcoding database connection strings in code
- Not using transactions for operations that need atomicity
- Not handling database errors properly

## Examples

### Example: Database Models (backend/models.py)
```python
# backend/models.py
from sqlmodel import SQLModel, Field, Relationship, create_engine, Session
from typing import Optional, List
from datetime import datetime
import os

# User model (managed by Better Auth, but referenced for relationships)
class UserBase(SQLModel):
    id: str = Field(primary_key=True)  # Better Auth user ID
    email: str = Field(unique=True, nullable=False)
    name: Optional[str] = Field(default=None)

class User(UserBase, table=True):
    # Relationships to tasks
    tasks: List["Task"] = Relationship(back_populates="user")

class TaskBase(SQLModel):
    title: str = Field(min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=1000)
    completed: bool = Field(default=False)

class Task(TaskBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(foreign_key="user.id", nullable=False)

    # Timestamps
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    # Relationship to user
    user: User = Relationship(back_populates="tasks")

# Pydantic models for API requests
class TaskCreate(TaskBase):
    pass

class TaskUpdate(SQLModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=1000)
    completed: Optional[bool] = None

class TaskRead(TaskBase):
    id: int
    user_id: str
    created_at: datetime
    updated_at: datetime
```

### Example: Database Session Management (backend/db.py)
```python
# backend/db.py
from sqlmodel import create_engine, Session
from contextlib import contextmanager
import os

# Get database URL from environment variable
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://user:password@localhost/dbname")

# Create engine with connection pooling
engine = create_engine(
    DATABASE_URL,
    pool_size=10,
    max_overflow=20,
    pool_pre_ping=True,  # Validates connections before use
    echo=False  # Set to True for SQL query logging during development
)

def get_session():
    with Session(engine) as session:
        yield session

# Context manager for database operations
@contextmanager
def get_db_session():
    session = Session(engine)
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()
```

### Example: Repository Pattern Implementation (backend/repositories/task_repository.py)
```python
# backend/repositories/task_repository.py
from sqlmodel import Session, select, and_, func
from typing import List, Optional
from backend.models import Task, TaskCreate, TaskUpdate
from backend.db import get_session
from datetime import datetime

class TaskRepository:
    def __init__(self, session: Session):
        self.session = session

    def create_task(self, user_id: str, task_create: TaskCreate) -> Task:
        """Create a new task for a user"""
        db_task = Task(
            user_id=user_id,
            title=task_create.title,
            description=task_create.description,
            completed=task_create.completed
        )
        self.session.add(db_task)
        self.session.commit()
        self.session.refresh(db_task)
        return db_task

    def get_tasks(self, user_id: str, status: Optional[str] = None) -> List[Task]:
        """Get all tasks for a user, optionally filtered by status"""
        query = select(Task).where(Task.user_id == user_id)

        if status:
            if status == "completed":
                query = query.where(Task.completed == True)
            elif status == "pending":
                query = query.where(Task.completed == False)

        query = query.order_by(Task.created_at.desc())
        return self.session.exec(query).all()

    def get_task(self, user_id: str, task_id: int) -> Optional[Task]:
        """Get a specific task by user and task ID"""
        query = select(Task).where(
            and_(Task.user_id == user_id, Task.id == task_id)
        )
        return self.session.exec(query).first()

    def update_task(self, user_id: str, task_id: int, task_update: TaskUpdate) -> Optional[Task]:
        """Update a task for a user"""
        db_task = self.get_task(user_id, task_id)
        if not db_task:
            return None

        # Update fields that are provided
        update_data = task_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_task, field, value)

        # Update the timestamp
        db_task.updated_at = datetime.utcnow()

        self.session.add(db_task)
        self.session.commit()
        self.session.refresh(db_task)
        return db_task

    def delete_task(self, user_id: str, task_id: int) -> bool:
        """Delete a task for a user"""
        db_task = self.get_task(user_id, task_id)
        if not db_task:
            return False

        self.session.delete(db_task)
        self.session.commit()
        return True

    def get_task_count(self, user_id: str, status: Optional[str] = None) -> int:
        """Get count of tasks for a user, optionally filtered by status"""
        query = select(func.count(Task.id)).where(Task.user_id == user_id)

        if status:
            if status == "completed":
                query = query.where(Task.completed == True)
            elif status == "pending":
                query = query.where(Task.completed == False)

        return self.session.exec(query).one()
```

### Example: Using Repository in API Routes (backend/routes/tasks.py)
```python
# backend/routes/tasks.py
from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
from sqlmodel import Session
from backend.models import Task, TaskCreate, TaskUpdate, TaskRead
from backend.db import get_session
from backend.repositories.task_repository import TaskRepository
from backend.auth import verify_jwt_token

router = APIRouter(prefix="/api/{user_id}")

@router.get("/tasks", response_model=List[TaskRead])
async def get_tasks(
    user_id: str,
    status: Optional[str] = None,
    token_payload: dict = Depends(verify_jwt_token),
    session: Session = Depends(get_session)
):
    # Verify that the authenticated user can access these tasks
    authenticated_user_id = token_payload.get("user_id")
    if authenticated_user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this resource"
        )

    repo = TaskRepository(session)
    tasks = repo.get_tasks(user_id, status)
    return tasks

@router.post("/tasks", response_model=TaskRead)
async def create_task(
    user_id: str,
    task_create: TaskCreate,
    token_payload: dict = Depends(verify_jwt_token),
    session: Session = Depends(get_session)
):
    # Verify that the authenticated user can create tasks
    authenticated_user_id = token_payload.get("user_id")
    if authenticated_user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this resource"
        )

    repo = TaskRepository(session)
    task = repo.create_task(user_id, task_create)
    return task
```

## Integration with Other Skills
- Works with backend-dev skill for API implementation
- Coordinates with auth-integration skill for user data isolation
- Collaborates with spec-driven-dev skill to implement database specifications
- Integrates with api-design skill for data contract consistency