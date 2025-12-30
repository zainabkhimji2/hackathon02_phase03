<!-- SYNC IMPACT REPORT
Version change: 1.1.0 → 1.2.0
Modified principles: Added comprehensive principles for AI Chatbot Integration, MCP Tool Integration, Conversation Management, Natural Language Processing, and RAG Implementation
Added sections: AI/Spec-Driven Book Creation, Integrated RAG Chatbot Development, Additional Constraints for AI Integration, Agent Framework additions, Skills Framework additions
Removed sections: None
Templates requiring updates: ✅ All templates updated to align with new constitution principles
Follow-up TODOs: None
-->
# Todo App Constitution

## Core Principles

### I. Full-Stack Architecture
The application follows a clean separation of concerns between frontend and backend. The Next.js frontend communicates with the FastAPI backend via REST APIs. All data flows through properly defined API contracts with consistent error handling and response formats. The architecture supports both traditional web UI and conversational AI interfaces from a single codebase.

### II. Spec-Driven Development
All development follows the spec-driven approach using Spec-Kit Plus. New features must have specifications in the /specs directory before implementation. Any changes to functionality must be reflected in both the specs and the implementation. This includes specifications for AI chatbot capabilities and MCP tool integrations.

### III. Test-First (NON-NEGOTIABLE)
All features must be developed using TDD principles: tests written → requirements approved → tests fail → then implement. Both backend API tests and frontend component tests are required for all features. Red-Green-Refactor cycle strictly enforced. This includes testing for AI chatbot functionality and MCP tool operations.

### IV. User Data Isolation
Every API request must enforce user data isolation. All queries must be filtered by the authenticated user's ID to prevent unauthorized access to other users' data. This applies to all CRUD operations on tasks and all AI chatbot interactions. Conversations and AI interactions must be properly isolated per user.

### V. JWT-Based Authentication & Security
Authentication is handled through Better Auth with JWT tokens. All API endpoints require valid JWT tokens in the Authorization header. Security best practices include proper token validation, user ID verification, and protection against common vulnerabilities. This extends to AI chatbot endpoints and MCP tool access.

### VI. Database-First Design
All data models are defined in the database schema first, then reflected in application models using SQLModel. Changes to data structure must be made through proper schema migrations with rollback capabilities. This includes models for conversation history and AI interaction data.

### VII. AI Chatbot Integration
The application integrates an AI chatbot using OpenAI Agents SDK with MCP (Model Context Protocol) tools. The chatbot processes natural language commands to perform task operations while maintaining compatibility with existing REST API endpoints and database schema. The system must support graceful degradation if AI services are unavailable.

### VIII. MCP Tool Integration & Reusability
MCP tools must reuse existing SQLModel CRUD operations to ensure consistency with REST API endpoints. MCP tools are designed to be stateless and integrate with the existing authentication system for proper user isolation. The tools must maintain the same security and validation standards as the REST API.

### IX. Conversation State Management
The application implements stateless conversation persistence using Neon PostgreSQL for storing conversation history. Conversations are properly isolated by user and associated with authenticated sessions. The system maintains conversation context while preserving the stateless backend architecture.

### X. Natural Language Processing
The AI system processes natural language commands to perform task operations (create, read, update, delete) while maintaining the same business logic and validation as the traditional API endpoints. Natural language commands must be accurately mapped to appropriate MCP tools.

## Additional Constraints

### Technology Stack Requirements
- Frontend: Next.js 16+ with TypeScript and Tailwind CSS
- Backend: Python FastAPI with SQLModel ORM
- Database: Neon Serverless PostgreSQL
- Authentication: Better Auth with JWT integration
- AI Integration: OpenAI Agents SDK with MCP tools
- Vector Database: Qdrant Cloud Free Tier (for RAG implementation)
- All components must be containerizable and work with docker-compose

### Performance Standards
- API endpoints should respond within 500ms for 95% of requests
- Database queries must use appropriate indexes
- Frontend should be optimized for Core Web Vitals
- Proper pagination for task lists with more than 50 items
- AI chatbot responses should be delivered within 3 seconds for 90% of requests
- MCP tool operations should maintain the same performance as direct API calls

### Error Handling
- Consistent error response format across all API endpoints
- Proper HTTP status codes for all scenarios
- User-friendly error messages on the frontend
- Graceful degradation when AI services are unavailable
- Proper error handling for MCP tool failures
- Clear error messages when natural language commands cannot be processed

