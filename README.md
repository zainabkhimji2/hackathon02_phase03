# Todo App - Hackathon II

This is a monorepo implementation of the Todo application as part of Hackathon II. The application follows a spec-driven development approach using Claude Code and Spec-Kit Plus.

## Project Structure

```
hackathon-todo/
├── specs/                        # Specification files
│   ├── overview.md               # Project overview
│   ├── architecture.md           # System architecture
│   ├── features/                 # Feature specifications
│   │   ├── task-crud.md
│   │   ├── authentication.md
│   │   └── chatbot.md
│   ├── api/                      # API specifications
│   │   ├── rest-endpoints.md
│   │   └── mcp-tools.md
│   ├── database/                 # Database specifications
│   │   └── schema.md
│   └── ui/                       # UI specifications
│       ├── components.md
│       └── pages.md
├── frontend/                     # Next.js frontend application
│   ├── app/                      # Next.js 16 app router pages
│   ├── components/               # Reusable UI components
│   ├── lib/                      # Utilities and services
│   ├── styles/                   # Global styles
│   └── public/                   # Static assets
├── backend/                      # FastAPI backend application
│   ├── main.py                   # FastAPI app entry point
│   ├── models/                   # SQLModel database models
│   ├── routes/                   # API route handlers
│   ├── database/                 # Database connection and setup
│   └── schemas/                  # Pydantic schemas
├── docker-compose.yml            # Docker configuration for local development
└── README.md                     # This file
```

## Development Setup

### Prerequisites

- Node.js 18+
- Python 3.11+
- uv (Python package manager)
- Docker (optional, for containerized development)
- WSL 2 (if using Windows)

### Frontend Setup (WSL/Linux)

Execute these commands in your WSL terminal:

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env.local
```

4. Start the development server:
```bash
npm run dev
```

### Backend Setup (WSL/Linux)

Execute these commands in your WSL terminal:

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
uv pip install fastapi uvicorn sqlmodel python-multipart python-jose[cryptography] passlib[bcrypt] better-fastapi python-multipart
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Start the development server:
```bash
source .venv/bin/activate

uvicorn main:app --reload
```

## Commands

For WSL/Linux environments:

- Frontend: `cd frontend && npm run dev`
- Backend: `cd backend && uvicorn main:app --reload`
- Both: `docker-compose up`

To run in WSL terminal:
1. Open WSL terminal (Ubuntu or your preferred Linux distribution)
2. Navigate to your project directory
3. Execute the commands as shown above

## Features

- Task CRUD operations (Create, Read, Update, Delete)
- User authentication with Better Auth and JWT
- Beautiful UI with Aceernity components
- Responsive design for all device sizes
- API endpoints for all task operations
- Database integration with Neon PostgreSQL
- Spec-driven development approach

## Phases

This project follows the 5-phase "Evolution of Todo" approach:

- **Phase I**: In-Memory Python Console App
- **Phase II**: Full-Stack Web Application (Current)
- **Phase III**: AI-Powered Todo Chatbot
- **Phase IV**: Local Kubernetes Deployment
- **Phase V**: Advanced Cloud Deployment

Currently, we're implementing Phase II with a full-stack web application.