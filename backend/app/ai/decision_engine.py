"""
Policy-first decision engine for choosing the next purple-team action.

The planner is intentionally deterministic:
- prefer predefined scenarios over generated rule tests
- target weak or untested KPI areas first
- avoid repeating the same action too often
- skip incompatible targets and scenarios

This keeps the orchestration layer observable and reproducible even when an
external LLM is unavailable.
"""
from __future__ import annotations

from collections import Counter
from typing import Any


def _as_dict_list(value: Any) -> list[dict[str, Any]]:
    if isinstance(value, list):
        return [item for item in value if isinstance(item, dict)]
    return []


def _normalize_platform(value: Any) -> str:
    return str(value or "").strip().lower()


def _extract_target_features(target: dict[str, Any]) -> set[str]:
    raw = target.get("features_json")
    if isinstance(raw, dict):
        if isinstance(raw.get("features"), list):
            return {str(item).lower() for item in raw.get("features", [])}
        return {str(key).lower() for key, enabled in raw.items() if enabled}
    if isinstance(raw, list):
        return {str(item).lower() for item in raw}
    return set()


def _recent_counters(recent_runs: list[dict[str, Any]]) -> tuple[Counter, Counter]:
    scenario_counts: Counter = Counter()
    rule_counts: Counter = Counter()
    for run in recent_runs:
        target_id = str(run.get("target_id", ""))
        scenario_id = run.get("scenario_id")
        rule_id = run.get("rule_id")
        if scenario_id is not None:
            scenario_counts[(str(scenario_id), target_id)] += 1
        if rule_id is not None:
            rule_counts[(str(rule_id), target_id)] += 1
    return scenario_counts, rule_counts


def _rule_kpi_index(kpis: dict[str, Any]) -> dict[str, dict[str, Any]]:
    items = _as_dict_list(kpis.get("rule_kpis"))
    return {str(item.get("rule_id")): item for item in items if item.get("rule_id") is not None}


def _technique_kpi_index(kpis: dict[str, Any]) -> dict[str, dict[str, Any]]:
    items = _as_dict_list(kpis.get("technique_kpis"))
    return {
        str(item.get("technique_id")): item
        for item in items
        if item.get("technique_id") is not None
    }


def _scenario_matches_target(scenario: dict[str, Any], target: dict[str, Any]) -> bool:
    if not scenario.get("enabled", True) or not target.get("is_active", True):
        return False

    scenario_platform = _normalize_platform(scenario.get("platform"))
    target_platform = _normalize_platform(target.get("platform"))
    if scenario_platform and scenario_platform not in {"multi", target_platform}:
        return False

    requirements = scenario.get("requirements_json") or {}
    required_features = requirements.get("features", []) if isinstance(requirements, dict) else []
    target_features = _extract_target_features(target)
    return {str(item).lower() for item in required_features}.issubset(target_features)


def _rule_matches_target(rule: dict[str, Any], target: dict[str, Any]) -> bool:
    if not target.get("is_active", True):
        return False

    rule_platform = _normalize_platform(rule.get("platform"))
    target_platform = _normalize_platform(target.get("platform"))
    if rule_platform and rule_platform not in {"multi", target_platform}:
        return False
    return True


def _detection_rate(kpi: dict[str, Any], *, detected_key: str) -> float:
    total = int(kpi.get("total_runs") or 0)
    detected = int(kpi.get(detected_key) or 0)
    if total <= 0:
        return 0.0
    return detected / total


def _scenario_reason_parts(
    scenario: dict[str, Any],
    target: dict[str, Any],
    context: dict[str, Any],
    score_parts: list[float],
) -> list[str]:
    reasons = ["scenario-first priority"]
    technique_index = _technique_kpi_index(context.get("kpis", {}))
    recent_scenario_counts, _ = _recent_counters(_as_dict_list(context.get("recent_runs")))

    technique_id = scenario.get("technique_id")
    technique_kpi = technique_index.get(str(technique_id)) if technique_id else None
    if not technique_kpi or int(technique_kpi.get("total_runs") or 0) == 0:
        score_parts.append(30.0)
        reasons.append("technique has not been validated yet")
    else:
        detection_rate = _detection_rate(technique_kpi, detected_key="successful_runs")
        score_parts.append((1.0 - detection_rate) * 40.0)
        if detection_rate < 0.8:
            reasons.append("technique detection rate is weak")

    repeat_count = recent_scenario_counts.get((str(scenario.get("id")), str(target.get("id"))), 0)
    if repeat_count:
        score_parts.append(-12.0 * repeat_count)
        reasons.append("recent scenario replay is deprioritized")

    if target.get("wazuh_agent_name"):
        score_parts.append(8.0)
        reasons.append("target is wired to Wazuh")
    if target.get("caldera_paw") or scenario.get("executor_type") != "caldera":
        score_parts.append(8.0)
        reasons.append("execution path is available")

    return reasons


