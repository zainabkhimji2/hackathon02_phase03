import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from main import app
from database.connection import engine
from models import SQLModel


@pytest.fixture(scope="function")
def client():
    # Create test database
    SQLModel.metadata.create_all(bind=engine)

    with TestClient(app) as test_client:
        yield test_client

    # Clean up test database
    SQLModel.metadata.drop_all(bind=engine)