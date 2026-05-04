from datetime import datetime, timedelta, timezone

from app.services.monitor import (
    filter_visible_caldera_agents,
    find_recent_caldera_agent,
    resolve_caldera_wait_context,
)


def test_resolve_caldera_wait_context_uses_selected_paw_metadata() -> None:
    launch_config = {
        "agent_paw": "paw-old",
        "agent_group": "",
        "wazuh_agent_name": "AUTOPEN-WIN",
    }
    agents = [
        {"paw": "paw-old", "host": "autopen-win", "group": "red", "last_seen": None},
        {"paw": "paw-other", "host": "kali", "group": "red", "last_seen": None},
    ]

    context = resolve_caldera_wait_context(launch_config, agents)

    assert context == {"host": "autopen-win", "group": "red", "paw": "paw-old"}


def test_resolve_caldera_wait_context_falls_back_to_wazuh_name() -> None:
    launch_config = {
        "agent_paw": "missing-paw",
        "agent_group": "",
        "wazuh_agent_name": "WINSERVER-LAB",
    }

    context = resolve_caldera_wait_context(launch_config, [])

    assert context["host"] == "WINSERVER-LAB"
    assert context["group"] == ""
    assert context["paw"] == "missing-paw"


def test_find_recent_caldera_agent_prefers_post_revert_checkin() -> None:
    not_before = datetime(2026, 4, 28, 12, 0, 0, tzinfo=timezone.utc)
    agents = [
        {
            "paw": "stale-paw",
            "host": "autopen-win",
            "group": "red",
            "last_seen": not_before - timedelta(minutes=5),
        },
        {
            "paw": "fresh-paw",
            "host": "autopen-win",
            "group": "red",
            "last_seen": not_before + timedelta(seconds=45),
        },
    ]

    match = find_recent_caldera_agent(agents, "AUTOPEN-WIN", "red", not_before)

    assert match is not None
    assert match["paw"] == "fresh-paw"


def test_filter_visible_caldera_agents_keeps_only_current_entries_when_available() -> None:
    now = datetime(2026, 4, 29, 12, 0, 0, tzinfo=timezone.utc)
    agents = [
        {
            "paw": "stale-paw",
            "host": "winsrv-lab",
            "group": "red",
            "display": "winsrv-lab (stale-paw)",
            "last_seen": now - timedelta(hours=8),
            "sleep_max": 60,
            "watchdog": None,
            "status": "",
            "alive": None,
            "trusted": None,
            "deleted": None,
            "terminated": None,
            "enabled": None,
        },
        {
            "paw": "fresh-paw",
            "host": "winsrv-lab",
            "group": "red",
            "display": "winsrv-lab (fresh-paw)",
            "last_seen": now - timedelta(seconds=45),
            "sleep_max": 60,
            "watchdog": None,
            "status": "",
            "alive": True,
            "trusted": None,
            "deleted": None,
            "terminated": None,
            "enabled": None,
        },
    ]

    visible = filter_visible_caldera_agents(agents, now=now)

    assert [agent["paw"] for agent in visible] == ["fresh-paw"]


def test_filter_visible_caldera_agents_falls_back_to_full_list_when_no_fresh_signal_exists() -> None:
    now = datetime(2026, 4, 29, 12, 0, 0, tzinfo=timezone.utc)
    agents = [
        {
            "paw": "older-paw",
            "host": "alpha",
            "group": "red",
            "display": "alpha (older-paw)",
            "last_seen": now - timedelta(days=1),
            "sleep_max": 60,
            "watchdog": None,
            "status": "",
            "alive": None,
            "trusted": None,
            "deleted": None,
            "terminated": None,
            "enabled": None,
        },
        {
            "paw": "oldest-paw",
            "host": "beta",
            "group": "red",
            "display": "beta (oldest-paw)",
            "last_seen": now - timedelta(days=2),
            "sleep_max": 60,
            "watchdog": None,
            "status": "",
            "alive": None,
            "trusted": None,
            "deleted": None,
            "terminated": None,
            "enabled": None,
        },
    ]

    visible = filter_visible_caldera_agents(agents, now=now)

    assert [agent["paw"] for agent in visible] == ["older-paw", "oldest-paw"]
