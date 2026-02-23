"""Initial DeedBox schema

Revision ID: 001
Revises:
Create Date: 2025-01-01 00:00:00.000000
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import UUID

revision = "001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # households
    op.create_table(
        "households",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("name", sa.String(200), nullable=False, server_default="Our Home"),
        sa.Column("invite_code", sa.String(20), unique=True),
        sa.Column("user_a_id", UUID(as_uuid=True), nullable=False),
        sa.Column("user_b_id", UUID(as_uuid=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("NOW()")),
        schema="deedbox",
    )
    op.create_index("idx_households_users", "households", ["user_a_id", "user_b_id"], schema="deedbox")

    # properties
    op.create_table(
        "properties",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("household_id", UUID(as_uuid=True), sa.ForeignKey("deedbox.households.id", ondelete="CASCADE"), nullable=False),
        sa.Column("name", sa.String(300), nullable=False),
        sa.Column("address", sa.String(500)),
        sa.Column("city", sa.String(200)),
        sa.Column("state", sa.String(100)),
        sa.Column("zip_code", sa.String(20)),
        sa.Column("property_type", sa.String(50)),
        sa.Column("purchase_date", sa.Date),
        sa.Column("purchase_price", sa.Numeric(12, 2)),
        sa.Column("sq_feet", sa.Integer),
        sa.Column("year_built", sa.Integer),
        sa.Column("notes", sa.Text),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("NOW()")),
        schema="deedbox",
    )
    op.create_index("idx_properties_household", "properties", ["household_id"], schema="deedbox")

    # contractors (before renovations, since renovations FK to contractors)
    op.create_table(
        "contractors",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("household_id", UUID(as_uuid=True), sa.ForeignKey("deedbox.households.id", ondelete="CASCADE"), nullable=False),
        sa.Column("name", sa.String(300), nullable=False),
        sa.Column("company", sa.String(300)),
        sa.Column("trade", sa.String(100)),
        sa.Column("phone", sa.String(30)),
        sa.Column("email", sa.String(300)),
        sa.Column("website", sa.Text),
        sa.Column("rating", sa.SmallInteger),
        sa.Column("notes", sa.Text),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("NOW()")),
        schema="deedbox",
    )
    op.create_index("idx_contractors_household", "contractors", ["household_id"], schema="deedbox")

    # documents
    op.create_table(
        "documents",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("household_id", UUID(as_uuid=True), sa.ForeignKey("deedbox.households.id", ondelete="CASCADE"), nullable=False),
        sa.Column("property_id", UUID(as_uuid=True), sa.ForeignKey("deedbox.properties.id", ondelete="SET NULL")),
        sa.Column("title", sa.String(500), nullable=False),
        sa.Column("category", sa.String(50), nullable=False),
        sa.Column("file_path", sa.Text, nullable=False),
        sa.Column("filename", sa.String(500), nullable=False),
        sa.Column("mime_type", sa.String(100), nullable=False),
        sa.Column("size_bytes", sa.BigInteger, nullable=False),
        sa.Column("notes", sa.Text),
        sa.Column("uploaded_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("NOW()")),
        schema="deedbox",
    )
    op.create_index("idx_documents_household", "documents", ["household_id"], schema="deedbox")
    op.create_index("idx_documents_property", "documents", ["property_id"], schema="deedbox")

    # renovations
    op.create_table(
        "renovations",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("household_id", UUID(as_uuid=True), sa.ForeignKey("deedbox.households.id", ondelete="CASCADE"), nullable=False),
        sa.Column("property_id", UUID(as_uuid=True), sa.ForeignKey("deedbox.properties.id", ondelete="SET NULL")),
        sa.Column("title", sa.String(500), nullable=False),
        sa.Column("description", sa.Text),
        sa.Column("status", sa.String(20), nullable=False, server_default="planned"),
        sa.Column("start_date", sa.Date),
        sa.Column("end_date", sa.Date),
        sa.Column("budget", sa.Numeric(10, 2)),
        sa.Column("actual_cost", sa.Numeric(10, 2)),
        sa.Column("contractor_id", UUID(as_uuid=True), sa.ForeignKey("deedbox.contractors.id", ondelete="SET NULL")),
        sa.Column("notes", sa.Text),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("NOW()")),
        schema="deedbox",
    )
    op.create_index("idx_renovations_household", "renovations", ["household_id"], schema="deedbox")
    op.create_index("idx_renovations_property", "renovations", ["property_id"], schema="deedbox")

    # renovation_photos
    op.create_table(
        "renovation_photos",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("renovation_id", UUID(as_uuid=True), sa.ForeignKey("deedbox.renovations.id", ondelete="CASCADE"), nullable=False),
        sa.Column("file_path", sa.Text, nullable=False),
        sa.Column("filename", sa.String(500), nullable=False),
        sa.Column("mime_type", sa.String(100), nullable=False),
        sa.Column("size_bytes", sa.BigInteger, nullable=False),
        sa.Column("caption", sa.String(500)),
        sa.Column("sort_order", sa.SmallInteger, nullable=False, server_default="0"),
        sa.Column("uploaded_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("NOW()")),
        schema="deedbox",
    )
    op.create_index("idx_renovation_photos_renovation", "renovation_photos", ["renovation_id"], schema="deedbox")

    # appliances
    op.create_table(
        "appliances",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("household_id", UUID(as_uuid=True), sa.ForeignKey("deedbox.households.id", ondelete="CASCADE"), nullable=False),
        sa.Column("property_id", UUID(as_uuid=True), sa.ForeignKey("deedbox.properties.id", ondelete="SET NULL")),
        sa.Column("name", sa.String(300), nullable=False),
        sa.Column("brand", sa.String(200)),
        sa.Column("model_number", sa.String(200)),
        sa.Column("serial_number", sa.String(200)),
        sa.Column("purchase_date", sa.Date),
        sa.Column("warranty_expiry", sa.Date),
        sa.Column("location_in_home", sa.String(200)),
        sa.Column("manual_url", sa.Text),
        sa.Column("notes", sa.Text),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("NOW()")),
        schema="deedbox",
    )
    op.create_index("idx_appliances_household", "appliances", ["household_id"], schema="deedbox")

    # maintenance_tasks
    op.create_table(
        "maintenance_tasks",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("household_id", UUID(as_uuid=True), sa.ForeignKey("deedbox.households.id", ondelete="CASCADE"), nullable=False),
        sa.Column("property_id", UUID(as_uuid=True), sa.ForeignKey("deedbox.properties.id", ondelete="SET NULL")),
        sa.Column("appliance_id", UUID(as_uuid=True), sa.ForeignKey("deedbox.appliances.id", ondelete="SET NULL")),
        sa.Column("title", sa.String(500), nullable=False),
        sa.Column("description", sa.Text),
        sa.Column("frequency_days", sa.Integer),
        sa.Column("last_completed", sa.Date),
        sa.Column("next_due", sa.Date),
        sa.Column("notes", sa.Text),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("NOW()")),
        schema="deedbox",
    )
    op.create_index("idx_maintenance_household", "maintenance_tasks", ["household_id"], schema="deedbox")


def downgrade() -> None:
    for t in ["maintenance_tasks", "appliances", "renovation_photos", "renovations", "documents", "contractors", "properties", "households"]:
        op.drop_table(t, schema="deedbox")
