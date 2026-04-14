from datetime import datetime
from sqlalchemy import Integer, String, DateTime, JSON, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Rule(Base):
    __tablename__ = "rules"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    wazuh_rule_id: Mapped[str] = mapped_column(String(32), nullable=False, unique=True, index=True)
    title: Mapped[str] = mapped_column(String(512), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    groups_json: Mapped[list | None] = mapped_column(JSON, nullable=True)
    level: Mapped[int | None] = mapped_column(Integer, nullable=True)
    platform: Mapped[str | None] = mapped_column(String(64), nullable=True)
    mapped_technique: Mapped[str | None] = mapped_column(String(32), nullable=True, index=True)
    # pending | automatable | partially_automatable | not_automatable
    testability_status: Mapped[str] = mapped_column(
        String(64), nullable=False, default="pending"
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), nullable=False
    )
