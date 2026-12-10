# Pushes the Lanternhire project to https://github.com/vidyutsaha1210/lanternhire (run once; Git asks you to sign in)
$ErrorActionPreference = "Stop"
$bk = Split-Path -Parent $MyInvocation.MyCommand.Path
$zip = Get-ChildItem $bk -Filter "Lanternhire-*.zip" | Sort-Object Name | Select-Object -Last 1
$tmp = Join-Path $env:TEMP "lanternhire-push"
if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
Expand-Archive $zip.FullName $tmp
$src = Join-Path $tmp "jc"
Set-Location $src
git init -b main
git add .
git commit -m "Lanternhire first version"
git remote add origin https://github.com/vidyutsaha1210/lanternhire.git
git push -u origin main
Write-Host "Done. Tell Claude."
