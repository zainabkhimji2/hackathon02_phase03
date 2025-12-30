"""
MCP Server Implementation for Todo Application

Implements the Model Context Protocol server that exposes task operations
as tools for AI agents to use. Based on the Official MCP SDK.
"""
import asyncio
import json
from typing import Any, Dict, List, Optional
from uuid import UUID

from mcp.server import Server
from mcp import McpError
from mcp.types import CallToolResult, Prompt, TextContent

from sqlmodel import Session, select
from models import Task, User
from database.connection import engine


# Initialize the MCP server
mcp_server = Server("todo-mcp-server")


@mcp_server.call_tool()
async def add_task(arguments: Dict[str, Any]) -> CallToolResult:
    """
    Create a new task in the user's todo list.
    """
    user_id = arguments["user_id"]
    title = arguments["title"]
    description = arguments.get("description", "")
    priority = arguments.get("priority", "medium")
    due_date = arguments.get("due_date")
    tags = arguments.get("tags", "")

    try:
        with Session(engine) as session:
            # Validate user exists
            user = session.get(User, UUID(user_id))
            if not user:
                raise McpError(f"User {user_id} not found")

            # Create new task
            db_task = Task(
                title=title,
                description=description,
                priority=priority,
                due_date=due_date,
                tags=tags if tags else [],
                user_id=UUID(user_id),
                is_completed=False
            )

            session.add(db_task)
            session.commit()
            session.refresh(db_task)

            result = {
                "task_id": str(db_task.id),
                "status": "created",
                "title": db_task.title,
                "description": db_task.description,
                "priority": db_task.priority,
                "due_date": db_task.due_date.isoformat() if db_task.due_date else None,
                "tags": db_task.tags
            }

            return CallToolResult(content=[TextContent(type="text", text=json.dumps(result))])
    except Exception as e:
        raise McpError(f"Failed to add task: {str(e)}")


@mcp_server.call_tool()
async def list_tasks(arguments: Dict[str, Any]) -> CallToolResult:
    """
    Retrieve the user's task list with optional filtering.
    """
    user_id = arguments["user_id"]
    status = arguments.get("status", "all")
    priority = arguments.get("priority")
    limit = arguments.get("limit", 20)

    try:
        with Session(engine) as session:
            # Validate user exists
            user = session.get(User, UUID(user_id))
            if not user:
                raise McpError(f"User {user_id} not found")

            # Build query
            query = select(Task).where(Task.user_id == UUID(user_id))

            # Apply status filter
            if status == "pending":
                query = query.where(Task.is_completed == False)
            elif status == "completed":
                query = query.where(Task.is_completed == True)

            # Apply priority filter
            if priority:
                query = query.where(Task.priority == priority)

            # Apply limit
            query = query.limit(min(limit, 100))

            tasks = session.exec(query).all()

            result = [
                {
                    "id": str(task.id),
                    "title": task.title,
                    "description": task.description,
                    "is_completed": task.is_completed,
                    "priority": task.priority,
                    "due_date": task.due_date.isoformat() if task.due_date else None,
                    "tags": task.tags,
                    "created_at": task.created_at.isoformat() if task.created_at else None,
                    "updated_at": task.updated_at.isoformat() if task.updated_at else None
                }
                for task in tasks
            ]

            return CallToolResult(content=[TextContent(type="text", text=json.dumps(result))])
    except Exception as e:
        raise McpError(f"Failed to list tasks: {str(e)}")


@mcp_server.call_tool()
async def complete_task(arguments: Dict[str, Any]) -> CallToolResult:
    """
    Mark a task as completed or toggle its completion status.
    """
    user_id = arguments["user_id"]
    task_id = arguments["task_id"]

    try:
        with Session(engine) as session:
            # Validate user exists
            user = session.get(User, UUID(user_id))
            if not user:
                raise McpError(f"User {user_id} not found")

            # Find the task
            task = session.get(Task, UUID(task_id))
            if not task:
                raise McpError(f"Task {task_id} not found")

            # Verify task belongs to user
            if str(task.user_id) != user_id:
                raise McpError(f"Task {task_id} does not belong to user {user_id}")

            # Toggle completion status
            task.is_completed = not task.is_completed
            session.add(task)
            session.commit()
            session.refresh(task)

            result = {
                "task_id": str(task.id),
                "status": "completed" if task.is_completed else "reopened",
                "title": task.title,
                "is_completed": task.is_completed
            }

            return CallToolResult(content=[TextContent(type="text", text=json.dumps(result))])
    except Exception as e:
        raise McpError(f"Failed to complete task: {str(e)}")


