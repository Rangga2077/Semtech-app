<#
.SYNOPSIS
  Start the SEMTECH ACADEMY dev server on 0.0.0.0:3000 for laptop, LAN and Tailscale access.
.DESCRIPTION
  Detects the laptop's LAN and Tailscale addresses, allows them as dev origins,
  and runs `next dev`. Installs nothing and changes no firewall rules.
#>
[CmdletBinding()]
param([int]$Port = 3000)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
. (Join-Path $PSScriptRoot 'lib\network.ps1')
Set-Location $root

if (-not (Test-Path (Join-Path $root 'node_modules'))) {
    Write-Host 'Dependencies are not installed. Run: npm install' -ForegroundColor Yellow
    exit 1
}

$lan = @(Get-LanAddresses)
$ts = Get-TailscaleInfo
$origins = @($lan)
if ($ts -and $ts.Ip) { $origins += $ts.Ip }
if ($ts -and $ts.DnsName) { $origins += $ts.DnsName }
$env:DEV_ALLOWED_ORIGINS = ($origins | Where-Object { $_ }) -join ','
# Behind Tailscale Serve (https://<name>.ts.net) Server Actions arrive from the MagicDNS origin.
if ($ts -and $ts.DnsName) { $env:APP_ALLOWED_ORIGINS = $ts.DnsName }

$models = Test-OllamaApi
if ($null -eq $models) {
    Write-Host 'Ollama: not responding on 127.0.0.1:11434 (the AI tutor will show as offline).' -ForegroundColor Yellow
} else {
    Write-Host "Ollama: online, $($models.Count) model(s) installed." -ForegroundColor Green
}

Write-Host ''
Write-Host 'SEMTECH ACADEMY (development)' -ForegroundColor Cyan
Write-Host "  Laptop:    http://localhost:$Port"
foreach ($ip in $lan) { Write-Host "  Same Wi-Fi: http://${ip}:$Port" }
if ($ts -and $ts.Ip) { Write-Host "  Tailscale: http://$($ts.Ip):$Port" }
if ($ts -and $ts.DnsName) { Write-Host "  MagicDNS:  http://$($ts.DnsName):$Port" }
if (-not $ts) { Write-Host '  Tailscale: not installed or not signed in (see docs/TAILSCALE_SETUP.md)' -ForegroundColor DarkGray }
Write-Host ''

npx next dev -H 0.0.0.0 -p $Port
