[CmdletBinding()]
param(
    [string]$VpsHost = '51.210.44.54',
    [string]$SshUser = 'ubuntu',
    [int]$SshPort = 22,
    [string]$LocalRoot = $PSScriptRoot,
    [string]$RemoteAppRoot = '/home/ubuntu/PurpleOrchestrator',
    [string]$RemoteFrontendStaging = '/home/ubuntu/purple-team-build',
    [switch]$SkipBuild,
    [switch]$RunMigrations,
    [switch]$BackendOnly
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Require-Command {
    param([Parameter(Mandatory = $true)][string]$Name)

    if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
        throw "Required command '$Name' was not found in PATH."
    }
}

function Get-ScpPath {
    param([Parameter(Mandatory = $true)][string]$Path)

    return ((Resolve-Path -LiteralPath $Path).Path -replace '\\', '/')
}

function Invoke-Checked {
    param(
        [Parameter(Mandatory = $true)][scriptblock]$Action,
        [Parameter(Mandatory = $true)][string]$FailureMessage
    )

    & $Action
    if ($LASTEXITCODE -ne 0) {
        throw $FailureMessage
    }
}

Require-Command 'ssh'
Require-Command 'scp'
Require-Command 'npm'

$backendRoot = Join-Path $LocalRoot 'backend'
$backendAppPath = Join-Path $backendRoot 'app'
$envExamplePath = Join-Path $backendRoot '.env.example'
$requirementsPath = Join-Path $backendRoot 'requirements.txt'
$monitorMappingsPath = Join-Path $backendRoot 'monitor_mappings.json'
$alembicIniPath = Join-Path $backendRoot 'alembic.ini'
$alembicDirPath = Join-Path $backendRoot 'alembic'
$rulesCsvPath = Join-Path $LocalRoot 'rules.csv'
$customRulesCsvPath = Join-Path $LocalRoot 'customrules.csv'
$nginxConfPath = Join-Path $LocalRoot 'deploy/nginx.conf'
$frontendRoot = Join-Path $LocalRoot 'frontend'
$frontendBuildPath = Join-Path $frontendRoot 'dist/purple-team-frontend/browser'

$requiredPaths = @($backendAppPath, $envExamplePath, $requirementsPath, $monitorMappingsPath, $alembicIniPath, $alembicDirPath, $rulesCsvPath)
if (-not $BackendOnly) { $requiredPaths += @($nginxConfPath, $frontendRoot) }
foreach ($path in $requiredPaths) {
    if (-not (Test-Path -LiteralPath $path)) {
        throw "Required path was not found: $path"
    }
}

$target = "$SshUser@$VpsHost"
$sshArgs = @('-p', $SshPort)
$scpArgs = @('-P', $SshPort)

if (-not $BackendOnly) {
    if (-not $SkipBuild) {
        Write-Host 'Building frontend production bundle...'
        Push-Location $frontendRoot
        try {
            Invoke-Checked -Action { npm run build } -FailureMessage 'Frontend build failed.'
        }
        finally {
            Pop-Location
        }
    }

    if (-not (Test-Path -LiteralPath (Join-Path $frontendBuildPath 'index.html'))) {
        throw "Frontend build output was not found at $frontendBuildPath. Run the build first or omit -SkipBuild."
    }
}

$backendAppScpPath = "$(Get-ScpPath $backendAppPath)/."
$envExampleScpPath = Get-ScpPath $envExamplePath
$requirementsScpPath = Get-ScpPath $requirementsPath
$monitorMappingsScpPath = Get-ScpPath $monitorMappingsPath
$alembicIniScpPath = Get-ScpPath $alembicIniPath
$alembicDirScpPath = "$(Get-ScpPath $alembicDirPath)/."
$rulesCsvScpPath = Get-ScpPath $rulesCsvPath
if (-not $BackendOnly) {
    $nginxConfScpPath = Get-ScpPath $nginxConfPath
    $frontendBuildScpPath = "$(Get-ScpPath $frontendBuildPath)/."
}

Write-Host "Preparing remote directories on $target..."
Invoke-Checked -Action {
    ssh @sshArgs $target "mkdir -p '$RemoteAppRoot/backend/app' '$RemoteFrontendStaging'"
} -FailureMessage 'Failed to prepare remote directories.'

Write-Host 'Uploading backend app files...'
Invoke-Checked -Action {
    scp @scpArgs -r $backendAppScpPath "${target}:${RemoteAppRoot}/backend/app/"
} -FailureMessage 'Failed to upload backend app files.'

Write-Host 'Uploading backend env example...'
Invoke-Checked -Action {
    scp @scpArgs $envExampleScpPath "${target}:${RemoteAppRoot}/backend/.env.example"
} -FailureMessage 'Failed to upload backend env example.'

Write-Host 'Uploading backend requirements...'
Invoke-Checked -Action {
    scp @scpArgs $requirementsScpPath "${target}:${RemoteAppRoot}/backend/requirements.txt"
} -FailureMessage 'Failed to upload backend requirements.'

Write-Host 'Uploading monitor mappings...'
Invoke-Checked -Action {
    scp @scpArgs $monitorMappingsScpPath "${target}:${RemoteAppRoot}/backend/monitor_mappings.json"
} -FailureMessage 'Failed to upload monitor mappings.'

