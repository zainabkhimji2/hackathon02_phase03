from sqlmodel import create_engine
from config.settings import settings

# Create engine with SQLite support
# For SQLite, we need to disable same_thread check for FastAPI
connect_args = {"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(settings.DATABASE_URL, echo=True, connect_args=connect_args)

def create_db_and_tables():
    """Create database tables"""
    from sqlmodel import SQLModel
    from models import User, Task
    SQLModel.metadata.create_all(engine)