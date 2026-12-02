<#
.SYNOPSIS
  Start SEMTECH ACADEMY as a production server on 0.0.0.0:3000.
.DESCRIPTION
  1. Checks the environment variables in .env.local (and refuses unsafe ones).
  2. Checks Ollama: running, models installed, bound to loopback only.
  3. Checks the Supabase configuration and that Supabase answers.
  4. Builds the app if there is no build yet (or with -Rebuild).
  5. Starts `next start` on 0.0.0.0.
  6. Prints the laptop, LAN and Tailscale addresses.
  Installs nothing, downloads no models, and changes no firewall or Tailscale settings.
.PARAMETER Port
  Port for the app (default 3000).
.PARAMETER Rebuild
  Run `npm run build` first, even if a build exists.
.EXAMPLE
  .\scripts\start-production.ps1
.EXAMPLE
  .\scripts\start-production.ps1 -Rebuild
#>
[CmdletBinding()]
param(
    [int]$Port = 3000,
    [switch]$Rebuild
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
. (Join-Path $PSScriptRoot 'lib\network.ps1')
Set-Location $root

$problems = 0
function Write-Step {
    param([string]$State, [string]$Name, [string]$Detail = '')
    $color = switch ($State) { 'OK' { 'Green' } 'WARN' { 'Yellow' } 'INFO' { 'Gray' } default { 'Red' } }
    Write-Host ('[{0,-4}] {1,-20} {2}' -f $State, $Name, $Detail) -ForegroundColor $color
    if ($State -eq 'FAIL') { $script:problems++ }
}

Write-Host ''
Write-Host 'SEMTECH ACADEMY - production start' -ForegroundColor Cyan
Write-Host ''

# --- 0. Node and dependencies -----------------------------------------------------
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Step 'FAIL' 'Node.js' 'not installed (https://nodejs.org, version 20.9 or newer)'
    exit 1
}
Write-Step 'OK' 'Node.js' (node --version)
if (-not (Test-Path (Join-Path $root 'node_modules'))) {
    Write-Step 'FAIL' 'Dependencies' 'not installed. Run: npm install'
    exit 1
}

# --- 1. Environment variables -------------------------------------------------------
$envFile = Join-Path $root '.env.local'
$envValues = Read-DotEnv $envFile
# Values set in this PowerShell session override the file, as they do for Next.js.
foreach ($name in @('NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_SECRET_KEY', 'OLLAMA_BASE_URL', 'OLLAMA_MODEL', 'TUTOR_DEMO_MODE')) {
    $fromSession = [Environment]::GetEnvironmentVariable($name)
    if ($fromSession) { $envValues[$name] = $fromSession }
}

if (-not (Test-Path $envFile)) {
    Write-Step 'WARN' '.env.local' 'missing: demo mode (data stays in each browser). Copy .env.example to enable Supabase.'
} else {
    Write-Step 'OK' '.env.local' 'found'
}

# Never ship a secret to the browser: anything NEXT_PUBLIC_ is inlined into client code.
foreach ($key in @($envValues.Keys)) {
    if ($key -like 'NEXT_PUBLIC_*') {
        $value = [string]$envValues[$key]
        if ($key -match 'SECRET|SERVICE_ROLE' -or $value -like 'sb_secret_*' -or $value -match 'service_role') {
            Write-Step 'FAIL' $key 'looks like a secret key in a NEXT_PUBLIC_ variable. It would be sent to every browser. Remove it.'
        }
    }
}

$supabaseUrl = $envValues['NEXT_PUBLIC_SUPABASE_URL']
$supabaseKey = $envValues['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY']
$cloud = [bool]($supabaseUrl -and $supabaseKey)
if ($supabaseUrl -xor $supabaseKey) {
    Write-Step 'FAIL' 'Supabase config' 'set both NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, or neither (demo mode)'
} elseif ($cloud) {
    if ($supabaseUrl -notmatch '^https://') { Write-Step 'WARN' 'Supabase URL' "$supabaseUrl is not https" }
    if ($supabaseKey -notlike 'sb_publishable_*') {
        Write-Step 'WARN' 'Supabase key' 'expected a publishable key (sb_publishable_...). Never use the secret/service_role key here.'
    }
}

$ollamaUrl = if ($envValues['OLLAMA_BASE_URL']) { $envValues['OLLAMA_BASE_URL'] } else { 'http://127.0.0.1:11434' }
if (-not (Test-LoopbackUrl $ollamaUrl)) {
    Write-Step 'FAIL' 'OLLAMA_BASE_URL' "$ollamaUrl is not a loopback address. Use http://127.0.0.1:11434 (the app refuses anything else)."
}

if ($envValues['TUTOR_DEMO_MODE'] -eq 'on') {
    if ($cloud) {
        Write-Step 'INFO' 'TUTOR_DEMO_MODE' 'ignored: Supabase is configured, so the tutor requires sign-in'
    } else {
        Write-Step 'WARN' 'TUTOR_DEMO_MODE' 'on: anyone who can reach port 3000 (LAN, tailnet) can use the AI tutor without signing in'
    }
}

