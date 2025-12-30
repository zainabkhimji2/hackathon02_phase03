"""
Test the agent directly to see what's failing
"""
import os
import asyncio
from dotenv import load_dotenv

load_dotenv()

async def test_agent():
    """Test agent processing"""
    print("Testing MCPTaskAgent...")
    print("-" * 80)

    try:
        from agent import get_agent

        agent = get_agent()
        print("✅ Agent initialized successfully")
        print(f"✅ Model: {agent.model}")

        # Test a simple message
        test_user_id = "42e3a6bc-2707-401a-9055-65b09b22b2a5"  # Use a real user ID from your DB
        test_message = "Add buy groceries to my list"

        print(f"\n📝 Testing message: '{test_message}'")
        print(f"👤 User ID: {test_user_id}")
        print("-" * 80)

        response = await agent.process_message(
            user_message=test_message,
            conversation_history=[],
            user_id=test_user_id
        )

        print(f"\n✅ SUCCESS! Response:\n{response}")
        return True

    except Exception as e:
        print(f"\n❌ ERROR: {type(e).__name__}")
        print(f"❌ Message: {str(e)}")
        import traceback
        print(f"\nFull traceback:")
        print(traceback.format_exc())
        return False

if __name__ == "__main__":
    success = asyncio.run(test_agent())
    exit(0 if success else 1)
