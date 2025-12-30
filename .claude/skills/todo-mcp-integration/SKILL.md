---
name: todo-mcp-integration
description: Guide for creating MCP (Model Context Protocol) servers with tools for todo operations that integrate with OpenAI Agents SDK
license: Complete terms in LICENSE.txt
---

# Todo MCP Integration Guide

## Overview
Create MCP (Model Context Protocol) servers that enable AI agents to interact with todo list services through well-designed tools. The quality of a Todo MCP server is measured by how well it enables AI agents to accomplish todo management tasks through natural language.

## Process

### Phase 1: Todo MCP Tool Design
#### 1.1 Understand Todo Operation Requirements
**Required Tools:**
- `add_task` - Create a new task
  - Parameters: user_id (string, required), title (string, required), description (string, optional)
  - Returns: task_id, status, title
- `list_tasks` - Retrieve tasks from the list
  - Parameters: user_id (string, required), status (string, optional: "all", "pending", "completed")
  - Returns: Array of task objects
- `complete_task` - Mark a task as complete
  - Parameters: user_id (string, required), task_id (integer, required)
  - Returns: task_id, status, title
- `delete_task` - Remove a task from the list
  - Parameters: user_id (string, required), task_id (integer, required)
  - Returns: task_id, status, title
- `update_task` - Modify task title or description
  - Parameters: user_id (string, required), task_id (integer, required), title (string, optional), description (string, optional)
  - Returns: task_id, status, title

#### 1.2 Study MCP Protocol Documentation
Navigate the MCP specification:
- Start with the sitemap: `https://modelcontextprotocol.io/sitemap.xml`
- Fetch specific pages with `.md` suffix for markdown format (e.g., `https://modelcontextprotocol.io/specification/draft.md`)

Key pages to review:
- Specification overview and architecture
- Transport mechanisms (streamable HTTP, stdio)
- Tool, resource, and prompt definitions

#### 1.3 Study Framework Documentation
**Recommended stack:**
- **Language**: Python with FastMCP or TypeScript with MCP SDK
- **Transport**: Streamable HTTP for remote servers

**Load framework documentation:**
- **Python SDK**: `https://raw.githubusercontent.com/modelcontextprotocol/python-sdk/main/README.md`
- **Python Guide**: `./reference/python_mcp_server.md` - Python patterns and examples

#### 1.4 Plan Your Implementation
**Tool Selection:**
Implement all 5 required todo operation tools with proper validation and error handling.

### Phase 2: Todo MCP Implementation
#### 2.1 Set Up Project Structure
Create Python MCP server with:
- FastAPI as the web framework
- Proper authentication middleware
- Database connection for task persistence
- Error handling utilities

#### 2.2 Implement Core Infrastructure
Create shared utilities:
- Database client with user isolation
- Error handling helpers
- Response formatting (JSON)
- Authentication verification for user_id matching

#### 2.3 Implement Todo Tools
For each tool:
**Input Schema:**
- Use Pydantic for validation
- Include constraints and clear descriptions
- Add examples in field descriptions

**Output Schema:**
- Define return structures
- Use structured responses for AI consumption
- Include success/failure indicators

**Tool Description:**
- Concise summary of functionality
- Parameter descriptions
- Return type schema

**Implementation:**
- Async/await for database operations
- Proper error handling with actionable messages
- User validation (ensure user can only access own tasks)
- Return both text content and structured data

**Annotations:**
- `readOnlyHint`: false for create/update/delete operations
- `readOnlyHint`: true for list operations
- `destructiveHint`: true for delete operations
- `idempotentHint`: true for complete/update operations

### Phase 3: Integration with OpenAI Agents
#### 3.1 MCP Tool Registration
Register all 5 todo tools with the MCP server so they're available to AI agents.

#### 3.2 Tool Validation
Test each tool for proper functionality:
- Correct parameter validation
- Proper return values
- User isolation enforcement
- Error handling

### Phase 4: Testing and Validation
#### 4.1 Natural Language Command Mapping
Validate that AI agents can map these natural language commands to appropriate tools:
- "Add a task to buy groceries" → add_task with title "Buy groceries"
- "Show me all my tasks" → list_tasks with status "all"
- "What's pending?" → list_tasks with status "pending"
- "Mark task 3 as complete" → complete_task with task_id 3
- "Delete the meeting task" → list_tasks first, then delete_task
- "Change task 1 to 'Call mom tonight'" → update_task with new title
- "What have I completed?" → list_tasks with status "completed"

#### 4.2 User Isolation Testing
Ensure users can only access and modify their own tasks through MCP tools.

## Reference Files

### Core MCP Documentation
- **MCP Protocol**: Start with sitemap at `https://modelcontextprotocol.io/sitemap.xml`, then fetch specific pages with `.md` suffix
- **Python Implementation Guide** - Complete Python/FastMCP guide with:
  - Server initialization patterns
  - Pydantic model examples
  - Tool registration with `@mcp.tool`
  - Complete working examples
  - Quality checklist

### Todo-Specific Implementation Patterns
- **Tool Parameter Validation**: Ensure proper user_id verification and task ownership
- **Error Handling**: Provide clear error messages when users try to access other users' tasks
- **Response Formatting**: Format responses for optimal AI consumption with structured data