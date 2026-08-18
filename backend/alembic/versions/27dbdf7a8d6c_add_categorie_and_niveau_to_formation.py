"""add categorie and niveau to formation

Revision ID: 27dbdf7a8d6c
Revises: b5f3e7a9c2d4
Create Date: 2026-08-18 09:52:45.764935

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '27dbdf7a8d6c'
down_revision: Union[str, None] = 'b5f3e7a9c2d4'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Création des types ENUM PostgreSQL
    categorie_enum = sa.Enum(
        'SCRATCH',
        'PYTHON',
        'ALGORITHMES',
        'ROBOTIQUE',
        'CYBERSECURITE',
        'IA',
        name='categorieformation'
    )

    niveau_enum = sa.Enum(
        'DEBUTANT',
        'INTERMEDIAIRE',
        'AVANCE',
        name='niveauformation'
    )

    # Créer les ENUM dans PostgreSQL avant de créer les colonnes
    categorie_enum.create(op.get_bind(), checkfirst=True)
    niveau_enum.create(op.get_bind(), checkfirst=True)

    # Ajouter les colonnes
    op.add_column(
        'formations',
        sa.Column(
            'categorie',
            categorie_enum,
            nullable=True
        )
    )

    op.add_column(
        'formations',
        sa.Column(
            'niveau',
            niveau_enum,
            nullable=True
        )
    )


def downgrade() -> None:
    # Supprimer les colonnes
    op.drop_column('formations', 'niveau')
    op.drop_column('formations', 'categorie')

    # Supprimer les types ENUM PostgreSQL
    niveau_enum = sa.Enum(
        'DEBUTANT',
        'INTERMEDIAIRE',
        'AVANCE',
        name='niveauformation'
    )

    categorie_enum = sa.Enum(
        'SCRATCH',
        'PYTHON',
        'ALGORITHMES',
        'ROBOTIQUE',
        'CYBERSECURITE',
        'IA',
        name='categorieformation'
    )

    niveau_enum.drop(op.get_bind(), checkfirst=True)
    categorie_enum.drop(op.get_bind(), checkfirst=True)