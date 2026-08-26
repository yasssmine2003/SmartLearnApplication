"""add user presence and login history"""
from alembic import op
import sqlalchemy as sa

revision = "d1e2f3a4b5c6"
down_revision = "520335fd66bb"
branch_labels = None
depends_on = None

def upgrade():
    #op.add_column("users", sa.Column("is_online", sa.Boolean(), nullable=False, server_default=sa.false()))
    #op.add_column("users", sa.Column("last_seen_at", sa.DateTime(timezone=True), nullable=True))
    #op.add_column("users", sa.Column("last_login_at", sa.DateTime(timezone=True), nullable=True))
    op.create_table(
        "login_history",
        sa.Column("id", sa.UUID(), primary_key=True),
        sa.Column("user_id", sa.UUID(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("login_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("logout_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_login_history_user_id", "login_history", ["user_id"])

def downgrade():
    op.drop_index("ix_login_history_user_id", table_name="login_history")
    op.drop_table("login_history")
    op.drop_column("users", "last_login_at")
    op.drop_column("users", "last_seen_at")
    op.drop_column("users", "is_online")
