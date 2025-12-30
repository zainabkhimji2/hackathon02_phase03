---
name: conversation-management
description: Guide for implementing stateless conversation persistence and history management for AI chatbots
license: Complete terms in LICENSE.txt
---

# Conversation Management Guide

## Overview
Create stateless conversation systems that persist conversation history in databases while maintaining a stateless server architecture. The quality of a conversation management system is measured by how well it maintains context across requests while ensuring scalability and reliability.

## Process

### Phase 1: Database Model Design
#### 1.1 Conversation Data Models
**Conversation Model:**
- id: integer (primary key)
- user_id: string (foreign key -> user authentication)
- created_at: timestamp
- updated_at: timestamp
- Additional indexes: user_id for efficient user-based queries

**Message Model:**
- id: integer (primary key)
- user_id: string (foreign key -> user authentication)
- conversation_id: integer (foreign key -> conversations.id)
- role: string (user/assistant)
- content: text (message content)
- created_at: timestamp
- Additional indexes: conversation_id for efficient conversation queries

#### 1.2 Data Relationships
- One conversation to many messages (one-to-many relationship)
- User can have multiple conversations
- Messages belong to specific conversations and users
- Proper foreign key constraints for data integrity

#### 1.3 Indexing Strategy
- Index on user_id for user-specific queries
- Index on conversation_id for conversation-specific queries
- Composite index on (user_id, conversation_id) for user's conversation queries

### Phase 2: Conversation API Implementation
#### 2.1 Conversation Creation
**Endpoint**: POST /api/{user_id}/conversations
- Create new conversation record
- Return conversation ID
- Associate with authenticated user
- Initialize with creation timestamp

#### 2.2 Message Storage
**Endpoint**: POST /api/{user_id}/conversations/{conversation_id}/messages
- Store user or assistant messages
- Validate user_id matches authenticated user
- Associate message with proper conversation
- Set appropriate role (user/assistant)

#### 2.3 Conversation Retrieval
**Endpoint**: GET /api/{user_id}/conversations/{conversation_id}/messages
- Retrieve conversation history
- Validate user ownership
- Return messages in chronological order
- Support pagination for long conversations

### Phase 3: Stateless Architecture Implementation
#### 3.1 Request Cycle Management
Implement the complete stateless request cycle:
1. Receive user message with conversation context
2. Fetch conversation history from database
3. Build message array for AI agent (history + new message)
4. Store user message in database
5. Process with AI agent
6. Store AI response in database
7. Return response to client
8. Server maintains no in-memory state

#### 3.2 Context Reconstruction
For each request:
- Retrieve full conversation history from database
- Format messages appropriately for AI consumption
- Maintain conversation context across multiple turns
- Handle concurrent conversations per user

#### 3.3 Performance Optimization
- Use efficient database queries with proper indexing
- Implement pagination for long conversations
- Cache frequently accessed conversation metadata
- Optimize message retrieval for AI context building

### Phase 4: Security and Isolation
#### 4.1 User Data Isolation
- Validate user_id in URL matches authenticated user
- Ensure users can only access their own conversations
- Implement proper authorization checks
- Prevent unauthorized data access

#### 4.2 Rate Limiting
- Implement rate limiting for conversation operations
- Prevent abuse of conversation creation
- Limit message frequency per conversation
- Monitor and log suspicious activities

### Phase 5: Validation and Testing
#### 5.1 Conversation Flow Testing
- Test conversation creation and retrieval
- Verify message ordering and content preservation
- Validate user isolation
- Test concurrent conversation handling

#### 5.2 Stateless Architecture Validation
- Verify conversations persist across server restarts
- Test that server holds no state between requests
- Validate conversation context reconstruction
- Ensure scalability with multiple server instances

## Reference Files

### Database Design Patterns
- **SQLModel Best Practices**: Efficient model design and relationships
- **Indexing Strategies**: Performance optimization for query patterns
- **Data Integrity**: Foreign key constraints and validation

### Stateless Architecture Patterns
- **Stateless Design**: Principles for stateless service design
- **Context Reconstruction**: Techniques for rebuilding context from persistent storage
- **Scalability**: Patterns for horizontal scaling of stateless services