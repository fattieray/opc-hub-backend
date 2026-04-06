"""
Initial schema migration for OPC Hub v4.

Creates all 14 database tables with indexes and constraints.
Revision ID: 001
Revises: 
Create Date: 2026-04-04
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '001'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create all tables for OPC Hub v4 initial schema."""
    
    # Create users table
    op.create_table(
        'users',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('role', sa.Enum('learner', 'enterprise', name='user_role'), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=True),
        sa.Column('avatar_url', sa.String(length=500), nullable=True),
        sa.Column('phone', sa.String(length=20), nullable=True),
        sa.Column('wechat_openid', sa.String(length=128), nullable=True),
        sa.Column('password_hash', sa.String(length=256), nullable=True),
        sa.Column('status', sa.Enum('active', 'suspended', name='user_status'), nullable=True),
        sa.Column('last_login_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('phone'),
        sa.UniqueConstraint('wechat_openid')
    )
    op.create_index('ix_users_wechat_openid', 'users', ['wechat_openid'])
    op.create_index('ix_users_phone', 'users', ['phone'])
    op.create_index('ix_users_status', 'users', ['status'])
    
    # Create user_profiles table
    op.create_table(
        'user_profiles',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('user_id', sa.BigInteger(), nullable=False),
        sa.Column('bio', sa.Text(), nullable=True),
        sa.Column('skills', sa.JSON(), nullable=True),
        sa.Column('experience_level', sa.Enum('beginner', 'intermediate', 'advanced', 'expert', name='exp_level'), nullable=True),
        sa.Column('verified', sa.Boolean(), nullable=True),
        sa.Column('rating', sa.Numeric(precision=3, scale=2), nullable=True),
        sa.Column('total_orders', sa.Integer(), nullable=True),
        sa.Column('completed_orders', sa.Integer(), nullable=True),
        sa.Column('location', sa.String(length=100), nullable=True),
        sa.Column('hourly_rate', sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column('assessment_results', sa.JSON(), nullable=True),
        sa.Column('recommended_path', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('user_id')
    )
    op.create_index('ix_user_profiles_user_id', 'user_profiles', ['user_id'])
    op.create_index('ix_user_profiles_experience_level', 'user_profiles', ['experience_level'])
    
    # Create courses table
    op.create_table(
        'courses',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('title', sa.String(length=200), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('instructor_id', sa.BigInteger(), nullable=True),
        sa.Column('price', sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column('duration_hours', sa.Numeric(precision=5, scale=1), nullable=True),
        sa.Column('level', sa.Enum('beginner', 'intermediate', 'advanced', name='course_level'), nullable=True),
        sa.Column('category', sa.String(length=50), nullable=True),
        sa.Column('category_tags', sa.JSON(), nullable=True),
        sa.Column('cover_image_url', sa.String(length=500), nullable=True),
        sa.Column('status', sa.Enum('draft', 'published', 'archived', name='course_status'), nullable=True),
        sa.Column('student_count', sa.Integer(), nullable=True),
        sa.Column('rating', sa.Numeric(precision=3, scale=2), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['instructor_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_courses_category', 'courses', ['category'])
    op.create_index('ix_courses_status', 'courses', ['status'])
    op.create_index('ix_courses_instructor_id', 'courses', ['instructor_id'])
    
    # Create lessons table
    op.create_table(
        'lessons',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('course_id', sa.BigInteger(), nullable=False),
        sa.Column('module_number', sa.Integer(), nullable=False),
        sa.Column('module_title', sa.String(length=200), nullable=True),
        sa.Column('lesson_number', sa.Integer(), nullable=False),
        sa.Column('title', sa.String(length=200), nullable=False),
        sa.Column('duration_seconds', sa.Integer(), nullable=True),
        sa.Column('video_url', sa.String(length=500), nullable=True),
        sa.Column('sort_order', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['course_id'], ['courses.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    
    # Create enrollments table
    op.create_table(
        'enrollments',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('user_id', sa.BigInteger(), nullable=False),
        sa.Column('course_id', sa.BigInteger(), nullable=False),
        sa.Column('progress_percent', sa.Numeric(precision=5, scale=2), nullable=True),
        sa.Column('enrolled_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('certificate_url', sa.String(length=500), nullable=True),
        sa.Column('last_accessed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['course_id'], ['courses.id'], ),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('user_id', 'course_id', name='uq_user_course')
    )
    op.create_index('ix_enrollments_user_id', 'enrollments', ['user_id'])
    op.create_index('ix_enrollments_course_id', 'enrollments', ['course_id'])
    
    # Create lesson_progress table
    op.create_table(
        'lesson_progress',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('user_id', sa.BigInteger(), nullable=False),
        sa.Column('lesson_id', sa.BigInteger(), nullable=False),
        sa.Column('watched_seconds', sa.Integer(), nullable=True),
        sa.Column('completed', sa.Boolean(), nullable=True),
        sa.Column('notes', sa.JSON(), nullable=True),
        sa.Column('last_accessed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['lesson_id'], ['lessons.id'], ),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('user_id', 'lesson_id', name='uq_user_lesson')
    )
    
    # Create orders table
    op.create_table(
        'orders',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('enterprise_id', sa.BigInteger(), nullable=False),
        sa.Column('title', sa.String(length=200), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('category', sa.String(length=50), nullable=True),
        sa.Column('subcategory', sa.String(length=50), nullable=True),
        sa.Column('budget_min', sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column('budget_max', sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column('timeline_days', sa.Integer(), nullable=True),
        sa.Column('skills_required', sa.JSON(), nullable=True),
        sa.Column('deliverables', sa.JSON(), nullable=True),
        sa.Column('status', sa.Enum('draft', 'open', 'matching', 'in_progress', 'delivered', 'completed', 'cancelled', name='order_status'), nullable=True),
        sa.Column('difficulty_level', sa.Enum('easy', 'intermediate', 'advanced', 'expert', name='difficulty_level'), nullable=True),
        sa.Column('posted_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('deadline', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['enterprise_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_orders_enterprise_id', 'orders', ['enterprise_id'])
    op.create_index('ix_orders_status', 'orders', ['status'])
    op.create_index('ix_orders_category', 'orders', ['category'])
    op.create_index('ix_orders_posted_at', 'orders', ['posted_at'])
    
    # Create applications table
    op.create_table(
        'applications',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('order_id', sa.BigInteger(), nullable=False),
        sa.Column('opc_user_id', sa.BigInteger(), nullable=False),
        sa.Column('proposal_text', sa.Text(), nullable=True),
        sa.Column('timeline_proposed', sa.Integer(), nullable=True),
        sa.Column('budget_proposed', sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column('experience_refs', sa.JSON(), nullable=True),
        sa.Column('status', sa.Enum('pending', 'accepted', 'rejected', 'withdrawn', name='application_status'), nullable=True),
        sa.Column('match_score', sa.Numeric(precision=5, scale=2), nullable=True),
        sa.Column('applied_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['opc_user_id'], ['users.id'], ),
        sa.ForeignKeyConstraint(['order_id'], ['orders.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('order_id', 'opc_user_id', name='uq_order_opc')
    )
    op.create_index('ix_applications_order_id', 'applications', ['order_id'])
    op.create_index('ix_applications_opc_user_id', 'applications', ['opc_user_id'])
    op.create_index('ix_applications_status', 'applications', ['status'])
    
    # Create assignments table
    op.create_table(
        'assignments',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('order_id', sa.BigInteger(), nullable=False),
        sa.Column('opc_user_id', sa.BigInteger(), nullable=False),
        sa.Column('agreed_budget', sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column('agreed_timeline_days', sa.Integer(), nullable=True),
        sa.Column('status', sa.Enum('pending_start', 'active', 'completed', 'disputed', 'cancelled', name='assignment_status'), nullable=True),
        sa.Column('accepted_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('start_date', sa.Date(), nullable=True),
        sa.Column('deadline_date', sa.Date(), nullable=True),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['opc_user_id'], ['users.id'], ),
        sa.ForeignKeyConstraint(['order_id'], ['orders.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_assignments_order_id', 'assignments', ['order_id'])
    op.create_index('ix_assignments_opc_user_id', 'assignments', ['opc_user_id'])
    op.create_index('ix_assignments_status', 'assignments', ['status'])
    
    # Create milestones table
    op.create_table(
        'milestones',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('assignment_id', sa.BigInteger(), nullable=False),
        sa.Column('sequence_number', sa.Integer(), nullable=False),
        sa.Column('title', sa.String(length=200), nullable=False),
        sa.Column('requirements', sa.Text(), nullable=True),
        sa.Column('due_date', sa.Date(), nullable=True),
        sa.Column('status', sa.Enum('pending', 'in_progress', 'submitted', 'approved', 'rejected', name='milestone_status'), nullable=True),
        sa.Column('submission_url', sa.String(length=500), nullable=True),
        sa.Column('submission_notes', sa.Text(), nullable=True),
        sa.Column('submitted_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('approved_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('reviewer_feedback', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['assignment_id'], ['assignments.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    
    # Create agent_logs table
    op.create_table(
        'agent_logs',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('agent_type', sa.Enum('career', 'sales', 'demand', 'pm', name='agent_type'), nullable=False),
        sa.Column('user_id', sa.BigInteger(), nullable=False),
        sa.Column('session_id', sa.String(length=64), nullable=False),
        sa.Column('input_data', sa.JSON(), nullable=True),
        sa.Column('output_data', sa.JSON(), nullable=True),
        sa.Column('human_override', sa.JSON(), nullable=True),
        sa.Column('latency_ms', sa.Integer(), nullable=True),
        sa.Column('error', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_agent_logs_agent_type', 'agent_logs', ['agent_type'])
    op.create_index('ix_agent_logs_user_id', 'agent_logs', ['user_id'])
    op.create_index('ix_agent_logs_session_id', 'agent_logs', ['session_id'])
    op.create_index('ix_agent_logs_created_at', 'agent_logs', ['created_at'])
    
    # Create assessments table
    op.create_table(
        'assessments',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('user_id', sa.BigInteger(), nullable=False),
        sa.Column('status', sa.Enum('in_progress', 'completed', 'abandoned', name='assessment_status'), nullable=True),
        sa.Column('current_stage', sa.Integer(), nullable=True),
        sa.Column('results', sa.JSON(), nullable=True),
        sa.Column('recommended_path', sa.JSON(), nullable=True),
        sa.Column('conversation_history', sa.JSON(), nullable=True),
        sa.Column('extracted_answers', sa.JSON(), nullable=True),
        sa.Column('started_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_assessments_user_id', 'assessments', ['user_id'])
    op.create_index('ix_assessments_status', 'assessments', ['status'])
    
    # Create notifications table
    op.create_table(
        'notifications',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('user_id', sa.BigInteger(), nullable=False),
        sa.Column('type', sa.Enum('order_match', 'milestone', 'system', 'achievement', 'agent', name='notification_type'), nullable=False),
        sa.Column('title', sa.String(length=200), nullable=False),
        sa.Column('message', sa.Text(), nullable=True),
        sa.Column('related_entity_type', sa.String(length=50), nullable=True),
        sa.Column('related_entity_id', sa.BigInteger(), nullable=True),
        sa.Column('read_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_notifications_user_id', 'notifications', ['user_id'])
    op.create_index('ix_notifications_read_at', 'notifications', ['read_at'])
    op.create_index('ix_notifications_type', 'notifications', ['type'])
    
    # Create search_history table
    op.create_table(
        'search_history',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('user_id', sa.BigInteger(), nullable=False),
        sa.Column('query', sa.String(length=200), nullable=False),
        sa.Column('result_count', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_search_history_user_id', 'search_history', ['user_id'])


def downgrade() -> None:
    """Drop all tables in reverse dependency order."""
    
    # Drop in reverse dependency order to avoid FK constraint errors
    op.drop_index('ix_search_history_user_id', table_name='search_history')
    op.drop_table('search_history')
    
    op.drop_index('ix_notifications_type', table_name='notifications')
    op.drop_index('ix_notifications_read_at', table_name='notifications')
    op.drop_index('ix_notifications_user_id', table_name='notifications')
    op.drop_table('notifications')
    
    op.drop_index('ix_assessments_status', table_name='assessments')
    op.drop_index('ix_assessments_user_id', table_name='assessments')
    op.drop_table('assessments')
    
    op.drop_index('ix_agent_logs_created_at', table_name='agent_logs')
    op.drop_index('ix_agent_logs_session_id', table_name='agent_logs')
    op.drop_index('ix_agent_logs_user_id', table_name='agent_logs')
    op.drop_index('ix_agent_logs_agent_type', table_name='agent_logs')
    op.drop_table('agent_logs')
    
    op.drop_table('milestones')
    
    op.drop_index('ix_assignments_status', table_name='assignments')
    op.drop_index('ix_assignments_opc_user_id', table_name='assignments')
    op.drop_index('ix_assignments_order_id', table_name='assignments')
    op.drop_table('assignments')
    
    op.drop_index('ix_applications_status', table_name='applications')
    op.drop_index('ix_applications_opc_user_id', table_name='applications')
    op.drop_index('ix_applications_order_id', table_name='applications')
    op.drop_table('applications')
    
    op.drop_index('ix_orders_posted_at', table_name='orders')
    op.drop_index('ix_orders_category', table_name='orders')
    op.drop_index('ix_orders_status', table_name='orders')
    op.drop_index('ix_orders_enterprise_id', table_name='orders')
    op.drop_table('orders')
    
    op.drop_table('lesson_progress')
    
    op.drop_index('ix_enrollments_course_id', table_name='enrollments')
    op.drop_index('ix_enrollments_user_id', table_name='enrollments')
    op.drop_table('enrollments')
    
    op.drop_table('lessons')
    
    op.drop_index('ix_courses_instructor_id', table_name='courses')
    op.drop_index('ix_courses_status', table_name='courses')
    op.drop_index('ix_courses_category', table_name='courses')
    op.drop_table('courses')
    
    op.drop_index('ix_user_profiles_experience_level', table_name='user_profiles')
    op.drop_index('ix_user_profiles_user_id', table_name='user_profiles')
    op.drop_table('user_profiles')
    
    op.drop_index('ix_users_status', table_name='users')
    op.drop_index('ix_users_phone', table_name='users')
    op.drop_index('ix_users_wechat_openid', table_name='users')
    op.drop_table('users')
    
    # Drop enum types
    op.execute("DROP TYPE IF EXISTS notification_type")
    op.execute("DROP TYPE IF EXISTS assessment_status")
    op.execute("DROP TYPE IF EXISTS agent_type")
    op.execute("DROP TYPE IF EXISTS milestone_status")
    op.execute("DROP TYPE IF EXISTS assignment_status")
    op.execute("DROP TYPE IF EXISTS application_status")
    op.execute("DROP TYPE IF EXISTS order_status")
    op.execute("DROP TYPE IF EXISTS difficulty_level")
    op.execute("DROP TYPE IF EXISTS course_status")
    op.execute("DROP TYPE IF EXISTS course_level")
    op.execute("DROP TYPE IF EXISTS exp_level")
    op.execute("DROP TYPE IF EXISTS user_status")
    op.execute("DROP TYPE IF EXISTS user_role")
