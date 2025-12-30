"""
Comprehensive tests for chat API endpoints.

Tests cover:
- Successful chat message sending
- Conversation creation and retrieval
- Message persistence
- User data isolation
- JWT authentication validation
- Error cases (invalid input, missing auth, etc.)
"""

import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch, AsyncMock
from datetime import datetime, UTC
from uuid import uuid4

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from main import app
from database.connection import engine
from models import SQLModel, User, Conversation, Message, MessageRole
from sqlmodel import Session, select


# Fixtures for test data
@pytest.fixture
def test_user_credentials():
    """Provide test user credentials for registration and login."""
    return {
        "email": "chattest@example.com",
        "username": "chattestuser",
        "password": "testpassword123"
    }


@pytest.fixture
def authenticated_client(client: TestClient, test_user_credentials: dict):
    """
    Create an authenticated test client with a valid JWT token.

    Returns:
        tuple: (TestClient, token, user_data)
    """
    # Register user
    register_response = client.post(
        "/api/v1/auth/register",
        json=test_user_credentials
    )
    assert register_response.status_code == 200
    user_data = register_response.json()

    # Login to get token
    login_response = client.post(
        "/api/v1/auth/login",
        data={
            "username": test_user_credentials["email"],
            "password": test_user_credentials["password"]
        }
    )
    assert login_response.status_code == 200
    token = login_response.json()["access_token"]

    return client, token, user_data


