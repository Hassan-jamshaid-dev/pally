# Expose local Pally helper (0.0.0.0:8787) via a Cloudflare quick tunnel.
# Prefer the checked-in download path: bin\cloudflared-win.exe (not winget).
# Usage (from repo root, with `npm run server` already listening):
#   .\scripts\start-tunnel.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$exe = Join-Path $root 'bin\cloudflared-win.exe'
if (-not (Test-Path $exe)) {
  New-Item -ItemType Directory -Force -Path (Join-Path $root 'bin') | Out-Null
  $url = 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe'
  Write-Host "Downloading cloudflared..."
  curl.exe -L --retry 3 --retry-delay 2 -o $exe $url
}
Write-Host "Tunneling http://127.0.0.1:8787 — watch for https://*.trycloudflare.com"
& $exe tunnel --url http://127.0.0.1:8787 --no-autoupdate
