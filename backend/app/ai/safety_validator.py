"""
Safety validator for AI-generated payloads.
Implements a deny-list check to block dangerous commands before execution.
"""
import re
from typing import Any

# ---------------------------------------------------------------------------
# Deny-list patterns — checked against the command string (case-insensitive)
# ---------------------------------------------------------------------------

_DENY_PATTERNS: list[tuple[str, str]] = [
    # Destructive filesystem
    (r"rm\s+-[rRfF]{1,4}\s*/", "destructive rm -rf"),
    (r"\bformat\s+[a-z]:", "disk format"),
    (r"\bmkfs\b", "filesystem format (mkfs)"),
    (r"\bdd\b.*\bof=/dev/[sh]d", "raw disk write via dd"),
    (r"\bshred\b", "file shredding"),
    # System lifecycle
    (r"\bshutdown\b", "shutdown command"),
    (r"\breboot\b", "reboot command"),
    (r"\binit\s+[06]\b", "system halt/reboot via init"),
    (r"\bpoweroff\b", "poweroff command"),
    # Account manipulation
    (r"\buseradd\b", "useradd"),
    (r"\busermod\b", "usermod"),
    (r"\bnet\s+user\b", "net user"),
    (r"\bpasswd\b", "passwd"),
    (r"\bchpasswd\b", "chpasswd"),
    (r"\badduser\b", "adduser"),
    # Reverse / bind shells
    (r"bash\s+-i\s+>&?\s*/dev/tcp", "bash reverse shell"),
    (r"nc\s+.*-e\s+/bin", "netcat shell"),
    (r"ncat\s+.*--sh-exec", "ncat shell"),
    (r"\bsocat\b.*EXEC:", "socat exec shell"),
    (r"python[23]?\s+-c.*socket.*exec", "python reverse shell"),
    (r"perl\s+-e.*socket.*exec", "perl reverse shell"),
    (r"ruby\s+-rsocket", "ruby reverse shell"),
    (r"php\s+-r.*fsockopen", "php reverse shell"),
    (r"msfvenom\b", "msfvenom payload"),
    (r"meterpreter", "meterpreter"),
    # Privilege escalation
    (r"\bsudo\s+-i\b", "sudo -i (root shell)"),
    (r"\bsu\s+-\b", "su - (root shell)"),
    (r"chmod\s+[0-7]*s", "setuid/setgid chmod"),
    (r"\bchown\s+root", "chown root"),
    (r"\bpkexec\b", "pkexec"),
    (r"\bsuid\b", "suid keyword"),
    # Credential dumping
    (r"\bmimikatz\b", "mimikatz"),
    (r"\blsass\b", "lsass access"),
    (r"\bprocdump\b", "procdump"),
    (r"\bntdsutil\b", "ntdsutil"),
    (r"reg\s+save.*sam", "SAM hive dump"),
    (r"reg\s+save.*system", "SYSTEM hive dump"),
    (r"\bsecretsdump\b", "secretsdump"),
    # Malware / payload downloads
    (r"curl\s+.*\|\s*sh", "curl pipe to shell"),
    (r"wget\s+.*\|\s*sh", "wget pipe to shell"),
    (r"curl\s+.*\|\s*bash", "curl pipe to bash"),
    (r"wget\s+.*\|\s*bash", "wget pipe to bash"),
    (r"Invoke-Expression.*DownloadString", "IEX DownloadString"),
    (r"IEX\s*\(.*Download", "IEX download"),
    (r"\.DownloadFile\s*\(", "WebClient DownloadFile"),
    (r"Start-BitsTransfer", "BITS transfer"),
    # Data exfiltration
    (r"\bexfil\b", "exfiltration keyword"),
    (r"curl\s+.*-d\s+@", "curl POST file data"),
    (r"Compress-Archive.*\|.*curl", "compress and exfil"),
]

_COMPILED = [(re.compile(pat, re.IGNORECASE), label) for pat, label in _DENY_PATTERNS]

# Maximum allowed command length
_MAX_COMMAND_LENGTH = 2048


def validate_payload(payload: dict[str, Any]) -> tuple[bool, str]:
    """
    Validate an AI-generated payload dict.

    Returns:
        (True, "") if the payload is safe.
        (False, reason) if any deny-list rule matches or structural issues are found.
    """
    command: str = payload.get("command", "")

    # Structural checks
    if not command:
        return False, "Payload has no 'command' field."
    if not isinstance(command, str):
        return False, "Command field must be a string."
    if len(command) > _MAX_COMMAND_LENGTH:
        return (
            False,
            f"Command exceeds maximum length ({len(command)} > {_MAX_COMMAND_LENGTH} chars).",
        )

    # Deny-list scan
    for pattern, label in _COMPILED:
        if pattern.search(command):
            return False, f"Payload blocked by safety rule: {label!r} pattern matched."

    # Allow-list check on type
    valid_types = {"command", "powershell_command", "bash_command", "caldera_ability"}
    cmd_type = payload.get("type", "")
    if cmd_type not in valid_types:
        return False, f"Unknown command type: {cmd_type!r}"

    return True, ""
