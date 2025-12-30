"""
Test script to verify MCP server functionality with OpenAI agent.
This script tests the integration between the agent and MCP tools.
"""
import asyncio
import os
from uuid import UUID

from agent import get_agent
from mcp_server.connector import get_mcp_connector


async def test_mcp_integration():
    """Test the MCP integration."""
    print("Testing MCP Integration...")

    # Test the MCP connector directly
    print("\n1. Testing MCP Connector...")
    mcp_connector = get_mcp_connector()

    # Mock user ID for testing
    test_user_id = "123e4567-e89b-12d3-a456-426614174000"

    try:
        # Test add_task
        print("   Testing add_task...")
        result = await mcp_connector._execute_add_task({
            "title": "Test task",
            "description": "Test description",
            "priority": "medium"
        }, test_user_id)
        print(f"   Add task result: {result}")

        # Test list_tasks
        print("   Testing list_tasks...")
        result = await mcp_connector._execute_list_tasks({
            "status": "all",
            "limit": 10
        }, test_user_id)
        print(f"   List tasks result: {len(result)} tasks found")

        print("MCP connector tests completed successfully!")

    except Exception as e:
        print(f"MCP connector test failed: {e}")
        return False

    # Test the agent integration
    print("\n2. Testing Agent Integration...")
    try:
        agent = get_agent()
        print("   Agent initialized successfully")

        # Test processing a simple message (without actual tool execution)
        response = await agent.process_message(
            user_message="What can you help me with?",
            user_id=test_user_id
        )
        print(f"   Agent response: {response}")

        print("Agent integration test completed!")

    except Exception as e:
        print(f"Agent integration test failed: {e}")
        return False

    print("\nAll MCP integration tests passed!")
    return True


if __name__ == "__main__":
    success = asyncio.run(test_mcp_integration())
    if success:
        print("\n✓ MCP Server Integration Test: PASSED")
    else:
        print("\n✗ MCP Server Integration Test: FAILED")
        exit(1)