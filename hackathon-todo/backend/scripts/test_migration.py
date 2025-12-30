#!/usr/bin/env python3
"""
Test script to verify database migrations are working correctly.

This script:
1. Checks the database connection
2. Verifies tables exist
3. Tests basic CRUD operations on conversation and message tables
4. Validates indexes and constraints

Usage:
    python scripts/test_migration.py
"""

import sys
from pathlib import Path

# Add backend directory to Python path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from sqlalchemy import inspect, text
from database.connection import engine
from models import Conversation, Message, MessageRole
from database.session import get_session
from datetime import datetime, UTC
import uuid


def test_connection():
    """Test database connection."""
    print("Testing database connection...")
    try:
        with engine.connect() as conn:
            result = conn.execute(text("SELECT 1"))
            print("✓ Database connection successful")
            return True
    except Exception as e:
        print(f"✗ Database connection failed: {e}")
        return False


def test_tables_exist():
    """Test that required tables exist."""
    print("\nChecking if tables exist...")
    inspector = inspect(engine)
    tables = inspector.get_table_names()

    required_tables = ["conversation", "message", "user", "task"]
    missing_tables = [t for t in required_tables if t not in tables]

    if missing_tables:
        print(f"✗ Missing tables: {', '.join(missing_tables)}")
        print(f"  Existing tables: {', '.join(tables)}")
        return False

    print(f"✓ All required tables exist: {', '.join(required_tables)}")
    return True


def test_indexes():
    """Test that required indexes exist."""
    print("\nChecking indexes...")
    inspector = inspect(engine)

    # Check conversation table indexes
    conversation_indexes = inspector.get_indexes("conversation")
    conversation_index_names = {idx['name'] for idx in conversation_indexes}

    required_conversation_indexes = [
        "ix_conversation_user_id",
        "ix_conversation_created_at",
        "ix_conversation_updated_at",
    ]

    missing_conv_indexes = [
        idx for idx in required_conversation_indexes
        if idx not in conversation_index_names
    ]

    if missing_conv_indexes:
        print(f"✗ Missing conversation indexes: {', '.join(missing_conv_indexes)}")
        print(f"  Existing indexes: {', '.join(conversation_index_names)}")
    else:
        print(f"✓ All conversation indexes exist")

    # Check message table indexes
    message_indexes = inspector.get_indexes("message")
    message_index_names = {idx['name'] for idx in message_indexes}

    required_message_indexes = [
        "ix_message_conversation_id",
        "ix_message_user_id",
        "ix_message_created_at",
    ]

    missing_msg_indexes = [
        idx for idx in required_message_indexes
        if idx not in message_index_names
    ]

    if missing_msg_indexes:
        print(f"✗ Missing message indexes: {', '.join(missing_msg_indexes)}")
        print(f"  Existing indexes: {', '.join(message_index_names)}")
    else:
        print(f"✓ All message indexes exist")

    return len(missing_conv_indexes) == 0 and len(missing_msg_indexes) == 0


def test_foreign_keys():
    """Test that foreign keys are properly set up."""
    print("\nChecking foreign keys...")
    inspector = inspect(engine)

    # Check conversation foreign keys
    conversation_fks = inspector.get_foreign_keys("conversation")
    conv_fk_refs = {fk['referred_table'] for fk in conversation_fks}

    if "user" not in conv_fk_refs:
        print(f"✗ Missing conversation -> user foreign key")
        return False

    print(f"✓ Conversation foreign keys correct")

    # Check message foreign keys
    message_fks = inspector.get_foreign_keys("message")
    msg_fk_refs = {fk['referred_table'] for fk in message_fks}

    if "conversation" not in msg_fk_refs or "user" not in msg_fk_refs:
        print(f"✗ Missing message foreign keys")
        print(f"  Referenced tables: {', '.join(msg_fk_refs)}")
        return False

    print(f"✓ Message foreign keys correct")

    # Check for CASCADE delete on message.conversation_id
    conv_fk = [fk for fk in message_fks if fk['referred_table'] == 'conversation'][0]
    if conv_fk.get('options', {}).get('ondelete') != 'CASCADE':
        print(f"⚠ Warning: message.conversation_id may not have CASCADE delete")
    else:
        print(f"✓ CASCADE delete configured on message.conversation_id")

    return True


