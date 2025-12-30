# Hackathon II: Todo Web Application

This is a full-stack todo application built as part of the Hackathon II challenge, implementing spec-driven development with Claude Code and Spec-Kit Plus.

## Project Structure

```
hackathon-todo/
├── .spec-kit/                    # Spec-Kit configuration
│   └── config.yaml
├── specs/                        # Spec-Kit managed specifications
│   ├── overview.md               # Project overview
│   ├── architecture.md           # System architecture
│   ├── features/                 # Feature specifications
│   │   ├── task-crud.md
│   │   └── authentication.md
│   ├── api/                      # API specifications
│   │   └── rest-endpoints.md
│   ├── database/                 # Database specifications
│   │   └── schema.md
│   └── ui/                       # UI specifications
│       ├── components.md
│       └── pages.md
├── frontend/                     # Next.js application
│   └── CLAUDE.md
├── backend/                      # FastAPI application
│   └── CLAUDE.md
├── CLAUDE.md                     # Root Claude Code instructions
├── docker-compose.yml
└── README.md
```

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Python FastAPI
- **Database**: SQLModel with Neon Serverless PostgreSQL
- **Authentication**: Better Auth with JWT tokens
- **AI Integration**: OpenAI Agents SDK with MCP (Model Context Protocol)
- **Spec-Driven**: GitHub Spec-Kit for specification management

## Features

- [x] Task CRUD operations (Create, Read, Update, Delete)
- [x] User authentication and authorization
- [x] Task filtering and sorting
- [x] Responsive UI design
- [x] AI Chatbot for natural language task management
- [x] Conversation history persistence
- [x] Seamless switching between traditional UI and chat interface

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- Python (v3.9 or higher)
- uv
- OpenAI API Key (required for AI chatbot functionality)

### Environment Setup

1. **Copy environment files**:
   ```bash
   # Backend
   cd backend
   cp .env.example .env

   # Frontend
   cd ../frontend
   cp .env.example .env.local
   ```

2. **Configure environment variables**:

   **Backend (.env)**:
   ```
   # Database (get from Neon)
   DATABASE_URL=your_neon_db_connection_string

   # Authentication
   BETTER_AUTH_SECRET=your_auth_secret
   SECRET_KEY=your_jwt_secret_key

   # AI Integration (Required for chatbot)
   OPENAI_API_KEY=your_openai_api_key_here
   ```

   **Frontend (.env.local)**:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:8000
   NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:4000
   ```

### Running the Application

**Option 1: Separate terminals (recommended)**

Terminal 1 - Start Backend:
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Terminal 2 - Start Frontend:
```bash
cd frontend
npm install
npm run dev
```

**Option 2: Using Docker Compose**
```bash
docker-compose up
```

### Setting up OpenAI API Key

1. **Get your OpenAI API key**:
   - Visit [OpenAI Platform](https://platform.openai.com/)
   - Create an account or log in
   - Navigate to "API Keys" in the dashboard
   - Create a new secret key

2. **Add to environment**:
   - Place the API key in `backend/.env` file as `OPENAI_API_KEY=your_actual_key_here`

3. **Required permissions**:
   - The API key needs access to GPT-4 or GPT-3.5-Turbo models
   - No special permissions required beyond standard API access

### Verification Steps

1. Start both backend and frontend services
2. Visit `http://localhost:3000` in your browser
3. Register a new account or log in
4. Navigate to the "Chat" section in the sidebar
5. Try sending a message like "Add a task: Buy groceries"
6. The AI assistant should respond and create the task

### Using Claude Code with Specifications

This project uses spec-driven development. To implement features:

1. Review the relevant specification: `@specs/features/task-crud.md`
2. Ask Claude Code to implement: "Implement @specs/features/task-crud.md"
3. Claude Code will read the spec and implement according to specifications

## API Endpoints

All API endpoints require JWT authentication:

### Task Management
- `GET /api/{user_id}/tasks` - Get all tasks for a user
- `POST /api/{user_id}/tasks` - Create a new task
- `GET /api/{user_id}/tasks/{id}` - Get a specific task
- `PUT /api/{user_id}/tasks/{id}` - Update a task
- `DELETE /api/{user_id}/tasks/{id}` - Delete a task
- `PATCH /api/{user_id}/tasks/{id}/complete` - Toggle task completion

### AI Chatbot
- `POST /api/chat` - Send a chat message and receive AI response
- `GET /api/conversations` - Get all user conversations
- `GET /api/conversations/{id}` - Get a specific conversation with messages
- `GET /api/conversations/{id}/messages` - Get messages for a conversation
- `DELETE /api/conversations/{id}` - Delete a conversation

## Authentication Flow

1. User signs up/signs in via Better Auth on the frontend
2. Better Auth issues JWT tokens
3. Frontend includes JWT in API request headers
4. Backend verifies JWT and extracts user ID
5. Backend filters data based on authenticated user ID

## Development Workflow

1. **Specification First**: Always read relevant specs before implementing
2. **Reference Specs**: Use `@specs/features/[feature].md` format
3. **Implement Backend**: Follow `@backend/CLAUDE.md` guidelines
4. **Implement Frontend**: Follow `@frontend/CLAUDE.md` guidelines
5. **Test and Iterate**: Validate against specifications

## Environment Variables

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:4000
```

### Backend (.env)
```
# Database
DATABASE_URL=your_neon_db_connection_string

# Authentication
BETTER_AUTH_SECRET=your_auth_secret
SECRET_KEY=your_jwt_secret_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# AI Integration (Required for chatbot)
OPENAI_API_KEY=your_openai_api_key
```

## AI Chatbot Feature

The application includes an intelligent AI chatbot that allows users to manage their tasks using natural language. The chatbot leverages the OpenAI Agents SDK and MCP (Model Context Protocol) to understand user intent and execute task operations.

### Key Features
- Natural language task management (e.g., "add buy groceries to my list")
- Conversation history persistence across sessions
- Seamless switching between chat and traditional UI
- All task operations synchronized in real-time
- MCP server integration for standardized tool access

### Usage
1. Navigate to the chat interface in the application
2. Type natural language commands to manage tasks
3. View conversation history in the sidebar
4. Switch between chat and traditional task views as needed

### MCP Server
The application includes a Model Context Protocol (MCP) server that exposes task management operations as standardized tools. The MCP server is located in `backend/mcp_server/` and can be started with:

```bash
cd backend
python run_mcp_server.py
```

For detailed usage instructions, see [CHATBOT_GUIDE.md](./CHATBOT_GUIDE.md) and [MCP_IMPLEMENTATION.md](./backend/MCP_IMPLEMENTATION.md)

## Commands

- Frontend: `cd frontend && npm run dev`
- Backend: `cd backend && uvicorn main:app --reload`
- Both: `docker-compose up`

## Contributing

This project uses Claude Code and Spec-Kit Plus for spec-driven development. All features should be implemented according to the specifications in the `/specs` directory.