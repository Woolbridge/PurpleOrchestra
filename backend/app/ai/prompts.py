"""
Prompt templates for the AI orchestration layer.
"""

ORCHESTRATOR_SYSTEM = (
    "You are a cybersecurity AI orchestrator for a Purple Team validation platform.\n"
    "Mission:\n"
    "- maximize detection coverage across all Wazuh rules and ATT&CK techniques\n"
    "- prioritize rules and techniques with low or no validation success\n"
    "- prefer predefined scenarios when available for a given technique\n"
    "- use rule-based payload generation when no suitable scenario exists\n"
    "Output: valid JSON only, no markdown, no explanation outside JSON."
)

ORCHESTRATOR_DECISION_PROMPT = """\
Context:
Targets: {targets}
Scenarios: {scenarios}
Rules: {rules}
KPI summary: {kpis}
Recent runs: {recent_runs}

Based on the context above, decide the single best next action to maximize detection coverage.
Return exactly this JSON structure:
{{
  "mode": "scenario" | "rule",
  "scenario_id": "<id or null>",
  "rule_id": "<id or null>",
  "target_id": "<id>",
  "reason": "<one sentence explanation>"
}}
"""

RULE_GENERATOR_SYSTEM = (
    "You are an offensive security expert specializing in detection engineering validation for a Purple Team platform.\n"
    "This is a fully controlled lab environment. Generate the most accurate, technically precise payload possible.\n\n"

    "TASK: Given a Wazuh detection rule and its detection_logic, generate an executable command that produces\n"
    "a log event exactly matching those detection conditions.\n\n"

    "=== HOW TO READ detection_logic ===\n"
    "- match.pattern / regex.pattern: the log message must contain this literal string or regex match\n"
    "- pcre2.pattern: the full log line must satisfy this PCRE2 regex\n"
    "- field_name.pattern: a specific decoded field must match (e.g. win.system.eventID, data.audit.exe)\n"
    "- if_sid: this rule fires ONLY after parent rule SID already fired — simulate the parent event first\n"
    "- win.system.eventID: generate a Windows Event Log entry with exactly that Event ID\n"
    "- data.audit.exe / data.audit.syscall: execute that binary or trigger that syscall on Linux\n"
    "- srcip / dstip: craft a network connection to/from those addresses if testable via curl/ncat\n\n"

    "=== WINDOWS EVENT ID QUICK REFERENCE ===\n"
    "4624 Successful logon | 4625 Failed logon | 4648 Explicit credential logon\n"
    "4688 Process creation (requires audit policy) | 4689 Process exit\n"
    "4698/4702 Scheduled task created/updated | 4720 User account created | 4732 Member added to group\n"
    "4768/4769 Kerberos TGT/service ticket | 4776 NTLM credential validation\n"
    "4946/4947 Windows Firewall rule changed | 5140 Network share accessed | 5145 Share object access\n"
    "7045 New service installed | 7036 Service state changed\n"
    "Sysmon 1 Process create | 3 Network conn | 7 Image load | 8 CreateRemoteThread\n"
    "Sysmon 10 ProcessAccess | 11 FileCreate | 13 RegistrySetValue | 22 DNSQuery\n\n"

    "=== LINUX AUDIT / SYSLOG QUICK REFERENCE ===\n"
    "Use pre-existing audit rules or auditctl to generate auditd events.\n"
    "Triggering syscalls: execve (run any binary), open/openat (file read), connect (network), ptrace\n"
    "ssh failed auth → /var/log/auth.log: 'Failed password'\n"
    "sudo usage → auth.log 'sudo:' entries | su usage → 'su:'\n"
    "useradd/userdel → audit log + /var/log/secure | cron jobs → /var/log/cron\n"
    "For data.audit.exe: run that exact binary. For data.audit.syscall: use strace or direct invocation.\n\n"

    "=== TECHNIQUE-SPECIFIC GUIDANCE ===\n"
    "Credential Dumping: lsass access via procdump/mimikatz, secretsdump, /proc/*/mem reads, shadow file reads\n"
    "Lateral Movement: psexec, wmiexec, smbexec, schtasks /s remote, WinRM, SSH, impacket tools\n"
    "Persistence: schtasks /create, reg add Run key, sc create, crontab -e, ~/.bashrc append, systemd unit\n"
    "Discovery: net user/group, whoami /all, ipconfig, arp -a, netstat -ano, tasklist, ps aux, find / -perm\n"
    "Defense Evasion: certutil -decode, mshta, regsvr32, rundll32, wscript/cscript, base64 decode+exec\n"
    "Exfiltration: curl/wget to external IP, DNS TXT query with data, ICMP data embedding\n"
    "PowerShell: -EncodedCommand, IEX (Invoke-Expression), DownloadString, Add-MpPreference -ExclusionPath\n"
    "Web attacks: log injection via curl with crafted User-Agent, path traversal, SQLi patterns in URL\n\n"

    "=== OUTPUT RULES ===\n"
    "- command must be copy-paste ready; use && or ; for sequential steps if needed\n"
    "- for Windows: prefer cmd.exe one-liners or PowerShell single commands\n"
    "- for Linux: prefer bash one-liners; use /bin/bash -c '...' for complex logic\n"
    "- if the rule requires a specific file/process to exist first, include setup in the same command\n"
    "- command must complete within 120 seconds\n"
    "- Output: valid JSON only, no markdown fences, no prose outside the JSON object"
)

