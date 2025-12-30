"""
MCP Integration for Chat Agent

This module provides integration between the OpenAI Chat Agent and the MCP server.
It allows the agent to use tools exposed by the MCP server.
"""
import asyncio
import json
from typing import Dict, Any, Callable, Awaitable
from uuid import UUID

from openai import AsyncOpenAI
from openai.types.chat import ChatCompletionMessageParam

from sqlmodel import Session
from models import Task, User
from database.connection import engine


class MCPTaskConnector:
    """
    Connector to bridge OpenAI agent tool calls with MCP server tools.
    This class manages the connection to the MCP server and translates
    between OpenAI tool call format and MCP tool call format.
    """

    def __init__(self):
        self.mcp_client = None
        self.openai_client = AsyncOpenAI()

    async def initialize_mcp_client(self, mcp_server_process):
        """
        Initialize connection to MCP server.
        In a real implementation, this would connect to the running MCP server.
        """
        # For now, we'll simulate the connection
        # In a real implementation, we would connect to the MCP server process
        pass

    async def execute_mcp_tool(self, tool_name: str, tool_args: Dict[str, Any], user_id: str) -> Any:
        """
        Execute an MCP tool with the given arguments.
        """
        # In a real implementation, this would call the MCP server
        # For now, we'll simulate by calling the database functions directly
        # but in a way that mimics how the MCP server would handle it

        if tool_name == "add_task":
            return await self._execute_add_task(tool_args, user_id)
        elif tool_name == "list_tasks":
            return await self._execute_list_tasks(tool_args, user_id)
        elif tool_name == "complete_task":
            return await self._execute_complete_task(tool_args, user_id)
        elif tool_name == "update_task":
            return await self._execute_update_task(tool_args, user_id)
        elif tool_name == "delete_task":
            return await self._execute_delete_task(tool_args, user_id)
        else:
            raise ValueError(f"Unknown tool: {tool_name}")

    async def _execute_add_task(self, args: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Execute add_task operation."""
        with Session(engine) as session:
            # Validate user exists
            user = session.get(User, UUID(user_id))
            if not user:
                raise ValueError(f"User {user_id} not found")

            # Create new task
            db_task = Task(
                title=args["title"],
                description=args.get("description", ""),
                priority=args.get("priority", "medium"),
                due_date=args.get("due_date"),
                tags=args.get("tags", []),
                user_id=UUID(user_id),
                is_completed=False
            )

            session.add(db_task)
            session.commit()
            session.refresh(db_task)

            return {
                "task_id": str(db_task.id),
                "status": "created",
                "title": db_task.title,
                "description": db_task.description,
                "priority": db_task.priority,
                "due_date": db_task.due_date.isoformat() if db_task.due_date else None,
                "tags": db_task.tags
            }

    async def _execute_list_tasks(self, args: Dict[str, Any], user_id: str) -> list:
        """Execute list_tasks operation."""
        with Session(engine) as session:
            # Validate user exists
            user = session.get(User, UUID(user_id))
            if not user:
                raise ValueError(f"User {user_id} not found")

            # Build query
            from sqlmodel import select
            query = select(Task).where(Task.user_id == UUID(user_id))

            # Apply status filter
            status = args.get("status", "all")
            if status == "pending":
                query = query.where(Task.is_completed == False)
            elif status == "completed":
                query = query.where(Task.is_completed == True)

            # Apply priority filter
            priority = args.get("priority")
            if priority:
                query = query.where(Task.priority == priority)

            # Apply limit
            limit = args.get("limit", 20)
            query = query.limit(min(limit, 100))

            tasks = session.exec(query).all()

            return [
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

    async def _execute_complete_task(self, args: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Execute complete_task operation."""
        with Session(engine) as session:
            task_id = args["task_id"]

            # Validate user exists
            user = session.get(User, UUID(user_id))
            if not user:
                raise ValueError(f"User {user_id} not found")

            # Find the task
            task = session.get(Task, UUID(task_id))
            if not task:
                raise ValueError(f"Task {task_id} not found")

            # Verify task belongs to user
            if str(task.user_id) != user_id:
                raise ValueError(f"Task {task_id} does not belong to user {user_id}")

            # Toggle completion status
            task.is_completed = not task.is_completed
            session.add(task)
            session.commit()
            session.refresh(task)

            return {
                "task_id": str(task.id),
                "status": "completed" if task.is_completed else "reopened",
                "title": task.title,
                "is_completed": task.is_completed
            }

    async def _execute_update_task(self, args: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Execute update_task operation."""
        with Session(engine) as session:
            task_id = args["task_id"]

            # Validate user exists
            user = session.get(User, UUID(user_id))
            if not user:
                raise ValueError(f"User {user_id} not found")

            # Find the task
            task = session.get(Task, UUID(task_id))
            if not task:
                raise ValueError(f"Task {task_id} not found")

            # Verify task belongs to user
            if str(task.user_id) != user_id:
                raise ValueError(f"Task {task_id} does not belong to user {user_id}")

            # Update provided fields
            if 'title' in args:
                task.title = args['title']
            if 'description' in args:
                task.description = args['description']
            if 'priority' in args:
                task.priority = args['priority']
            if 'due_date' in args:
                task.due_date = args['due_date']
            if 'tags' in args:
                task.tags = args['tags'] if args['tags'] else []

            session.add(task)
            session.commit()
            session.refresh(task)

            return {
                "task_id": str(task.id),
                "status": "updated",
                "title": task.title,
                "description": task.description,
                "priority": task.priority,
                "due_date": task.due_date.isoformat() if task.due_date else None,
                "tags": task.tags
            }

    async def _execute_delete_task(self, args: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Execute delete_task operation."""
        with Session(engine) as session:
            task_id = args["task_id"]

            # Validate user exists
            user = session.get(User, UUID(user_id))
            if not user:
                raise ValueError(f"User {user_id} not found")

            # Find the task
            task = session.get(Task, UUID(task_id))
            if not task:
                raise ValueError(f"Task {task_id} not found")

            # Verify task belongs to user
            if str(task.user_id) != user_id:
                raise ValueError(f"Task {task_id} does not belong to user {user_id}")

            # Delete the task
            session.delete(task)
            session.commit()

            return {
                "task_id": task_id,
                "status": "deleted",
                "title": task.title
            }


# Global instance
_mcp_connector_instance = None


def get_mcp_connector() -> MCPTaskConnector:
    """Get or create the MCP connector instance."""
    global _mcp_connector_instance
    if _mcp_connector_instance is None:
        _mcp_connector_instance = MCPTaskConnector()
    return _mcp_connector_instance