"""add attachments and message types to chat

Revision ID: 4e3924ae76c0
Revises: 520335fd66bb
Create Date: 2026-07-18 17:28:38.348866

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '4e3924ae76c0'
down_revision: Union[str, None] = '520335fd66bb'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Crée d'abord le type ENUM PostgreSQL — nécessaire avant de l'utiliser dans une colonne
    typemessage_enum = sa.Enum('TEXTE', 'IMAGE', 'FICHIER', 'ZOOM', name='typemessage')
    typemessage_enum.create(op.get_bind(), checkfirst=True)

    op.add_column(
        'messages',
        sa.Column('type', typemessage_enum, nullable=False, server_default='TEXTE'),
    )
    op.add_column('messages', sa.Column('fichier_url', sa.String(length=500), nullable=True))
    op.add_column('messages', sa.Column('fichier_nom', sa.String(length=255), nullable=True))
    op.add_column('messages', sa.Column('fichier_taille', sa.Integer(), nullable=True))


def downgrade() -> None:
    op.drop_column('messages', 'fichier_taille')
    op.drop_column('messages', 'fichier_nom')
    op.drop_column('messages', 'fichier_url')
    op.drop_column('messages', 'type')
    sa.Enum(name='typemessage').drop(op.get_bind(), checkfirst=True)
