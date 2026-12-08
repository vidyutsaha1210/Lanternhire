# Updates https://github.com/vidyutsaha1210/joyvia with the newest backup zip in this folder (Git may ask you to sign in)
$ErrorActionPreference = "Stop"
$bk = Split-Path -Parent $MyInvocation.MyCommand.Path
$zip = Get-ChildItem $bk -Filter "Joyvia-*.zip" | Sort-Object Name | Select-Object -Last 1
$tmp = Join-Path $env:TEMP "joyvia-update"
if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
New-Item -ItemType Directory $tmp | Out-Null
git clone https://github.com/vidyutsaha1210/joyvia.git (Join-Path $tmp "repo")
Expand-Archive $zip.FullName (Join-Path $tmp "x")
Copy-Item (Join-Path $tmp "x\jc\*") (Join-Path $tmp "repo") -Recurse -Force
Set-Location (Join-Path $tmp "repo")
git add -A
git commit -m "Update Joyvia"
git push origin main
Write-Host "Done. Tell Claude."
& (Join-Path $bk "keep-two-backups.ps1")
