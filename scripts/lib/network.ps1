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
