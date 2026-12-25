param(
    [switch]$Migrate,
    [switch]$Dev
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

$projects = @(
    "edu a management",
    "edu a exam",
    "edua_landing-page"
)

Write-Host "=== Setup Ekosistem EduA ===" -ForegroundColor Cyan

foreach ($proj in $projects) {
    $projPath = Join-Path $root $proj
    if (-not (Test-Path $projPath)) {
        Write-Warning "Folder tidak ditemukan: $projPath"
        continue
    }

    Write-Host "`n[$proj]" -ForegroundColor Yellow

    # 1. Copy .env.example -> .env jika belum ada
    $envFile = Join-Path $projPath ".env"
    $envExample = Join-Path $projPath ".env.example"
    if (-not (Test-Path $envFile) -and (Test-Path $envExample)) {
        Copy-Item $envExample $envFile
        Write-Host "  + .env dibuat dari .env.example" -ForegroundColor Green
    } else {
        Write-Host "  = .env sudah ada (dilewati)"
    }

    # 2. Install frontend dependencies
    Write-Host "  > npm install (frontend)..."
    Push-Location $projPath
    try {
        npm install
        if ($LASTEXITCODE -ne 0) { throw "npm install gagal di $proj" }
    } finally {
        Pop-Location
    }

    # 3. Install backend dependencies
    $apiPath = Join-Path $projPath "api"
    if (Test-Path (Join-Path $apiPath "package.json")) {
        Write-Host "  > npm install (api)..."
        Push-Location $apiPath
        try {
            npm install
            if ($LASTEXITCODE -ne 0) { throw "npm install gagal di $proj/api" }
        } finally {
            Pop-Location
        }
    }

    # 4. Optional migrate
    if ($Migrate) {
        Write-Host "  > Menjalankan migrasi database..."
        Push-Location $projPath
        try {
            npm run migrate
            if ($LASTEXITCODE -ne 0) { throw "npm run migrate gagal di $proj" }
        } finally {
            Pop-Location
        }
    }
}

Write-Host "`nSelesai! Jalankan semua sistem serentak dari folder induk dengan: npm run dev" -ForegroundColor Cyan
if (-not $Migrate) {
    Write-Host "Tips: Jalankan '.\setup.ps1 -Migrate' di PC baru jika database belum dibuat." -ForegroundColor DarkGray
}

if ($Dev) {
    Write-Host "`nMemulai seluruh server EduA serentak..." -ForegroundColor Green
    Push-Location $root
    try {
        node dev-all.mjs
    } finally {
        Pop-Location
    }
}
