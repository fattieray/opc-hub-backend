"""
Group buy tables migration for OPC Hub v4.

Creates group_buys, group_buy_members, and group_buy_votes tables.
Revision ID: 002
Revises: 001
Create Date: 2026-04-04
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '002'
down_revision: Union[str, None] = '001'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create group buy tables with indexes and constraints."""
    
    # Create group_buys table
    op.create_table(
        'group_buys',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('leader_id', sa.BigInteger(), nullable=False),
        sa.Column('title', sa.String(length=200), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('category', sa.String(length=50), nullable=False),
        sa.Column('target_members', sa.Integer(), nullable=False),
        sa.Column('current_members', sa.Integer(), nullable=False),
        sa.Column('price_tiers', sa.JSON(), nullable=True),
        sa.Column('status', sa.Enum(
            'recruiting', 'pending_vote', 'matched',
            'in_progress', 'completed', 'cancelled',
            name='group_buy_status'
        ), nullable=True),
        sa.Column('deadline', sa.DateTime(timezone=True), nullable=False),
        sa.Column('order_id', sa.BigInteger(), nullable=True),
        sa.Column('skills_required', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['leader_id'], ['users.id'], ),
        sa.ForeignKeyConstraint(['order_id'], ['orders.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_group_buys_leader_id', 'group_buys', ['leader_id'])
    op.create_index('ix_group_buys_status', 'group_buys', ['status'])
    op.create_index('ix_group_buys_category', 'group_buys', ['category'])
    op.create_index('ix_group_buys_deadline', 'group_buys', ['deadline'])
    
    # Create group_buy_members table
    op.create_table(
        'group_buy_members',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('group_buy_id', sa.BigInteger(), nullable=False),
        sa.Column('user_id', sa.BigInteger(), nullable=False),
        sa.Column('role', sa.Enum('leader', 'member', name='group_buy_member_role'), nullable=False),
        sa.Column('joined_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('status', sa.Enum('active', 'withdrawn', name='group_buy_member_status'), nullable=False),
        sa.ForeignKeyConstraint(['group_buy_id'], ['group_buys.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('group_buy_id', 'user_id', name='uq_group_buy_user')
    )
    op.create_index('ix_group_buy_members_group_buy_id', 'group_buy_members', ['group_buy_id'])
    op.create_index('ix_group_buy_members_user_id', 'group_buy_members', ['user_id'])
    op.create_index('ix_group_buy_members_status', 'group_buy_members', ['status'])
    
    # Create group_buy_votes table
    op.create_table(
        'group_buy_votes',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('group_buy_id', sa.BigInteger(), nullable=False),
        sa.Column('application_id', sa.BigInteger(), nullable=False),
        sa.Column('user_id', sa.BigInteger(), nullable=False),
        sa.Column('vote', sa.Enum('approve', 'reject', name='group_buy_vote_type'), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['group_buy_id'], ['group_buys.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['application_id'], ['applications.id'], ),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('group_buy_id', 'application_id', 'user_id', name='uq_group_buy_app_user')
    )
    op.create_index('ix_group_buy_votes_group_buy_id', 'group_buy_votes', ['group_buy_id'])
    op.create_index('ix_group_buy_votes_application_id', 'group_buy_votes', ['application_id'])
    op.create_index('ix_group_buy_votes_user_id', 'group_buy_votes', ['user_id'])


def downgrade() -> None:
    """Drop group buy tables in reverse dependency order."""
    
    # Drop group_buy_votes table
    op.drop_index('ix_group_buy_votes_user_id', table_name='group_buy_votes')
    op.drop_index('ix_group_buy_votes_application_id', table_name='group_buy_votes')
    op.drop_index('ix_group_buy_votes_group_buy_id', table_name='group_buy_votes')
    op.drop_table('group_buy_votes')
    
    # Drop group_buy_members table
    op.drop_index('ix_group_buy_members_status', table_name='group_buy_members')
    op.drop_index('ix_group_buy_members_user_id', table_name='group_buy_members')
    op.drop_index('ix_group_buy_members_group_buy_id', table_name='group_buy_members')
    op.drop_table('group_buy_members')
    
    # Drop group_buys table
    op.drop_index('ix_group_buys_deadline', table_name='group_buys')
    op.drop_index('ix_group_buys_category', table_name='group_buys')
    op.drop_index('ix_group_buys_status', table_name='group_buys')
    op.drop_index('ix_group_buys_leader_id', table_name='group_buys')
    op.drop_table('group_buys')
    
    # Drop enum types
    op.execute("DROP TYPE IF EXISTS group_buy_vote_type")
    op.execute("DROP TYPE IF EXISTS group_buy_member_status")
    op.execute("DROP TYPE IF EXISTS group_buy_member_role")
    op.execute("DROP TYPE IF EXISTS group_buy_status")