class TestChatMessageSending:
    """Tests for sending chat messages and receiving AI responses."""

    @patch('agent.ChatAgent.process_message')
    def test_send_chat_message_success(self, mock_process_message, authenticated_client):
        """Test successful chat message sending with AI response."""
        client, token, user_data = authenticated_client

        # Mock AI response
        mock_process_message.return_value = AsyncMock(
            return_value="I've added 'Buy groceries' to your task list."
        )()

        # Send chat message
        response = client.post(
            "/api/v1/chat",
            json={
                "message": "Add a task to buy groceries"
            },
            headers={"Authorization": f"Bearer {token}"}
        )

        assert response.status_code == 200
        data = response.json()

        # Verify response structure
        assert "message" in data
        assert "conversation_id" in data
        assert data["message"]["sender"] == "assistant"
        assert data["message"]["content"] is not None
        assert data["conversation_id"] is not None

    def test_send_chat_message_creates_conversation(self, authenticated_client):
        """Test that sending a message without conversation_id creates a new conversation."""
        client, token, user_data = authenticated_client

        # Send chat message without conversation_id
        response = client.post(
            "/api/v1/chat",
            json={
                "message": "Hello, AI assistant!"
            },
            headers={"Authorization": f"Bearer {token}"}
        )

        assert response.status_code == 200
        data = response.json()

        # Verify a conversation was created
        conversation_id = data["conversation_id"]
        assert conversation_id is not None

        # Verify we can retrieve the conversation
        conv_response = client.get(
            f"/api/v1/conversations/{conversation_id}",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert conv_response.status_code == 200

    def test_send_chat_message_continues_conversation(self, authenticated_client):
        """Test that sending a message with conversation_id continues the conversation."""
        client, token, user_data = authenticated_client

        # Send first message to create conversation
        first_response = client.post(
            "/api/v1/chat",
            json={
                "message": "First message"
            },
            headers={"Authorization": f"Bearer {token}"}
        )
        conversation_id = first_response.json()["conversation_id"]

        # Send second message to the same conversation
        second_response = client.post(
            "/api/v1/chat",
            json={
                "message": "Second message",
                "conversation_id": conversation_id
            },
            headers={"Authorization": f"Bearer {token}"}
        )

        assert second_response.status_code == 200
        data = second_response.json()

        # Verify it's the same conversation
        assert data["conversation_id"] == conversation_id

        # Verify conversation has both messages
        conv_response = client.get(
            f"/api/v1/conversations/{conversation_id}",
            headers={"Authorization": f"Bearer {token}"}
        )
        messages = conv_response.json()["messages"]

        # Should have 4 messages: 2 user + 2 assistant
        assert len(messages) >= 4

    def test_send_chat_message_invalid_conversation_id(self, authenticated_client):
        """Test sending message with non-existent conversation_id returns 404."""
        client, token, user_data = authenticated_client

        response = client.post(
            "/api/v1/chat",
            json={
                "message": "Test message",
                "conversation_id": "99999"
            },
            headers={"Authorization": f"Bearer {token}"}
        )

        assert response.status_code == 404
        assert "not found" in response.json()["detail"].lower()

    def test_send_chat_message_invalid_format(self, authenticated_client):
        """Test sending message with invalid conversation_id format returns 400."""
        client, token, user_data = authenticated_client

        response = client.post(
            "/api/v1/chat",
            json={
                "message": "Test message",
                "conversation_id": "invalid-format"
            },
            headers={"Authorization": f"Bearer {token}"}
        )

        assert response.status_code == 400
        assert "invalid" in response.json()["detail"].lower()


class TestMessagePersistence:
    """Tests for message persistence to database."""

    def test_user_message_persisted(self, authenticated_client):
        """Test that user messages are correctly saved to database."""
        client, token, user_data = authenticated_client

        user_message = "This is a test message that should be persisted"

        # Send message
        response = client.post(
            "/api/v1/chat",
            json={"message": user_message},
            headers={"Authorization": f"Bearer {token}"}
        )

        conversation_id = response.json()["conversation_id"]

        # Retrieve conversation messages
        messages_response = client.get(
            f"/api/v1/conversations/{conversation_id}/messages",
            headers={"Authorization": f"Bearer {token}"}
        )

        messages = messages_response.json()["messages"]

        # Verify user message is in database
        user_messages = [m for m in messages if m["sender"] == "user"]
        assert len(user_messages) >= 1
        assert any(m["content"] == user_message for m in user_messages)

    def test_ai_message_persisted(self, authenticated_client):
        """Test that AI responses are correctly saved to database."""
        client, token, user_data = authenticated_client

        # Send message
        response = client.post(
            "/api/v1/chat",
            json={"message": "Test message"},
            headers={"Authorization": f"Bearer {token}"}
        )

        conversation_id = response.json()["conversation_id"]
        ai_content = response.json()["message"]["content"]

        # Retrieve conversation messages
        messages_response = client.get(
            f"/api/v1/conversations/{conversation_id}/messages",
            headers={"Authorization": f"Bearer {token}"}
        )

        messages = messages_response.json()["messages"]

        # Verify AI message is in database
        ai_messages = [m for m in messages if m["sender"] == "assistant"]
        assert len(ai_messages) >= 1
        assert any(m["content"] == ai_content for m in ai_messages)

    def test_message_order_preserved(self, authenticated_client):
        """Test that messages are retrieved in chronological order."""
        client, token, user_data = authenticated_client

        # Send multiple messages
        messages_to_send = ["First", "Second", "Third"]
        conversation_id = None

        for msg in messages_to_send:
            response = client.post(
                "/api/v1/chat",
                json={
                    "message": msg,
                    "conversation_id": conversation_id
                },
                headers={"Authorization": f"Bearer {token}"}
            )
            if conversation_id is None:
                conversation_id = response.json()["conversation_id"]

        # Retrieve messages
        messages_response = client.get(
            f"/api/v1/conversations/{conversation_id}/messages",
            headers={"Authorization": f"Bearer {token}"}
        )

        messages = messages_response.json()["messages"]
        user_messages = [m for m in messages if m["sender"] == "user"]

        # Verify order
        assert len(user_messages) == 3
        assert user_messages[0]["content"] == "First"
        assert user_messages[1]["content"] == "Second"
        assert user_messages[2]["content"] == "Third"


class TestUserDataIsolation:
    """Tests for user data isolation in chat functionality."""

    def test_user_cannot_access_other_user_conversation(self, client: TestClient):
        """Test that users cannot access conversations they don't own."""
        # Create first user
        user1_creds = {
            "email": "user1@example.com",
            "username": "user1",
            "password": "password123"
        }
        client.post("/api/v1/auth/register", json=user1_creds)
        user1_login = client.post(
            "/api/v1/auth/login",
            data={"username": user1_creds["email"], "password": user1_creds["password"]}
        )
        user1_token = user1_login.json()["access_token"]

        # User 1 creates a conversation
        conv_response = client.post(
            "/api/v1/chat",
            json={"message": "User 1's message"},
            headers={"Authorization": f"Bearer {user1_token}"}
        )
        conversation_id = conv_response.json()["conversation_id"]

        # Create second user
        user2_creds = {
            "email": "user2@example.com",
            "username": "user2",
            "password": "password123"
        }
        client.post("/api/v1/auth/register", json=user2_creds)
        user2_login = client.post(
            "/api/v1/auth/login",
            data={"username": user2_creds["email"], "password": user2_creds["password"]}
        )
        user2_token = user2_login.json()["access_token"]

        # User 2 tries to access User 1's conversation
        response = client.get(
            f"/api/v1/conversations/{conversation_id}",
            headers={"Authorization": f"Bearer {user2_token}"}
        )

        assert response.status_code == 404
        assert "not found" in response.json()["detail"].lower()

    def test_user_cannot_send_message_to_other_user_conversation(self, client: TestClient):
        """Test that users cannot send messages to conversations they don't own."""
        # Create first user and conversation
        user1_creds = {
            "email": "user1b@example.com",
            "username": "user1b",
            "password": "password123"
        }
        client.post("/api/v1/auth/register", json=user1_creds)
        user1_login = client.post(
            "/api/v1/auth/login",
            data={"username": user1_creds["email"], "password": user1_creds["password"]}
        )
        user1_token = user1_login.json()["access_token"]

        conv_response = client.post(
            "/api/v1/chat",
            json={"message": "User 1's message"},
            headers={"Authorization": f"Bearer {user1_token}"}
        )
        conversation_id = conv_response.json()["conversation_id"]

        # Create second user
        user2_creds = {
            "email": "user2b@example.com",
            "username": "user2b",
            "password": "password123"
        }
        client.post("/api/v1/auth/register", json=user2_creds)
        user2_login = client.post(
            "/api/v1/auth/login",
            data={"username": user2_creds["email"], "password": user2_creds["password"]}
        )
        user2_token = user2_login.json()["access_token"]

        # User 2 tries to send message to User 1's conversation
        response = client.post(
            "/api/v1/chat",
            json={
                "message": "User 2 trying to infiltrate",
                "conversation_id": conversation_id
            },
            headers={"Authorization": f"Bearer {user2_token}"}
        )

        assert response.status_code == 404

    def test_list_conversations_only_shows_user_conversations(self, client: TestClient):
        """Test that listing conversations only shows conversations owned by the user."""
        # Create two users with conversations
        user1_creds = {
            "email": "user1c@example.com",
            "username": "user1c",
            "password": "password123"
        }
        client.post("/api/v1/auth/register", json=user1_creds)
        user1_login = client.post(
            "/api/v1/auth/login",
            data={"username": user1_creds["email"], "password": user1_creds["password"]}
        )
        user1_token = user1_login.json()["access_token"]

        # User 1 creates conversations
        client.post(
            "/api/v1/chat",
            json={"message": "User 1 message 1"},
            headers={"Authorization": f"Bearer {user1_token}"}
        )
        client.post(
            "/api/v1/chat",
            json={"message": "User 1 message 2"},
            headers={"Authorization": f"Bearer {user1_token}"}
        )

        # Create second user with conversation
        user2_creds = {
            "email": "user2c@example.com",
            "username": "user2c",
            "password": "password123"
        }
        client.post("/api/v1/auth/register", json=user2_creds)
        user2_login = client.post(
            "/api/v1/auth/login",
            data={"username": user2_creds["email"], "password": user2_creds["password"]}
        )
        user2_token = user2_login.json()["access_token"]

        client.post(
            "/api/v1/chat",
            json={"message": "User 2 message"},
            headers={"Authorization": f"Bearer {user2_token}"}
        )

        # User 1 lists conversations
        user1_convs = client.get(
            "/api/v1/conversations",
            headers={"Authorization": f"Bearer {user1_token}"}
        )

        # User 2 lists conversations
        user2_convs = client.get(
            "/api/v1/conversations",
            headers={"Authorization": f"Bearer {user2_token}"}
        )

        # Verify isolation
        assert user1_convs.json()["total"] == 2
        assert user2_convs.json()["total"] == 1


class TestJWTAuthentication:
    """Tests for JWT authentication validation."""

    def test_send_message_without_auth_returns_401(self, client: TestClient):
        """Test that sending message without authentication returns 401."""
        response = client.post(
            "/api/v1/chat",
            json={"message": "Test message"}
        )

        assert response.status_code == 401

    def test_get_conversations_without_auth_returns_401(self, client: TestClient):
        """Test that getting conversations without authentication returns 401."""
        response = client.get("/api/v1/conversations")

        assert response.status_code == 401

    def test_get_conversation_without_auth_returns_401(self, client: TestClient):
        """Test that getting a specific conversation without authentication returns 401."""
        response = client.get("/api/v1/conversations/1")

        assert response.status_code == 401

    def test_invalid_token_returns_401(self, client: TestClient):
        """Test that invalid JWT token returns 401."""
        response = client.post(
            "/api/v1/chat",
            json={"message": "Test message"},
            headers={"Authorization": "Bearer invalid-token-here"}
        )

        assert response.status_code == 401


class TestErrorCases:
    """Tests for various error conditions."""

    def test_empty_message_returns_422(self, authenticated_client):
        """Test that empty message returns 422 validation error."""
        client, token, user_data = authenticated_client

        response = client.post(
            "/api/v1/chat",
            json={"message": ""},
            headers={"Authorization": f"Bearer {token}"}
        )

        assert response.status_code == 422

    def test_message_too_long_returns_422(self, authenticated_client):
        """Test that message exceeding max length returns 422."""
        client, token, user_data = authenticated_client

        # Create message longer than 10000 characters
        long_message = "a" * 10001

        response = client.post(
            "/api/v1/chat",
            json={"message": long_message},
            headers={"Authorization": f"Bearer {token}"}
        )

        assert response.status_code == 422

    def test_missing_message_field_returns_422(self, authenticated_client):
        """Test that missing message field returns 422."""
        client, token, user_data = authenticated_client

        response = client.post(
            "/api/v1/chat",
            json={},
            headers={"Authorization": f"Bearer {token}"}
        )

        assert response.status_code == 422

    @patch('agent.ChatAgent.process_message')
    def test_ai_service_unavailable_returns_graceful_response(
        self,
        mock_process_message,
        authenticated_client
    ):
        """Test that AI service failure returns user-friendly error message."""
        client, token, user_data = authenticated_client

        # Mock AI service failure
        mock_process_message.side_effect = Exception("OpenAI API connection failed")

        response = client.post(
            "/api/v1/chat",
            json={"message": "Test message"},
            headers={"Authorization": f"Bearer {token}"}
        )

        # Should still return 200 with graceful error message
        assert response.status_code == 200
        data = response.json()

        # Verify graceful error message
        assert "unavailable" in data["message"]["content"].lower() or \
               "trouble" in data["message"]["content"].lower()

    def test_delete_nonexistent_conversation_returns_404(self, authenticated_client):
        """Test that deleting non-existent conversation returns 404."""
        client, token, user_data = authenticated_client

        response = client.delete(
            "/api/v1/conversations/99999",
            headers={"Authorization": f"Bearer {token}"}
        )

        assert response.status_code == 404


class TestConversationManagement:
    """Tests for conversation retrieval and management."""

    def test_get_all_conversations(self, authenticated_client):
        """Test retrieving all conversations for a user."""
        client, token, user_data = authenticated_client

        # Create multiple conversations
        for i in range(3):
            client.post(
                "/api/v1/chat",
                json={"message": f"Message {i}"},
                headers={"Authorization": f"Bearer {token}"}
            )

        # Get all conversations
        response = client.get(
            "/api/v1/conversations",
            headers={"Authorization": f"Bearer {token}"}
        )

        assert response.status_code == 200
        data = response.json()

        assert "conversations" in data
        assert data["total"] == 3
        assert len(data["conversations"]) == 3

    def test_get_conversation_with_messages(self, authenticated_client):
        """Test retrieving a specific conversation with all messages."""
        client, token, user_data = authenticated_client

        # Create conversation with multiple messages
        conversation_id = None
        for i in range(3):
            response = client.post(
                "/api/v1/chat",
                json={
                    "message": f"Message {i}",
                    "conversation_id": conversation_id
                },
                headers={"Authorization": f"Bearer {token}"}
            )
            if conversation_id is None:
                conversation_id = response.json()["conversation_id"]

        # Get conversation
        response = client.get(
            f"/api/v1/conversations/{conversation_id}",
            headers={"Authorization": f"Bearer {token}"}
        )

        assert response.status_code == 200
        data = response.json()

        assert data["id"] == conversation_id
        assert "messages" in data
        assert len(data["messages"]) == 6  # 3 user + 3 assistant messages

    def test_pagination_conversations(self, authenticated_client):
        """Test pagination for conversation listing."""
        client, token, user_data = authenticated_client

        # Create multiple conversations
        for i in range(5):
            client.post(
                "/api/v1/chat",
                json={"message": f"Message {i}"},
                headers={"Authorization": f"Bearer {token}"}
            )

        # Get first page
        response1 = client.get(
            "/api/v1/conversations?limit=2&offset=0",
            headers={"Authorization": f"Bearer {token}"}
        )

        # Get second page
        response2 = client.get(
            "/api/v1/conversations?limit=2&offset=2",
            headers={"Authorization": f"Bearer {token}"}
        )

        assert response1.status_code == 200
        assert response2.status_code == 200

        data1 = response1.json()
        data2 = response2.json()

        assert len(data1["conversations"]) == 2
        assert len(data2["conversations"]) == 2
        assert data1["total"] == 5
        assert data2["total"] == 5

        # Verify different conversations
        conv_ids_1 = {c["id"] for c in data1["conversations"]}
        conv_ids_2 = {c["id"] for c in data2["conversations"]}
        assert conv_ids_1.isdisjoint(conv_ids_2)

    def test_delete_conversation(self, authenticated_client):
        """Test deleting a conversation."""
        client, token, user_data = authenticated_client

        # Create conversation
        response = client.post(
            "/api/v1/chat",
            json={"message": "Test message"},
            headers={"Authorization": f"Bearer {token}"}
        )
        conversation_id = response.json()["conversation_id"]

        # Delete conversation
        delete_response = client.delete(
            f"/api/v1/conversations/{conversation_id}",
            headers={"Authorization": f"Bearer {token}"}
        )

        assert delete_response.status_code == 204

        # Verify conversation is deleted
        get_response = client.get(
            f"/api/v1/conversations/{conversation_id}",
            headers={"Authorization": f"Bearer {token}"}
        )

        assert get_response.status_code == 404
