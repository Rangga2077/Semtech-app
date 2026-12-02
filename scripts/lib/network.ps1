# Shared helpers for the SEMTECH ACADEMY PowerShell scripts.
# Read-only: these functions inspect the machine and change nothing.

function Get-LanAddresses {
    Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
        Where-Object {
            $_.IPAddress -notlike '127.*' -and
            $_.IPAddress -notlike '169.254.*' -and
            $_.IPAddress -notlike '100.*' -and
            $_.InterfaceAlias -notlike '*Tailscale*' -and
            $_.InterfaceAlias -notlike 'vEthernet*'
        } |
        Select-Object -ExpandProperty IPAddress
}

function Get-TailscaleCommand {
    $cmd = Get-Command tailscale -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    $default = Join-Path $env:ProgramFiles 'Tailscale\tailscale.exe'
    if (Test-Path $default) { return $default }
    return $null
}

function Get-TailscaleInfo {
    $exe = Get-TailscaleCommand
    if (-not $exe) { return $null }
    try {
        $status = & $exe status --json 2>$null | ConvertFrom-Json
    } catch {
        return $null
    }
    if (-not $status -or -not $status.Self) { return $null }
    $dns = $null
    if ($status.Self.DNSName) { $dns = $status.Self.DNSName.TrimEnd('.') }
    $ipv4 = $status.Self.TailscaleIPs | Where-Object { $_ -match '^\d+\.\d+\.\d+\.\d+$' } | Select-Object -First 1
    [pscustomobject]@{
        Ip           = $ipv4
        DnsName      = $dns
        BackendState = $status.BackendState
    }
}

function Test-OllamaApi {
    param([string]$BaseUrl = 'http://127.0.0.1:11434')
    try {
        $tags = Invoke-RestMethod -Uri "$BaseUrl/api/tags" -TimeoutSec 3
        return @($tags.models | ForEach-Object { $_.name })
    } catch {
        return $null
    }
}

function Get-OllamaListenAddresses {
    Get-NetTCPConnection -LocalPort 11434 -State Listen -ErrorAction SilentlyContinue |
        Select-Object -ExpandProperty LocalAddress -Unique
}

function Read-DotEnv {
    param([string]$Path)
    $values = @{}
    if (-not (Test-Path $Path)) { return $values }
    foreach ($line in Get-Content $Path) {
        if ($line -match '^\s*#' -or $line -notmatch '=') { continue }
        $key, $value = $line -split '=', 2
        $values[$key.Trim()] = $value.Trim().Trim('"').Trim("'")
    }
    return $values
}

function Get-TailscaleServeUrl {
    # HTTPS address that `tailscale serve` maps to the app port, or $null.
    # Tailnet-only (Serve, not Funnel). Read-only: never changes the config.
    param([int]$Port = 3000)
    $exe = Get-TailscaleCommand
    if (-not $exe) { return $null }
    try {
        $serve = & $exe serve status --json 2>$null | ConvertFrom-Json
    } catch {
        return $null
    }
    if (-not $serve -or -not $serve.Web) { return $null }
    foreach ($site in $serve.Web.PSObject.Properties) {
        foreach ($handler in $site.Value.Handlers.PSObject.Properties) {
            $proxy = [string]$handler.Value.Proxy
            if ($proxy -match "(localhost|127\.0\.0\.1):$Port/?$") {
                $hostPort = $site.Name
                if ($hostPort -like '*:443') { $hostPort = $hostPort.Substring(0, $hostPort.Length - 4) }
                return "https://$hostPort"
            }
        }
    }
    return $null
}

function Test-LoopbackUrl {
    param([string]$Url)
    try {
        $uri = [Uri]$Url
    } catch {
        return $false
    }
    return $uri.Host -in @('127.0.0.1', 'localhost', '::1', '[::1]')
}

function Get-AppProcess {
    # The Next.js server listening on the app port, or $null. Only returns a node process
    # whose command line mentions next, so nothing unrelated is ever stopped.
    param([int]$Port = 3000)
    $owners = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue |
        Select-Object -ExpandProperty OwningProcess -Unique
    foreach ($id in $owners) {
        $proc = Get-CimInstance Win32_Process -Filter "ProcessId = $id" -ErrorAction SilentlyContinue
        if ($proc -and $proc.Name -eq 'node.exe' -and $proc.CommandLine -match 'next') { return $proc }
    }
    return $null
}
