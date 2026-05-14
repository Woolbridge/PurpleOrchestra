from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.rule import Rule
from app.schemas.rule import RuleCreate, RuleRead, RuleUpdate
from app.services import rule as rule_service
from app.services.rule_mapper import load_rules

router = APIRouter(prefix="/api/rules", tags=["Rules"])


@router.get("", response_model=list[RuleRead])
async def list_rules(db: AsyncSession = Depends(get_db)):
    return await rule_service.get_all_rules(db)


@router.post("", response_model=RuleRead, status_code=status.HTTP_201_CREATED)
async def create_rule(data: RuleCreate, db: AsyncSession = Depends(get_db)):
    return await rule_service.create_rule(data, db)


@router.post("/csv/import")
async def import_rules_from_csv(db: AsyncSession = Depends(get_db)):
    """Import all rules from rules.csv. New rules get testability_status=pending.
    Existing rules get their metadata refreshed but testability_status is preserved."""
    try:
        rules = load_rules(min_level=0)
    except FileNotFoundError:
        raise HTTPException(status_code=500, detail="rules.csv not found on server — deploy it first.")
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to load rules.csv: {exc}")
    new_count = 0
    updated_count = 0
    for r in rules:
        existing = (
            await db.execute(select(Rule).where(Rule.wazuh_rule_id == r["id"]))
        ).scalar_one_or_none()
        if existing:
            existing.title = r["description"] or f"Rule {r['id']}"
            existing.description = r["description"]
            existing.groups_json = r["groups"]
            existing.level = r["level"]
            if r["mitre"] and not existing.mapped_technique:
                existing.mapped_technique = r["mitre"][0]
            updated_count += 1
        else:
            db.add(Rule(
                wazuh_rule_id=r["id"],
                title=r["description"] or f"Rule {r['id']}",
                description=r["description"],
                groups_json=r["groups"],
                level=r["level"],
                mapped_technique=r["mitre"][0] if r["mitre"] else None,
                testability_status="pending",
            ))
            new_count += 1
    await db.commit()
    return {"inserted": new_count, "updated": updated_count, "total": new_count + updated_count}


@router.get("/{wazuh_rule_id}", response_model=RuleRead)
async def get_rule(wazuh_rule_id: str, db: AsyncSession = Depends(get_db)):
    rule = await rule_service.get_rule_by_wazuh_id(wazuh_rule_id, db)
    if not rule:
        raise HTTPException(status_code=404, detail=f"Rule {wazuh_rule_id} not found.")
    return rule


@router.put("/{wazuh_rule_id}", response_model=RuleRead)
async def update_rule(
    wazuh_rule_id: str, data: RuleUpdate, db: AsyncSession = Depends(get_db)
):
    rule = await rule_service.update_rule_by_wazuh_id(wazuh_rule_id, data, db)
    if not rule:
        raise HTTPException(status_code=404, detail=f"Rule {wazuh_rule_id} not found.")
    return rule
