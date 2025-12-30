---
id: "0002"
title: "Implementation-Plan-with-Neon-and-Aceternity"
stage: "plan"
date: "2025-12-11"
surface: "agent"
model: "claude-sonnet-4-5-20250929"
feature: "001-frontend-implementation"
branch: "001-frontend-implementation"
user: "user"
command: "Create implementation plan with Neon database and Aceternity UI"
labels: ["implementation", "neon", "aceternity", "ui", "database", "plan"]
links:
  spec: "specs/001-frontend-implementation/spec.md"
  ticket: null
  adr: null
  pr: null
files:
 - specs/implementation-plan-neon-aceternity.md
tests:
 - none
---

## Prompt

Create a plan based on the specs in the hackathon-todo/specs folder, add neon database instead of sqlmodel, also add accertinity ui

## Response snapshot

# Implementation Plan: Todo App Full-Stack Web Application with Neon Database and Aceternity UI

**Branch**: `002-implementation-plan` | **Date**: 2025-12-11 | **Spec**: [link to feature specs]

## Summary

Implement a full-stack Todo web application following Phase II of Hackathon II requirements with Neon Serverless PostgreSQL as the primary database and Aceternity UI for the frontend design system. The application will feature task CRUD operations, user authentication with Better Auth and JWT tokens, and a responsive Next.js frontend with FastAPI backend. The implementation will follow spec-driven development practices using the existing specifications in the `/specs` directory, with special emphasis on Neon database integration and Aceternity UI components.

## Technical Context

**Language/Version**: Python 3.11 (backend), TypeScript/JavaScript (frontend)
**Primary Dependencies**: FastAPI, Next.js 16+, SQLModel, Better Auth, Tailwind CSS, Aceternity UI
**Storage**: Neon Serverless PostgreSQL (with SQLModel ORM)
**Testing**: pytest (backend), Jest/React Testing Library (frontend)
**Target Platform**: Web application (cross-platform)
**Project Type**: Web (frontend + backend in monorepo structure)
**Performance Goals**: <500ms API response time (p95), Core Web Vitals optimized
**Constraints**: User data isolation via JWT validation, <200ms p95 for authenticated requests, Neon-specific connection pooling, Aceternity UI integration
**Scale/Scope**: Individual user accounts with personal task management, up to 1000 tasks per user

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- ✅ Full-Stack Architecture: Clear separation between Next.js frontend and FastAPI backend with REST API contracts
- ✅ Spec-Driven Development: All specifications exist in `/specs` directory before implementation
- ✅ Test-First: Tests will be written for all API endpoints and components
- ✅ User Data Isolation: JWT-based authentication will ensure users only access their own data
- ✅ JWT-Based Authentication & Security: Better Auth with JWT tokens will be implemented
- ✅ Database-First Design: Database schema is defined in `/specs/database/schema.md` with Neon-specific considerations

## Project Structure

### Documentation (this feature)
```
specs/
├── plan.md              # This file (implementation plan)
├── research.md          # Research findings and technology decisions
├── data-model.md        # Database and data structure definitions
├── quickstart.md        # Quick start guide for developers
├── contracts/           # API contracts (OpenAPI specifications)
└── tasks.md             # Implementation tasks (generated later)
```

