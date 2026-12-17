"""add rsvp logistics and event tasks

Revision ID: 2c8d1a4e9f01
Revises: 9522de1be5f8
Create Date: 2026-12-17 20:02:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "2c8d1a4e9f01"
down_revision: Union[str, Sequence[str], None] = "9522de1be5f8"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create optional RSVP logistics and host event checklist tables."""
    op.create_table(
        "rsvp_logistics",
        sa.Column("id", sa.String(length=32), nullable=False),
        sa.Column("submission_id", sa.String(length=32), nullable=False),
        sa.Column("meal_preference", sa.String(length=24), nullable=False),
        sa.Column("accommodation_needed", sa.Boolean(), nullable=False),
        sa.Column("transport_needed", sa.Boolean(), nullable=False),
        sa.Column("notes", sa.String(length=200), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["submission_id"], ["rsvp_submissions.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("submission_id"),
    )
    op.create_index(op.f("ix_rsvp_logistics_submission_id"), "rsvp_logistics", ["submission_id"], unique=True)

    op.create_table(
        "event_tasks",
        sa.Column("id", sa.String(length=32), nullable=False),
        sa.Column("invitation_id", sa.String(length=32), nullable=False),
        sa.Column("title", sa.String(length=120), nullable=False),
        sa.Column("category", sa.String(length=24), nullable=False),
        sa.Column("done", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["invitation_id"], ["invitations.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_event_tasks_invitation_id"), "event_tasks", ["invitation_id"], unique=False)


def downgrade() -> None:
    """Drop RSVP logistics and event tasks tables."""
    op.drop_index(op.f("ix_event_tasks_invitation_id"), table_name="event_tasks")
    op.drop_table("event_tasks")
    op.drop_index(op.f("ix_rsvp_logistics_submission_id"), table_name="rsvp_logistics")
    op.drop_table("rsvp_logistics")
