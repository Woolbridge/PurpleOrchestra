"""
map_abilities_to_rules.py
─────────────────────────
Populate monitor_mappings.json rule_ids by matching Caldera ability
commands/names/descriptions against Wazuh rule trigger logic.

PRIMARY PASS   — keyword/command matching against:
                 • rule Details (Wazuh match patterns) — weight 5
                 • rule Description text               — weight 3
                 • rule Groups                         — weight 1
                 Score threshold: >= SCORE_THRESHOLD to include rule.

FALLBACK PASS  — MITRE technique_id matching (only for abilities
                 where primary pass finds zero rules).

Usage (from backend/ directory):
    python scripts/map_abilities_to_rules.py
    python scripts/map_abilities_to_rules.py --dry-run
    python scripts/map_abilities_to_rules.py --threshold 4
    python scripts/map_abilities_to_rules.py --min-level 3
    python scripts/map_abilities_to_rules.py --show-scores <ability_id>
"""
from __future__ import annotations

import argparse
import ast
import csv
import json
import re
import sys
from pathlib import Path
from typing import Any

import httpx

# ── Paths ─────────────────────────────────────────────────────────────────────

BACKEND_DIR = Path(__file__).resolve().parents[1]
RULES_CSV   = BACKEND_DIR.parent / "rules.csv"
MAPPINGS    = BACKEND_DIR / "monitor_mappings.json"

# ── Scoring thresholds ────────────────────────────────────────────────────────

SCORE_THRESHOLD  = 8    # minimum combined score to include a rule
MIN_RULE_LEVEL   = 1    # ignore template rules (level 0)

# Score weights
# Primary signal: exe/tool names (specific, high precision)
W_EXE_IN_DETAILS  = 8   # exe/tool name found in rule's Wazuh match pattern (strongest)
W_EXE_IN_DESC     = 5   # exe/tool name found in rule description
W_EXE_IN_GROUPS   = 2   # exe/tool name found in rule groups
# Secondary signal: specific command fragments (registry paths, DLL names, etc.)
W_FRAG_IN_DETAILS = 7   # command fragment found in rule's match pattern
W_FRAG_IN_DESC    = 4   # command fragment found in rule description
# Tertiary signal: descriptive words — ONLY against Details patterns (not free-text description)
# to avoid noisy matches on generic words like "delete", "folder", "command"
W_WORD_IN_DETAILS = 2   # name/desc word found in rule's match pattern
W_WORD_IN_DESC    = 0   # disabled — too noisy
W_WORD_IN_GROUPS  = 0   # disabled — too noisy

# ── Known Windows / attack tools ──────────────────────────────────────────────