### AI & RAG Requirements
- The RAG chatbot must answer user questions based only on book content or task data
- User can select specific text/content for the AI to focus on
- AI responses must be grounded in the provided context
- Support for both general queries and text-specific questions
- Proper handling of context length limitations
- Maintain user data privacy in AI interactions

### Security Requirements
- All AI endpoints must validate JWT tokens
- MCP tools must enforce user data isolation
- AI conversations must be properly associated with authenticated users
- Rate limiting for AI service calls
- Protection against prompt injection attacks
- Secure handling of sensitive user data in AI contexts

## Development Workflow

### Git/GitHub Workflow
- Use feature branches for all development work (format: `feature/issue-number-description`)
- Follow GitFlow branching model with `main` as production branch and `develop` as integration branch
- Commit messages follow conventional commits format: `type(scope): description` (e.g., `feat(auth): add JWT validation middleware`)
- All commits must reference relevant spec files using `@specs/` notation
- Push changes to remote branches frequently to maintain backup and enable collaboration
- Squash and merge feature branches when merging to develop/main to maintain clean history
- Use semantic versioning for releases (MAJOR.MINOR.PATCH)

### Code Review Process
- All code changes require peer review before merging
- PRs must include references to relevant specs
- Automated tests must pass before review
- Changes to specs require explicit approval
- PR descriptions must follow template including summary, test plan, and related specs
- AI and MCP tool changes must include security review considerations

### Quality Gates
- 80% test coverage minimum for backend code
- All API endpoints must have corresponding tests
- Frontend components must have unit tests
- Security scanning passes before deployment
- AI/MCP functionality must be tested with various natural language inputs
- MCP tools must be validated for proper user isolation

### Deployment Policy
- Separate development and production environments
- Environment-specific configuration management
- Proper secret management for database URLs, JWT secrets, and AI API keys
- Database migrations must be part of deployment process
- AI service configurations must be properly managed per environment

## Architecture Decision Records (ADRs)

### ADR Creation Process
- Significant architectural decisions must be documented as ADRs
- ADRs follow the format: `history/adr/YYYYMMDD-decision-title.md`
- ADRs must include: context, decision, alternatives considered, and consequences
- ADRs require approval before implementation of the architectural change
- ADRs are immutable once approved; new ADRs reference previous ones for changes

### When to Create ADRs
- Technology stack decisions (frameworks, libraries, tools)
- Database schema changes affecting multiple features
- API contract changes affecting multiple services
- Security architecture decisions
- Deployment and infrastructure decisions
- AI integration architecture decisions
- MCP server design decisions
- RAG implementation decisions
- Any decision with long-term consequences (>6 months impact)

## Prompt History Records (PHRs)

### PHR Creation Process
- Every significant user prompt and AI response must be recorded as a PHR
- PHRs are stored in `history/prompts/` directory with appropriate categorization
- PHR filenames follow format: `ID-title.stage.feature-type.prompt.md`
- PHRs include full context, command executed, files modified, and outcome
- PHRs serve as development history and learning repository

### PHR Categories
- `constitution/` - Constitution and governance decisions
- `features/<feature-name>/` - Feature-specific development
- `general/` - General development and maintenance tasks
- Each PHR includes stage (spec, plan, tasks, implementation, etc.)

## Agent Framework

### Available Agents

#### 1. Auth Specialist
- **Path**: `.claude/agents/auth-specialist.md`
- **Summary**: Specializes in authentication system implementation focusing on Better Auth integration with JWT tokens for secure frontend-backend communication and user data isolation.

#### 2. Backend API Specialist
- **Path**: `.claude/agents/backend-api-specialist.md`
- **Summary**: Focuses on implementing FastAPI backend services, API endpoint development, and ensuring proper data validation and error handling for the Todo application.

#### 3. Database Specialist
- **Path**: `.claude/agents/database-specialist.md`
- **Summary**: Expert in SQLModel ORM implementation, Neon PostgreSQL schema design, and database optimization for the Todo application with proper indexing and data relationships.

#### 4. Frontend Specialist
- **Path**: `.claude/agents/frontend-specialist.md`
- **Summary**: Specializes in Next.js frontend development, UI/UX implementation, and responsive design for the Todo application using Tailwind CSS.

#### 5. Fullstack Developer
- **Path**: `.claude/agents/fullstack-developer.md`
- **Summary**: Handles end-to-end feature implementation spanning both frontend and backend, coordinating between different layers of the application architecture.

