import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import targets, scenarios, rules, runs, campaigns, kpis, ai, monitor, generated_tests, orchestrator

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Purple Team Platform API",
    version="1.0.0",
    description=(
        "AI-Orchestrated Purple Team Platform for Wazuh. "
        "Validates detection rules through scenario-based and rule-based emulation."
    ),
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS — allow all origins for development; restrict in production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all routers
app.include_router(targets.router)
app.include_router(scenarios.router)
app.include_router(rules.router)
app.include_router(runs.router)
app.include_router(campaigns.router)
app.include_router(kpis.router)
app.include_router(ai.router)
app.include_router(monitor.router)
app.include_router(generated_tests.router)
app.include_router(orchestrator.router)


@app.on_event("startup")
async def on_startup() -> None:
    """Run DB table creation on startup (Alembic handles migrations in production)."""
    from app.database import init_db
    try:
        await init_db()
        logger.info("Database tables verified/created.")
    except Exception as exc:
        logger.error("DB init failed (will continue): %s", exc)


@app.get("/health", tags=["Health"])
async def health() -> dict:
    return {"status": "ok", "service": "purple-team-api"}


@app.get("/", tags=["Health"])
async def root() -> dict:
    return {
        "service": "Purple Team Platform API",
        "version": "1.0.0",
        "docs": "/docs",
    }
