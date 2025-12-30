"""Add conversations and messages tables

Revision ID: 001
Revises:
Create Date: 2025-12-26 16:30:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '001'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """
    Create conversations and messages tables with proper indexes and constraints.

    Tables:
    - conversation: Stores chat sessions between user and AI
    - message: Stores individual messages within conversations

    Indexes:
    - conversations: (user_id, updated_at DESC) for efficient user conversation listing
    - messages: (conversation_id, created_at ASC) for efficient message ordering
    - messages: (user_id) for user-based filtering

    Foreign Keys:
    - conversation.user_id -> user.id
    - message.conversation_id -> conversation.id (ON DELETE CASCADE)
    - message.user_id -> user.id
    """

    # Create conversation table
    op.create_table(
        'conversation',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['user.id'], name='fk_conversation_user_id'),
        sa.PrimaryKeyConstraint('id', name='pk_conversation')
    )

    # Create indexes for conversation table
    # Index on user_id for filtering conversations by user
    op.create_index(
        'ix_conversation_user_id',
        'conversation',
        ['user_id'],
        unique=False
    )

    # Composite index on (user_id, updated_at DESC) for efficient sorting
    op.create_index(
        'ix_conversation_user_updated',
        'conversation',
        ['user_id', sa.text('updated_at DESC')],
        unique=False
    )

    # Index on created_at for general sorting
    op.create_index(
        'ix_conversation_created_at',
        'conversation',
        ['created_at'],
        unique=False
    )

    # Index on updated_at for general sorting
    op.create_index(
        'ix_conversation_updated_at',
        'conversation',
        ['updated_at'],
        unique=False
    )

    # Create message table
    op.create_table(
        'message',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('conversation_id', sa.Integer(), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('role', sa.String(), nullable=False),
        sa.Column('content', sa.String(length=10000), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(
            ['conversation_id'],
            ['conversation.id'],
            name='fk_message_conversation_id',
            ondelete='CASCADE'
        ),
        sa.ForeignKeyConstraint(['user_id'], ['user.id'], name='fk_message_user_id'),
        sa.PrimaryKeyConstraint('id', name='pk_message')
    )

    # Create indexes for message table
    # Index on conversation_id for filtering messages by conversation
    op.create_index(
        'ix_message_conversation_id',
        'message',
        ['conversation_id'],
        unique=False
    )

    # Composite index on (conversation_id, created_at ASC) for efficient message ordering
    op.create_index(
        'ix_message_conversation_created',
        'message',
        ['conversation_id', sa.text('created_at ASC')],
        unique=False
    )

    # Index on user_id for filtering messages by user
    op.create_index(
        'ix_message_user_id',
        'message',
        ['user_id'],
        unique=False
    )

    # Index on created_at for general sorting
    op.create_index(
        'ix_message_created_at',
        'message',
        ['created_at'],
        unique=False
    )

    # Add check constraint to ensure role is either 'user' or 'assistant'
    op.create_check_constraint(
        'ck_message_role',
        'message',
        "role IN ('user', 'assistant')"
    )


def downgrade() -> None:
    """
    Drop conversations and messages tables and their associated indexes.

    This will cascade delete all messages when conversations are dropped.
    """

    # Drop message table (includes all indexes and constraints)
    op.drop_table('message')

    # Drop conversation table (includes all indexes and constraints)
    op.drop_table('conversation')
