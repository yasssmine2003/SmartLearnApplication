"""merge heads

Revision ID: 2442ab44b997
Revises: 27dbdf7a8d6c, d1e2f3a4b5c6
Create Date: 2026-08-22 11:32:11.809129

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '2442ab44b997'
down_revision: Union[str, None] = ('27dbdf7a8d6c', 'd1e2f3a4b5c6')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