@mcp_server.call_tool()
async def update_task(arguments: Dict[str, Any]) -> CallToolResult:
    """
    Update task properties (title, description, priority, due date, tags).
    """
    user_id = arguments["user_id"]
    task_id = arguments["task_id"]
    # Extract all possible update parameters
    update_fields = {k: v for k, v in arguments.items() if k in ["title", "description", "priority", "due_date", "tags"]}

    try:
        with Session(engine) as session:
            # Validate user exists
            user = session.get(User, UUID(user_id))
            if not user:
                raise McpError(f"User {user_id} not found")

            # Find the task
            task = session.get(Task, UUID(task_id))
            if not task:
                raise McpError(f"Task {task_id} not found")

            # Verify task belongs to user
            if str(task.user_id) != user_id:
                raise McpError(f"Task {task_id} does not belong to user {user_id}")

            # Update provided fields
            if 'title' in update_fields and update_fields['title'] is not None:
                task.title = update_fields['title']
            if 'description' in update_fields and update_fields['description'] is not None:
                task.description = update_fields['description']
            if 'priority' in update_fields and update_fields['priority'] is not None:
                task.priority = update_fields['priority']
            if 'due_date' in update_fields and update_fields['due_date'] is not None:
                task.due_date = update_fields['due_date']
            if 'tags' in update_fields and update_fields['tags'] is not None:
                task.tags = update_fields['tags'] if update_fields['tags'] else []

            session.add(task)
            session.commit()
            session.refresh(task)

            result = {
                "task_id": str(task.id),
                "status": "updated",
                "title": task.title,
                "description": task.description,
                "priority": task.priority,
                "due_date": task.due_date.isoformat() if task.due_date else None,
                "tags": task.tags
            }

            return CallToolResult(content=[TextContent(type="text", text=json.dumps(result))])
    except Exception as e:
        raise McpError(f"Failed to update task: {str(e)}")


@mcp_server.call_tool()
async def delete_task(arguments: Dict[str, Any]) -> CallToolResult:
    """
    Delete a task from the user's list.
    """
    user_id = arguments["user_id"]
    task_id = arguments["task_id"]

    try:
        with Session(engine) as session:
            # Validate user exists
            user = session.get(User, UUID(user_id))
            if not user:
                raise McpError(f"User {user_id} not found")

            # Find the task
            task = session.get(Task, UUID(task_id))
            if not task:
                raise McpError(f"Task {task_id} not found")

            # Verify task belongs to user
            if str(task.user_id) != user_id:
                raise McpError(f"Task {task_id} does not belong to user {user_id}")

            # Delete the task
            session.delete(task)
            session.commit()

            result = {
                "task_id": task_id,
                "status": "deleted",
                "title": task.title
            }

            return CallToolResult(content=[TextContent(type="text", text=json.dumps(result))])
    except Exception as e:
        raise McpError(f"Failed to delete task: {str(e)}")


# Add a simple health check endpoint
@mcp_server.list_prompts()
async def list_prompts() -> List[Prompt]:
    """List available prompts for the MCP server."""
    return [
        Prompt(
            name="task_operations_help",
            title="Task Operations Help",
            description="Information about available task operations",
            arguments=[]
        )
    ]


@mcp_server.get_prompt()
async def get_prompt(name: str) -> Optional[Prompt]:
    """Get details for a specific prompt."""
    if name == "task_operations_help":
        return Prompt(
            name="task_operations_help",
            title="Task Operations Help",
            description="Information about available task operations",
            arguments=[],
            text="Available tools: add_task, list_tasks, complete_task, update_task, delete_task. These tools allow managing todo list tasks."
        )
    return None


async def main():
    """Main entry point to run the MCP server."""
    from mcp.server.stdio import stdio_server
    async with stdio_server(mcp_server) as server:
        await server.wait_task_finished()


if __name__ == "__main__":
    asyncio.run(main())