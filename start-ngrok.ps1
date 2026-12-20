param(
    [ValidateSet("exam", "management", "landing", "all")]
    [string]$Target = "exam"
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectConfig = Join-Path $root "ngrok.yml"
$userConfig = Join-Path $env:LOCALAPPDATA "ngrok\ngrok.yml"

if (-not (Get-Command ngrok -ErrorAction SilentlyContinue)) {
    Write-Error "ngrok belum terinstall atau tidak ada di PATH."
    exit 1
}

$tunnelMap = @{
    "management" = "edua-management"
    "exam"       = "edua-exam"
    "landing"    = "edua-landing"
}

Write-Host "=== Menyalakan Ngrok EduA ($Target) ===" -ForegroundColor Cyan

$configArgs = @()
if (Test-Path $userConfig) {
    $configArgs += @("--config", $userConfig)
}
$configArgs += @("--config", $projectConfig)

if ($Target -eq "all") {
    Write-Warning "Mode 'all' butuh akun ngrok berbayar (multi-domain). Di akun free, pilih salah satu: exam / management / landing."
    ngrok start --all @configArgs
} else {
    $tunnelName = $tunnelMap[$Target]
    ngrok start $tunnelName @configArgs
}
