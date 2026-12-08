# Pushes the Joyvia project to https://github.com/vidyutsaha1210/joyvia (run once; Git asks you to sign in)
$ErrorActionPreference = "Stop"
$bk = Split-Path -Parent $MyInvocation.MyCommand.Path
$zip = Get-ChildItem $bk -Filter "Joyvia-*.zip" | Sort-Object Name | Select-Object -Last 1
$tmp = Join-Path $env:TEMP "joyvia-push"
if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
Expand-Archive $zip.FullName $tmp
$src = Join-Path $tmp "jc"
Set-Location $src
git init -b main
git add .
git commit -m "Joyvia first version"
git remote add origin https://github.com/vidyutsaha1210/joyvia.git
git push -u origin main
Write-Host "Done. Tell Claude."
