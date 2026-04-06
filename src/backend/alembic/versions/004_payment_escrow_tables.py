"""
Payment and escrow tables migration for OPC Hub v4.

Creates transactions, escrow_holds, and refunds tables.
Adds payment_status to group_buys and total_paid to orders.
Revision ID: 004
Revises: 003
Create Date: 2026-04-04
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy import text

# revision identifiers, used by Alembic.
revision: str = '004'
down_revision: Union[str, None] = '003'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create payment/escrow tables and add fields to existing tables."""
    
    # Create transactions table
    op.create_table(
        'transactions',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('order_id', sa.BigInteger(), nullable=True),
        sa.Column('group_buy_id', sa.BigInteger(), nullable=True),
        sa.Column('payer_id', sa.BigInteger(), nullable=False),
        sa.Column('payee_id', sa.BigInteger(), nullable=True),
        sa.Column('amount', sa.Numeric(10, 2), nullable=False),
        sa.Column('fee_amount', sa.Numeric(10, 2), nullable=False),
        sa.Column('payment_method', sa.Enum(
            'wechat_pay', 'alipay', 'balance',
            name='payment_method'
        ), nullable=False),
        sa.Column('status', sa.Enum(
            'pending', 'paid', 'escrow_held',
            'released', 'refunded', 'failed',
            name='transaction_status'
        ), nullable=True),
        sa.Column('paid_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['order_id'], ['orders.id'], ),
        sa.ForeignKeyConstraint(['group_buy_id'], ['group_buys.id'], ),
        sa.ForeignKeyConstraint(['payer_id'], ['users.id'], ),
        sa.ForeignKeyConstraint(['payee_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_transactions_payer_id', 'transactions', ['payer_id'])
    op.create_index('ix_transactions_payee_id', 'transactions', ['payee_id'])
    op.create_index('ix_transactions_order_id', 'transactions', ['order_id'])
    op.create_index('ix_transactions_group_buy_id', 'transactions', ['group_buy_id'])
    op.create_index('ix_transactions_status', 'transactions', ['status'])
    
    # Create escrow_holds table
    op.create_table(
        'escrow_holds',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('transaction_id', sa.BigInteger(), nullable=False),
        sa.Column('held_amount', sa.Numeric(10, 2), nullable=False),
        sa.Column('release_conditions', sa.JSON(), nullable=True),
        sa.Column('scheduled_release_date', sa.DateTime(timezone=True), nullable=True),
        sa.Column('actual_release_date', sa.DateTime(timezone=True), nullable=True),
        sa.Column('status', sa.Enum(
            'holding', 'partially_released', 'released', 'refunded',
            name='escrow_status'
        ), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['transaction_id'], ['transactions.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('transaction_id', name='uq_escrow_holds_transaction_id')
    )
    op.create_index('ix_escrow_holds_transaction_id', 'escrow_holds', ['transaction_id'])
    op.create_index('ix_escrow_holds_status', 'escrow_holds', ['status'])
    op.create_index('ix_escrow_holds_scheduled_release_date', 'escrow_holds', ['scheduled_release_date'])
    
    # Create refunds table
    op.create_table(
        'refunds',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('transaction_id', sa.BigInteger(), nullable=False),
        sa.Column('requested_by', sa.BigInteger(), nullable=False),
        sa.Column('reason', sa.Text(), nullable=False),
        sa.Column('amount', sa.Numeric(10, 2), nullable=False),
        sa.Column('status', sa.Enum(
            'pending', 'approved', 'rejected', 'processed',
            name='refund_status'
        ), nullable=True),
        sa.Column('admin_notes', sa.Text(), nullable=True),
        sa.Column('requested_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('processed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['transaction_id'], ['transactions.id'], ),
        sa.ForeignKeyConstraint(['requested_by'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_refunds_transaction_id', 'refunds', ['transaction_id'])
    op.create_index('ix_refunds_requested_by', 'refunds', ['requested_by'])
    op.create_index('ix_refunds_status', 'refunds', ['status'])
    op.create_index('ix_refunds_requested_at', 'refunds', ['requested_at'])
    
    # Add payment_status column to group_buys
    op.add_column(
        'group_buys',
        sa.Column(
            'payment_status',
            sa.Enum(
                'unpaid', 'paid', 'escrowed', 'released', 'refunded',
                name='group_buy_payment_status'
            ),
            nullable=True,
            comment='Payment status for the group buy'
        )
    )
    op.create_index('ix_group_buys_payment_status', 'group_buys', ['payment_status'])
    # Set default value for existing rows
    op.execute(text("UPDATE group_buys SET payment_status = 'unpaid' WHERE payment_status IS NULL"))
    
    # Add total_paid column to orders
    op.add_column(
        'orders',
        sa.Column(
            'total_paid',
            sa.Numeric(10, 2),
            nullable=True,
            comment='Total amount paid for this order'
        )
    )
    # Set default value for existing rows
    op.execute(text("UPDATE orders SET total_paid = 0 WHERE total_paid IS NULL"))


def downgrade() -> None:
    """Drop payment/escrow tables and remove fields from existing tables."""
    
    # Remove total_paid from orders
    op.drop_column('orders', 'total_paid')
    
    # Remove payment_status from group_buys
    op.drop_index('ix_group_buys_payment_status', table_name='group_buys')
    op.drop_column('group_buys', 'payment_status')
    
    # Drop refunds table
    op.drop_index('ix_refunds_requested_at', table_name='refunds')
    op.drop_index('ix_refunds_status', table_name='refunds')
    op.drop_index('ix_refunds_requested_by', table_name='refunds')
    op.drop_index('ix_refunds_transaction_id', table_name='refunds')
    op.drop_table('refunds')
    
    # Drop escrow_holds table
    op.drop_index('ix_escrow_holds_scheduled_release_date', table_name='escrow_holds')
    op.drop_index('ix_escrow_holds_status', table_name='escrow_holds')
    op.drop_index('ix_escrow_holds_transaction_id', table_name='escrow_holds')
    op.drop_table('escrow_holds')
    
    # Drop transactions table
    op.drop_index('ix_transactions_status', table_name='transactions')
    op.drop_index('ix_transactions_group_buy_id', table_name='transactions')
    op.drop_index('ix_transactions_order_id', table_name='transactions')
    op.drop_index('ix_transactions_payee_id', table_name='transactions')
    op.drop_index('ix_transactions_payer_id', table_name='transactions')
    op.drop_table('transactions')
    
    # Drop enum types
    op.execute("DROP TYPE IF EXISTS refund_status")
    op.execute("DROP TYPE IF EXISTS escrow_status")
    op.execute("DROP TYPE IF EXISTS transaction_status")
    op.execute("DROP TYPE IF EXISTS payment_method")
    op.execute("DROP TYPE IF EXISTS group_buy_payment_status")