def test_crud_operations():
    """Test basic CRUD operations."""
    print("\nTesting CRUD operations...")

    try:
        # Note: This assumes a user already exists in the database
        # In a real test, you'd create a test user first
        test_user_id = uuid.uuid4()

        with get_session() as session:
            # Create a test user (simplified - in reality this would go through auth)
            # For this test, we'll just test conversations and messages
            # assuming a user exists or we skip user creation

            # Create conversation
            print("  Creating conversation...")
            conversation = Conversation(
                user_id=test_user_id,
                created_at=datetime.now(UTC),
                updated_at=datetime.now(UTC)
            )
            session.add(conversation)
            session.commit()
            session.refresh(conversation)
            print(f"  ✓ Conversation created with ID: {conversation.id}")

            # Create messages
            print("  Creating messages...")
            user_message = Message(
                conversation_id=conversation.id,
                user_id=test_user_id,
                role=MessageRole.USER,
                content="Hello, AI!",
                created_at=datetime.now(UTC)
            )
            session.add(user_message)

            assistant_message = Message(
                conversation_id=conversation.id,
                user_id=test_user_id,
                role=MessageRole.ASSISTANT,
                content="Hello! How can I help you?",
                created_at=datetime.now(UTC)
            )
            session.add(assistant_message)
            session.commit()
            print(f"  ✓ Messages created")

            # Read conversation with messages
            print("  Reading conversation...")
            from sqlmodel import select
            statement = select(Conversation).where(Conversation.id == conversation.id)
            result = session.exec(statement).first()

            if result and result.id == conversation.id:
                print(f"  ✓ Conversation read successfully")
            else:
                print(f"  ✗ Failed to read conversation")
                return False

            # Read messages
            print("  Reading messages...")
            statement = select(Message).where(Message.conversation_id == conversation.id)
            messages = session.exec(statement).all()

            if len(messages) == 2:
                print(f"  ✓ Messages read successfully ({len(messages)} messages)")
            else:
                print(f"  ✗ Expected 2 messages, got {len(messages)}")
                return False

            # Update conversation
            print("  Updating conversation...")
            conversation.updated_at = datetime.now(UTC)
            session.add(conversation)
            session.commit()
            print(f"  ✓ Conversation updated")

            # Delete (cleanup)
            print("  Cleaning up test data...")
            session.delete(conversation)  # Should cascade delete messages
            session.commit()
            print(f"  ✓ Test data cleaned up")

        print("✓ All CRUD operations successful")
        return True

    except Exception as e:
        print(f"✗ CRUD operation failed: {e}")
        import traceback
        traceback.print_exc()
        return False


def test_constraints():
    """Test database constraints."""
    print("\nTesting constraints...")

    try:
        test_user_id = uuid.uuid4()

        with get_session() as session:
            # Create a test conversation
            conversation = Conversation(
                user_id=test_user_id,
                created_at=datetime.now(UTC),
                updated_at=datetime.now(UTC)
            )
            session.add(conversation)
            session.commit()
            session.refresh(conversation)

            # Test invalid role (should fail)
            print("  Testing role constraint...")
            try:
                invalid_message = Message(
                    conversation_id=conversation.id,
                    user_id=test_user_id,
                    role="invalid_role",  # This should fail
                    content="Test",
                    created_at=datetime.now(UTC)
                )
                session.add(invalid_message)
                session.commit()
                print("  ✗ Role constraint not enforced (this is a problem!)")
                session.rollback()
                return False
            except Exception:
                session.rollback()
                print("  ✓ Role constraint enforced correctly")

            # Clean up
            session.delete(conversation)
            session.commit()

        print("✓ All constraints working correctly")
        return True

    except Exception as e:
        print(f"✗ Constraint test failed: {e}")
        import traceback
        traceback.print_exc()
        return False


def main():
    """Run all tests."""
    print("=" * 60)
    print("Database Migration Test Suite")
    print("=" * 60)

    tests = [
        ("Database Connection", test_connection),
        ("Table Existence", test_tables_exist),
        ("Indexes", test_indexes),
        ("Foreign Keys", test_foreign_keys),
        ("CRUD Operations", test_crud_operations),
        ("Constraints", test_constraints),
    ]

    results = []
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"\n✗ {test_name} test crashed: {e}")
            import traceback
            traceback.print_exc()
            results.append((test_name, False))

    # Print summary
    print("\n" + "=" * 60)
    print("Test Summary")
    print("=" * 60)

    passed = sum(1 for _, result in results if result)
    total = len(results)

    for test_name, result in results:
        status = "✓ PASS" if result else "✗ FAIL"
        print(f"{status}: {test_name}")

    print("=" * 60)
    print(f"Results: {passed}/{total} tests passed")
    print("=" * 60)

    return 0 if passed == total else 1


if __name__ == "__main__":
    sys.exit(main())
