"""
Kali Linux SSH executor.
Uses paramiko to open an SSH session to the Kali host and run commands.
"""
import logging
from typing import Any

import paramiko

from app.config import settings

logger = logging.getLogger(__name__)

# Hard command timeout (seconds) — individual command must complete within this
COMMAND_TIMEOUT = 60


class KaliExecutor:
    """SSH-based command executor for the Kali Linux pivot host."""

    def __init__(self) -> None:
        self._host = settings.KALI_HOST
        self._port = settings.KALI_PORT
        self._user = settings.KALI_USER
        self._key_path = settings.KALI_KEY_PATH or None
        self._password = settings.KALI_PASSWORD or None

    def _build_client(self) -> paramiko.SSHClient:
        """Create and return a connected paramiko SSHClient."""
        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())

        connect_kwargs: dict[str, Any] = {
            "hostname": self._host,
            "port": self._port,
            "username": self._user,
            "timeout": 15,
            "banner_timeout": 15,
            "auth_timeout": 15,
        }

        if self._key_path:
            connect_kwargs["key_filename"] = self._key_path
        if self._password:
            connect_kwargs["password"] = self._password
            connect_kwargs["look_for_keys"] = False if not self._key_path else True

        client.connect(**connect_kwargs)
        return client

    def execute_command(self, command: str) -> dict[str, Any]:
        """
        Execute a shell command on the Kali host via SSH.

        Args:
            command: Shell command string to run.

        Returns:
            {
                "stdout": str,
                "stderr": str,
                "returncode": int,
                "command": str,
                "success": bool,
            }
        """
        logger.info("KaliExecutor: executing command on %s:%s", self._host, self._port)
        client: paramiko.SSHClient | None = None
        try:
            client = self._build_client()
            stdin, stdout, stderr = client.exec_command(
                command, timeout=COMMAND_TIMEOUT
            )
            stdin.close()

            out = stdout.read().decode("utf-8", errors="replace")
            err = stderr.read().decode("utf-8", errors="replace")
            rc = stdout.channel.recv_exit_status()

            return {
                "stdout": out,
                "stderr": err,
                "returncode": rc,
                "command": command,
                "success": rc == 0,
            }

        except paramiko.AuthenticationException as exc:
            logger.error("SSH authentication failed: %s", exc)
            return {
                "stdout": "",
                "stderr": f"SSH authentication failed: {exc}",
                "returncode": -1,
                "command": command,
                "success": False,
            }
        except paramiko.SSHException as exc:
            logger.error("SSH error: %s", exc)
            return {
                "stdout": "",
                "stderr": f"SSH error: {exc}",
                "returncode": -1,
                "command": command,
                "success": False,
            }
        except OSError as exc:
            logger.error("Network error connecting to Kali: %s", exc)
            return {
                "stdout": "",
                "stderr": f"Network error: {exc}",
                "returncode": -1,
                "command": command,
                "success": False,
            }
        finally:
            if client:
                client.close()

    def health_check(self) -> bool:
        """Return True if SSH connection to Kali succeeds."""
        try:
            client = self._build_client()
            client.close()
            return True
        except Exception as exc:
            logger.warning("Kali SSH health check failed: %s", exc)
            return False

    def execute_powershell(self, ps_command: str) -> dict[str, Any]:
        """
        Execute a PowerShell command on a Windows target via Kali pivot
        (requires impacket or similar pre-installed on Kali).
        For direct use on Kali itself, wraps the command in pwsh if available.
        """
        wrapped = f"pwsh -NonInteractive -Command {ps_command!r}"
        return self.execute_command(wrapped)
