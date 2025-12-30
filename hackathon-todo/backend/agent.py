"""
Updated OpenAI Agent integration using MCP (Model Context Protocol) for natural language task management.

This module integrates the OpenAI API with MCP to interpret user messages
and execute task operations through MCP-exposed tools.
"""
import os
import json
import time
import asyncio
from typing import List, Dict, Optional, Callable, Any
from datetime import datetime

from openai import AsyncOpenAI
from openai.types.chat import ChatCompletionMessageParam


from mcp_server.connector import get_mcp_connector


class MCPTaskAgent:
    """
    AI agent for processing chat messages and managing tasks using MCP.

    This agent uses OpenAI's API to understand user intent and
    execute appropriate task operations via MCP tools.
    """

    def __init__(self):
        """Initialize the chat agent with OpenAI and MCP configuration."""
        self.api_key = os.getenv("OPENAI_API_KEY")
        if not self.api_key:
            raise ValueError("OPENAI_API_KEY environment variable is required")

        # Reuse client for connection pooling (performance optimization)
        self.client = AsyncOpenAI(api_key=self.api_key)

        # Use GPT-4o-mini for best cost/performance balance (cheapest & fastest)
        # Alternative models: gpt-4o, gpt-3.5-turbo
        self.model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

        # Performance: limit context to recent messages only
        self.max_context_messages = 20  # ~4000 tokens approximate

        # Initialize MCP connector
        self.mcp_connector = get_mcp_connector()

        # System prompt optimized for concise, action-oriented responses
        self.system_prompt = """You are a helpful task management assistant.
You help users manage their todo list through natural conversation.

When users ask you to:
- Create/add tasks: Use add_task with appropriate details
- Show/list tasks: Use list_tasks with filters if mentioned
- Complete/finish tasks: Use complete_task with the task ID
- Update/modify tasks: Use update_task with the task ID and new values
- Delete/remove tasks: Use delete_task with the task ID

Be concise and action-oriented. Confirm actions clearly.
If you need a task ID, ask the user or use list_tasks first to find it.
Always acknowledge successful operations."""

    async def process_message(
        self,
        user_message: str,
        conversation_history: Optional[List[Dict[str, str]]] = None,
        user_id: str = None
    ) -> str:
        """
        Process a user message and return an AI response using MCP tools.

        Args:
            user_message: The user's input message
            conversation_history: Optional list of previous messages in format [{"role": "user|assistant", "content": "..."}]
            user_id: User ID for task operations

        Returns:
            str: The AI assistant's response
        """
        start_time = time.time()

        try:
            # Build messages array with optimized context
            messages: List[ChatCompletionMessageParam] = [
                {"role": "system", "content": self.system_prompt}
            ]

            # Add conversation history (limited for performance)
            if conversation_history:
                context = self.format_history_for_context(conversation_history)
                messages.extend(context)

            # Add current user message
            messages.append({"role": "user", "content": user_message})

            # Define the tools available (these correspond to MCP tools)
            task_management_tools = [
                {
                    "type": "function",
                    "function": {
                        "name": "add_task",
                        "description": "Create a new task in the user's todo list",
                        "parameters": {
                            "type": "object",
                            "properties": {
                                "title": {
                                    "type": "string",
                                    "description": "The title/name of the task (1-200 characters)"
                                },
                                "description": {
                                    "type": "string",
                                    "description": "Optional detailed description of the task (max 1000 characters)"
                                },
                                "priority": {
                                    "type": "string",
                                    "enum": ["low", "medium", "high"],
                                    "description": "Task priority level"
                                },
                                "due_date": {
                                    "type": "string",
                                    "description": "Optional due date in ISO format (YYYY-MM-DD)"
                                },
                                "tags": {
                                    "type": "string",
                                    "description": "Optional comma-separated tags"
                                }
                            },
                            "required": ["title"]
                        }
                    }
                },
                {
                    "type": "function",
                    "function": {
                        "name": "list_tasks",
                        "description": "Retrieve the user's task list with optional filtering",
                        "parameters": {
                            "type": "object",
                            "properties": {
                                "status": {
                                    "type": "string",
                                    "enum": ["all", "pending", "completed"],
                                    "description": "Filter tasks by completion status (default: all)"
                                },
                                "priority": {
                                    "type": "string",
                                    "enum": ["low", "medium", "high"],
                                    "description": "Filter tasks by priority"
                                },
                                "limit": {
                                    "type": "integer",
                                    "description": "Maximum number of tasks to return (default: 20, max: 100)"
                                }
                            },
                            "required": []
                        }
                    }
                },
                {
                    "type": "function",
                    "function": {
                        "name": "complete_task",
                        "description": "Mark a task as completed or toggle its completion status",
                        "parameters": {
                            "type": "object",
                            "properties": {
                                "task_id": {
                                    "type": "string",
                                    "description": "The UUID of the task to complete"
                                }
                            },
                            "required": ["task_id"]
                        }
                    }
                },
                {
                    "type": "function",
                    "function": {
                        "name": "update_task",
                        "description": "Update task properties (title, description, priority, due date, tags)",
                        "parameters": {
                            "type": "object",
                            "properties": {
                                "task_id": {
                                    "type": "string",
                                    "description": "The UUID of the task to update"
                                },
                                "title": {
                                    "type": "string",
                                    "description": "New task title"
                                },
                                "description": {
                                    "type": "string",
                                    "description": "New task description"
                                },
                                "priority": {
                                    "type": "string",
                                    "enum": ["low", "medium", "high"],
                                    "description": "New priority level"
                                },
                                "due_date": {
                                    "type": "string",
                                    "description": "New due date in ISO format"
                                },
                                "tags": {
                                    "type": "string",
                                    "description": "New comma-separated tags"
                                }
                            },
                            "required": ["task_id"]
                        }
                    }
                },
                {
                    "type": "function",
                    "function": {
                        "name": "delete_task",
                        "description": "Delete a task from the user's list",
                        "parameters": {
                            "type": "object",
                            "properties": {
                                "task_id": {
                                    "type": "string",
                                    "description": "The UUID of the task to delete"
                                }
                            },
                            "required": ["task_id"]
                        }
                    }
                }
            ]

            # Call OpenAI API with tools
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                tools=task_management_tools,
                tool_choice="auto",  # Let AI decide when to use tools
                temperature=0.7,  # Balanced creativity/consistency
                max_tokens=500,  # Limit response length for speed
            )

            assistant_message = response.choices[0].message

            # Handle tool calls if present
            if assistant_message.tool_calls:
                tool_results = []

                # Execute all tool calls in parallel for performance
                tasks = []
                for tool_call in assistant_message.tool_calls:
                    tool_name = tool_call.function.name
                    tool_args = json.loads(tool_call.function.arguments)
                    # Add user_id to the arguments for MCP tools
                    tool_args['user_id'] = user_id
                    tasks.append(self.execute_mcp_tool_call(tool_name, tool_args))

                # Await all tools concurrently
                tool_results = await asyncio.gather(*tasks, return_exceptions=True)

                # Add tool results to messages
                messages.append({
                    "role": "assistant",
                    "content": assistant_message.content or "",
                    "tool_calls": assistant_message.tool_calls
                })

                for tool_call, result in zip(assistant_message.tool_calls, tool_results):
                    if isinstance(result, Exception):
                        result_content = f"Error: {str(result)}"
                    else:
                        result_content = json.dumps(result)

                    messages.append({
                        "role": "tool",
                        "tool_call_id": tool_call.id,
                        "content": result_content
                    })

                # Get final response after tool execution
                final_response = await self.client.chat.completions.create(
                    model=self.model,
                    messages=messages,
                    temperature=0.7,
                    max_tokens=300,  # Shorter for acknowledgment
                )

                response_text = final_response.choices[0].message.content or "Operation completed."
            else:
                # No tool calls, return direct response
                response_text = assistant_message.content or "I'm not sure how to help with that."

            # Performance logging
            elapsed = time.time() - start_time
            print(f"[PERF] Agent response time: {elapsed:.2f}s")

            return response_text

        except Exception as e:
            import traceback
            error_details = traceback.format_exc()
            print(f"[ERROR] Agent processing failed: {str(e)}")
            print(f"[ERROR] Full traceback:\n{error_details}")
            # Re-raise so chat.py can log and handle it
            raise

    async def execute_mcp_tool_call(self, tool_name: str, tool_args: Dict[str, Any]) -> Any:
        """
        Execute an MCP tool call with the given arguments.
        """
        return await self.mcp_connector.execute_mcp_tool(
            tool_name,
            {k: v for k, v in tool_args.items() if k != 'user_id'},  # Remove user_id from args passed to MCP
            tool_args.get('user_id', '')  # Pass user_id separately
        )

    def format_history_for_context(
        self,
        conversation_history: List[Dict[str, str]],
        max_messages: Optional[int] = None
    ) -> List[ChatCompletionMessageParam]:
        """
        Format conversation history for AI context with smart truncation.

        Performance optimization: Limits context to recent messages only,
        reducing token count and API latency.

        Args:
            conversation_history: List of messages in format [{"role": "user|assistant", "content": "..."}]
            max_messages: Maximum number of messages (default: self.max_context_messages)

        Returns:
            List[ChatCompletionMessageParam]: Formatted messages for OpenAI API
        """
        if not conversation_history:
            return []

        limit = max_messages or self.max_context_messages

        # Take most recent messages for context
        recent_messages = conversation_history[-limit:] if len(conversation_history) > limit else conversation_history

        # Format for OpenAI API
        formatted: List[ChatCompletionMessageParam] = []
        for msg in recent_messages:
            formatted.append({
                "role": msg["role"],
                "content": msg["content"]
            })

        return formatted


# Global agent instance (singleton for connection reuse)
_agent_instance = None


def get_agent() -> MCPTaskAgent:
    """
    Get or create the global MCPTaskAgent instance.

    Uses singleton pattern to reuse AsyncOpenAI client for better performance.

    Returns:
        MCPTaskAgent: The global agent instance
    """
    global _agent_instance
    if _agent_instance is None:
        _agent_instance = MCPTaskAgent()
    return _agent_instance