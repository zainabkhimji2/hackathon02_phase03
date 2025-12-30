"""
Standalone test script for ConversationService.
Run from backend directory: python test_conversation_service_standalone.py
"""

import sys
import os

# Add the parent directory to the path so we can import modules
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import uuid
from datetime import datetime, UTC
from sqlmodel import Session, create_engine

# Import models and service
from models import Conversation, Message, MessageRole, User, create_db_and_tables
from services.conversation_service import ConversationService


def run_tests():
    """Run all ConversationService tests"""
    print("="*60)
    print("ConversationService Test Suite")
    print("="*60)

    # Create an in-memory database for testing
    engine = create_engine("sqlite:///:memory:", echo=False)

    # Create all tables
    create_db_and_tables(engine)

    # Create a test session
    session = Session(engine)

    try:
        # Create test users
        user1_id = uuid.uuid4()
        user2_id = uuid.uuid4()

        user1 = User(
            id=user1_id,
            email="user1@test.com",
            username="user1",
            hashed_password="hashed_password_1",
            is_active=True,
            created_at=datetime.now(UTC),
            updated_at=datetime.now(UTC)
        )

        user2 = User(
            id=user2_id,
            email="user2@test.com",
            username="user2",
            hashed_password="hashed_password_2",
            is_active=True,
            created_at=datetime.now(UTC),
            updated_at=datetime.now(UTC)
        )

        session.add(user1)
        session.add(user2)
        session.commit()

        print("✓ Created test users")

        # Initialize the service
        service = ConversationService(session)

        # Test 1: Create conversation
        print("\nTest 1: Creating conversations...")
        conv1 = service.create_conversation(user1_id)
        conv2 = service.create_conversation(user1_id)
        conv3 = service.create_conversation(user2_id)

        assert conv1.user_id == user1_id
        assert conv2.user_id == user1_id
        assert conv3.user_id == user2_id
        print(f"  ✓ Created 3 conversations (2 for user1, 1 for user2)")

        # Test 2: Get conversation with user isolation
        print("\nTest 2: Getting conversations with user isolation...")
        retrieved_conv = service.get_conversation(conv1.id, user1_id)
        assert retrieved_conv is not None
        assert retrieved_conv.id == conv1.id
        print(f"  ✓ User1 can retrieve their own conversation (ID: {conv1.id})")

        # User2 should not be able to access user1's conversation
        unauthorized_conv = service.get_conversation(conv1.id, user2_id)
        assert unauthorized_conv is None
        print(f"  ✓ User2 cannot access User1's conversation (proper isolation)")

        # Test 3: List conversations
        print("\nTest 3: Listing conversations...")
        user1_conversations = service.list_conversations(user1_id)
        user2_conversations = service.list_conversations(user2_id)

        assert len(user1_conversations) == 2
        assert len(user2_conversations) == 1
        print(f"  ✓ User1 has {len(user1_conversations)} conversations")
        print(f"  ✓ User2 has {len(user2_conversations)} conversation")

        # Test 4: Add messages to conversation
        print("\nTest 4: Adding messages to conversations...")
        msg1 = service.add_message(
            conv1.id,
            user1_id,
            MessageRole.USER,
            "Hello, can you help me with my tasks?"
        )

        msg2 = service.add_message(
            conv1.id,
            user1_id,
            MessageRole.ASSISTANT,
            "Of course! I can help you manage your tasks. What would you like to do?"
        )

        msg3 = service.add_message(
            conv1.id,
            user1_id,
            MessageRole.USER,
            "Show me my pending tasks"
        )

        assert msg1 is not None
        assert msg2 is not None
        assert msg3 is not None
        print(f"  ✓ Added 3 messages to conversation {conv1.id}")

        # Test 5: Get conversation messages
        print("\nTest 5: Retrieving conversation messages...")
        messages = service.get_conversation_messages(conv1.id, user1_id)

        assert len(messages) == 3
        assert messages[0].role == MessageRole.USER
        assert messages[1].role == MessageRole.ASSISTANT
        assert messages[2].role == MessageRole.USER
        print(f"  ✓ Retrieved {len(messages)} messages in correct order")

        # Test 6: User2 cannot add messages to user1's conversation
        print("\nTest 6: Testing message isolation...")
        unauthorized_msg = service.add_message(
            conv1.id,
            user2_id,
            MessageRole.USER,
            "This should not work"
        )
        assert unauthorized_msg is None
        print(f"  ✓ User2 cannot add messages to User1's conversation")

        # Test 7: Update conversation timestamp
        print("\nTest 7: Updating conversation timestamp...")
        original_updated_at = conv1.updated_at
        import time
        time.sleep(0.1)  # Small delay to ensure timestamp changes

        updated_conv = service.update_conversation(conv1.id, user1_id)
        assert updated_conv is not None
        assert updated_conv.updated_at > original_updated_at
        print(f"  ✓ Conversation timestamp updated successfully")

        # Test 8: Count operations
        print("\nTest 8: Testing count operations...")
        user1_conv_count = service.count_user_conversations(user1_id)
        user2_conv_count = service.count_user_conversations(user2_id)
        msg_count = service.count_conversation_messages(conv1.id, user1_id)

        assert user1_conv_count == 2
        assert user2_conv_count == 1
        assert msg_count == 3
        print(f"  ✓ User1: {user1_conv_count} conversations")
        print(f"  ✓ Conversation 1: {msg_count} messages")

        # Test 9: Get conversation with messages
        print("\nTest 9: Getting conversation with messages...")
        result = service.get_conversation_with_messages(conv1.id, user1_id)
        assert result is not None

        conversation, messages = result
        assert conversation.id == conv1.id
        assert len(messages) == 3
        print(f"  ✓ Retrieved conversation with {len(messages)} messages")

        # Test 10: Pagination
        print("\nTest 10: Testing pagination...")
        paginated_messages = service.get_conversation_messages(
            conv1.id,
            user1_id,
            limit=2,
            offset=1
        )
        assert len(paginated_messages) == 2
        assert paginated_messages[0].id == messages[1].id  # Second message
        print(f"  ✓ Pagination works correctly (limit=2, offset=1)")

        # Test 11: Delete conversation
        print("\nTest 11: Deleting conversation...")
        deleted = service.delete_conversation(conv2.id, user1_id)
        assert deleted is True

        remaining_conversations = service.list_conversations(user1_id)
        assert len(remaining_conversations) == 1
        print(f"  ✓ Deleted conversation successfully")
        print(f"  ✓ User1 now has {len(remaining_conversations)} conversation")

        # Test 12: Cannot delete other user's conversation
        print("\nTest 12: Testing delete isolation...")
        unauthorized_delete = service.delete_conversation(conv3.id, user1_id)
        assert unauthorized_delete is False
        print(f"  ✓ User1 cannot delete User2's conversation")

        # Test 13: Content validation
        print("\nTest 13: Testing content validation...")
        try:
            long_content = "x" * 10001  # Exceeds max length
            service.add_message(
                conv1.id,
                user1_id,
                MessageRole.USER,
                long_content
            )
            assert False, "Should have raised ValueError"
        except ValueError as e:
            assert "exceeds maximum length" in str(e)
            print(f"  ✓ Content validation works (rejected message > 10000 chars)")

        print("\n" + "="*60)
        print("ALL TESTS PASSED! ✓")
        print("="*60)
        return True

    except AssertionError as e:
        print(f"\n✗ Test assertion failed: {e}")
        import traceback
        traceback.print_exc()
        return False

    except Exception as e:
        print(f"\n✗ Test failed with error: {e}")
        import traceback
        traceback.print_exc()
        return False

    finally:
        session.close()


if __name__ == "__main__":
    success = run_tests()
    sys.exit(0 if success else 1)
