from datetime import datetime
from sqlalchemy import Integer, String, Float, DateTime, JSON, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Run(Base):
    __tablename__ = "runs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    run_uuid: Mapped[str] = mapped_column(String(64), nullable=False, unique=True, index=True)
    # scenario | rule
    mode: Mapped[str] = mapped_column(String(16), nullable=False)
    scenario_id: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    rule_id: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    target_id: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    started_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), nullable=False
    )
    ended_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    status: Mapped[str] = mapped_column(
        String(64), nullable=False, default="PENDING"
    )
    # PENDING | RUNNING | DETECTED | PARTIAL | MISSED | EXECUTION_FAILED
    # | ENV_NOT_COMPATIBLE | REJECTED_BY_SAFETY_FILTER | NOT_TESTABLE_AUTOMATICALLY
    detection_delay_seconds: Mapped[float | None] = mapped_column(Float, nullable=True)
    execution_log: Mapped[str | None] = mapped_column(Text, nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