# --- 2. Ollama ------------------------------------------------------------------------
$models = Test-OllamaApi -BaseUrl $ollamaUrl
if ($null -eq $models) {
    Write-Step 'WARN' 'Ollama' "not responding at $ollamaUrl. The academy runs; the AI tutor shows as offline. Start the Ollama app to use it."
} elseif ($models.Count -eq 0) {
    Write-Step 'WARN' 'Ollama' 'running, but no models are installed. See docs/OLLAMA_SETUP.md (nothing is downloaded automatically).'
} else {
    Write-Step 'OK' 'Ollama' ("models: " + ($models -join ', '))
    $preferred = $envValues['OLLAMA_MODEL']
    if ($preferred -and ($models -notcontains $preferred)) {
        Write-Step 'WARN' 'OLLAMA_MODEL' "$preferred is not installed; the tutor uses the first installed model instead"
    }
}
$listen = @(Get-OllamaListenAddresses)
$exposed = $listen | Where-Object { $_ -notin @('127.0.0.1', '::1') }
if ($exposed) {
    Write-Step 'FAIL' 'Ollama binding' "listening on $($exposed -join ', '). Remove the OLLAMA_HOST setting so it binds 127.0.0.1 only, then restart Ollama."
}

# --- 3. Supabase ----------------------------------------------------------------------
if ($cloud) {
    try {
        Invoke-RestMethod -Uri "$($supabaseUrl.TrimEnd('/'))/auth/v1/health" -Headers @{ apikey = $supabaseKey } -TimeoutSec 8 | Out-Null
        Write-Step 'OK' 'Supabase' "reachable ($supabaseUrl)"
    } catch {
        Write-Step 'WARN' 'Supabase' 'not reachable right now. Pages still load; saving to the cloud will report failures until it is back.'
    }
} else {
    Write-Step 'INFO' 'Supabase' 'not configured: demo mode'
}

if ($problems -gt 0) {
    Write-Host ''
    Write-Host "Not starting: fix the $problems problem(s) marked FAIL above." -ForegroundColor Red
    exit 1
}

# --- 4. Build ---------------------------------------------------------------------------
$buildId = Join-Path $root '.next\BUILD_ID'
if ($Rebuild -or -not (Test-Path $buildId)) {
    Write-Host ''
    Write-Host 'Building (npm run build)...' -ForegroundColor Cyan
    npm run build
    if ($LASTEXITCODE -ne 0) {
        Write-Step 'FAIL' 'Build' 'npm run build failed (see the output above)'
        exit 1
    }
} else {
    $built = (Get-Item $buildId).LastWriteTime
    $newest = Get-ChildItem -Path (Join-Path $root 'src'), (Join-Path $root 'public') -Recurse -File -ErrorAction SilentlyContinue |
        Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if ($newest -and $newest.LastWriteTime -gt $built) {
        Write-Step 'WARN' 'Build' "older than $($newest.Name). Run with -Rebuild to include recent changes."
    } else {
        Write-Step 'OK' 'Build' "from $($built.ToString('yyyy-MM-dd HH:mm'))"
    }
}

# --- 5. Port and start ------------------------------------------------------------------
$busy = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
if ($busy) {
    Write-Step 'FAIL' "Port $Port" 'already in use. Stop the other server first: .\scripts\stop-services.ps1'
    exit 1
}

$lan = @(Get-LanAddresses)
$ts = Get-TailscaleInfo
$serveUrl = Get-TailscaleServeUrl -Port $Port

# Behind Tailscale Serve the browser's origin is the MagicDNS name; allow it for Server Actions (CSRF check).
$origins = @()
if ($ts -and $ts.DnsName) { $origins += $ts.DnsName }
$env:APP_ALLOWED_ORIGINS = ($origins | Where-Object { $_ }) -join ','

Write-Host ''
Write-Host 'SEMTECH ACADEMY (production)' -ForegroundColor Cyan
Write-Host "  Laptop:          http://localhost:$Port"
foreach ($ip in $lan) { Write-Host "  Same Wi-Fi:      http://${ip}:$Port   (online only: browsers disable offline mode on plain http)" }
if ($ts -and $ts.Ip) { Write-Host "  Tailscale IP:    http://$($ts.Ip):$Port" }
if ($serveUrl) {
    Write-Host "  Tailscale HTTPS: $serveUrl   (recommended on the phone: installable, works offline)" -ForegroundColor Green
} elseif ($ts -and $ts.DnsName) {
    Write-Host "  MagicDNS:        http://$($ts.DnsName):$Port"
    Write-Host "  For HTTPS on the phone (offline mode, install), run once:  tailscale serve --bg $Port" -ForegroundColor DarkGray
}
if (-not $ts) { Write-Host '  Tailscale:       not installed or not signed in (docs/TAILSCALE_SETUP.md)' -ForegroundColor DarkGray }
Write-Host ''
Write-Host 'Press Ctrl+C to stop, or run .\scripts\stop-services.ps1 from another window.' -ForegroundColor DarkGray
Write-Host ''

npx next start -H 0.0.0.0 -p $Port
