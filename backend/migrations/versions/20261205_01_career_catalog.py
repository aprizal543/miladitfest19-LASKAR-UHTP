"""Create the approved permanent course and skill catalog."""

import sqlalchemy as sa
from alembic import op

revision = "20261205_01"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "course_providers",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("name", sa.Text(), nullable=False),
        sa.Column("official_url", sa.Text(), nullable=False),
        sa.Column("terms_url", sa.Text()),
        sa.Column("usage_permission_status", sa.Text(), server_default="unknown", nullable=False),
        sa.Column("permission_basis", sa.Text()),
        sa.Column("verified_at", sa.DateTime(timezone=True)),
        sa.Column("next_review_at", sa.DateTime(timezone=True)),
        sa.Column("active", sa.Boolean(), server_default=sa.true(), nullable=False),
        sa.CheckConstraint(
            "usage_permission_status IN ('pending', 'permitted', 'prohibited', 'unknown')",
            name="ck_course_providers_permission_status",
        ),
        schema="career",
    )
    op.create_index(
        "uq_course_providers_name_lower",
        "course_providers",
        [sa.text("lower(name)")],
        unique=True,
        schema="career",
    )

    op.create_table(
        "courses",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("provider_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("provider_course_key", sa.Text()),
        sa.Column("title", sa.Text(), nullable=False),
        sa.Column("official_url", sa.Text(), nullable=False),
        sa.Column("difficulty", sa.Text()),
        sa.Column("language", sa.Text()),
        sa.Column("access_price_amount", sa.Numeric(12, 2)),
        sa.Column("currency", sa.Text()),
        sa.Column("access_price_type", sa.Text()),
        sa.Column("duration_minutes", sa.Integer()),
        sa.Column("prerequisites", sa.ARRAY(sa.Text())),
        sa.Column("permission_status", sa.Text(), server_default="pending", nullable=False),
        sa.Column("permission_basis", sa.Text()),
        sa.Column("availability_status", sa.Text(), server_default="unknown", nullable=False),
        sa.Column("metadata_verified_at", sa.DateTime(timezone=True)),
        sa.Column("last_checked_at", sa.DateTime(timezone=True)),
        sa.Column("next_check_at", sa.DateTime(timezone=True)),
        sa.Column("active", sa.Boolean(), server_default=sa.true(), nullable=False),
        sa.CheckConstraint(
            "permission_status IN ('pending', 'permitted', 'prohibited', 'unknown')",
            name="ck_courses_permission_status",
        ),
        sa.CheckConstraint(
            "availability_status IN ('available', 'unavailable', 'unknown')",
            name="ck_courses_availability_status",
        ),
        sa.CheckConstraint(
            "access_price_amount IS NULL OR access_price_amount >= 0",
            name="ck_courses_nonnegative_price",
        ),
        sa.CheckConstraint(
            "duration_minutes IS NULL OR duration_minutes >= 0",
            name="ck_courses_nonnegative_duration",
        ),
        sa.CheckConstraint(
            "access_price_amount IS NULL OR "
            "(currency IS NOT NULL AND access_price_type IS NOT NULL)",
            name="ck_courses_price_metadata_complete",
        ),
        sa.ForeignKeyConstraint(
            ["provider_id"], ["career.course_providers.id"], ondelete="RESTRICT"
        ),
        sa.UniqueConstraint("provider_id", "official_url", name="uq_courses_provider_url"),
        schema="career",
    )
    op.create_index("ix_courses_provider_id", "courses", ["provider_id"], schema="career")
    op.create_index(
        "ix_courses_eligibility",
        "courses",
        ["permission_status", "availability_status", "active"],
        schema="career",
    )
    op.create_index(
        "uq_courses_provider_key",
        "courses",
        ["provider_id", "provider_course_key"],
        unique=True,
        postgresql_where=sa.text("provider_course_key IS NOT NULL"),
        schema="career",
    )

    op.create_table(
        "skills",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("canonical_name", sa.Text(), nullable=False),
        sa.Column("language", sa.Text(), nullable=False),
        sa.Column("description", sa.Text()),
        sa.Column("active", sa.Boolean(), server_default=sa.true(), nullable=False),
        schema="career",
    )
    op.create_index(
        "uq_skills_name_language_lower",
        "skills",
        [sa.text("lower(canonical_name)"), sa.text("lower(language)")],
        unique=True,
        schema="career",
    )

    op.create_table(
        "skill_aliases",
        sa.Column("id", sa.Uuid(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("skill_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("alias", sa.Text(), nullable=False),
        sa.Column("language", sa.Text(), nullable=False),
        sa.Column("provenance", sa.Text()),
        sa.Column("verification_status", sa.Text(), server_default="pending", nullable=False),
        sa.CheckConstraint(
            "verification_status IN ('pending', 'verified', 'rejected', 'unknown')",
            name="ck_skill_aliases_verification_status",
        ),
        sa.ForeignKeyConstraint(["skill_id"], ["career.skills.id"], ondelete="RESTRICT"),
        schema="career",
    )
    op.create_index(
        "uq_skill_aliases_alias_language_lower",
        "skill_aliases",
        [sa.text("lower(alias)"), sa.text("lower(language)")],
        unique=True,
        schema="career",
    )
    op.create_index("ix_skill_aliases_skill_id", "skill_aliases", ["skill_id"], schema="career")

    op.create_table(
        "course_skills",
        sa.Column("course_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("skill_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("relevance_weight", sa.Numeric(4, 3)),
        sa.Column("mapping_source", sa.Text()),
        sa.CheckConstraint(
            "relevance_weight IS NULL OR (relevance_weight >= 0 AND relevance_weight <= 1)",
            name="ck_course_skills_relevance_weight",
        ),
        sa.ForeignKeyConstraint(["course_id"], ["career.courses.id"], ondelete="RESTRICT"),
        sa.ForeignKeyConstraint(["skill_id"], ["career.skills.id"], ondelete="RESTRICT"),
        sa.PrimaryKeyConstraint("course_id", "skill_id"),
        schema="career",
    )
    op.create_index("ix_course_skills_skill_id", "course_skills", ["skill_id"], schema="career")


def downgrade() -> None:
    op.drop_index("ix_course_skills_skill_id", table_name="course_skills", schema="career")
    op.drop_table("course_skills", schema="career")
    op.drop_index("ix_skill_aliases_skill_id", table_name="skill_aliases", schema="career")
    op.drop_index(
        "uq_skill_aliases_alias_language_lower", table_name="skill_aliases", schema="career"
    )
    op.drop_table("skill_aliases", schema="career")
    op.drop_index("uq_skills_name_language_lower", table_name="skills", schema="career")
    op.drop_table("skills", schema="career")
    op.drop_index("uq_courses_provider_key", table_name="courses", schema="career")
    op.drop_index("ix_courses_eligibility", table_name="courses", schema="career")
    op.drop_index("ix_courses_provider_id", table_name="courses", schema="career")
    op.drop_table("courses", schema="career")
    op.drop_index("uq_course_providers_name_lower", table_name="course_providers", schema="career")
    op.drop_table("course_providers", schema="career")
