"""add age to users

Revision ID: a7d4e8c9b2f1
Revises: 729b810a0607
Create Date: 2026-07-30 09:58:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "a7d4e8c9b2f1"
down_revision: Union[str, None] = "729b810a0607"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("users", sa.Column("age", sa.Integer(), nullable=True))


def downgrade() -> None:
    op.drop_column("users", "age")
