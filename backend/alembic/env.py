import sys
from pathlib import Path
from app.models.user import User
sys.path.append(str(Path(__file__).resolve().parents[1]))

from logging.config import fileConfig

from sqlalchemy import engine_from_config, pool

from alembic import context

from app.core.config import settings
from app.database.base import Base
from app.models.agence import Agence
from app.models.formation import Formation, Module, Chapitre, Cours, Ressource
from app.models.formation import Formation, Module, Cours, Ressource
from app.models.progression import Inscription, CoursProgression
from app.models.activite import Activite, Question, Soumission
from app.models.certificat import Certificat
from app.models.conversation import Conversation, Message
from app.models.chat_ia import ChatIASession, ChatIAMessage, RoleMessageIA
from app.models.evaluation import Evaluation, EvaluationQuestion, EvaluationSoumission
# import de TOUS les modèles pour qu'Alembic les détecte
# (on ajoutera les imports ici au fur et à mesure des sprints)
# from app.models.user import User
from app.models.notification import Notification
from app.models.quiz_ia import QuizIAResultat
from app.models.badge import Badge, BadgeObtenu
config = context.config
config.set_main_option("sqlalchemy.url", settings.DATABASE_URL)

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata

def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode.

    This configures the context with just a URL
    and not an Engine, though an Engine is acceptable
    here as well.  By skipping the Engine creation
    we don't even need a DBAPI to be available.

    Calls to context.execute() here emit the given string to the
    script output.

    """
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode.

    In this scenario we need to create an Engine
    and associate a connection with the context.

    """
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection, target_metadata=target_metadata
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
