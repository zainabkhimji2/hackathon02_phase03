import time
import logging
from typing import Optional
from sqlalchemy import create_engine, text
from sqlalchemy.exc import SQLAlchemyError
from config.settings import settings

# Set up logging
logger = logging.getLogger(__name__)

def create_engine_with_retry(url: str, max_retries: int = 3, retry_delay: int = 2, **kwargs):
    """
    Create a SQLAlchemy engine with retry mechanism for handling connection failures.

    Args:
        url: Database URL
        max_retries: Maximum number of retry attempts
        retry_delay: Delay between retries in seconds
        **kwargs: Additional arguments to pass to create_engine

    Returns:
        SQLAlchemy engine instance
    """
    last_exception = None

    for attempt in range(max_retries + 1):
        try:
            logger.info(f"Attempting to create database engine (attempt {attempt + 1}/{max_retries + 1})")
            engine = create_engine(url, **kwargs)

            # Test the connection
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))

            logger.info("Database engine created successfully")
            return engine
        except SQLAlchemyError as e:
            last_exception = e
            logger.warning(f"Database connection attempt {attempt + 1} failed: {str(e)}")

            if attempt < max_retries:
                logger.info(f"Retrying in {retry_delay} seconds...")
                time.sleep(retry_delay)
            else:
                logger.error(f"Failed to create database engine after {max_retries + 1} attempts")
                raise e
        except Exception as e:
            last_exception = e
            logger.warning(f"Unexpected error during database connection attempt {attempt + 1}: {str(e)}")

            if attempt < max_retries:
                logger.info(f"Retrying in {retry_delay} seconds...")
                time.sleep(retry_delay)
            else:
                logger.error(f"Failed to create database engine after {max_retries + 1} attempts")
                raise e

# Create database engine with retry mechanism
# Use different settings for SQLite vs PostgreSQL
if settings.DATABASE_URL.startswith("sqlite"):
    # SQLite-specific settings
    engine = create_engine_with_retry(
        settings.DATABASE_URL,
        echo=True,
        connect_args={"check_same_thread": False}  # Required for FastAPI with SQLite
    )
else:
    # PostgreSQL-specific settings
    engine = create_engine_with_retry(
        settings.DATABASE_URL,
        echo=True,
        pool_pre_ping=True,  # Verify connections before use
        pool_recycle=300,    # Recycle connections every 5 minutes
        max_overflow=10,     # Allow up to 10 additional connections beyond pool_size
        pool_size=5          # Maintain 5 connections in the pool
    )