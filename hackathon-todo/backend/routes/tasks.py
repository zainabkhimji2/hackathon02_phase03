from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from models import Task, User
from schemas.task import TaskCreate, TaskUpdate, TaskRead
from database.session import get_session_dependency
from dependencies.auth import get_current_user
from sqlmodel import Session, select
from uuid import UUID

router = APIRouter()


@router.post("/", response_model=TaskRead)
def create_task(task: TaskCreate, current_user: User = Depends(get_current_user), session: Session = Depends(get_session_dependency)):
    db_task = Task(
        title=task.title,
        description=task.description,
        is_completed=task.is_completed,
        priority=task.priority,
        due_date=task.due_date,
        tags=task.tags,
        user_id=current_user.id
    )
    session.add(db_task)
    session.commit()
    session.refresh(db_task)
    return TaskRead(
        id=db_task.id,
        title=db_task.title,
        description=db_task.description,
        is_completed=db_task.is_completed,
        priority=db_task.priority,
        due_date=db_task.due_date,
        tags=db_task.tags,
        user_id=db_task.user_id,
        created_at=db_task.created_at,
        updated_at=db_task.updated_at
    )


@router.get("/", response_model=List[TaskRead])
def read_tasks(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session_dependency),
    skip: int = 0,
    limit: int = 100
):
    statement = select(Task).where(Task.user_id == current_user.id).offset(skip).limit(limit)
    tasks = session.exec(statement).all()
    return [
        TaskRead(
            id=task.id,
            title=task.title,
            description=task.description,
            is_completed=task.is_completed,
            priority=task.priority,
            due_date=task.due_date,
            tags=task.tags,
            user_id=task.user_id,
            created_at=task.created_at,
            updated_at=task.updated_at
        )
        for task in tasks
    ]


@router.get("/{task_id}", response_model=TaskRead)
def read_task(task_id: UUID, current_user: User = Depends(get_current_user), session: Session = Depends(get_session_dependency)):
    statement = select(Task).where(Task.id == task_id, Task.user_id == current_user.id)
    task = session.exec(statement).first()

    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    return TaskRead(
        id=task.id,
        title=task.title,
        description=task.description,
        is_completed=task.is_completed,
        priority=task.priority,
        due_date=task.due_date,
        tags=task.tags,
        user_id=task.user_id,
        created_at=task.created_at,
        updated_at=task.updated_at
    )


@router.put("/{task_id}", response_model=TaskRead)
def update_task(
    task_id: UUID,
    task_update: TaskUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session_dependency)
):
    statement = select(Task).where(Task.id == task_id, Task.user_id == current_user.id)
    db_task = session.exec(statement).first()

    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")

    # Update task fields
    for field, value in task_update.dict(exclude_unset=True).items():
        setattr(db_task, field, value)

    session.add(db_task)
    session.commit()
    session.refresh(db_task)

    return TaskRead(
        id=db_task.id,
        title=db_task.title,
        description=db_task.description,
        is_completed=db_task.is_completed,
        priority=db_task.priority,
        due_date=db_task.due_date,
        tags=db_task.tags,
        user_id=db_task.user_id,
        created_at=db_task.created_at,
        updated_at=db_task.updated_at
    )


@router.patch("/{task_id}/complete", response_model=TaskRead)
def toggle_task_completion(
    task_id: UUID,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session_dependency)
):
    statement = select(Task).where(Task.id == task_id, Task.user_id == current_user.id)
    db_task = session.exec(statement).first()

    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")

    db_task.is_completed = not db_task.is_completed
    session.add(db_task)
    session.commit()
    session.refresh(db_task)

    return TaskRead(
        id=db_task.id,
        title=db_task.title,
        description=db_task.description,
        is_completed=db_task.is_completed,
        priority=db_task.priority,
        due_date=db_task.due_date,
        tags=db_task.tags,
        user_id=db_task.user_id,
        created_at=db_task.created_at,
        updated_at=db_task.updated_at
    )


@router.delete("/{task_id}")
def delete_task(task_id: UUID, current_user: User = Depends(get_current_user), session: Session = Depends(get_session_dependency)):
    statement = select(Task).where(Task.id == task_id, Task.user_id == current_user.id)
    db_task = session.exec(statement).first()

    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")

    session.delete(db_task)
    session.commit()

    return {"message": "Task deleted successfully"}