"""add revert_script to targets

Revision ID: 001
Revises:
Create Date: 2026-05-12
"""
from alembic import op
import sqlalchemy as sa

revision = '001'
down_revision = '74acce994be3'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column('targets', sa.Column('revert_script', sa.String(512), nullable=True))


def downgrade() -> None:
    op.drop_column('targets', 'revert_script')
