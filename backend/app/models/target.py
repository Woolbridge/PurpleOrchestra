from datetime import datetime
from sqlalchemy import Integer, String, Boolean, DateTime, JSON, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Target(Base):
    __tablename__ = "targets"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False, unique=True)
    ip: Mapped[str] = mapped_column(String(64), nullable=False)
    platform: Mapped[str] = mapped_column(String(64), nullable=False)  # windows | linux | macos
    wazuh_agent_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    caldera_paw: Mapped[str | None] = mapped_column(String(255), nullable=True)
    features_json: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    revert_script: Mapped[str | None] = mapped_column(String(512), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    last_seen: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), nullable=False
    )
