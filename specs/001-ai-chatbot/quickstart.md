# Quickstart: AI Chatbot Integration

## Prerequisites

- Python 3.11+ (for backend)
- Node.js 18+ (for frontend)
- OpenAI API key
- MCP SDK compatible environment
- Existing todo app dependencies installed

## Setup

### 1. Backend Setup

```bash
# Install new dependencies
pip install openai openai-agents-sdk # Placeholder - use actual package names
pip install mcp-sdk # Placeholder - use actual MCP SDK package

# Update existing dependencies
pip install -r requirements.txt
```

### 2. Frontend Setup

```bash
# Install OpenAI ChatKit
npm install @openai/chatkit # Placeholder - use actual package name

# Update existing dependencies
npm install
```

### 3. Environment Variables

Add to your `.env` file:

```env
OPENAI_API_KEY=your_openai_api_key_here
MCP_SERVER_URL=your_mcp_server_url_here
```

## Database Migrations

Run the following to create new tables:

```bash
# This will create conversations and messages tables
# while preserving existing users and tasks tables
alembic revision --autogenerate -m "add conversation and message tables"
alembic upgrade head
```

## Running the Application

### Backend

```bash
# Start the FastAPI server
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
# Start the Next.js development server
npm run dev
```

## Key Endpoints

- Chat endpoint: `POST /api/{user_id}/chat`
- Existing task endpoints remain unchanged

## Testing

### Basic Chat Functionality

```bash
curl -X POST http://localhost:8000/api/user123/chat \
  -H "Authorization: Bearer your_jwt_token" \
  -H "Content-Type: application/json" \
  -d '{"message": "Add buy groceries to my list"}'
```

### Expected Response

```json
{
  "conversation_id": 123,
  "response": "I've added 'buy groceries' to your task list.",
  "tool_calls": [
    {
      "name": "add_task",
      "arguments": {
        "user_id": "user123",
        "title": "buy groceries"
      }
    }
  ]
}
```

## Architecture Overview

1. User sends message to `/api/{user_id}/chat`
2. JWT token is validated using existing middleware
3. Conversation history is fetched from database
4. OpenAI Agent processes message with MCP tools
5. MCP tools call existing task CRUD operations
6. User message and AI response are saved to database
7. AI response is returned to client