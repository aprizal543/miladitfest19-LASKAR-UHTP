"""Permanent catalog and taxonomy models in the career schema only."""

from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import (
    ARRAY,
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Numeric,
    Text,
    UniqueConstraint,
    Uuid,
    text,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class CourseProvider(Base):
    __tablename__ = "course_providers"
    __table_args__ = (
        CheckConstraint(
            "usage_permission_status IN ('pending', 'permitted', 'prohibited', 'unknown')",
            name="ck_course_providers_permission_status",
        ),
        Index("uq_course_providers_name_lower", text("lower(name)"), unique=True),
        {"schema": "career"},
    )

    id: Mapped[UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid4)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    official_url: Mapped[str] = mapped_column(Text, nullable=False)
    terms_url: Mapped[str | None] = mapped_column(Text)
    usage_permission_status: Mapped[str] = mapped_column(
        Text, nullable=False, default="unknown", server_default="unknown"
    )
    permission_basis: Mapped[str | None] = mapped_column(Text)
    verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    next_review_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default="true"
    )

    courses: Mapped[list["Course"]] = relationship(back_populates="provider")


class Course(Base):
    __tablename__ = "courses"
    __table_args__ = (
        CheckConstraint(
            "permission_status IN ('pending', 'permitted', 'prohibited', 'unknown')",
            name="ck_courses_permission_status",
        ),
        CheckConstraint(
            "availability_status IN ('available', 'unavailable', 'unknown')",
            name="ck_courses_availability_status",
        ),
        CheckConstraint(
            "access_price_amount IS NULL OR access_price_amount >= 0",
            name="ck_courses_nonnegative_price",
        ),
        CheckConstraint(
            "duration_minutes IS NULL OR duration_minutes >= 0",
            name="ck_courses_nonnegative_duration",
        ),
        CheckConstraint(
            "access_price_amount IS NULL OR "
            "(currency IS NOT NULL AND access_price_type IS NOT NULL)",
            name="ck_courses_price_metadata_complete",
        ),
        UniqueConstraint("provider_id", "official_url", name="uq_courses_provider_url"),
        Index("ix_courses_provider_id", "provider_id"),
        Index("ix_courses_eligibility", "permission_status", "availability_status", "active"),
        Index(
            "uq_courses_provider_key",
            "provider_id",
            "provider_course_key",
            unique=True,
            postgresql_where=text("provider_course_key IS NOT NULL"),
        ),
        {"schema": "career"},
    )

    id: Mapped[UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid4)
    provider_id: Mapped[UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("career.course_providers.id", ondelete="RESTRICT"),
        nullable=False,
    )
    provider_course_key: Mapped[str | None] = mapped_column(Text)
    title: Mapped[str] = mapped_column(Text, nullable=False)
    official_url: Mapped[str] = mapped_column(Text, nullable=False)
    difficulty: Mapped[str | None] = mapped_column(Text)
    language: Mapped[str | None] = mapped_column(Text)
    access_price_amount: Mapped[float | None] = mapped_column(Numeric(12, 2))
    currency: Mapped[str | None] = mapped_column(Text)
    access_price_type: Mapped[str | None] = mapped_column(Text)
    duration_minutes: Mapped[int | None] = mapped_column()
    prerequisites: Mapped[list[str] | None] = mapped_column(ARRAY(Text))
    permission_status: Mapped[str] = mapped_column(
        Text, nullable=False, default="pending", server_default="pending"
    )
    permission_basis: Mapped[str | None] = mapped_column(Text)
    availability_status: Mapped[str] = mapped_column(
        Text, nullable=False, default="unknown", server_default="unknown"
    )
    metadata_verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    last_checked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    next_check_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default="true"
    )

    provider: Mapped[CourseProvider] = relationship(back_populates="courses")
    skills: Mapped[list["CourseSkill"]] = relationship(back_populates="course")


class Skill(Base):
    __tablename__ = "skills"
    __table_args__ = (
        Index(
            "uq_skills_name_language_lower",
            text("lower(canonical_name)"),
            text("lower(language)"),
            unique=True,
        ),
        {"schema": "career"},
    )

    id: Mapped[UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid4)
    canonical_name: Mapped[str] = mapped_column(Text, nullable=False)
    language: Mapped[str] = mapped_column(Text, nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default="true"
    )

    aliases: Mapped[list["SkillAlias"]] = relationship(back_populates="skill")
    courses: Mapped[list["CourseSkill"]] = relationship(back_populates="skill")


class SkillAlias(Base):
    __tablename__ = "skill_aliases"
    __table_args__ = (
        CheckConstraint(
            "verification_status IN ('pending', 'verified', 'rejected', 'unknown')",
            name="ck_skill_aliases_verification_status",
        ),
        Index(
            "uq_skill_aliases_alias_language_lower",
            text("lower(alias)"),
            text("lower(language)"),
            unique=True,
        ),
        Index("ix_skill_aliases_skill_id", "skill_id"),
        {"schema": "career"},
    )

    id: Mapped[UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid4)
    skill_id: Mapped[UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("career.skills.id", ondelete="RESTRICT"), nullable=False
    )
    alias: Mapped[str] = mapped_column(Text, nullable=False)
    language: Mapped[str] = mapped_column(Text, nullable=False)
    provenance: Mapped[str | None] = mapped_column(Text)
    verification_status: Mapped[str] = mapped_column(
        Text, nullable=False, default="pending", server_default="pending"
    )

    skill: Mapped[Skill] = relationship(back_populates="aliases")


class CourseSkill(Base):
    __tablename__ = "course_skills"
    __table_args__ = (
        CheckConstraint(
            "relevance_weight IS NULL OR (relevance_weight >= 0 AND relevance_weight <= 1)",
            name="ck_course_skills_relevance_weight",
        ),
        Index("ix_course_skills_skill_id", "skill_id"),
        {"schema": "career"},
    )

    course_id: Mapped[UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("career.courses.id", ondelete="RESTRICT"),
        primary_key=True,
    )
    skill_id: Mapped[UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("career.skills.id", ondelete="RESTRICT"),
        primary_key=True,
    )
    relevance_weight: Mapped[float | None] = mapped_column(Numeric(4, 3))
    mapping_source: Mapped[str | None] = mapped_column(Text)

    course: Mapped[Course] = relationship(back_populates="skills")
    skill: Mapped[Skill] = relationship(back_populates="courses")