def _rule_reason_parts(
    rule: dict[str, Any],
    target: dict[str, Any],
    context: dict[str, Any],
    score_parts: list[float],
) -> list[str]:
    reasons = ["rule-fallback path"]
    rule_index = _rule_kpi_index(context.get("kpis", {}))
    _, recent_rule_counts = _recent_counters(_as_dict_list(context.get("recent_runs")))

    rule_kpi = rule_index.get(str(rule.get("id")))
    if not rule_kpi or int(rule_kpi.get("total_runs") or 0) == 0:
        score_parts.append(35.0)
        reasons.append("rule has not been validated yet")
    else:
        detection_rate = _detection_rate(rule_kpi, detected_key="detected_runs")
        score_parts.append((1.0 - detection_rate) * 50.0)
        if detection_rate < 0.8:
            reasons.append("rule detection rate is weak")

    repeat_count = recent_rule_counts.get((str(rule.get("id")), str(target.get("id"))), 0)
    if repeat_count:
        score_parts.append(-10.0 * repeat_count)
        reasons.append("recent rule replay is deprioritized")

    testability_status = str(rule.get("testability_status") or "pending")
    if testability_status == "automatable":
        score_parts.append(10.0)
        reasons.append("rule is already classified as automatable")
    elif testability_status == "partially_automatable":
        score_parts.append(-10.0)
        reasons.append("rule needs extra care to automate")
    elif testability_status == "not_automatable":
        score_parts.append(-80.0)
        reasons.append("rule is not automatically testable")

    if target.get("caldera_paw"):
        score_parts.append(10.0)
        reasons.append("target has a Caldera agent for host-local execution")
    elif _normalize_platform(target.get("platform")) == "network":
        score_parts.append(6.0)
        reasons.append("target is suitable for external recon execution")
    else:
        score_parts.append(-20.0)
        reasons.append("target lacks a host-local execution path")

    return reasons


def _build_candidates(context: dict[str, Any]) -> list[dict[str, Any]]:
    targets = _as_dict_list(context.get("targets"))
    scenarios = _as_dict_list(context.get("scenarios"))
    rules = _as_dict_list(context.get("rules"))

    scenario_techniques = {
        (_normalize_platform(scenario.get("platform")), str(scenario.get("technique_id")))
        for scenario in scenarios
        if scenario.get("enabled", True) and scenario.get("technique_id")
    }

    candidates: list[dict[str, Any]] = []

    for target in targets:
        if not target.get("is_active", True):
            continue

        for scenario in scenarios:
            if _scenario_matches_target(scenario, target):
                score_parts = [35.0, 10.0]
                reasons = _scenario_reason_parts(scenario, target, context, score_parts)
                candidates.append(
                    {
                        "mode": "scenario",
                        "scenario_id": str(scenario.get("id")),
                        "rule_id": None,
                        "target_id": str(target.get("id")),
                        "score": round(sum(score_parts), 2),
                        "reason": ", ".join(reasons),
                    }
                )

        for rule in rules:
            if not _rule_matches_target(rule, target):
                continue

            mapped_technique = rule.get("mapped_technique")
            if mapped_technique and (
                _normalize_platform(rule.get("platform")),
                str(mapped_technique),
            ) in scenario_techniques:
                continue

            score_parts = [15.0, 10.0]
            reasons = _rule_reason_parts(rule, target, context, score_parts)
            candidates.append(
                {
                    "mode": "rule",
                    "scenario_id": None,
                    "rule_id": str(rule.get("id")),
                    "target_id": str(target.get("id")),
                    "score": round(sum(score_parts), 2),
                    "reason": ", ".join(reasons),
                }
            )

    return candidates


async def decide_next_action(context: dict[str, Any]) -> dict[str, Any]:
    """
    Choose the next best action using deterministic ranking.

    Returns:
        {mode, scenario_id, rule_id, target_id, reason}
    """
    candidates = _build_candidates(context)
    if not candidates:
        return _fallback_decision(context)

    best_candidate = max(candidates, key=lambda item: item["score"])
    return {
        "mode": best_candidate["mode"],
        "scenario_id": best_candidate["scenario_id"],
        "rule_id": best_candidate["rule_id"],
        "target_id": best_candidate["target_id"],
        "reason": best_candidate["reason"],
    }


def _fallback_decision(context: dict[str, Any]) -> dict[str, Any]:
    """
    Last-resort fallback if no compatible deterministic candidate is available.
    """
    targets = _as_dict_list(context.get("targets"))
    scenarios = _as_dict_list(context.get("scenarios"))
    rules = _as_dict_list(context.get("rules"))

    active_targets = [target for target in targets if target.get("is_active")]
    if not active_targets:
        return {
            "mode": "rule",
            "scenario_id": None,
            "rule_id": None,
            "target_id": None,
            "reason": "Fallback: no active targets available.",
        }

    target_id = str(active_targets[0].get("id", ""))

    for scenario in scenarios:
        if _scenario_matches_target(scenario, active_targets[0]):
            return {
                "mode": "scenario",
                "scenario_id": str(scenario.get("id", "")),
                "rule_id": None,
                "target_id": target_id,
                "reason": "Fallback: picked the first compatible enabled scenario.",
            }

    for rule in rules:
        if _rule_matches_target(rule, active_targets[0]) and str(
            rule.get("testability_status", "pending")
        ) != "not_automatable":
            return {
                "mode": "rule",
                "scenario_id": None,
                "rule_id": str(rule.get("id", "")),
                "target_id": target_id,
                "reason": "Fallback: picked the first compatible automatable rule.",
            }

    return {
        "mode": "rule",
        "scenario_id": None,
        "rule_id": str(rules[0].get("id", "")) if rules else None,
        "target_id": target_id,
        "reason": "Fallback: default selection.",
    }
