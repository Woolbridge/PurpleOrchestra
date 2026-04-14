from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services import kpi as kpi_service

router = APIRouter(prefix="/api/kpis", tags=["KPIs"])


@router.get("/overview")
async def get_kpi_overview(db: AsyncSession = Depends(get_db)):
    """Return platform-wide detection KPI overview."""
    return await kpi_service.get_overview_kpis(db)


@router.get("/rules")
async def get_rule_kpis(db: AsyncSession = Depends(get_db)):
    """Return per-rule KPIs with detection rates."""
    return await kpi_service.get_all_rule_kpis(db)


@router.get("/techniques")
async def get_technique_kpis(db: AsyncSession = Depends(get_db)):
    """Return per-ATT&CK-technique KPIs with detection rates."""
    return await kpi_service.get_all_technique_kpis(db)
