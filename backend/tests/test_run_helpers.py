from types import SimpleNamespace

from app.services.run import _build_temp_caldera_ability_payload, _choose_rule_execution_path


def test_rule_execution_path_prefers_caldera_for_host_local_windows() -> None:
    target = SimpleNamespace(platform="windows", caldera_paw="paw-123")
    payload = {
        "type": "powershell_command",
        "platform": "windows",
        "command": "powershell -NoProfile -Command Write-Output 'purple-team-validation'",
    }

    assert _choose_rule_execution_path(target, payload) == "caldera"


def test_rule_execution_path_rejects_host_local_linux_without_caldera() -> None:
    target = SimpleNamespace(platform="linux", caldera_paw=None)
    payload = {
        "type": "bash_command",
        "platform": "linux",
        "command": "/bin/bash -lc 'echo purple-team-validation'",
    }

    assert _choose_rule_execution_path(target, payload) == "unsupported"


def test_temp_caldera_ability_payload_uses_expected_executor() -> None:
    rule = SimpleNamespace(
        wazuh_rule_id="100001",
        title="Suspicious PowerShell",
        mapped_technique="T1059.001",
    )
    target = SimpleNamespace(platform="windows")
    payload = {
        "type": "powershell_command",
        "platform": "windows",
        "command": "powershell -NoProfile -Command Write-Output 'purple-team-validation'",
    }

    ability = _build_temp_caldera_ability_payload(rule, target, payload)

    assert ability["technique_id"] == "T1059.001"
    assert ability["executors"][0]["name"] == "psh"