KNOWN_TOOLS = {
    # LOLBins / execution
    "regsvr32", "rundll32", "mshta", "wscript", "cscript", "msiexec",
    "installutil", "msbuild", "odbcconf", "regasm", "regsvcs", "forfiles",
    "certutil", "bitsadmin", "cmd", "powershell", "pwsh", "bash", "sh",
    # UAC bypass tools
    "computerdefaults", "fodhelper", "eventvwr", "sdclt", "cmstp",
    "comdefaultassoc",
    # Discovery / recon
    "whoami", "netstat", "ipconfig", "systeminfo", "tasklist", "net",
    "nmap", "ping", "tracert", "arp",
    # File / attr
    "attrib", "rmdir", "icacls", "cacls", "takeown", "robocopy", "xcopy",
    "wmic", "sc",
    # Credential / browser
    "chrome", "firefox", "edge", "browser", "mimikatz", "procdump",
    "lsass",
    # Remote
    "psexec", "ssh", "ftp", "wget", "curl", "invoke-webrequest",
    # Scripting artefacts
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

# ── Keyword extraction from Caldera ability ───────────────────────────────────

def _all_command_text(ability: dict) -> str:
    """Concatenate all executor command + cleanup strings."""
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
    """
    Returns:
      exe_names  — tool/executable names (regsvr32, attrib, …)
      cmd_frags  — meaningful multi-char fragments from commands
                   (registry paths, DLL names, specific strings)
      words      — descriptive words from ability name + description
    """
    name      = ability.get("name", "") or ""
    desc      = ability.get("description", "") or ""
    cmd_text  = _all_command_text(ability)
    full_text = f"{name} {desc} {cmd_text}".lower()

    exe_names: set[str] = set()
    cmd_frags: set[str] = set()
    words:     set[str] = set()

    # ── exe names from *.exe references
    for exe in re.findall(r"\b([\w]+)\.exe\b", cmd_text, re.IGNORECASE):
        exe_names.add(exe.lower())

    # ── known tool names present anywhere in full text
    for tool in KNOWN_TOOLS:
        if re.search(r"\b" + re.escape(tool) + r"\b", full_text):
            exe_names.add(tool)

    # ── registry path components (specific enough to be meaningful)
    for rk in re.findall(
        r"HKEY_[\w_]+|HKCU|HKLM|HKCR|HKU|HKCC|"
        r"software\\[\w\\]+|classes\\[\w\\]+|"
        r"ms-settings|DelegateExecute|shell\\open\\command",
        cmd_text, re.IGNORECASE
    ):
        # store both the raw and lowercased version
        cmd_frags.add(rk.lower().replace("\\\\", "\\"))

    # ── DLL names (e.g. bafdf3_AllTheThingsx86.dll)
    for dll in re.findall(r"\b[\w]+\.dll\b", cmd_text, re.IGNORECASE):
        cmd_frags.add(dll.lower())

    # ── specific command flags that carry meaning (not just /)
    for frag in re.findall(r"/[sqfi]+\b|--[\w-]+", cmd_text, re.IGNORECASE):
        if len(frag) > 2:
            cmd_frags.add(frag.lower())

    # ── environment variable names (e.g. %temp%, $env:Appdata)
    for envvar in re.findall(r"%(\w+)%|\$env:(\w+)", cmd_text, re.IGNORECASE):
        var = (envvar[0] or envvar[1]).lower()
        if len(var) > 3:
            cmd_frags.add(var)

    # ── specific PowerShell / cmd artifacts
    for artefact in re.findall(
        r"New-Item(?:Property)?|Set-ItemProperty|Copy-Item|"
        r"Invoke-WebRequest|DownloadString|EncodedCommand|"
        r"Set-Clipboard|Start-Process|Add-Type|New-Object|"
        r"key4\.db|logins\.json|Login Data|Cookies|"
        r"RunMRU|FileRun|Shell\.Application",
        cmd_text, re.IGNORECASE
    ):
        cmd_frags.add(artefact.lower())

    # ── browser profile paths
    for browser_path in re.findall(r"Mozilla|AppData|Profiles|default-release", cmd_text, re.IGNORECASE):
        cmd_frags.add(browser_path.lower())

    # ── meaningful words from name and description
    for token in re.split(r"[\s\-_()/,.\[\]]+", f"{name} {desc}".lower()):
        token = token.strip("'\"")
        if len(token) >= 5 and token not in STOPWORDS and token.isalpha():
            words.add(token)

    # remove very generic exe names that would cause noise
    exe_names.discard("the")
    exe_names.discard("cmd")   # keep only if combined with something
    # Re-add cmd only if command actually uses cmd.exe
    if re.search(r"\bcmd\.exe\b", cmd_text, re.IGNORECASE) or re.search(r"\bcmd\b", cmd_text, re.IGNORECASE):
        exe_names.add("cmd")

    return {"exe_names": exe_names, "cmd_frags": cmd_frags, "words": words}


# ── Rules CSV loading ─────────────────────────────────────────────────────────

def _extract_detail_strings(details_raw: str) -> list[str]:
    """
    Recursively collect all string values from the Details JSON.
    These are the actual Wazuh match/pattern strings.
    """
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
    """Parse a CSV cell that contains a JSON-style list like ["a","b"]."""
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


def load_rules(csv_path: Path, min_level: int = 1) -> list[dict]:
    """
    Load rules from CSV.  Returns list of dicts with:
      id, level, description, groups, details_strings, mitre
    """
    rules = []
    with csv_path.open(encoding="utf-8", newline="") as f:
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

            rules.append({
                "id":              row[id_col].strip(),
                "level":           level,
                "description":     row[desc_col].strip().lower(),
                "groups":          [g.lower() for g in _parse_list_cell(row[groups_col])],
                "details_strings": _extract_detail_strings(row[details_col]),
                "mitre":           [t.upper() for t in _parse_list_cell(row[mitre_col])],
            })
    return rules


# ── Scoring ───────────────────────────────────────────────────────────────────

def score_rule_match(rule: dict, kws: dict[str, set[str]]) -> int:
    exe_names = kws["exe_names"]
    cmd_frags = kws["cmd_frags"]
    words     = kws["words"]

    desc          = rule["description"]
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
        elif word in desc:
            score += W_WORD_IN_DESC
        elif word in groups_joined:
            score += W_WORD_IN_GROUPS

    return score


# ── MITRE fallback ────────────────────────────────────────────────────────────

def build_mitre_index(rules: list[dict]) -> dict[str, list[str]]:
    index: dict[str, list[str]] = {}
    for rule in rules:
        for tech in rule["mitre"]:
            index.setdefault(tech, [])
            if rule["id"] not in index[tech]:
                index[tech].append(rule["id"])
    return index


def mitre_fallback(technique_id: str, index: dict[str, list[str]]) -> list[str]:
    tid = (technique_id or "").strip().upper()
    if not tid or tid == "T0000":
        return []
    if tid in index:
        return list(index[tid])
    if "." in tid:
        parent = tid.split(".")[0]
        if parent in index:
            return list(index[parent])
    return []


# ── Caldera helpers ───────────────────────────────────────────────────────────

def caldera_headers(api_key: str) -> dict[str, str]:
    return {"KEY": api_key, "Content-Type": "application/json"}


def fetch_abilities(base_url: str, api_key: str) -> list[dict]:
    with httpx.Client(timeout=15, verify=False) as c:
        r = c.get(f"{base_url}/api/v2/abilities", headers=caldera_headers(api_key))
        r.raise_for_status()
    data = r.json()
    return data if isinstance(data, list) else data.get("abilities", [])


def fetch_adversaries(base_url: str, api_key: str) -> list[dict]:
    with httpx.Client(timeout=15, verify=False) as c:
        r = c.get(f"{base_url}/api/v2/adversaries", headers=caldera_headers(api_key))
        r.raise_for_status()
    data = r.json()
    return data if isinstance(data, list) else data.get("adversaries", [])


# ── Main ──────────────────────────────────────────────────────────────────────

def main() -> None:
    parser = argparse.ArgumentParser(
        description="Map Caldera abilities -> Wazuh rule IDs via command/keyword matching."
    )
    parser.add_argument("--caldera-url", default="http://127.0.0.1:8888")
    parser.add_argument("--api-key",     default="M8BSd_eP5Scd32c0QRsgutB9Dc6dkWra3v7QF7_TPXA")
    parser.add_argument("--threshold",   type=int, default=SCORE_THRESHOLD,
                        help=f"Min score to include a rule (default {SCORE_THRESHOLD})")
    parser.add_argument("--min-level",   type=int, default=MIN_RULE_LEVEL,
                        help=f"Min Wazuh rule level to consider (default {MIN_RULE_LEVEL})")
    parser.add_argument("--dry-run",     action="store_true")
    parser.add_argument("--show-scores", metavar="ABILITY_ID",
                        help="Print top 20 scoring rules for this ability UUID and exit")
    args = parser.parse_args()

    # ── Load rules ────────────────────────────────────────────────────────────
    if not RULES_CSV.exists():
        print(f"[ERROR] {RULES_CSV} not found.", file=sys.stderr)
        sys.exit(1)
    print(f"[*] Loading rules from {RULES_CSV} (min level={args.min_level}) ...", flush=True)
    rules = load_rules(RULES_CSV, min_level=args.min_level)
    print(f"    {len(rules)} rules loaded.", flush=True)

    mitre_index = build_mitre_index(rules)
    print(f"    {len(mitre_index)} MITRE technique tags indexed (fallback).", flush=True)

    # ── Fetch Caldera data ────────────────────────────────────────────────────
    print(f"[*] Querying Caldera at {args.caldera_url} ...", flush=True)
    try:
        all_abilities   = fetch_abilities(args.caldera_url, args.api_key)
        all_adversaries = fetch_adversaries(args.caldera_url, args.api_key)
    except Exception as exc:
        print(f"[ERROR] Caldera unreachable: {exc}", file=sys.stderr)
        sys.exit(1)

    ability_by_id: dict[str, dict] = {
        str(ab.get("ability_id") or ab.get("id") or "").strip(): ab
        for ab in all_abilities
        if (ab.get("ability_id") or ab.get("id"))
    }
    adversary_by_id: dict[str, dict] = {
        str(adv.get("adversary_id") or adv.get("id") or "").strip(): adv
        for adv in all_adversaries
        if (adv.get("adversary_id") or adv.get("id"))
    }
    print(f"    {len(ability_by_id)} abilities, {len(adversary_by_id)} adversaries.", flush=True)

    # ── Debug mode: show scores for one ability ───────────────────────────────
    if args.show_scores:
        ab = ability_by_id.get(args.show_scores)
        if not ab:
            print(f"[ERROR] Ability {args.show_scores} not found in Caldera.")
            sys.exit(1)
        kws = extract_ability_keywords(ab)
        print(f"\nAbility: {ab.get('name')}  [{ab.get('tactic')}/{ab.get('technique_id')}]")
        print(f"  exe_names : {sorted(kws['exe_names'])}")
        print(f"  cmd_frags : {sorted(kws['cmd_frags'])}")
        print(f"  words     : {sorted(kws['words'])}")
        print(f"\nTop scoring rules (threshold={args.threshold}):")
        scored = [(score_rule_match(r, kws), r) for r in rules]
        scored.sort(key=lambda x: -x[0])
        for sc, r in scored[:20]:
            flag = "*" if sc >= args.threshold else " "
            print(f"  [{flag}] score={sc:3d}  id={r['id']:>8s}  lvl={r['level']}  {r['description'][:90]}")
        return

    # ── Load existing mappings ────────────────────────────────────────────────
    if not MAPPINGS.exists():
        print(f"[ERROR] {MAPPINGS} not found.", file=sys.stderr)
        sys.exit(1)
    mappings: dict = json.loads(MAPPINGS.read_text(encoding="utf-8"))
    ability_map   = mappings.get("ability",   {})
    adversary_map = mappings.get("adversary", {})

    # ── Map abilities (primary: keyword, fallback: MITRE) ─────────────────────
    print(f"\n[*] Mapping abilities (threshold={args.threshold}) ...")

    def _map_ability(ability_id: str) -> list[str]:
        ab = ability_by_id.get(ability_id)
        if ab is None:
            print(f"    [!] {ability_id[:8]}... not found in Caldera")
            return []

        kws = extract_ability_keywords(ab)
        matched: list[str] = []
        for rule in rules:
            sc = score_rule_match(rule, kws)
            if sc >= args.threshold:
                matched.append(rule["id"])

        technique_id = ab.get("technique_id") or ""
        fallback_used = ""
        if not matched:
            fallback = mitre_fallback(technique_id, mitre_index)
            if fallback:
                matched = fallback
                fallback_used = f" [MITRE fallback: {technique_id}]"

        name  = ab.get("name", "?")
        tactic = ab.get("tactic", "?")
        print(
            f"    {ability_id[:8]}... {name[:42]:42s} | {tactic}/{technique_id} -> "
            f"{len(matched)} rules{fallback_used}"
        )
        return matched

    for ability_id, entry in ability_map.items():
        entry["rule_ids"] = _map_ability(ability_id)

    # ── Map adversaries (union of all ability rule_ids) ───────────────────────
    print("\n[*] Mapping adversaries ...")
    for adv_id, entry in adversary_map.items():
        adv = adversary_by_id.get(adv_id)
        if adv is None:
            print(f"    [!] {adv_id[:8]}... not found in Caldera")
            continue

        atomic = adv.get("atomic_ordering", []) or []
        ability_ids = [
            (item if isinstance(item, str) else (item.get("ability_id") or item.get("id") or ""))
            for item in atomic
        ]

        seen: set[str] = set()
        deduped: list[str] = []
        for aid in ability_ids:
            for rule_id in _map_ability(aid):
                if rule_id not in seen:
                    seen.add(rule_id)
                    deduped.append(rule_id)

        name = adv.get("name", "?")
        print(
            f"    {adv_id[:8]}... {name[:42]:42s} | "
            f"{len(ability_ids)} abilities -> {len(deduped)} rules (total)"
        )
        entry["rule_ids"] = deduped

    # ── Write result ──────────────────────────────────────────────────────────
    mappings["ability"]   = ability_map
    mappings["adversary"] = adversary_map

    if args.dry_run:
        print("\n[DRY RUN] Result (not written):")
        print(json.dumps(mappings, indent=2, sort_keys=True))
    else:
        MAPPINGS.write_text(json.dumps(mappings, indent=2, sort_keys=True), encoding="utf-8")
        print(f"\n[OK] monitor_mappings.json updated -> {MAPPINGS}")


if __name__ == "__main__":
    main()