### Source Code (repository root)
```
backend/
├── main.py              # FastAPI app entry point
├── models.py            # SQLModel database models for Neon
├── routes/              # API route handlers
│   ├── auth.py          # Authentication endpoints
│   ├── tasks.py         # Task management endpoints
│   └── __init__.py
├── auth/                # JWT authentication middleware
│   ├── jwt_handler.py
│   └── middleware.py
├── database/            # Neon database connection and session management
│   ├── connection.py    # Neon-specific connection pooling
│   ├── session.py       # Neon session management
│   └── neon_config.py   # Neon-specific configuration
├── schemas/             # Pydantic schemas for request/response validation
│   ├── task.py
│   ├── user.py
│   └── auth.py
├── dependencies/        # FastAPI dependency injection
│   └── auth.py
├── config/              # Configuration settings (Neon connection details)
│   └── settings.py
└── tests/               # Backend tests
    ├── test_auth.py
    ├── test_tasks.py
    ├── test_database.py # Neon-specific database tests
    └── conftest.py

frontend/
├── package.json         # Dependencies and scripts
├── next.config.js       # Next.js configuration
├── tailwind.config.js   # Tailwind CSS configuration
├── tsconfig.json        # TypeScript configuration
├── app/                 # Next.js App Router pages
│   ├── layout.tsx       # Main layout component
│   ├── page.tsx         # Landing page
│   ├── signin/page.tsx  # Sign in page
│   ├── signup/page.tsx  # Sign up page
│   ├── dashboard/page.tsx # Dashboard page
│   ├── tasks/page.tsx   # Tasks list page
│   ├── tasks/[id]/page.tsx # Task detail page
│   └── api/             # Client-side API utilities
├── components/          # Reusable components
│   ├── ui/              # Aceternity UI base components
│   │   ├── 3d-card.tsx
│   │   ├── animated-modal.tsx
│   │   ├── background-beams.tsx
│   │   ├── bento-grid.tsx
│   │   ├── expandable-card.tsx
│   │   ├── glare-card.tsx
│   │   ├── infinite-moving-cards.tsx
│   │   ├── placeholders-and-vanish-input.tsx
│   │   └── sidebar.tsx
│   ├── tasks/           # Task-specific components with Aceternity UI
│   │   ├── TaskItem.tsx # Using 3D Card and Glare Card
│   │   ├── TaskList.tsx # Using Bento Grid or Infinite Moving Cards
│   │   └── TaskForm.tsx # Using Placeholders and Vanish Input
│   ├── auth/            # Authentication components with Aceternity UI
│   │   ├── SignInForm.tsx
│   │   ├── SignUpForm.tsx
│   │   └── ProtectedRoute.tsx
│   └── layout/          # Layout components with Aceternity UI
│       ├── Header.tsx
│       └── MainLayout.tsx # Using Background Beams
├── lib/                 # Utilities and services
│   ├── api.ts           # API service functions
│   ├── auth.ts          # Authentication utilities
│   ├── utils.ts         # General utility functions
│   └── types.ts         # TypeScript type definitions
├── styles/              # Global styles
│   └── globals.css      # Tailwind and custom styles
└── public/              # Static assets

docker-compose.yml       # Container orchestration (Neon proxy if needed)
.env.example            # Environment variable examples (Neon connection string)
README.md               # Project documentation
CLAUDE.md               # Claude Code instructions
```

**Structure Decision**: The web application structure was chosen to support the frontend-backend separation required by the specifications, with Neon database integration specifically configured for serverless and connection pooling requirements, and Aceternity UI components for modern, beautiful UI. The monorepo approach enables coordinated development while maintaining clean architectural boundaries between frontend and backend concerns.

## Phase 0: Research & Analysis

### Research Findings

**Decision**: Neon Serverless PostgreSQL with SQLModel ORM
**Rationale**: Neon provides serverless PostgreSQL with auto-scaling, built-in connection pooling, and branch/clone features. SQLModel provides excellent compatibility with Neon while offering Pydantic compatibility for API validation.

**Decision**: Aceternity UI Design System
**Rationale**: Aceternity UI provides beautiful, modern, animated components that will make the Todo application visually appealing and engaging. Components like 3D Cards, Bento Grid, and animated inputs will enhance user experience significantly.

**Decision**: JWT Token Implementation with Better Auth
**Rationale**: Better Auth provides built-in JWT support that integrates well with both Next.js frontend and FastAPI backend, meeting the authentication requirements while maintaining user data isolation.

**Decision**: Next.js App Router
**Rationale**: The App Router provides better performance, server components, and nested routing capabilities that align with the UI specifications and performance goals.

**Neon-Specific Considerations**:
- Connection pooling: Neon uses connection pooling that requires specific configuration
- Serverless scaling: Connection lifecycle management differs from traditional databases
- Branching: Potential for feature branch databases during development

**Aceternity UI Components to Implement**:
- Sidebar for navigation
- Bento Grid or Infinite Moving Cards for task display
- 3D Card Effect for task cards
- Glare Card for interactive elements
- Placeholders and Vanish Input for task creation
- Animated Modal for confirmations and settings
- Background Beams for page background
- Expandable Card for task editing
- Hover Effects for interactive elements

