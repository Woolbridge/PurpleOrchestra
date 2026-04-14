from datetime import datetime
from sqlalchemy import Integer, String, DateTime, JSON, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class ObservedAlert(Base):
    __tablename__ = "observed_alerts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    run_id: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    wazuh_rule_id: Mapped[str | None] = mapped_column(String(32), nullable=True)
    rule_level: Mapped[int | None] = mapped_column(Integer, nullable=True)
    rule_groups_json: Mapped[list | None] = mapped_column(JSON, nullable=True)
    alert_timestamp: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    raw_json: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), nullable=False
    )
