from datetime import datetime
from sqlalchemy import Integer, String, DateTime, JSON, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class GeneratedTest(Base):
    __tablename__ = "generated_tests"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    rule_id: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    target_id: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    generation_prompt: Mapped[str | None] = mapped_column(Text, nullable=True)
    generated_payload_json: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    # pending | approved | rejected
    safety_review_status: Mapped[str] = mapped_column(
        String(32), nullable=False, default="pending"
    )
    generator_model: Mapped[str | None] = mapped_column(String(128), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), nullable=False
    )
