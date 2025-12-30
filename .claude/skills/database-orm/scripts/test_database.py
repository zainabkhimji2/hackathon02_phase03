"""
Database testing script for Todo Application
This script demonstrates proper database operations using SQLModel
"""
from sqlmodel import SQLModel, Field, create_engine, Session, select
from typing import Optional
from datetime import datetime
import os

# Import models
class Task(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str
    title: str = Field(min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=1000)
    completed: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

def test_database_connection():
    """Test database connection and basic operations"""
    # Use in-memory SQLite for testing
    engine = create_engine("sqlite:///./test.db", echo=True)

    # Create tables
    SQLModel.metadata.create_all(engine)

    # Test operations
    with Session(engine) as session:
        # Create a test task
        task = Task(
            user_id="test_user_123",
            title="Test Task",
            description="This is a test task"
        )
        session.add(task)
        session.commit()
        session.refresh(task)

        print(f"Created task: {task.title} with ID: {task.id}")

        # Query the task
        statement = select(Task).where(Task.user_id == "test_user_123")
        tasks = session.exec(statement).all()

        print(f"Found {len(tasks)} tasks for user")
        for t in tasks:
            print(f"- {t.title} (completed: {t.completed})")

    print("Database test completed successfully!")

if __name__ == "__main__":
    test_database_connection()