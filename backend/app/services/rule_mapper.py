"""
Rule mapper service â€” inline rule suggestion for Live Monitor.

Ports keyword + MITRE scoring from map_abilities_to_rules.py into
a callable module usable at request time without subprocess or file I/O
beyond the initial rules.csv load.
"""
from __future__ import annotations

import ast
import csv
import json
import re
from functools import lru_cache
from pathlib import Path
from typing import Any

RULES_CSV = Path(__file__).resolve().parents[3] / "rules.csv"
CUSTOM_RULES_CSV = Path(__file__).resolve().parents[3] / "customrules.csv"

SCORE_THRESHOLD = 8       # used by batch map script (map_abilities_to_rules.py)
SUGGESTION_THRESHOLD = 8  # same base â€” precision comes from generic-tool dampening
SUGGESTION_TOP_N = 20     # max rules returned by suggest_rules_for_ability
SUGGESTION_MIN_LEVEL = 3  # skip template/generic rules (levels 0-2)
MITRE_FALLBACK_MIN_LEVEL = 3  # same floor as keyword pass
MIN_RULE_LEVEL = 1

W_EXE_IN_DETAILS  = 8
W_EXE_IN_DESC     = 5
W_EXE_IN_GROUPS   = 2
W_FRAG_IN_DETAILS = 7
W_FRAG_IN_DESC    = 4
W_WORD_IN_DETAILS = 2

# Generic tools appear in hundreds of rules â€” dampen so they need a secondary
# signal (frag, word, or another exe) to reach SUGGESTION_THRESHOLD.
W_GENERIC_EXE_IN_DETAILS = 4   # half of W_EXE_IN_DETAILS
W_GENERIC_EXE_IN_DESC    = 2   # half of W_EXE_IN_DESC

# Tools too common to be a standalone signal for suggestion scoring.
GENERIC_TOOLS = {
    "powershell", "pwsh", "cmd", "bash", "sh",
    "net", "wmic", "ping", "wget", "curl",
    "python", "python3", "ssh", "ftp",
}

KNOWN_TOOLS = {
    "regsvr32", "rundll32", "mshta", "wscript", "cscript", "msiexec",
    "installutil", "msbuild", "odbcconf", "regasm", "regsvcs", "forfiles",
    "certutil", "bitsadmin", "cmd", "powershell", "pwsh", "bash", "sh",
    "computerdefaults", "fodhelper", "eventvwr", "sdclt", "cmstp",
    "comdefaultassoc",
    "whoami", "netstat", "ipconfig", "systeminfo", "tasklist", "net",
    "nmap", "ping", "tracert", "arp",
    "attrib", "rmdir", "icacls", "cacls", "takeown", "robocopy", "xcopy",
    "wmic", "sc",
    "chrome", "firefox", "edge", "browser", "mimikatz", "procdump", "lsass",
    "psexec", "ssh", "ftp", "wget", "curl", "invoke-webrequest",
    "invoke-expression", "iex", "downloadstring", "encodedcommand",
    "bypass", "hidden",
}

STOPWORDS = {
    "a", "an", "the", "and", "or", "of", "to", "in", "via", "on",
    "for", "with", "from", "using", "all", "any", "by", "at", "be",
    "is", "are", "was", "were", "has", "have", "had", "will", "can",
    "may", "that", "this", "these", "those", "its", "it", "as",
    "upon", "when", "then", "into", "out", "up", "down", "no", "not",
    "file", "path", "used", "use", "run", "runs", "output", "input",
    "execution", "windows", "linux", "local", "remote",
}


def _all_command_text(ability: dict) -> str:
    parts = []
    for ex in (ability.get("executors") or []):
        cmd = ex.get("command") or ""
        cleanup = ex.get("cleanup") or ""
        if isinstance(cmd, list):
            cmd = " ".join(str(c) for c in cmd)
        if isinstance(cleanup, list):
            cleanup = " ".join(str(c) for c in cleanup)
        parts.append(str(cmd))
        parts.append(str(cleanup))
    return " ".join(parts)


