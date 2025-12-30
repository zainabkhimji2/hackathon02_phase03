#!/usr/bin/env python3
"""
Database migration helper script for Alembic.

This script provides a convenient interface for common Alembic operations.

Usage:
    python scripts/migrate.py upgrade       # Apply all pending migrations
    python scripts/migrate.py downgrade     # Rollback one migration
    python scripts/migrate.py status        # Show current migration status
    python scripts/migrate.py history       # Show migration history
    python scripts/migrate.py create "msg"  # Create new migration
"""

import sys
import subprocess
from pathlib import Path


def run_alembic_command(command: list[str]) -> int:
    """Run an Alembic command and return the exit code."""
    # Change to the backend directory
    backend_dir = Path(__file__).resolve().parent.parent

    try:
        result = subprocess.run(
            ["alembic"] + command,
            cwd=backend_dir,
            check=True,
            capture_output=False
        )
        return result.returncode
    except subprocess.CalledProcessError as e:
        print(f"Error: Alembic command failed with exit code {e.returncode}")
        return e.returncode
    except FileNotFoundError:
        print("Error: Alembic not found. Please install it: pip install alembic")
        return 1


def upgrade():
    """Apply all pending migrations."""
    print("Applying migrations...")
    return run_alembic_command(["upgrade", "head"])


def downgrade():
    """Rollback the last migration."""
    print("Rolling back one migration...")
    return run_alembic_command(["downgrade", "-1"])


def status():
    """Show current migration status."""
    print("Current migration status:")
    return run_alembic_command(["current"])


def history():
    """Show migration history."""
    print("Migration history:")
    return run_alembic_command(["history", "--verbose"])


def create(message: str = None):
    """Create a new migration."""
    if not message:
        print("Error: Please provide a migration message")
        print("Usage: python scripts/migrate.py create 'Your migration message'")
        return 1

    print(f"Creating new migration: {message}")
    return run_alembic_command(["revision", "--autogenerate", "-m", message])


def show_help():
    """Show help message."""
    print(__doc__)


def main():
    """Main entry point."""
    if len(sys.argv) < 2:
        show_help()
        return 1

    command = sys.argv[1].lower()

    if command == "upgrade":
        return upgrade()
    elif command == "downgrade":
        return downgrade()
    elif command == "status":
        return status()
    elif command == "history":
        return history()
    elif command == "create":
        message = sys.argv[2] if len(sys.argv) > 2 else None
        return create(message)
    elif command in ["help", "-h", "--help"]:
        show_help()
        return 0
    else:
        print(f"Error: Unknown command '{command}'")
        show_help()
        return 1


if __name__ == "__main__":
    sys.exit(main())
