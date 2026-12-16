# Installs the abould-design skill and its agents for the current user on Windows.
$ErrorActionPreference = 'Stop'
$src = Split-Path -Parent $MyInvocation.MyCommand.Path
$dest = Join-Path $env:USERPROFILE '.claude\skills\abould-design'
$agentsDest = Join-Path $env:USERPROFILE '.claude\agents'

New-Item -ItemType Directory -Force -Path $dest, $agentsDest | Out-Null
if ((Resolve-Path $src).Path -ne (Resolve-Path $dest).Path) {
  Copy-Item -Path (Join-Path $src '*') -Destination $dest -Recurse -Force
}
Get-ChildItem -Path (Join-Path $src 'agents') -Filter 'abould-*.md' | ForEach-Object {
  Copy-Item -Path $_.FullName -Destination $agentsDest -Force
}
Write-Host "Installed to $dest"
Write-Host "Restart Claude Code, connect the Figma connector, then type /abould-design and attach your requirement."
