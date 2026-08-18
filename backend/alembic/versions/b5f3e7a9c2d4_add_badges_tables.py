"""add badges tables and catalog

Revision ID: b5f3e7a9c2d4
Revises: a7d4e8c9b2f1
Create Date: 2026-07-30 12:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b5f3e7a9c2d4'
down_revision: Union[str, None] = 'a7d4e8c9b2f1'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Catégorie enum du badge — valeurs minuscules alignées sur le modèle CategorieBadge.
    # L'op.create_table crée automatiquement le type enum une seule fois.
    op.create_table('badges',
    sa.Column('id', sa.UUID(), nullable=False),
    sa.Column('code', sa.String(length=50), nullable=False),
    sa.Column('nom', sa.String(length=255), nullable=False),
    sa.Column('description', sa.Text(), nullable=True),
    sa.Column('emoji', sa.String(length=20), nullable=False),
    sa.Column('categorie', sa.Enum('cours', 'formation', 'quiz', 'performance', 'certificat', name='categoriebadge'), nullable=False),
    sa.Column('criteres', sa.JSON(), nullable=False),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_badges_code'), 'badges', ['code'], unique=True)

    op.create_table('badges_obtenus',
    sa.Column('id', sa.UUID(), nullable=False),
    sa.Column('user_id', sa.UUID(), nullable=False),
    sa.Column('badge_id', sa.UUID(), nullable=False),
    sa.Column('obtenu_le', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.ForeignKeyConstraint(['badge_id'], ['badges.id'], ),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('user_id', 'badge_id', name='uq_user_badge')
    )

    # Seed du catalogue initial de badges
    badges = sa.table(
        'badges',
        sa.column('id', sa.UUID()),
        sa.column('code', sa.String()),
        sa.column('nom', sa.String()),
        sa.column('description', sa.Text()),
        sa.column('emoji', sa.String()),
        sa.column('categorie', sa.String()),
        sa.column('criteres', sa.JSON()),
    )

    import uuid as _uuid

    data = [
        {
            "code": "premier_cours", "nom": "Premier pas !", "emoji": "👣",
            "description": "Tu as terminé ton tout premier cours. Bravo !",
            "categorie": "cours", "criteres": {"type": "premier_cours"},
        },
        {
            "code": "cinq_cours", "nom": "Explorateur", "emoji": "🧭",
            "description": "Tu as terminé 5 cours !",
            "categorie": "cours", "criteres": {"type": "nb_cours", "seuil": 5},
        },
        {
            "code": "dix_cours", "nom": "Aventurier", "emoji": "⚡",
            "description": "Tu as terminé 10 cours !",
            "categorie": "cours", "criteres": {"type": "nb_cours", "seuil": 10},
        },
        {
            "code": "vingt_cours", "nom": "Champion en herbe", "emoji": "🏅",
            "description": "Tu as terminé 20 cours !",
            "categorie": "cours", "criteres": {"type": "nb_cours", "seuil": 20},
        },
        {
            "code": "formation_terminee", "nom": "Diplômé", "emoji": "🎉",
            "description": "Tu as terminé une formation à 100% !",
            "categorie": "formation", "criteres": {"type": "formation_terminee"},
        },
        {
            "code": "certificat", "nom": "Lauréat", "emoji": "🏆",
            "description": "Tu as obtenu un certificat de réussite !",
            "categorie": "certificat", "criteres": {"type": "certificat"},
        },
        {
            "code": "quiz_reussi", "nom": "As des quiz", "emoji": "📝",
            "description": "Tu as réussi un quiz avec au moins 70% de bonnes réponses.",
            "categorie": "quiz", "criteres": {"type": "quiz_reussi"},
        },
        {
            "code": "score_parfait", "nom": "Perfection", "emoji": "💯",
            "description": "Tu as obtenu un score parfait (100%) à un quiz.",
            "categorie": "performance", "criteres": {"type": "score_parfait"},
        },
        {
            "code": "chat_nova", "nom": "Explorateur IA", "emoji": "🤖",
            "description": "Tu as discuté avec Nova, ton tuteur IA.",
            "categorie": "quiz", "criteres": {"type": "chat_nova"},
        },
    ]

    op.bulk_insert(badges, [
        {
            "id": _uuid.uuid4(),
            "code": d["code"],
            "nom": d["nom"],
            "description": d["description"],
            "emoji": d["emoji"],
            "categorie": d["categorie"],
            "criteres": d["criteres"],
        }
        for d in data
    ])


def downgrade() -> None:
    op.drop_index(op.f('ix_badges_code'), table_name='badges')
    op.drop_table('badges_obtenus')
    op.drop_table('badges')
    sa.Enum(name='categoriebadge').drop(op.get_bind(), checkfirst=True)
