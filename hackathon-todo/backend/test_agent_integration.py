"""
Test script to verify the agent integration with the MCP connector.
This tests that the agent can use the MCP tools through the connector.
"""
import asyncio
import os
from uuid import UUID

from agent import get_agent


async def test_agent_integration():
    """Test the agent integration with MCP connector."""
    print("Testing Agent Integration with MCP Connector...")

    try:
        # Test agent initialization
        print("\n1. Testing Agent Initialization...")
        agent = get_agent()
        print("   ✓ Agent initialized successfully")

        # Mock user ID for testing
        test_user_id = "123e4567-e89b-12d3-a456-426614174000"

        # Test processing a simple message
        print("\n2. Testing Agent Message Processing...")
        response = await agent.process_message(
            user_message="Hello, what can you help me with?",
            user_id=test_user_id
        )
        print(f"   ✓ Agent response: {response}")

        # Test a task-related message
        print("\n3. Testing Task-Related Message Processing...")
        response = await agent.process_message(
            user_message="Add a task: Buy groceries",
            user_id=test_user_id
        )
        print(f"   ✓ Task response: {response}")

        print("\n✓ All agent integration tests passed!")
        return True

    except Exception as e:
        print(f"\n✗ Agent integration test failed: {e}")
        import traceback
        traceback.print_exc()
        return False


if __name__ == "__main__":
    success = asyncio.run(test_agent_integration())
    if success:
        print("\n✓ Agent Integration Test: PASSED")
    else:
        print("\n✗ Agent Integration Test: FAILED")
        exit(1)