Write-Host 'Uploading alembic config and migrations...'
Invoke-Checked -Action {
    ssh @sshArgs $target "mkdir -p '${RemoteAppRoot}/backend/alembic/versions'"
} -FailureMessage 'Failed to create alembic directories.'
Invoke-Checked -Action {
    scp @scpArgs $alembicIniScpPath "${target}:${RemoteAppRoot}/backend/alembic.ini"
} -FailureMessage 'Failed to upload alembic.ini.'
Invoke-Checked -Action {
    scp @scpArgs -r $alembicDirScpPath "${target}:${RemoteAppRoot}/backend/alembic/"
} -FailureMessage 'Failed to upload alembic migrations.'

Write-Host 'Uploading rules CSV...'
Invoke-Checked -Action {
    scp @scpArgs $rulesCsvScpPath "${target}:${RemoteAppRoot}/rules.csv"
} -FailureMessage 'Failed to upload rules.csv.'

if (Test-Path -LiteralPath $customRulesCsvPath) {
    Write-Host 'Uploading custom rules CSV...'
    $customRulesCsvScpPath = Get-ScpPath $customRulesCsvPath
    Invoke-Checked -Action {
        scp @scpArgs $customRulesCsvScpPath "${target}:${RemoteAppRoot}/customrules.csv"
    } -FailureMessage 'Failed to upload customrules.csv.'
} else {
    Write-Host 'customrules.csv not found locally -- skipping (optional).'
}

if (-not $BackendOnly) {
    Write-Host 'Uploading nginx config...'
    Invoke-Checked -Action {
        scp @scpArgs $nginxConfScpPath "${target}:${RemoteAppRoot}/nginx.conf"
    } -FailureMessage 'Failed to upload nginx config.'

    Write-Host 'Uploading frontend build...'
    Invoke-Checked -Action {
        scp @scpArgs -r $frontendBuildScpPath "${target}:${RemoteFrontendStaging}/"
    } -FailureMessage 'Failed to upload frontend build.'
}

$migrationCommand = if ($RunMigrations) { 'alembic upgrade head' } else { '# alembic upgrade head' }
$remoteScript = @'
set -euo pipefail

APP_ROOT="__APP_ROOT__"
BACKEND_ROOT="$APP_ROOT/backend"
FRONTEND_STAGING="__FRONTEND_STAGING__"
GUNICORN_PATTERN="$APP_ROOT/backend/.venv/bin/gunicorn -k uvicorn.workers.UvicornWorker -w 1 -b 0.0.0.0:8002 app.main:app"
GUNICORN_CMD="$APP_ROOT/backend/.venv/bin/gunicorn -k uvicorn.workers.UvicornWorker -w 1 -b 0.0.0.0:8002 app.main:app"

cd "$BACKEND_ROOT"
source "$APP_ROOT/backend/.venv/bin/activate"
pip install -r requirements.txt
__MIGRATION_COMMAND__

if grep -q '^LIBVIRT_REVERT_ENABLED=' .env 2>/dev/null; then
    echo "LIBVIRT settings found in backend/.env."
else
    echo "Warning: backend/.env does not contain LIBVIRT_REVERT_ENABLED yet. Snapshot reset will stay disabled until you add the LIBVIRT_* settings."
fi

if command -v virsh >/dev/null 2>&1; then
    echo "virsh is available on the VPS."
else
    echo "Warning: virsh is not installed or not in PATH for the backend user."
fi

if id -nG "$USER" | grep -qw libvirt; then
    echo "User $USER is in the libvirt group."
else
    echo "Warning: user $USER is not in the libvirt group. Automated snapshot revert may fail until access is granted."
fi

pkill -f "$GUNICORN_PATTERN" || true
nohup $GUNICORN_CMD > /home/ubuntu/purple-backend.log 2>&1 &

for attempt in $(seq 1 10); do
    if curl -fsS http://127.0.0.1:8002/health >/dev/null; then
        break
    fi
    sleep 2
done

curl -fsS http://127.0.0.1:8002/health >/dev/null
if [ "__BACKEND_ONLY__" = "false" ]; then
    sudo rsync -a --delete "$FRONTEND_STAGING"/ /var/www/purple-team/
    sudo cp "$APP_ROOT/nginx.conf" /etc/nginx/sites-available/purple-team
    sudo ln -sf /etc/nginx/sites-available/purple-team /etc/nginx/sites-enabled/purple-team
    sudo rm -f /etc/nginx/sites-enabled/default
    sudo nginx -t
    sudo systemctl reload nginx
fi
echo "Deploy finished successfully."
'@

$remoteScript = $remoteScript.Replace('__APP_ROOT__', $RemoteAppRoot)
$remoteScript = $remoteScript.Replace('__FRONTEND_STAGING__', $RemoteFrontendStaging)
$remoteScript = $remoteScript.Replace('__MIGRATION_COMMAND__', $migrationCommand)
$remoteScript = $remoteScript.Replace('__BACKEND_ONLY__', ($BackendOnly.IsPresent).ToString().ToLower())

Write-Host 'Restarting backend and publishing frontend on the VPS...'
$remoteScript | ssh @sshArgs $target 'bash -s'
if ($LASTEXITCODE -ne 0) {
    throw 'Remote deploy steps failed.'
}

Write-Host ''
Write-Host 'Deployment complete.'
Write-Host "Frontend: http://$VpsHost/"
Write-Host 'Backend health check was verified on the VPS at http://127.0.0.1:8002/health'
