import asyncio

from app.ai.decision_engine import decide_next_action


def test_decision_engine_prefers_scenario_for_weak_technique() -> None:
    context = {
        "targets": [
            {
                "id": 1,
                "name": "windows-lab",
                "platform": "windows",
                "is_active": True,
                "wazuh_agent_name": "windows-lab",
                "caldera_paw": "paw-123",
                "features_json": {"features": ["powershell", "caldera_agent", "wazuh_agent"]},
            }
        ],
        "scenarios": [
            {
                "id": 100,
                "enabled": True,
                "platform": "windows",
                "technique_id": "T1059.001",
                "executor_type": "caldera",
                "requirements_json": {"features": ["powershell", "caldera_agent", "wazuh_agent"]},
            }
        ],
        "rules": [
            {
                "id": 200,
                "platform": "windows",
                "mapped_technique": "T1059.001",
                "testability_status": "automatable",
            }
        ],
        "kpis": {
            "rule_kpis": [
                {"rule_id": 200, "total_runs": 3, "detected_runs": 1, "missed_runs": 2}
            ],
            "technique_kpis": [
                {"technique_id": "T1059.001", "total_runs": 2, "successful_runs": 0}
            ],
        },
        "recent_runs": [],
    }

    decision = asyncio.run(decide_next_action(context))

    assert decision["mode"] == "scenario"
    assert decision["scenario_id"] == "100"
    assert decision["target_id"] == "1"


def test_decision_engine_falls_back_to_rule_when_no_equivalent_scenario_exists() -> None:
    context = {
        "targets": [
            {
                "id": 2,
                "name": "ubuntu-lab",
                "platform": "linux",
                "is_active": True,
                "wazuh_agent_name": "ubuntu-lab",
                "features_json": {"features": ["bash", "wazuh_agent"]},
            }
        ],
        "scenarios": [],
        "rules": [
            {
                "id": 201,
                "platform": "linux",
                "mapped_technique": "T1046",
                "testability_status": "automatable",
            }
        ],
        "kpis": {
            "rule_kpis": [{"rule_id": 201, "total_runs": 0, "detected_runs": 0}],
            "technique_kpis": [],
        },
        "recent_runs": [],
    }

    decision = asyncio.run(decide_next_action(context))

    assert decision["mode"] == "rule"
    assert decision["rule_id"] == "201"
    assert decision["target_id"] == "2"