**Alternatives Considered**:
- Alternative DB: PostgreSQL directly vs Neon - Neon chosen for serverless benefits
- Alternative UI: Shadcn UI vs Aceternity UI vs Custom - Aceternity UI chosen for animations and modern design
- Alternative auth: Custom JWT implementation vs Better Auth - Better Auth chosen for security
- Alternative ORM: SQLAlchemy vs Tortoise ORM vs SQLModel - SQLModel chosen for Pydantic compatibility

## Phase 1: Design & Contracts

### Data Model (data-model.md)

**Task Entity** (Neon-optimized):
- id: integer (primary key, auto-increment, Neon sequence)
- user_id: string (foreign key to users.id, required, indexed for performance)
- title: varchar(200) (1-200 characters, required)
- description: text (max 1000 characters, optional)
- completed: boolean (default false, indexed for filtering)
- created_at: timestamp (auto-generated, indexed for sorting)
- updated_at: timestamp (auto-generated)

**User Entity** (managed by Better Auth, referenced in Neon):
- id: string (primary key, indexed for joins)
- email: varchar(255) (unique, indexed for lookups)
- name: varchar(255) (optional)
- created_at: timestamp (indexed for sorting)

**Neon-Specific Optimizations**:
- Indexes on tasks.user_id and tasks.completed for efficient filtering
- Connection pooling configuration for optimal performance
- Proper handling of Neon's serverless connection lifecycle

### API Contracts (contracts/)

Based on the API specifications in `/specs/api/rest-endpoints.md`, the following endpoints will be implemented:

**Authentication Endpoints** (to be implemented with Better Auth):
- `POST /api/auth/signin` - User sign in
- `POST /api/auth/signup` - User sign up
- `POST /api/auth/signout` - User sign out

**Task Management Endpoints** (Neon-optimized):
- `GET /api/tasks` - List tasks with query params (status, sort) - optimized for Neon indexing
- `POST /api/tasks` - Create new task with Neon-optimized insert
- `GET /api/tasks/{id}` - Get specific task with Neon-optimized lookup
- `PUT /api/tasks/{id}` - Update task with Neon-optimized update
- `DELETE /api/tasks/{id}` - Delete task with Neon-optimized delete
- `PATCH /api/tasks/{id}/complete` - Toggle completion status

### Quickstart Guide (quickstart.md)

1. Clone the repository
2. Set up Neon database and get connection string
3. Set up environment variables (NEON_DATABASE_URL, BETTER_AUTH_SECRET)
4. Install Aceternity UI components
5. Run database migrations using Neon connection
6. Start backend: `cd backend && uvicorn main:app --reload`
7. Start frontend: `cd frontend && npm run dev`
8. Access the application at http://localhost:3000

## Phase 2: Implementation Tasks

The detailed implementation tasks will be generated in `/specs/tasks.md` using the `/sp.tasks` command after this plan is approved.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Dual Project Structure | Frontend-backend separation required by specs | Single project insufficient for proper architecture |
| Neon Database Complexity | Serverless PostgreSQL with connection pooling requirements | Traditional PostgreSQL insufficient for scalability goals |
| Aceternity UI Integration | Modern, animated UI experience required | Basic UI components insufficient for user engagement |
| JWT Authentication | Security and user data isolation requirements | Session-based auth insufficient for API-first approach |

## Success Criteria

- All task CRUD operations work as specified in `/specs/features/task-crud.md`
- User authentication functions as specified in `/specs/features/authentication.md`
- API endpoints match specifications in `/specs/api/rest-endpoints.md`
- Database schema implemented in Neon matches `/specs/database/schema.md`
- UI components and pages match specifications in `/specs/ui/components.md` and `/specs/ui/pages.md`
- Aceternity UI components properly integrated for beautiful, modern design
- User data isolation enforced through JWT validation with Neon database
- Neon database connection pooling and serverless features properly implemented
- Application deployed and accessible via Vercel (frontend) and self-hosted backend with Neon integration
- All Aceternity UI components function properly and enhance user experience

## Outcome

- ✅ Impact: Created comprehensive implementation plan for Todo app with Neon database and Aceternity UI
- 🧪 Tests: No tests run yet, will be added during implementation
- 📁 Files: specs/implementation-plan-neon-aceternity.md created
- 🔁 Next prompts: Implementation of the plan using /sp.tasks
- 🧠 Reflection: Plan addresses both database (Neon) and UI (Aceternity) requirements as requested

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): N/A
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): Begin implementation based on this plan
