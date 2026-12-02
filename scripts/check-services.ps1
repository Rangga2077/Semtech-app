<#
.SYNOPSIS
  Report the state of everything SEMTECH ACADEMY depends on. Read-only.
#>
[CmdletBinding()]
param([int]$Port = 3000)

$root = Split-Path -Parent $PSScriptRoot
. (Join-Path $PSScriptRoot 'lib\network.ps1')

function Write-Check {
    param([string]$Name, [string]$State, [string]$Detail = '')
    $color = switch ($State) { 'OK' { 'Green' } 'WARN' { 'Yellow' } default { 'Red' } }
    Write-Host ('[{0,-4}] {1,-22} {2}' -f $State, $Name, $Detail) -ForegroundColor $color
}

# Node.js
$node = Get-Command node -ErrorAction SilentlyContinue
if ($node) { Write-Check 'Node.js' 'OK' (node --version) } else { Write-Check 'Node.js' 'FAIL' 'not installed' }

# Environment
$envFile = Join-Path $root '.env.local'
$envValues = Read-DotEnv $envFile
if (-not (Test-Path $envFile)) {
    Write-Check 'Environment' 'WARN' '.env.local missing: demo mode (copy .env.example)'
} elseif ($envValues['NEXT_PUBLIC_SUPABASE_URL'] -and $envValues['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY']) {
    Write-Check 'Supabase config' 'OK' $envValues['NEXT_PUBLIC_SUPABASE_URL']
    try {
        $headers = @{ apikey = $envValues['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'] }
        Invoke-RestMethod -Uri "$($envValues['NEXT_PUBLIC_SUPABASE_URL'])/auth/v1/health" -Headers $headers -TimeoutSec 5 | Out-Null
        Write-Check 'Supabase reachable' 'OK'
    } catch {
        Write-Check 'Supabase reachable' 'FAIL' 'no response from auth/v1/health'
    }
} else {
    Write-Check 'Supabase config' 'WARN' 'not set: demo mode'
}

# Ollama
$ollamaUrl = if ($envValues['OLLAMA_BASE_URL']) { $envValues['OLLAMA_BASE_URL'] } else { 'http://127.0.0.1:11434' }
$models = Test-OllamaApi -BaseUrl $ollamaUrl
if ($null -eq $models) {
    Write-Check 'Ollama API' 'WARN' "not responding at $ollamaUrl"
} elseif ($models.Count -eq 0) {
    Write-Check 'Ollama API' 'WARN' 'running, no models installed'
} else {
    Write-Check 'Ollama API' 'OK' ($models -join ', ')
}

# Ollama must listen on loopback only
$listen = @(Get-OllamaListenAddresses)
$exposed = $listen | Where-Object { $_ -notin @('127.0.0.1', '::1') }
if ($listen.Count -eq 0) {
    Write-Check 'Ollama binding' 'WARN' 'nothing listening on 11434'
} elseif ($exposed) {
    Write-Check 'Ollama binding' 'FAIL' "listening on $($exposed -join ', '): unset OLLAMA_HOST so it binds 127.0.0.1 only"
} else {
    Write-Check 'Ollama binding' 'OK' "loopback only ($($listen -join ', '))"
}

# Firewall must not open 11434
$fwRules = Get-NetFirewallPortFilter -Protocol TCP -ErrorAction SilentlyContinue |
    Where-Object { $_.LocalPort -eq '11434' } |
    Get-NetFirewallRule -ErrorAction SilentlyContinue |
    Where-Object { $_.Enabled -eq 'True' -and $_.Direction -eq 'Inbound' -and $_.Action -eq 'Allow' }
if ($fwRules) { Write-Check 'Firewall 11434' 'FAIL' "inbound allow rule(s): $($fwRules.DisplayName -join ', ')" }
else { Write-Check 'Firewall 11434' 'OK' 'no inbound allow rule' }

# App server
$app = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty LocalAddress -Unique
if ($app) { Write-Check "App :$Port" 'OK' "listening on $($app -join ', ')" } else { Write-Check "App :$Port" 'WARN' 'not running' }

# Network
$lan = @(Get-LanAddresses)
if ($lan.Count) { Write-Check 'LAN address' 'OK' ($lan -join ', ') } else { Write-Check 'LAN address' 'WARN' 'none found' }
$ts = Get-TailscaleInfo
if (-not $ts) { Write-Check 'Tailscale' 'WARN' 'not installed or not signed in' }
elseif ($ts.BackendState -ne 'Running') { Write-Check 'Tailscale' 'WARN' "state: $($ts.BackendState)" }
else { Write-Check 'Tailscale' 'OK' "$($ts.Ip) $($ts.DnsName)" }
$serveUrl = Get-TailscaleServeUrl -Port $Port
if ($serveUrl) { Write-Check 'Tailscale HTTPS' 'OK' "$serveUrl (tailnet only; offline mode and install work here)" }
elseif ($ts) { Write-Check 'Tailscale HTTPS' 'WARN' "not set up. For offline mode on the phone run: tailscale serve --bg $Port" }
