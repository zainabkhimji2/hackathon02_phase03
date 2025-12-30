"""
Quick test script to verify OpenAI API connectivity
"""
import os
import asyncio
from dotenv import load_dotenv
from openai import AsyncOpenAI

load_dotenv()

async def test_openai():
    """Test OpenAI API connection"""
    api_key = os.getenv("OPENAI_API_KEY")
    model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

    print(f"Testing OpenAI API...")
    print(f"API Key: {api_key[:20]}..." if api_key else "No API key found!")
    print(f"Model: {model}")
    print("-" * 80)

    if not api_key:
        print("❌ ERROR: OPENAI_API_KEY not found in .env file")
        return False

    try:
        client = AsyncOpenAI(api_key=api_key)

        # Simple test call
        response = await client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a helpful assistant."},
                {"role": "user", "content": "Say 'Hello!'"}
            ],
            max_tokens=10,
            temperature=0.7
        )

        result = response.choices[0].message.content
        print(f"✅ SUCCESS! API Response: {result}")
        print(f"✅ Model used: {response.model}")
        print(f"✅ Tokens used: {response.usage.total_tokens}")
        return True

    except Exception as e:
        print(f"❌ ERROR: {type(e).__name__}")
        print(f"❌ Message: {str(e)}")
        import traceback
        print(f"\nFull traceback:")
        print(traceback.format_exc())
        return False

if __name__ == "__main__":
    success = asyncio.run(test_openai())
    exit(0 if success else 1)