def extract_ability_keywords(ability: dict) -> dict[str, set[str]]:
    name = ability.get("name", "") or ""
    desc = ability.get("description", "") or ""
    cmd_text = _all_command_text(ability)
    full_text = f"{name} {desc} {cmd_text}".lower()

    exe_names: set[str] = set()
    cmd_frags: set[str] = set()
    words: set[str] = set()

    for exe in re.findall(r"\b([\w]+)\.exe\b", cmd_text, re.IGNORECASE):
        exe_names.add(exe.lower())

    for tool in KNOWN_TOOLS:
        if re.search(r"\b" + re.escape(tool) + r"\b", full_text):
            exe_names.add(tool)

    for rk in re.findall(
        r"HKEY_[\w_]+|HKCU|HKLM|HKCR|HKU|HKCC|"
        r"software\\[\w\\]+|classes\\[\w\\]+|"
        r"ms-settings|DelegateExecute|shell\\open\\command",
        cmd_text, re.IGNORECASE,
    ):
        cmd_frags.add(rk.lower().replace("\\\\", "\\"))

    for dll in re.findall(r"\b[\w]+\.dll\b", cmd_text, re.IGNORECASE):
        cmd_frags.add(dll.lower())

    for frag in re.findall(r"/[sqfi]+\b|--[\w-]+", cmd_text, re.IGNORECASE):
        if len(frag) > 2:
            cmd_frags.add(frag.lower())

    for envvar in re.findall(r"%(\w+)%|\$env:(\w+)", cmd_text, re.IGNORECASE):
        var = (envvar[0] or envvar[1]).lower()
        if len(var) > 3:
            cmd_frags.add(var)

    for artefact in re.findall(
        r"New-Item(?:Property)?|Set-ItemProperty|Copy-Item|"
        r"Invoke-WebRequest|DownloadString|EncodedCommand|"
        r"Set-Clipboard|Start-Process|Add-Type|New-Object|"
        r"key4\.db|logins\.json|Login Data|Cookies|"
        r"RunMRU|FileRun|Shell\.Application",
        cmd_text, re.IGNORECASE,
    ):
        cmd_frags.add(artefact.lower())

    for browser_path in re.findall(r"Mozilla|AppData|Profiles|default-release", cmd_text, re.IGNORECASE):
        cmd_frags.add(browser_path.lower())

    for token in re.split(r"[\s\-_()/,.\[\]]+", f"{name} {desc}".lower()):
        token = token.strip("'\"")
        if len(token) >= 5 and token not in STOPWORDS and token.isalpha():
            words.add(token)

    exe_names.discard("the")
    exe_names.discard("cmd")
    if re.search(r"\bcmd\.exe\b", cmd_text, re.IGNORECASE) or re.search(r"\bcmd\b", cmd_text, re.IGNORECASE):
        exe_names.add("cmd")

    return {"exe_names": exe_names, "cmd_frags": cmd_frags, "words": words}


def _extract_detail_strings(details_raw: str) -> list[str]:
    try:
        obj = json.loads(details_raw)
    except (json.JSONDecodeError, TypeError):
        return [details_raw.lower()]

    collected: list[str] = []

    def _walk(node: Any) -> None:
        if isinstance(node, str):
            collected.append(node.lower())
        elif isinstance(node, dict):
            for v in node.values():
                _walk(v)
        elif isinstance(node, list):
            for item in node:
                _walk(item)

    _walk(obj)
    return collected


def _parse_list_cell(cell: str) -> list[str]:
    cell = cell.strip()
    if not cell or cell in ("[]", ""):
        return []
    try:
        parsed = ast.literal_eval(cell)
        if isinstance(parsed, list):
            return [str(s) for s in parsed]
    except Exception:
        pass
    cell = cell.strip("[]").replace('"', "").replace("'", "")
    return [s.strip() for s in cell.split(",") if s.strip()]


def _load_csv_rules(path: Path, min_level: int) -> dict[str, dict]:
    """Parse a rules CSV file into a dict keyed by rule id."""
    rules: dict[str, dict] = {}
    with path.open(encoding="utf-8", newline="") as f:
        reader = csv.reader(f)
        header = next(reader)
        id_col      = header.index("ID")
        level_col   = header.index("Level")
        details_col = header.index("Details")
        groups_col  = header.index("Groups")
        desc_col    = header.index("Description")
        mitre_col   = header.index("mitre")

        for row in reader:
            if len(row) <= mitre_col:
                continue
            try:
                level = int(row[level_col] or 0)
            except ValueError:
                level = 0
            if level < min_level:
                continue
            rule_id = row[id_col].strip()
            rules[rule_id] = {
                "id":              rule_id,
                "level":           level,
                "description":     row[desc_col].strip().lower(),
                "groups":          [g.lower() for g in _parse_list_cell(row[groups_col])],
                "details_strings": _extract_detail_strings(row[details_col]),
                "mitre":           [t.upper() for t in _parse_list_cell(row[mitre_col])],
            }
    return rules


@lru_cache(maxsize=1)
def load_rules(csv_path: str | None = None, min_level: int = MIN_RULE_LEVEL) -> list[dict]:
    """Load and cache rules from rules.csv, merged with customrules.csv (custom wins on id conflict)."""
    path = Path(csv_path) if csv_path else RULES_CSV
    rules_by_id = _load_csv_rules(path, min_level)
    if CUSTOM_RULES_CSV.exists():
        custom = _load_csv_rules(CUSTOM_RULES_CSV, min_level)
        rules_by_id.update(custom)
    return list(rules_by_id.values())


