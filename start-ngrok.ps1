$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectConfig = Join-Path $root "ngrok.yml"
$userConfig = Join-Path $env:LOCALAPPDATA "ngrok\ngrok.yml"

if (-not (Get-Command ngrok -ErrorAction SilentlyContinue)) {
    Write-Error "ngrok belum terinstall atau tidak ada di PATH."
    exit 1
}

Write-Host "=== Menyalakan Ngrok untuk 3 Sistem EduA ===" -ForegroundColor Cyan
Write-Host "  - EduA Management : http://localhost:5173 (proxy /api -> 5001)" -ForegroundColor Yellow
Write-Host "  - EduA Exam       : http://localhost:5174 (proxy /api -> 5002)" -ForegroundColor Yellow
Write-Host "  - EduA Landing    : http://localhost:5175 (proxy /api -> 5005)" -ForegroundColor Yellow
Write-Host ""
Write-Host "Pastikan ketiga server ('npm run dev') sudah berjalan terlebih dahulu." -ForegroundColor DarkGray
Write-Host "Tekan Ctrl+C untuk menghentikan semua tunnel ngrok." -ForegroundColor DarkGray
Write-Host ""

if (Test-Path $userConfig) {
    ngrok start --all --config "$userConfig" --config "$projectConfig"
} else {
    ngrok start --all --config "$projectConfig"
}
