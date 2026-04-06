"""
Check-in tables migration for OPC Hub v4.

Creates check_ins and check_in_rules tables.
Revision ID: 003
Revises: 002
Create Date: 2026-04-04
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '003'
down_revision: Union[str, None] = '002'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create check-in tables with indexes and constraints."""
    
    # Create check_ins table
    op.create_table(
        'check_ins',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('user_id', sa.BigInteger(), nullable=False),
        sa.Column('group_buy_id', sa.BigInteger(), nullable=True),
        sa.Column('assignment_id', sa.BigInteger(), nullable=True),
        sa.Column('check_in_date', sa.Date(), nullable=False),
        sa.Column('check_in_type', sa.Enum(
            'daily_study', 'milestone_proof', 'attendance',
            name='check_in_type'
        ), nullable=False),
        sa.Column('proof_url', sa.String(length=500), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('status', sa.Enum(
            'pending', 'verified', 'rejected',
            name='check_in_status'
        ), nullable=True),
        sa.Column('verified_by', sa.BigInteger(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['assignment_id'], ['assignments.id'], ),
        sa.ForeignKeyConstraint(['group_buy_id'], ['group_buys.id'], ),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.ForeignKeyConstraint(['verified_by'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint(
            'user_id', 'group_buy_id', 'check_in_date',
            name='uq_check_in_user_group_date',
            deferrable=True,
            initially='DEFERRED'
        )
    )
    op.create_index('ix_check_ins_user_id', 'check_ins', ['user_id'])
    op.create_index('ix_check_ins_group_buy_id', 'check_ins', ['group_buy_id'])
    op.create_index('ix_check_ins_assignment_id', 'check_ins', ['assignment_id'])
    op.create_index('ix_check_ins_check_in_date', 'check_ins', ['check_in_date'])
    op.create_index('ix_check_ins_status', 'check_ins', ['status'])
    op.create_index('ix_check_ins_verified_by', 'check_ins', ['verified_by'])
    
    # Create check_in_rules table
    op.create_table(
        'check_in_rules',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('group_buy_id', sa.BigInteger(), nullable=True),
        sa.Column('assignment_id', sa.BigInteger(), nullable=True),
        sa.Column('frequency', sa.Enum(
            'daily', 'weekly', 'per_milestone',
            name='check_in_frequency'
        ), nullable=False),
        sa.Column('required_count_per_period', sa.Integer(), nullable=False),
        sa.Column('penalty_type', sa.Enum(
            'warning', 'fee_deduction', 'removal',
            name='check_in_penalty_type'
        ), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['assignment_id'], ['assignments.id'], ),
        sa.ForeignKeyConstraint(['group_buy_id'], ['group_buys.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_check_in_rules_group_buy_id', 'check_in_rules', ['group_buy_id'])
    op.create_index('ix_check_in_rules_assignment_id', 'check_in_rules', ['assignment_id'])
    op.create_index('ix_check_in_rules_is_active', 'check_in_rules', ['is_active'])


def downgrade() -> None:
    """Drop check-in tables in reverse dependency order."""
    
    # Drop check_in_rules table
    op.drop_index('ix_check_in_rules_is_active', table_name='check_in_rules')
    op.drop_index('ix_check_in_rules_assignment_id', table_name='check_in_rules')
    op.drop_index('ix_check_in_rules_group_buy_id', table_name='check_in_rules')
    op.drop_table('check_in_rules')
    
    # Drop check_ins table
    op.drop_index('ix_check_ins_verified_by', table_name='check_ins')
    op.drop_index('ix_check_ins_status', table_name='check_ins')
    op.drop_index('ix_check_ins_check_in_date', table_name='check_ins')
    op.drop_index('ix_check_ins_assignment_id', table_name='check_ins')
    op.drop_index('ix_check_ins_group_buy_id', table_name='check_ins')
    op.drop_index('ix_check_ins_user_id', table_name='check_ins')
    op.drop_table('check_ins')
    
    # Drop enum types
    op.execute("DROP TYPE IF EXISTS check_in_penalty_type")
    op.execute("DROP TYPE IF EXISTS check_in_frequency")
    op.execute("DROP TYPE IF EXISTS check_in_status")
    op.execute("DROP TYPE IF EXISTS check_in_type")
