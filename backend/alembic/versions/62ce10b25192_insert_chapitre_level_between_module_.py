"""insert chapitre level between module and cours

Revision ID: 62ce10b25192
Revises: 8ec266e7fe90
Create Date: 2026-07-22 10:58:22.659352

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = '62ce10b25192'
down_revision: Union[str, None] = '8ec266e7fe90'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Créer la nouvelle table chapitres
    op.create_table(
        'chapitres',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('titre', sa.String(length=255), nullable=False),
        sa.Column('ordre', sa.Integer(), nullable=True),
        sa.Column('module_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.ForeignKeyConstraint(['module_id'], ['modules.id']),
        sa.PrimaryKeyConstraint('id'),
    )

    # 2. Ajouter chapitre_id sur cours, NULLABLE pour l'instant (le temps de la migration de données)
    op.add_column('cours', sa.Column('chapitre_id', postgresql.UUID(as_uuid=True), nullable=True))

    # 3. Créer un chapitre par défaut pour CHAQUE module existant,
    #    puis rattacher tous les cours de ce module à ce chapitre par défaut.
    connection = op.get_bind()

    modules = connection.execute(sa.text("SELECT id FROM modules")).fetchall()
    for (module_id,) in modules:
        chapitre_id = connection.execute(
            sa.text("""
                INSERT INTO chapitres (id, titre, ordre, module_id)
                VALUES (gen_random_uuid(), 'Chapitre 1', 0, :module_id)
                RETURNING id
            """),
            {"module_id": module_id},
        ).scalar()

        connection.execute(
            sa.text("UPDATE cours SET chapitre_id = :chapitre_id WHERE module_id = :module_id"),
            {"chapitre_id": chapitre_id, "module_id": module_id},
        )

    # 4. Maintenant que tous les cours ont un chapitre_id, on peut la rendre obligatoire
    op.alter_column('cours', 'chapitre_id', nullable=False)

    # 5. Retirer l'ancienne colonne module_id de cours (plus utilisée, remplacée par chapitre_id)
    op.drop_constraint('cours_module_id_fkey', 'cours', type_='foreignkey')
    op.drop_column('cours', 'module_id')


def downgrade() -> None:
    op.add_column('cours', sa.Column('module_id', postgresql.UUID(as_uuid=True), nullable=True))
    connection = op.get_bind()
    connection.execute(sa.text("""
        UPDATE cours SET module_id = chapitres.module_id
        FROM chapitres WHERE cours.chapitre_id = chapitres.id
    """))
    op.alter_column('cours', 'module_id', nullable=False)
    op.create_foreign_key('cours_module_id_fkey', 'cours', 'modules', ['module_id'], ['id'])
    op.drop_column('cours', 'chapitre_id')
    op.drop_table('chapitres')