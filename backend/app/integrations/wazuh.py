"""
Wazuh integration client.
Queries the Wazuh indexer (OpenSearch/Elasticsearch) for alerts and the
Wazuh Manager REST API for agent information.
"""
import logging
from datetime import datetime
from typing import Any

import httpx

from app.config import settings

logger = logging.getLogger(__name__)

# Wazuh indexer default index pattern
WAZUH_ALERTS_INDEX = "wazuh-alerts-*"


class WazuhClient:
    """Async HTTP client for the Wazuh API and Wazuh Indexer."""

    def __init__(self) -> None:
        self._base_url = settings.WAZUH_BASE_URL.rstrip("/")
        self._indexer_url = settings.WAZUH_INDEXER_URL.rstrip("/")
        self._verify_ssl = settings.WAZUH_VERIFY_SSL
        self._auth = (settings.WAZUH_USERNAME, settings.WAZUH_PASSWORD)
        # JWT token cache
        self._jwt_token: str | None = None

    # ------------------------------------------------------------------
    # Authentication
    # ------------------------------------------------------------------

    async def _get_token(self) -> str:
        """Obtain a JWT token from the Wazuh manager API."""
        if self._jwt_token:
            return self._jwt_token
        async with httpx.AsyncClient(verify=self._verify_ssl) as client:
            resp = await client.post(
                f"{self._base_url}/api/security/user/authenticate",
                auth=self._auth,
                timeout=15.0,
            )
            resp.raise_for_status()
            self._jwt_token = resp.json()["data"]["token"]
            return self._jwt_token

    def _invalidate_token(self) -> None:
        self._jwt_token = None

    # ------------------------------------------------------------------
    # Wazuh Manager API helpers
    # ------------------------------------------------------------------

    async def get_agent_by_name(self, agent_name: str) -> dict[str, Any] | None:
        """Return agent info dict or None if not found."""
        token = await self._get_token()
        headers = {"Authorization": f"Bearer {token}"}
        async with httpx.AsyncClient(verify=self._verify_ssl) as client:
            try:
                resp = await client.get(
                    f"{self._base_url}/agents",
                    params={"name": agent_name},
                    headers=headers,
                    timeout=15.0,
                )
                resp.raise_for_status()
                items = resp.json().get("data", {}).get("affected_items", [])
                return items[0] if items else None
            except httpx.HTTPStatusError as exc:
                if exc.response.status_code == 401:
                    self._invalidate_token()
                logger.error("Wazuh API error (get_agent_by_name): %s", exc)
                return None

    async def list_agents(self) -> list[dict[str, Any]]:
        """Return a list of all registered Wazuh agents."""
        token = await self._get_token()
        headers = {"Authorization": f"Bearer {token}"}
        async with httpx.AsyncClient(verify=self._verify_ssl) as client:
            try:
                resp = await client.get(
                    f"{self._base_url}/agents",
                    params={"limit": 500},
                    headers=headers,
                    timeout=15.0,
                )
                resp.raise_for_status()
                return resp.json().get("data", {}).get("affected_items", [])
            except httpx.HTTPStatusError as exc:
                logger.error("Wazuh API error (list_agents): %s", exc)
                return []

    # ------------------------------------------------------------------
    # Wazuh Indexer (OpenSearch) queries
    # ------------------------------------------------------------------

    async def get_alerts(
        self,
        agent_name: str,
        start_time: datetime,
        end_time: datetime,
        rule_ids: list[str] | None = None,
    ) -> list[dict[str, Any]]:
        """
        Query the Wazuh indexer for alerts from a specific agent in a time window.

        Args:
            agent_name: Wazuh agent name to filter on.
            start_time: Start of the search window (UTC).
            end_time: End of the search window (UTC).
            rule_ids: Optional list of Wazuh rule IDs to filter by.

        Returns:
            List of alert source dicts (_source from OpenSearch hits).
        """
        must_clauses: list[dict] = [
            {
                "range": {
                    "timestamp": {
                        "gte": start_time.strftime("%Y-%m-%dT%H:%M:%S.000Z"),
                        "lte": end_time.strftime("%Y-%m-%dT%H:%M:%S.999Z"),
                    }
                }
            },
            {"match": {"agent.name": agent_name}},
        ]

        if rule_ids:
            must_clauses.append({"terms": {"rule.id": rule_ids}})

        query = {
            "query": {"bool": {"must": must_clauses}},
            "sort": [{"timestamp": {"order": "asc"}}],
            "size": 200,
        }

        async with httpx.AsyncClient(verify=self._verify_ssl) as client:
            try:
                resp = await client.post(
                    f"{self._indexer_url}/{WAZUH_ALERTS_INDEX}/_search",
                    json=query,
                    auth=self._auth,
                    timeout=30.0,
                )
                resp.raise_for_status()
                hits = resp.json().get("hits", {}).get("hits", [])
                return [h["_source"] for h in hits]
            except httpx.HTTPStatusError as exc:
                logger.error("Wazuh indexer error (get_alerts): %s", exc)
                return []
            except httpx.RequestError as exc:
                logger.error("Wazuh indexer connection error: %s", exc)
                return []

    async def search_alerts_by_run(
        self,
        run: Any,
        extra_rule_ids: list[str] | None = None,
    ) -> list[dict[str, Any]]:
        """
        Convenience wrapper: query alerts for the time window of a run.
        run is expected to have: target (with wazuh_agent_name), started_at, ended_at.
        """
        from app.services.target import get_target_by_id_sync  # avoid circular import

        agent_name = getattr(run, "_agent_name", None)
        started_at = run.started_at
        ended_at = run.ended_at or datetime.utcnow()

        if not agent_name:
            logger.warning("search_alerts_by_run: no agent_name available for run %s", run.id)
            return []

        return await self.get_alerts(
            agent_name=agent_name,
            start_time=started_at,
            end_time=ended_at,
            rule_ids=extra_rule_ids,
        )

    async def health_check(self) -> bool:
        """Return True if the Wazuh manager API is reachable and authenticated."""
        try:
            await self._get_token()
            return True
        except Exception as exc:
            logger.warning("Wazuh health check failed: %s", exc)
            return False
