from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.rule import RuleCreate, RuleRead, RuleUpdate
from app.services import rule as rule_service

router = APIRouter(prefix="/api/rules", tags=["Rules"])


@router.get("", response_model=list[RuleRead])
async def list_rules(db: AsyncSession = Depends(get_db)):
    return await rule_service.get_all_rules(db)


@router.post("", response_model=RuleRead, status_code=status.HTTP_201_CREATED)
async def create_rule(data: RuleCreate, db: AsyncSession = Depends(get_db)):
    return await rule_service.create_rule(data, db)


@router.get("/{rule_id}", response_model=RuleRead)
async def get_rule(rule_id: int, db: AsyncSession = Depends(get_db)):
    rule = await rule_service.get_rule_by_id(rule_id, db)
    if not rule:
        raise HTTPException(status_code=404, detail=f"Rule {rule_id} not found.")
    return rule


@router.put("/{rule_id}", response_model=RuleRead)
async def update_rule(
    rule_id: int, data: RuleUpdate, db: AsyncSession = Depends(get_db)
):
    rule = await rule_service.update_rule(rule_id, data, db)
    if not rule:
        raise HTTPException(status_code=404, detail=f"Rule {rule_id} not found.")
    return rule
