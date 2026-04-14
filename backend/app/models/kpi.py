from datetime import datetime
from sqlalchemy import Integer, String, Float, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class RuleKPI(Base):
    __tablename__ = "rule_kpis"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    rule_id: Mapped[int] = mapped_column(Integer, nullable=False, unique=True, index=True)
    total_runs: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    detected_runs: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    partial_runs: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    missed_runs: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    avg_detection_delay: Mapped[float | None] = mapped_column(Float, nullable=True)
    noise_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), onupdate=func.now(), nullable=False
    )


class TechniqueKPI(Base):
    __tablename__ = "technique_kpis"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    technique_id: Mapped[str] = mapped_column(String(32), nullable=False, unique=True, index=True)
    tactic: Mapped[str | None] = mapped_column(String(128), nullable=True)
    total_runs: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    successful_runs: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    partial_runs: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    missed_runs: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    avg_detection_delay: Mapped[float | None] = mapped_column(Float, nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), onupdate=func.now(), nullable=False
    )