def score_rule_match(rule: dict, kws: dict[str, set[str]]) -> int:
    """Original scorer â€” used by map_abilities_to_rules.py batch script."""
    exe_names = kws["exe_names"]
    cmd_frags = kws["cmd_frags"]
    words = kws["words"]

    desc = rule["description"]
    groups_joined = " ".join(rule["groups"])
    detail_joined = " ".join(rule["details_strings"])

    score = 0
    for exe in exe_names:
        if exe in detail_joined:
            score += W_EXE_IN_DETAILS
        elif exe in desc:
            score += W_EXE_IN_DESC
        elif exe in groups_joined:
            score += W_EXE_IN_GROUPS

    for frag in cmd_frags:
        if frag in detail_joined:
            score += W_FRAG_IN_DETAILS
        elif frag in desc:
            score += W_FRAG_IN_DESC

    for word in words:
        if word in detail_joined:
            score += W_WORD_IN_DETAILS

    return score


def score_rule_precise(rule: dict, kws: dict[str, set[str]]) -> int:
    """
    Precision scorer for real-time suggestions.

    Generic tools (powershell, cmd, bashâ€¦) use half-weights so they cannot
    pass SUGGESTION_THRESHOLD alone â€” they need a secondary signal (command
    fragment, descriptive word, or a second specific tool).  Specific tools
    (regsvr32, whoami, mimikatzâ€¦) keep full weights and can pass alone.
    """
    exe_names = kws["exe_names"]
    cmd_frags = kws["cmd_frags"]
    words = kws["words"]

    desc = rule["description"]
    groups_joined = " ".join(rule["groups"])
    detail_joined = " ".join(rule["details_strings"])

    score = 0
    for exe in exe_names:
        generic = exe in GENERIC_TOOLS
        if exe in detail_joined:
            score += W_GENERIC_EXE_IN_DETAILS if generic else W_EXE_IN_DETAILS
        elif exe in desc:
            score += W_GENERIC_EXE_IN_DESC if generic else W_EXE_IN_DESC
        elif exe in groups_joined and not generic:
            score += W_EXE_IN_GROUPS

    for frag in cmd_frags:
        if frag in detail_joined:
            score += W_FRAG_IN_DETAILS
        elif frag in desc:
            score += W_FRAG_IN_DESC

    for word in words:
        if word in detail_joined:
            score += W_WORD_IN_DETAILS

    return score


def build_mitre_index(rules: list[dict]) -> dict[str, list[str]]:
    index: dict[str, list[str]] = {}
    for rule in rules:
        for tech in rule["mitre"]:
            index.setdefault(tech, [])
            if rule["id"] not in index[tech]:
                index[tech].append(rule["id"])
    return index


def mitre_fallback(
    technique_id: str,
    index: dict[str, list[str]],
    rules_by_id: dict[str, dict] | None = None,
    min_level: int = 1,
) -> list[str]:
    tid = (technique_id or "").strip().upper()
    if not tid or tid == "T0000":
        return []
    candidates: list[str] = []
    if tid in index:
        candidates = list(index[tid])
    elif "." in tid:
        parent = tid.split(".")[0]
        if parent in index:
            candidates = list(index[parent])
    if min_level > 1 and rules_by_id:
        candidates = [r for r in candidates if (rules_by_id.get(r, {}).get("level", 0) >= min_level)]
    return candidates


