"""
Caldera integration client.
Communicates with the Caldera REST API (v2).
"""
import logging
import uuid
from typing import Any

import httpx

from app.config import settings

logger = logging.getLogger(__name__)


class CalderaClient:
    """Async HTTP client for the Caldera API."""

    def __init__(self) -> None:
        self._base_url = settings.CALDERA_BASE_URL.rstrip("/")
        self._headers = {
            "KEY": settings.CALDERA_API_KEY,
            "Content-Type": "application/json",
        }

    # ------------------------------------------------------------------
    # Abilities
    # ------------------------------------------------------------------

    async def list_abilities(self) -> list[dict[str, Any]]:
        """Return all abilities registered in Caldera."""
        async with httpx.AsyncClient() as client:
            try:
                resp = await client.get(
                    f"{self._base_url}/api/v2/abilities",
                    headers=self._headers,
                    timeout=15.0,
                )
                resp.raise_for_status()
                return resp.json()
            except httpx.HTTPStatusError as exc:
                logger.error("Caldera API error (list_abilities): %s", exc)
                return []
            except httpx.RequestError as exc:
                logger.error("Caldera connection error: %s", exc)
                return []

    async def get_ability(self, ability_id: str) -> dict[str, Any] | None:
        """Return a single ability by ID."""
        async with httpx.AsyncClient() as client:
            try:
                resp = await client.get(
                    f"{self._base_url}/api/v2/abilities/{ability_id}",
                    headers=self._headers,
                    timeout=15.0,
                )
                if resp.status_code == 404:
                    return None
                resp.raise_for_status()
                return resp.json()
            except httpx.HTTPStatusError as exc:
                logger.error("Caldera API error (get_ability): %s", exc)
                return None

    async def create_ability(self, payload: dict[str, Any]) -> dict[str, Any]:
        """
        Upload a new ability to Caldera.

        Expected payload structure:
        {
            "name": "...",
            "description": "...",
            "tactic": "...",
            "technique_id": "...",
            "technique_name": "...",
            "executors": [{"name": "sh", "platform": "linux", "command": "..."}]
        }
        """
        # Ensure the ability has an ID
        if "ability_id" not in payload:
            payload = {**payload, "ability_id": str(uuid.uuid4())}

        async with httpx.AsyncClient() as client:
            try:
                resp = await client.post(
                    f"{self._base_url}/api/v2/abilities",
                    headers=self._headers,
                    json=payload,
                    timeout=15.0,
                )
                resp.raise_for_status()
                return resp.json()
            except httpx.HTTPStatusError as exc:
                logger.error("Caldera API error (create_ability): %s", exc)
                raise RuntimeError(f"Failed to create Caldera ability: {exc}") from exc

    async def delete_ability(self, ability_id: str) -> bool:
        """Delete an ability by ID. Returns True on success."""
        async with httpx.AsyncClient() as client:
            try:
                resp = await client.delete(
                    f"{self._base_url}/api/v2/abilities/{ability_id}",
                    headers=self._headers,
                    timeout=15.0,
                )
                return resp.status_code in (200, 204)
            except httpx.RequestError as exc:
                logger.error("Caldera connection error (delete_ability): %s", exc)
                return False

    # ------------------------------------------------------------------
    # Agents
    # ------------------------------------------------------------------

    async def list_agents(self) -> list[dict[str, Any]]:
        """Return all registered Caldera agents (pawns)."""
        async with httpx.AsyncClient() as client:
            try:
                resp = await client.get(
                    f"{self._base_url}/api/v2/agents",
                    headers=self._headers,
                    timeout=15.0,
                )
                resp.raise_for_status()
                return resp.json()
            except httpx.RequestError as exc:
                logger.error("Caldera connection error (list_agents): %s", exc)
                return []

    async def get_agent(self, paw: str) -> dict[str, Any] | None:
        """Return agent info for a specific paw."""
        async with httpx.AsyncClient() as client:
            try:
                resp = await client.get(
                    f"{self._base_url}/api/v2/agents/{paw}",
                    headers=self._headers,
                    timeout=15.0,
                )
                if resp.status_code == 404:
                    return None
                resp.raise_for_status()
                return resp.json()
            except httpx.RequestError as exc:
                logger.error("Caldera connection error (get_agent): %s", exc)
                return None

    # ------------------------------------------------------------------
    # Operations
    # ------------------------------------------------------------------

    async def run_ability(
        self,
        paw: str,
        ability_id: str,
        operation_name: str | None = None,
    ) -> dict[str, Any]:
        """
        Start a Caldera operation targeting a specific agent with a single ability.

        Returns the created operation dict.
        """
        op_name = operation_name or f"purple-team-{uuid.uuid4().hex[:8]}"

        # Build a minimal adversary profile on the fly
        adversary_payload = {
            "name": op_name,
            "description": "Auto-generated purple team adversary",
            "atomic_ordering": [ability_id],
        }

        # Create a temporary adversary
        async with httpx.AsyncClient() as client:
            try:
                adv_resp = await client.post(
                    f"{self._base_url}/api/v2/adversaries",
                    headers=self._headers,
                    json=adversary_payload,
                    timeout=15.0,
                )
                adv_resp.raise_for_status()
                adversary = adv_resp.json()
                adversary_id = adversary.get("adversary_id") or adversary.get("id")
            except httpx.HTTPStatusError as exc:
                logger.error("Caldera API error creating adversary: %s", exc)
                raise RuntimeError(f"Failed to create Caldera adversary: {exc}") from exc

        # Create a group with only this paw
        group_payload = {"name": op_name, "agents": [{"paw": paw}]}
        async with httpx.AsyncClient() as client:
            try:
                grp_resp = await client.post(
                    f"{self._base_url}/api/v2/groups",
                    headers=self._headers,
                    json=group_payload,
                    timeout=15.0,
                )
                grp_resp.raise_for_status()
                group = grp_resp.json()
                group_name = group.get("name", op_name)
            except httpx.HTTPStatusError as exc:
                logger.warning("Could not create Caldera group: %s — using default group", exc)
                group_name = "red"

        # Launch operation
        op_payload = {
            "name": op_name,
            "adversary": {"adversary_id": adversary_id},
            "group": group_name,
            "auto_close": True,
            "state": "running",
        }
        async with httpx.AsyncClient() as client:
            try:
                op_resp = await client.post(
                    f"{self._base_url}/api/v2/operations",
                    headers=self._headers,
                    json=op_payload,
                    timeout=15.0,
                )
                op_resp.raise_for_status()
                return op_resp.json()
            except httpx.HTTPStatusError as exc:
                logger.error("Caldera API error starting operation: %s", exc)
                raise RuntimeError(f"Failed to start Caldera operation: {exc}") from exc

    async def get_operation_status(self, op_id: str) -> dict[str, Any] | None:
        """Return operation status dict."""
        async with httpx.AsyncClient() as client:
            try:
                resp = await client.get(
                    f"{self._base_url}/api/v2/operations/{op_id}",
                    headers=self._headers,
                    timeout=15.0,
                )
                if resp.status_code == 404:
                    return None
                resp.raise_for_status()
                return resp.json()
            except httpx.RequestError as exc:
                logger.error("Caldera connection error (get_operation_status): %s", exc)
                return None

    async def wait_for_operation(
        self,
        op_id: str,
        timeout_seconds: int = 120,
        poll_interval: float = 5.0,
    ) -> dict[str, Any] | None:
        """
        Poll operation status until it finishes or times out.
        Returns the final operation dict or None on timeout.
        """
        import asyncio

        elapsed = 0.0
        while elapsed < timeout_seconds:
            status = await self.get_operation_status(op_id)
            if status is None:
                return None
            state = status.get("state", "")
            if state in ("finished", "cleanup", "out_of_time"):
                return status
            await asyncio.sleep(poll_interval)
            elapsed += poll_interval
        logger.warning("Caldera operation %s timed out after %ss", op_id, timeout_seconds)
        return await self.get_operation_status(op_id)

    async def health_check(self) -> bool:
        """Return True if Caldera is reachable."""
        async with httpx.AsyncClient() as client:
            try:
                resp = await client.get(
                    f"{self._base_url}/api/v2/health",
                    headers=self._headers,
                    timeout=5.0,
                )
                return resp.status_code == 200
            except Exception:
                return False