#### 6. Spec Orchestrator
- **Path**: `.claude/agents/spec-orchestrator.md`
- **Summary**: Manages the spec-driven development process, ensures specifications are properly implemented, and coordinates between different development phases and requirements.

#### 7. AI Chat Agent
- **Path**: `.claude/agents/ai-chat-agent.md`
- **Summary**: AI Chat specialist for implementing OpenAI Agents SDK integration with MCP tools for natural language todo management.

#### 8. Conversation Manager Agent
- **Path**: `.claude/agents/conversation-manager-agent.md`
- **Summary**: Conversation Manager specialist for implementing stateless conversation persistence and history management for AI chatbot.

#### 9. Natural Language Processor Agent
- **Path**: `.claude/agents/natural-language-processor-agent.md`
- **Summary**: Natural Language Processor specialist for interpreting user commands and mapping to appropriate MCP tools for todo management.

#### 10. Todo MCP Agent
- **Path**: `.claude/agents/todo-mcp-agent.md`
- **Summary**: Todo MCP specialist for implementing Model Context Protocol server with tools for todo operations and integration with OpenAI Agents SDK.

### Agent Usage Guidelines
- Select the appropriate agent based on the task domain (authentication, database, frontend, AI, etc.)
- Agents should reference relevant specifications during implementation
- When multiple domains are involved, use the Fullstack Developer agent or coordinate between specialized agents
- For AI integration, use the AI Chat Agent, Conversation Manager Agent, Natural Language Processor Agent, or Todo MCP Agent as appropriate
- Agents must follow the Git workflow and create appropriate PHRs for their work

## Skills Framework

### Available Skills

#### 1. API Design
- **Path**: `.claude/skills/api-design/`
- **Summary**: Provides expertise in REST API design, endpoint specification, request/response validation, and API security best practices.

#### 2. Auth Integration
- **Path**: `.claude/skills/auth-integration/`
- **Summary**: Enables proper integration of Better Auth with JWT tokens for secure user authentication between Next.js frontend and FastAPI backend.

#### 3. Backend Development
- **Path**: `.claude/skills/backend-dev/`
- **Summary**: Focuses on FastAPI backend development, route implementation, middleware creation, and server-side business logic.

#### 4. Database ORM
- **Path**: `.claude/skills/database-orm/`
- **Summary**: Specializes in SQLModel ORM usage, database model design, query optimization, and database migration strategies.

#### 5. Frontend Development
- **Path**: `.claude/skills/frontend-dev/`
- **Summary**: Provides expertise in Next.js development, component architecture, state management, and UI/UX implementation.

#### 6. Spec Driven Development
- **Path**: `.claude/skills/spec-driven-dev/`
- **Summary**: Guides the spec-driven development process, ensures proper specification adherence, and manages the relationship between specs and implementation.

#### 7. MCP Builder
- **Path**: `.claude/skills/mcp-builder/`
- **Summary**: Provides expertise in Model Context Protocol (MCP) server implementation, tool creation, and integration with AI agents.

#### 8. Natural Language Processing
- **Path**: `.claude/skills/natural-language-processing/`
- **Summary**: Focuses on interpreting natural language commands and mapping them to appropriate backend operations.

#### 9. AI Chat Integration
- **Path**: `.claude/skills/ai-chat-integration/`
- **Summary**: Specializes in OpenAI Agents SDK integration and conversational AI implementation.

#### 10. RAG Implementation
- **Path**: `.claude/skills/rag-implementation/`
- **Summary**: Provides expertise in Retrieval-Augmented Generation systems using vector databases for context-aware AI responses.

### Skill Usage Guidelines
- Skills should be used in conjunction with agents to provide domain-specific expertise
- Reference relevant skills when implementing features that span multiple domains
- Skills provide templates, examples, and best practices for implementation
- Always validate skill usage against current specifications in `/specs/`
- For AI features, use MCP Builder, Natural Language Processing, AI Chat Integration, and RAG Implementation skills

## Governance

This constitution supersedes all other development practices for the Todo App project. All team members must follow these principles. Any changes to this constitution require explicit approval and must include a migration plan for existing code. All pull requests and code reviews must verify compliance with these principles.

All development work must reference the appropriate spec files using the @specs/ path format. New features must not be implemented without corresponding specifications.

**Version**: 1.2.0 | **Ratified**: 2025-12-10 | **Last Amended**: 2025-12-26
