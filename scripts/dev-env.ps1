# Dot-source this file to use the project-local Node 22 toolchain:
#   . .\scripts\dev-env.ps1
# The machine's global Node (20.x) stays untouched; Expo SDK 58 requires Node >= 22.13.
$projectRoot = Split-Path -Parent $PSScriptRoot
$nodeDir = Join-Path $projectRoot '.tools\node'
if (-not (Test-Path (Join-Path $nodeDir 'node.exe'))) {
  Write-Error "Portable Node not found at $nodeDir. See README.md -> 'Kurulum'."
  return
}
if (-not ($env:PATH -split ';' | Where-Object { $_ -eq $nodeDir })) {
  $env:PATH = "$nodeDir;$env:PATH"
}
Write-Host "AÖF ROTA toolchain: node $(node -v), npm $(npm -v)"
