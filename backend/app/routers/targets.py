from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.target import TargetCreate, TargetRead, TargetUpdate, TargetReadinessItem
from app.services import target as target_service

router = APIRouter(prefix="/api/targets", tags=["Targets"])


@router.get("", response_model=list[TargetRead])
async def list_targets(db: AsyncSession = Depends(get_db)):
    return await target_service.get_all_targets(db)


@router.post("", response_model=TargetRead, status_code=status.HTTP_201_CREATED)
async def create_target(data: TargetCreate, db: AsyncSession = Depends(get_db)):
    return await target_service.create_target(data, db)


@router.get("/readiness", response_model=list[TargetReadinessItem])
async def get_readiness(db: AsyncSession = Depends(get_db)):
    """Probe all active targets and return their readiness status."""
    return await target_service.check_target_readiness(db)


@router.get("/{target_id}", response_model=TargetRead)
async def get_target(target_id: int, db: AsyncSession = Depends(get_db)):
    target = await target_service.get_target_by_id(target_id, db)
    if not target:
        raise HTTPException(status_code=404, detail=f"Target {target_id} not found.")
    return target


@router.put("/{target_id}", response_model=TargetRead)
async def update_target(
    target_id: int, data: TargetUpdate, db: AsyncSession = Depends(get_db)
):
    target = await target_service.update_target(target_id, data, db)
    if not target:
        raise HTTPException(status_code=404, detail=f"Target {target_id} not found.")
    return target
