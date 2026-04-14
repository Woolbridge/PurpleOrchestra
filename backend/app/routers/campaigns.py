from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.campaign import CampaignCreate, CampaignRead, CampaignRunResponse
from app.services import campaign as campaign_service

router = APIRouter(prefix="/api/campaigns", tags=["Campaigns"])


@router.get("", response_model=list[CampaignRead])
async def list_campaigns(db: AsyncSession = Depends(get_db)):
    return await campaign_service.get_all_campaigns(db)


@router.post("", response_model=CampaignRead, status_code=status.HTTP_201_CREATED)
async def create_campaign(data: CampaignCreate, db: AsyncSession = Depends(get_db)):
    return await campaign_service.create_campaign(data, db)


@router.get("/{campaign_id}", response_model=CampaignRead)
async def get_campaign(campaign_id: int, db: AsyncSession = Depends(get_db)):
    campaign = await campaign_service.get_campaign_by_id(campaign_id, db)
    if not campaign:
        raise HTTPException(status_code=404, detail=f"Campaign {campaign_id} not found.")
    return campaign


@router.post("/{campaign_id}/run", response_model=CampaignRunResponse)
async def run_campaign(campaign_id: int, db: AsyncSession = Depends(get_db)):
    """Execute all steps in the campaign sequentially."""
    try:
        result = await campaign_service.run_campaign(campaign_id, db)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Campaign execution failed: {exc}")
    return result
