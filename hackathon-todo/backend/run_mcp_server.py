#!/usr/bin/env python3
"""
Script to start the MCP server for the Todo application.
"""

import asyncio
import sys
import os

# Add the backend directory to the path so imports work
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '.'))

from mcp_server.server import main


if __name__ == "__main__":
    print("Starting Todo MCP Server...")
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\nMCP Server stopped by user.")
        sys.exit(0)
    except Exception as e:
        print(f"Error starting MCP Server: {e}")
        sys.exit(1)