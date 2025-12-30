# Implementation Plan: AI Chatbot Integration

**Branch**: `001-ai-chatbot` | **Date**: 2025-12-26 | **Spec**: [specs/001-ai-chatbot/spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-ai-chatbot/spec.md`

**Note**: This template is filled in by the `/sp.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Implement an AI chatbot interface that allows users to manage their tasks through natural language. The system will use OpenAI Agents SDK with MCP tools to process natural language commands and perform task operations via existing CRUD functions. The architecture maintains statelessness while persisting conversation history to the database, following the principle of maximum code reuse.

## Technical Context

**Language/Version**: Python 3.11 (backend), TypeScript 5.0+ (frontend)
**Primary Dependencies**: FastAPI, SQLModel, OpenAI Agents SDK, Official MCP SDK, Next.js 16+, Better Auth
**Storage**: Neon Serverless PostgreSQL
**Testing**: pytest (backend), Jest/React Testing Library (frontend)
**Target Platform**: Web application (Linux server + browser)
**Project Type**: web (frontend/backend structure)
**Performance Goals**: <3s response time for 90% of AI queries, same performance as direct API calls for MCP tools
**Constraints**: <500ms p95 for non-AI endpoints, JWT token validation for all endpoints, user data isolation
**Scale/Scope**: Multi-user support with proper authentication and authorization

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

1. **Full-Stack Architecture**: ✅ Confirmed - will maintain clean separation with Next.js frontend and FastAPI backend
2. **Spec-Driven Development**: ✅ Confirmed - following spec requirements from feature spec
3. **Test-First**: ✅ Confirmed - tests required for new API endpoints and MCP tools
4. **User Data Isolation**: ✅ Confirmed - all queries filtered by authenticated user's ID
5. **JWT-Based Authentication**: ✅ Confirmed - existing JWT validation reused for chat endpoint
6. **Database-First Design**: ✅ Confirmed - new models defined before implementation
7. **AI Chatbot Integration**: ✅ Confirmed - implementing as specified
8. **MCP Tool Integration & Reusability**: ✅ Confirmed - MCP tools reuse existing CRUD operations
9. **Conversation State Management**: ✅ Confirmed - stateless design with database persistence
10. **Natural Language Processing**: ✅ Confirmed - AI processes natural language to task operations

## Project Structure

### Documentation (this feature)

```text
specs/001-ai-chatbot/
├── plan.md              # This file (/sp.plan command output)
├── research.md          # Phase 0 output (/sp.plan command)
├── data-model.md        # Phase 1 output (/sp.plan command)
├── quickstart.md        # Phase 1 output (/sp.plan command)
├── contracts/           # Phase 1 output (/sp.plan command)
│   └── chat-api.yaml    # OpenAPI specification for chat endpoint
└── tasks.md             # Phase 2 output (/sp.tasks command - NOT created by /sp.plan)
```

### Source Code (repository root)

```text
backend/
├── main.py              # FastAPI app entry point
├── models.py            # SQLModel database models (with new Conversation/Message models)
├── routes/
│   ├── __init__.py
│   ├── auth.py
│   ├── tasks.py         # Existing task CRUD operations (reused by MCP tools)
│   └── chat.py          # New chat endpoint
├── mcp_server.py        # MCP server with task operation tools
├── agent.py             # OpenAI Agent integration
├── dependencies/
│   └── auth.py          # JWT validation dependencies
├── auth/
│   ├── jwt_handler.py
│   └── middleware.py
├── database/
│   ├── connection.py
│   └── session.py
├── services/            # Reusable business logic
│   ├── recurring_tasks.py
│   └── reminders.py
└── tests/
    ├── conftest.py
    ├── test_auth.py
    ├── test_tasks.py
    └── test_chat.py     # New tests for chat functionality

frontend/
├── package.json
├── next.config.js
├── tsconfig.json
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── chat/            # New chat route
│   │   └── page.tsx
│   ├── tasks/
│   │   └── page.tsx
│   └── profile/
│       └── page.tsx
├── components/
│   ├── Header.tsx
│   ├── Sidebar.tsx
│   ├── tasks/
│   │   ├── TaskList.tsx
│   │   ├── TaskForm.tsx
│   │   └── TaskCard.tsx
│   └── chat/            # New chat components
│       ├── ChatInterface.tsx
│       ├── MessageList.tsx
│       └── MessageInput.tsx
├── lib/
│   ├── api.ts           # API client with new chatMessage method
│   └── auth.ts
└── types/
    └── index.ts
```

**Structure Decision**: Web application structure with frontend and backend directories. New chat functionality added to both sides while maintaining existing task management features. MCP server implemented as separate module in backend to handle AI tool integration.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| N/A | N/A | N/A |