def suggest_rules_for_ability(
    ability: dict,
    threshold: int = SUGGESTION_THRESHOLD,
    top_n: int = SUGGESTION_TOP_N,
    min_level: int = SUGGESTION_MIN_LEVEL,
) -> dict[str, Any]:
    """
    Score rules.csv against a single ability using the precision scorer.

    Rules are filtered to level >= min_level, scored with generic-tool
    dampening, then sorted by score and capped at top_n.  MITRE fallback
    (level >= MITRE_FALLBACK_MIN_LEVEL only) fills gaps when keyword scoring
    finds nothing.

    Returns:
        rule_ids: ordered list of matched rule ID strings (best first)
        rule_details: list of {id, description, level, score} for display
        method: "keyword" | "mitre" | "both" | "none"
    """
    rules = load_rules()
    rules_by_id = {r["id"]: r for r in rules}
    mitre_index = build_mitre_index(rules)
    kws = extract_ability_keywords(ability)

    technique_id = (
        ability.get("technique_id")
        or ability.get("technique", {}).get("attack_id")
        or ""
    ).strip().upper()

    # --- Keyword pass (precision scorer, filtered + sorted) ---
    scored: list[tuple[int, str]] = []
    for rule in rules:
        if rule["level"] < min_level:
            continue
        s = score_rule_precise(rule, kws)
        if s >= threshold:
            scored.append((s, rule["id"]))
    scored.sort(key=lambda x: -x[0])
    keyword_ids = [rid for _, rid in scored[:top_n]]

    # --- MITRE fallback ---
    mitre_ids: list[str] = []
    if technique_id:
        raw_mitre = mitre_fallback(
            technique_id, mitre_index, rules_by_id, min_level=MITRE_FALLBACK_MIN_LEVEL
        )
        kw_set = set(keyword_ids)
        # When keyword already found results: allow at most half the budget for MITRE additions
        mitre_budget = top_n // 2 if keyword_ids else top_n
        mitre_ids = [r for r in raw_mitre if r not in kw_set][:mitre_budget]

    # Merge: keyword first, MITRE additions after; hard-cap at top_n
    merged_ids = list(keyword_ids)
    seen = set(keyword_ids)
    for rid in mitre_ids:
        if rid not in seen and len(merged_ids) < top_n:
            merged_ids.append(rid)
            seen.add(rid)

    if keyword_ids and mitre_ids:
        method = "both"
    elif keyword_ids:
        method = "keyword"
    elif mitre_ids:
        method = "mitre"
    else:
        method = "none"

    # Build score lookup for details (keyword rules have scores; MITRE rules score=0)
    score_lookup = {rid: s for s, rid in scored}
    rule_details = [
        {
            "id": rid,
            "description": rules_by_id[rid]["description"],
            "level": rules_by_id[rid]["level"],
            "score": score_lookup.get(rid, 0),
        }
        for rid in merged_ids
        if rid in rules_by_id
    ]

    return {"rule_ids": merged_ids, "rule_details": rule_details, "method": method}


def suggest_rules_for_abilities(
    abilities: list[dict],
    threshold: int = SUGGESTION_THRESHOLD,
    top_n: int = SUGGESTION_TOP_N,
    min_level: int = SUGGESTION_MIN_LEVEL,
) -> dict[str, Any]:
    """
    Merge precision suggestions across multiple abilities (adversary mode).

    Rules that appear across multiple abilities are boosted â€” a rule relevant
    to 3 abilities ranks higher than one relevant to 1.  Final list is capped
    at top_n * 2 to account for the breadth of adversary campaigns.
    """
    rules = load_rules()
    rules_by_id = {r["id"]: r for r in rules}
    mitre_index = build_mitre_index(rules)

    # rule_id -> (cumulative_score, ability_hit_count)
    rule_scores: dict[str, list[int]] = {}
    methods: set[str] = set()

    for ability in abilities:
        result = suggest_rules_for_ability(ability, threshold, top_n, min_level)
        methods.add(result["method"])
        score_lookup = {d["id"]: d["score"] for d in result["rule_details"]}
        for rid in result["rule_ids"]:
            if rid not in rule_scores:
                rule_scores[rid] = [0, 0]
            rule_scores[rid][0] += score_lookup.get(rid, 1)
            rule_scores[rid][1] += 1

    # Boost rules appearing in multiple abilities
    boosted: list[tuple[float, str]] = [
        (score * (1 + 0.4 * (count - 1)), rid)
        for rid, (score, count) in rule_scores.items()
    ]
    boosted.sort(key=lambda x: -x[0])
    all_ids = [rid for _, rid in boosted[: top_n * 2]]

    if "both" in methods or len(methods - {"none"}) > 1:
        merged_method = "both"
    elif "keyword" in methods:
        merged_method = "keyword"
    elif "mitre" in methods:
        merged_method = "mitre"
    else:
        merged_method = "none"

    rule_details = [
        {
            "id": rid,
            "description": rules_by_id[rid]["description"],
            "level": rules_by_id[rid]["level"],
            "score": int(boosted_score),
        }
        for boosted_score, rid in boosted[: top_n * 2]
        if rid in rules_by_id
    ]

    return {"rule_ids": all_ids, "rule_details": rule_details, "method": merged_method}


@lru_cache(maxsize=1)
def _load_rule_raw_details() -> dict[str, Any]:
    """Return {wazuh_rule_id: raw_details_dict} from rules.csv + customrules.csv."""
    result: dict[str, Any] = {}
    for path in [RULES_CSV, CUSTOM_RULES_CSV]:
        if not path.exists():
            continue
        with path.open(encoding="utf-8", newline="") as f:
            reader = csv.reader(f)
            header = next(reader)
            id_col      = header.index("ID")
            details_col = header.index("Details")
            for row in reader:
                if len(row) <= details_col:
                    continue
                rule_id = row[id_col].strip()
                raw = row[details_col].strip()
                if not raw:
                    continue
                try:
                    result[rule_id] = json.loads(raw)
                except json.JSONDecodeError:
                    result[rule_id] = raw
    return result


def get_rule_raw_details(wazuh_rule_id: str) -> Any:
    """Return the parsed Details dict for a rule id, or None if not found."""
    return _load_rule_raw_details().get(str(wazuh_rule_id))
