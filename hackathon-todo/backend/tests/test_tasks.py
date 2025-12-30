import pytest
from fastapi.testclient import TestClient
from uuid import uuid4
from ..main import app
from ..database.connection import engine
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from models import SQLModel, User, Task
from sqlmodel import Session, select


def test_create_task(client: TestClient):
    # First register and login to get a token
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "taskuser@example.com",
            "username": "taskuser",
            "password": "testpassword123"
        }
    )

    login_response = client.post(
        "/api/v1/auth/login",
        data={
            "username": "taskuser@example.com",
            "password": "testpassword123"
        }
    )
    token = login_response.json()["access_token"]

    # Create a task
    response = client.post(
        "/api/v1/tasks/",
        json={
            "title": "Test Task",
            "description": "This is a test task"
        },
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Test Task"
    assert data["description"] == "This is a test task"
    assert data["is_completed"] is False


def test_get_tasks(client: TestClient):
    # First register and login to get a token
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "getuser@example.com",
            "username": "getuser",
            "password": "testpassword123"
        }
    )

    login_response = client.post(
        "/api/v1/auth/login",
        data={
            "username": "getuser@example.com",
            "password": "testpassword123"
        }
    )
    token = login_response.json()["access_token"]

    # Create a task first
    create_response = client.post(
        "/api/v1/tasks/",
        json={
            "title": "Get Test Task",
            "description": "This is a test task for getting"
        },
        headers={"Authorization": f"Bearer {token}"}
    )
    task_id = create_response.json()["id"]

    # Get all tasks
    response = client.get(
        "/api/v1/tasks/",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 1
    assert any(task["id"] == task_id for task in data)


def test_update_task(client: TestClient):
    # First register and login to get a token
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "updateuser@example.com",
            "username": "updateuser",
            "password": "testpassword123"
        }
    )

    login_response = client.post(
        "/api/v1/auth/login",
        data={
            "username": "updateuser@example.com",
            "password": "testpassword123"
        }
    )
    token = login_response.json()["access_token"]

    # Create a task first
    create_response = client.post(
        "/api/v1/tasks/",
        json={
            "title": "Update Task",
            "description": "Original description"
        },
        headers={"Authorization": f"Bearer {token}"}
    )
    task_id = create_response.json()["id"]

    # Update the task
    response = client.put(
        f"/api/v1/tasks/{task_id}",
        json={
            "title": "Updated Task",
            "description": "Updated description"
        },
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Updated Task"
    assert data["description"] == "Updated description"


def test_toggle_task_completion(client: TestClient):
    # First register and login to get a token
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "toggleuser@example.com",
            "username": "toggleuser",
            "password": "testpassword123"
        }
    )

    login_response = client.post(
        "/api/v1/auth/login",
        data={
            "username": "toggleuser@example.com",
            "password": "testpassword123"
        }
    )
    token = login_response.json()["access_token"]

    # Create a task first
    create_response = client.post(
        "/api/v1/tasks/",
        json={
            "title": "Toggle Task",
            "description": "Task for toggling completion"
        },
        headers={"Authorization": f"Bearer {token}"}
    )
    task_id = create_response.json()["id"]

    # Toggle task completion
    response = client.patch(
        f"/api/v1/tasks/{task_id}/complete",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["is_completed"] is True


def test_delete_task(client: TestClient):
    # First register and login to get a token
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "deleteuser@example.com",
            "username": "deleteuser",
            "password": "testpassword123"
        }
    )

    login_response = client.post(
        "/api/v1/auth/login",
        data={
            "username": "deleteuser@example.com",
            "password": "testpassword123"
        }
    )
    token = login_response.json()["access_token"]

    # Create a task first
    create_response = client.post(
        "/api/v1/tasks/",
        json={
            "title": "Delete Task",
            "description": "Task to be deleted"
        },
        headers={"Authorization": f"Bearer {token}"}
    )
    task_id = create_response.json()["id"]

    # Delete the task
    response = client.delete(
        f"/api/v1/tasks/{task_id}",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200

    # Verify task is deleted by trying to get it
    get_response = client.get(
        f"/api/v1/tasks/{task_id}",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert get_response.status_code == 404