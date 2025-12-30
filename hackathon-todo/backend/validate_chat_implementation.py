#!/usr/bin/env python3
"""
Validation script for chat implementation.
Checks that all modules can be imported without errors.
"""

import sys

def validate_imports():
    """Validate that all chat-related modules can be imported."""
    errors = []

    try:
        print("Checking schemas/chat.py...")
        from schemas.chat import (
            ChatMessageRequest,
            ChatMessageResponse,
            MessageResponse,
            ConversationSummary,
            ConversationDetail,
            ConversationsListResponse,
            MessageListResponse
        )
        print("✓ schemas/chat.py imports successfully")
    except Exception as e:
        errors.append(f"✗ schemas/chat.py: {e}")

    try:
        print("\nChecking agent.py...")
        from agent import ChatAgent, get_agent
        print("✓ agent.py imports successfully")
    except Exception as e:
        errors.append(f"✗ agent.py: {e}")

    try:
        print("\nChecking services/conversation_service.py...")
        from services.conversation_service import ConversationService
        print("✓ services/conversation_service.py imports successfully")
    except Exception as e:
        errors.append(f"✗ services/conversation_service.py: {e}")

    try:
        print("\nChecking routes/chat.py...")
        from routes.chat import router
        print("✓ routes/chat.py imports successfully")
    except Exception as e:
        errors.append(f"✗ routes/chat.py: {e}")

    try:
        print("\nChecking routes/__init__.py...")
        from routes import router
        print("✓ routes/__init__.py imports successfully")
    except Exception as e:
        errors.append(f"✗ routes/__init__.py: {e}")

    if errors:
        print("\n" + "="*60)
        print("ERRORS FOUND:")
        print("="*60)
        for error in errors:
            print(error)
        return False
    else:
        print("\n" + "="*60)
        print("✓ ALL IMPORTS VALIDATED SUCCESSFULLY")
        print("="*60)
        return True

if __name__ == "__main__":
    success = validate_imports()
    sys.exit(0 if success else 1)
