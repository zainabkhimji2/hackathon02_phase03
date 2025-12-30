# MCP (Model Context Protocol) Server Implementation

## Overview
The Todo application includes an MCP server that exposes task management operations as tools for AI agents to use. This follows the Model Context Protocol standard for connecting AI agents to external tools and services.

## Architecture
- **MCP Server**: Located in `backend/mcp_server/server.py`, exposes task operations as MCP tools
- **MCP Connector**: Located in `backend/mcp_server/connector.py`, bridges OpenAI agent calls to MCP tools
- **MCP Client**: Located in `backend/mcp_server/client.py`, provides client interface to MCP server
- **Agent Integration**: Updated `backend/agent.py` to use MCP-enabled agent

## MCP Tools Available

### add_task
- **Purpose**: Create a new task in the user's todo list
- **Parameters**:
  - `user_id`: The user's ID
  - `title`: The title/name of the task (1-200 characters) [required]
  - `description`: Optional detailed description (max 1000 characters)
  - `priority`: Task priority level (low, medium, high) [default: medium]
  - `due_date`: Optional due date in ISO format (YYYY-MM-DD)
  - `tags`: Optional comma-separated tags

### list_tasks
- **Purpose**: Retrieve the user's task list with optional filtering
- **Parameters**:
  - `user_id`: The user's ID
  - `status`: Filter by completion status (all, pending, completed) [default: all]
  - `priority`: Filter by priority (low, medium, high)
  - `limit`: Maximum number of tasks (default: 20, max: 100)

### complete_task
- **Purpose**: Mark a task as completed or toggle its completion status
- **Parameters**:
  - `user_id`: The user's ID
  - `task_id`: The UUID of the task to complete [required]

### update_task
- **Purpose**: Update task properties (title, description, priority, due date, tags)
- **Parameters**:
  - `user_id`: The user's ID
  - `task_id`: The UUID of the task to update [required]
  - `title`: New task title
  - `description`: New task description
  - `priority`: New priority level (low, medium, high)
  - `due_date`: New due date in ISO format
  - `tags`: New comma-separated tags

### delete_task
- **Purpose**: Delete a task from the user's list
- **Parameters**:
  - `user_id`: The user's ID
  - `task_id`: The UUID of the task to delete [required]

## Running the MCP Server

### Prerequisites
- Python 3.9+
- Required packages from `requirements.txt`

### Starting the Server
```bash
cd backend
python run_mcp_server.py
```

## Integration with OpenAI Agent
The updated agent in `backend/agent.py` uses the MCP connector to execute tool calls. When the OpenAI agent identifies that a task operation is needed, it calls the appropriate MCP tool through the connector.

## Security
- All operations are user-isolated by user_id
- Access is validated against the authenticated user
- Database operations use proper session management

## Error Handling
- MCP server validates all inputs
- Database constraints are enforced
- Appropriate error messages are returned for invalid operations