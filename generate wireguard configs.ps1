# ===== SETTINGS =====
$ServerPublicKey = "SyAUdSacRaDFpXgZzXoNlRwBYGGbq251foHb5BPCGWw="
$ServerEndpoint = "51.210.44.54:51820"
$Dns = "1.1.1.1"

$StartIp = 3
$ClientCount = 5
$OutputDir = ".\wg-clients"

# ====================

New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null

for ($i=0; $i -lt $ClientCount; $i++) {
    $ClientNumber = $i + 1
    $ClientIp = "10.0.0." + ($StartIp + $i)

    $PrivateKey = & wg genkey
    $PublicKey = $PrivateKey | & wg pubkey

    $Config = @"
[Interface]
PrivateKey = $PrivateKey
Address = $ClientIp/24
DNS = $Dns

[Peer]
PublicKey = $ServerPublicKey
AllowedIPs = 0.0.0.0/0, ::/0
Endpoint = $ServerEndpoint
PersistentKeepalive = 25
"@

    $File = "$OutputDir\client$ClientNumber.conf"
    $Config | Out-File -Encoding ascii $File

    Write-Host "Generated: $File"
    Write-Host "Client IP: $ClientIp"
    Write-Host "Public Key:"
    Write-Host $PublicKey
    Write-Host "--------------------------------"
}