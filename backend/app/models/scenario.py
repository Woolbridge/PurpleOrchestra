from sqlalchemy import Integer, String, Boolean, JSON, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Scenario(Base):
    __tablename__ = "scenarios"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    scenario_code: Mapped[str] = mapped_column(String(128), nullable=False, unique=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    technique_id: Mapped[str | None] = mapped_column(String(32), nullable=True, index=True)
    tactic: Mapped[str | None] = mapped_column(String(128), nullable=True)
    platform: Mapped[str | None] = mapped_column(String(64), nullable=True)
    # caldera | kali | script
    executor_type: Mapped[str] = mapped_column(String(32), nullable=False, default="kali")
    requirements_json: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    execution_payload_json: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    expected_detection_json: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    validation_json: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
