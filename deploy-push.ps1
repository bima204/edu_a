param(
  [ValidateSet("all", "landing", "management", "exam")]
  [string]$Target = "all",
  [string]$Message = ""
)

$ErrorActionPreference = "Stop"
$RepoRoot = $PSScriptRoot
$RemoteUrl = (git -C $RepoRoot remote get-url origin).Trim()
if (-not $RemoteUrl) {
  throw "Remote 'origin' tidak ditemukan di $RepoRoot"
}

$Targets = switch ($Target) {
  "landing"    { @(@{ src = "edua_landing-page"; out = "landing" }) }
  "management" { @(@{ src = "edu a management";  out = "management" }) }
  "exam"       { @(@{ src = "edu a exam";        out = "exam" }) }
  default      {
    @(
      @{ src = "edua_landing-page"; out = "landing" },
      @{ src = "edu a management";  out = "management" },
      @{ src = "edu a exam";        out = "exam" }
    )
  }
}

# 1. Build frontend untuk target yang dipilih
foreach ($t in $Targets) {
  $appDir = Join-Path $RepoRoot $t.src
  Write-Host "`n=== [1/3] Build $($t.src) ===" -ForegroundColor Cyan
  Push-Location $appDir
  try {
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "Build gagal di $($t.src)" }
  } finally {
    Pop-Location
  }
}

# 2. Siapkan repo sementara untuk branch 'deploy' (agar branch 'main' tetap bersih)
$WorkDir = Join-Path $env:TEMP "edua-deploy-branch"
Write-Host "`n=== [2/3] Menyiapkan branch 'deploy' ===" -ForegroundColor Cyan
if (Test-Path $WorkDir) {
  Remove-Item -Recurse -Force $WorkDir
}

$hasDeployRemote = $false
git ls-remote --exit-code --heads $RemoteUrl deploy *> $null
if ($LASTEXITCODE -eq 0) { $hasDeployRemote = $true }

if ($hasDeployRemote) {
  git clone --depth 1 --branch deploy $RemoteUrl $WorkDir
  if ($LASTEXITCODE -ne 0) { throw "Gagal clone branch deploy" }
} else {
  New-Item -ItemType Directory -Force -Path $WorkDir | Out-Null
  git -C $WorkDir init
  git -C $WorkDir remote add origin $RemoteUrl
  git -C $WorkDir checkout -b deploy
}

# 3. Salin app.js, package.json, dist/, dan api/ (tanpa node_modules, .env, wa_auth)
foreach ($t in $Targets) {
  $srcApp = Join-Path $RepoRoot $t.src
  $dstApp = Join-Path $WorkDir $t.out
  New-Item -ItemType Directory -Force -Path $dstApp | Out-Null

  Copy-Item (Join-Path $srcApp "app.js") $dstApp -Force
  Copy-Item (Join-Path $srcApp "package.json") $dstApp -Force

  $dstDist = Join-Path $dstApp "dist"
  if (Test-Path $dstDist) { Remove-Item -Recurse -Force $dstDist }
  robocopy (Join-Path $srcApp "dist") $dstDist /E /NFL /NDL /NJH /NJS /NC /NS | Out-Null

  $dstApi = Join-Path $dstApp "api"
  robocopy (Join-Path $srcApp "api") $dstApi /E /MIR /XD node_modules wa_auth_mgmt wa_auth_exam .wa_auth_mgmt static /XF .env *.log /NFL /NDL /NJH /NJS /NC /NS | Out-Null
}

# 4. Commit & Push ke origin/deploy
Write-Host "`n=== [3/3] Push ke GitHub (branch: deploy) ===" -ForegroundColor Cyan
git -C $WorkDir add -A
$status = git -C $WorkDir status --porcelain
if (-not $status) {
  Write-Host "Tidak ada perubahan baru untuk di-push ke branch deploy." -ForegroundColor Yellow
  exit 0
}

if (-not $Message) {
  $Message = "deploy($Target): $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
}
git -C $WorkDir commit -m $Message
if ($LASTEXITCODE -ne 0) { throw "Gagal commit ke branch deploy" }

git -C $WorkDir push -u origin deploy
if ($LASTEXITCODE -ne 0) { throw "Gagal push ke branch deploy" }

Write-Host "`nSUKSES! Branch 'deploy' sudah ter-update di GitHub." -ForegroundColor Green
Write-Host "Sekarang di Terminal cPanel cukup jalankan: bash ~/update.sh" -ForegroundColor Green
