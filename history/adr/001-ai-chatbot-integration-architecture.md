# ADR: AI Chatbot Integration Architecture

**Date**: 2025-12-26
**Status**: Accepted
**Authors**: Claude Code Assistant
**Reviewers**:

## Context

We need to implement an AI chatbot interface for the existing todo application that allows users to manage their tasks through natural language. The system must use OpenAI Agents SDK with MCP tools to process natural language commands and perform task operations via existing CRUD functions. The architecture should maintain statelessness while persisting conversation history to the database, following the principle of maximum code reuse.

## Decision

We will implement the AI chatbot integration with the following architectural decisions:

### 1. MCP Tool Architecture Pattern
- MCP tools will be implemented as thin wrappers around existing task CRUD operations to maintain maximum code reuse and consistency with existing REST API endpoints
- This follows the architecture principle of "Maximum code reuse" and avoids duplication of business logic

### 2. Stateless Conversation Architecture
- The system will use a stateless design where conversation context is fetched from the database for each request
- This enables horizontal scalability while maintaining conversation continuity

### 3. Database Schema Extensions
- New tables (conversations, messages) will be added to support conversation persistence
- Existing tables (users, tasks) will remain unchanged to maintain backward compatibility

### 4. Authentication Integration
- The chat endpoint will reuse the existing JWT token validation mechanism from Better Auth
- This ensures consistent user isolation and security practices across the application

### 5. Technology Stack
- Frontend: OpenAI ChatKit for conversational UI
- Backend: OpenAI Agents SDK for AI processing, Official MCP SDK for tool integration
- Existing stack components: FastAPI, SQLModel, Neon PostgreSQL, Better Auth

## Alternatives Considered

### MCP Tool Architecture
- Alternative: Separate business logic for MCP tools - rejected to avoid duplication and maintain consistency
- Alternative: Direct database access from MCP tools - rejected to maintain existing validation and security layers

### Conversation Architecture
- Alternative: In-memory session storage - rejected for scalability concerns
- Alternative: Client-side conversation management - rejected for security and data persistence concerns

### Database Strategy
- Alternative: Storing conversations in existing task table - rejected as it mixes different data concerns
- Alternative: External storage service - rejected for consistency with existing Neon PostgreSQL usage

### Authentication
- Alternative: Separate authentication for chat - rejected for security and consistency concerns
- Alternative: Session-based authentication - rejected to maintain stateless architecture

## Consequences

### Positive
- Maximum code reuse reduces development time and maintenance overhead
- Consistent security model across all application endpoints
- Scalable architecture that can handle multiple concurrent users
- Clear separation of concerns with dedicated tables for conversation data
- Familiar technology stack for existing team members

### Negative
- Additional complexity in coordinating between MCP tools and existing CRUD operations
- Potential latency impact from database fetches for conversation context
- Additional database storage requirements for conversation history

## Implementation Notes

- MCP tools in backend/mcp_server.py will import and call existing CRUD functions from routes/tasks.py
- ConversationService and MessageService will handle database operations for new entities
- JWT validation will be reused from existing auth dependencies
- Frontend will use OpenAI ChatKit components for the conversational UI