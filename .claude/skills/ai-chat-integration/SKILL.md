---
name: ai-chat-integration
description: Guide for implementing OpenAI Agents SDK integration with MCP tools for natural language todo management
license: Complete terms in LICENSE.txt
---

# AI Chat Integration Guide

## Overview
Create AI chat systems that process natural language user commands and call appropriate MCP tools to manage todo lists. The quality of an AI chat system is measured by how well it understands natural language and maps it to the correct MCP tools for task management.

## Process

### Phase 1: AI Agent Setup
#### 1.1 Configure OpenAI Agents SDK
**Required Setup:**
- OpenAI API key configuration
- AI model selection (gpt-4, gpt-4-turbo, or latest appropriate model)
- Tool configuration to connect to MCP tools
- Error handling and fallback strategies

#### 1.2 Define AI System Prompt
Create a system prompt that instructs the AI on:
- Understanding natural language commands for todo management
- Calling appropriate MCP tools based on user intent
- Following the specific command-to-tool mappings
- Providing helpful responses to users

#### 1.3 MCP Tool Integration
Connect the AI agent to these MCP tools:
- `add_task` - for creating new tasks
- `list_tasks` - for retrieving task lists
- `complete_task` - for marking tasks complete
- `delete_task` - for removing tasks
- `update_task` - for modifying tasks

### Phase 2: Natural Language Understanding
#### 2.1 Command Recognition Patterns
**Task Creation Commands:**
- "Add a task to buy groceries"
- "I need to remember to pay bills"
- "Create a task to call mom"
- "Add 'finish report' to my tasks"

**Task Listing Commands:**
- "Show me all my tasks"
- "What's pending?"
- "What have I completed?"
- "List my tasks"
- "Show me what I need to do"

**Task Completion Commands:**
- "Mark task 3 as complete"
- "I finished the meeting task"
- "Complete task with ID 5"
- "Check off the grocery task"

**Task Deletion Commands:**
- "Delete the meeting task"
- "Remove task 2"
- "Cancel the appointment task"
- "Get rid of the old task"

**Task Update Commands:**
- "Change task 1 to 'Call mom tonight'"
- "Update the grocery task to include fruits"
- "Modify task with ID 3 description"

#### 2.2 Intent Mapping
Map recognized intents to appropriate MCP tools:
- Creation intent → `add_task` tool
- Listing intent → `list_tasks` tool
- Completion intent → `complete_task` tool
- Deletion intent → `delete_task` tool
- Update intent → `update_task` tool

#### 2.3 Entity Extraction
Extract necessary parameters from natural language:
- Task titles and descriptions
- Task IDs for specific operations
- Status filters (pending, completed, all)
- User IDs for authentication

### Phase 3: Chat Endpoint Implementation
#### 3.1 Stateless Architecture
Implement the stateless request cycle:
1. Receive user message
2. Fetch conversation history from database
3. Build message array for agent (history + new message)
4. Store user message in database
5. Run agent with MCP tools
6. Agent invokes appropriate MCP tool(s)
7. Store assistant response in database
8. Return response to client
9. Server holds NO state (ready for next request)

#### 3.2 Conversation Management
- Handle conversation ID generation and retrieval
- Maintain conversation context across requests
- Support multiple concurrent conversations per user
- Ensure conversation history is properly formatted for AI consumption

### Phase 4: Validation and Testing
#### 4.1 Command Mapping Validation
Test that these natural language commands map to correct tools:
- "Add a task to buy groceries" → `add_task` with title "Buy groceries"
- "Show me all my tasks" → `list_tasks` with status "all"
- "What's pending?" → `list_tasks` with status "pending"
- "Mark task 3 as complete" → `complete_task` with task_id 3
- "Delete the meeting task" → `list_tasks` first, then `delete_task`
- "Change task 1 to 'Call mom tonight'" → `update_task` with new title
- "What have I completed?" → `list_tasks` with status "completed"

#### 4.2 Error Handling
- Handle unrecognized commands gracefully
- Manage invalid task IDs or parameters
- Provide helpful suggestions for similar commands
- Implement fallback strategies when tools fail

## Reference Files

### OpenAI Agents Documentation
- **OpenAI Agents API**: Review the official OpenAI documentation for Agents SDK
- **Tool Calling**: Understand how to configure and use tools with AI agents
- **System Prompts**: Best practices for crafting effective AI instructions

### Natural Language Processing Patterns
- **Intent Recognition**: Techniques for identifying user intent from natural language
- **Entity Extraction**: Methods for extracting parameters from user commands
- **Ambiguity Resolution**: Strategies for handling unclear or ambiguous requests