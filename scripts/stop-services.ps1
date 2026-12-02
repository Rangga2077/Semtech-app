<#
.SYNOPSIS
  Stop the SEMTECH ACADEMY server (dev or production) on this laptop.
.DESCRIPTION
  Stops only the Node.js process that is running Next.js on the app port.
  Ollama keeps running unless you pass -Ollama (other apps may use it).
  Tailscale and firewall settings are never changed; the script prints how
  to turn off Tailscale Serve if it is on.
.PARAMETER Port
  App port (default 3000).
.PARAMETER Ollama
  Also stop Ollama (the tray app and its server).
.EXAMPLE
  .\scripts\stop-services.ps1
.EXAMPLE
  .\scripts\stop-services.ps1 -Ollama -WhatIf
#>
[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [int]$Port = 3000,
    [switch]$Ollama
)

$root = Split-Path -Parent $PSScriptRoot
. (Join-Path $PSScriptRoot 'lib\network.ps1')

$app = Get-AppProcess -Port $Port
if ($app) {
    if ($PSCmdlet.ShouldProcess("node.exe (PID $($app.ProcessId)) serving port $Port", 'Stop')) {
        Stop-Process -Id $app.ProcessId -Force
        Write-Host "Stopped the academy server (PID $($app.ProcessId)) on port $Port." -ForegroundColor Green
    }
} else {
    $other = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    if ($other) {
        Write-Host "Port $Port is used by another program (PID $($other[0].OwningProcess)), not the academy. Left it alone." -ForegroundColor Yellow
    } else {
        Write-Host "No academy server is running on port $Port." -ForegroundColor Gray
    }
}

if ($Ollama) {
    $procs = Get-Process -Name 'ollama', 'ollama app' -ErrorAction SilentlyContinue
    if ($procs) {
        foreach ($p in $procs) {
            if ($PSCmdlet.ShouldProcess("$($p.ProcessName) (PID $($p.Id))", 'Stop')) {
                Stop-Process -Id $p.Id -Force
                Write-Host "Stopped $($p.ProcessName) (PID $($p.Id))." -ForegroundColor Green
            }
        }
    } else {
        Write-Host 'Ollama is not running.' -ForegroundColor Gray
    }
} else {
    Write-Host 'Ollama left running (pass -Ollama to stop it too).' -ForegroundColor Gray
}

$serveUrl = Get-TailscaleServeUrl -Port $Port
if ($serveUrl) {
    Write-Host "Tailscale Serve still forwards $serveUrl to port $Port (nothing answers while the app is stopped)." -ForegroundColor Gray
    Write-Host '  To turn it off:  tailscale serve reset' -ForegroundColor DarkGray
}
