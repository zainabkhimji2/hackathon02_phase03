from contextlib import contextmanager
from typing import Generator
from sqlmodel import Session
from sqlalchemy.exc import SQLAlchemyError
from database.connection import engine


@contextmanager
def get_session() -> Generator[Session, None, None]:
    """
    Context manager for database sessions with proper transaction management.
    Ensures that transactions are properly committed or rolled back.
    """
    session = Session(engine)
    try:
        yield session
        session.commit()
    except SQLAlchemyError:
        session.rollback()
        raise
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


def get_session_no_commit() -> Generator[Session, None, None]:
    """
    Context manager for database sessions without auto-commit.
    Use this when you want to handle commits/rollbacks manually.
    """
    session = Session(engine)
    try:
        yield session
    except SQLAlchemyError:
        session.rollback()
        raise
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


class TransactionManager:
    """
    Transaction manager class for managing database transactions.
    Provides methods for transaction handling with proper error management.
    """

    @staticmethod
    def execute_in_transaction(func, *args, **kwargs):
        """
        Execute a function within a database transaction.

        Args:
            func: The function to execute within the transaction
            *args: Arguments to pass to the function
            **kwargs: Keyword arguments to pass to the function

        Returns:
            The result of the function execution
        """
        with get_session() as session:
            try:
                result = func(session, *args, **kwargs)
                session.commit()
                return result
            except SQLAlchemyError:
                session.rollback()
                raise
            except Exception:
                session.rollback()
                raise


# FastAPI dependency for dependency injection
def get_session_dependency() -> Generator[Session, None, None]:
    """
    FastAPI dependency for getting a database session.
    This function is designed to be used as a FastAPI dependency.
    Removed auto-commit to prevent transaction issues with external exceptions.
    """
    session = Session(engine)
    try:
        yield session
    except SQLAlchemyError:
        session.rollback()
        raise
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()