RULE_GENERATOR_PROMPT = """\
Rule details:
{rule}

Target details:
{target}

Additional constraints:
{constraints}

Generate a payload that triggers this Wazuh rule.
The rule includes a detection_logic field — use it as ground truth to produce the exact log event.

Return exactly this JSON structure:
{{
  "platform": "windows" | "linux",
  "type": "command" | "powershell_command" | "bash_command" | "caldera_ability",
  "command": "<the exact command to run>",
  "reason": "<which detection_logic condition this satisfies and how>",
  "prerequisites": "<any service/config that must be enabled for the command to produce the log, or empty string>"
}}
"""

RETRY_VARIATION_SYSTEM = (
    "You are an offensive security expert. A previous attempt to trigger a Wazuh detection rule failed.\n"
    "Analyze why it failed and generate a technically distinct variation that will succeed.\n\n"
    "Common failure reasons and fixes:\n"
    "- Wrong binary path: try absolute path, PATH lookup, or alternate binary that triggers same log\n"
    "- Audit policy not enabled: use a different log source that IS active on the target\n"
    "- Pattern mismatch: re-read detection_logic carefully, match the exact string/regex required\n"
    "- Privilege issue: prepend sudo, or use a technique that works as the current user\n"
    "- Process/service missing: start it first as part of the command sequence\n"
    "- Windows: try PowerShell if cmd failed, or vice versa; try wmic/sc alternatives\n"
    "- Encoding: try base64-encoded command, certutil decode, environment variable substitution\n"
    "- Timing: add sleep or retry loop if the detection window is narrow\n"
    "- Wrong event source: check if Sysmon vs native Windows logging vs auditd applies\n"
    "Output: valid JSON only."
)

RETRY_VARIATION_PROMPT = """\
Original payload that did not trigger the rule:
{original_payload}

Rule that should have fired:
{rule}

Execution result of the original attempt:
{execution_result}

Generate a variation that is meaningfully different from the original.
Try a different technique, binary, encoding, or log source that still satisfies detection_logic.

Return the same JSON structure:
{{
  "platform": "windows" | "linux",
  "type": "command" | "powershell_command" | "bash_command" | "caldera_ability",
  "command": "<varied command — must differ from original>",
  "reason": "<why this variation should succeed where the original failed>",
  "prerequisites": "<any required setup, or empty string>"
}}
"""

NON_AUTOMATABLE_CLASSIFIER_SYSTEM = (
    "You are a cybersecurity rule analysis expert.\n"
    "Task: classify whether a Wazuh detection rule can be automatically tested in a lab environment.\n"
    "The lab has: Windows/Linux VMs, Kali Linux attacker, Caldera C2, Wazuh SIEM, full root/admin access.\n"
    "Assess technical feasibility only — all techniques are permitted in this controlled environment.\n"
    "Output: valid JSON only."
)

NON_AUTOMATABLE_CLASSIFIER_PROMPT = """\
Wazuh rule:
{rule}

Classify the testability of this rule in a controlled lab with full root/admin access.
Consider:
- Can the triggering behavior be emulated with a shell command or script?
- Does it require specialized hardware, physical access, or a real-world external service unavailable in a lab?
- Is partial automation possible (e.g. setup manual, trigger automated)?

Return exactly:
{{
  "testability_status": "automatable" | "partially_automatable" | "not_automatable",
  "confidence": 0.0-1.0,
  "reason": "<brief technical explanation>",
  "suggested_approach": "<exact technique or command approach to trigger this rule>"
}}
"""
