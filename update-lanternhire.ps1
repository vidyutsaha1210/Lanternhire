# 1) Updates https://github.com/vidyutsaha1210/lanternhire with the newest backup zip in this folder (Git may ask you to sign in).
# 2) Builds Downloads\lanternhire-extension-full.zip from the repo, so it includes the UK, Canada and Netherlands sponsor lists made by the daily robot.
$ErrorActionPreference = "Stop"
$bk = Split-Path -Parent $MyInvocation.MyCommand.Path
$zip = Get-ChildItem $bk -Filter "Lanternhire-*.zip" | Sort-Object Name | Select-Object -Last 1
$tmp = Join-Path $env:TEMP "lanternhire-update"
if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
New-Item -ItemType Directory $tmp | Out-Null
git clone https://github.com/vidyutsaha1210/lanternhire.git (Join-Path $tmp "repo")
Expand-Archive $zip.FullName (Join-Path $tmp "x")
Copy-Item (Join-Path $tmp "x\jc\*") (Join-Path $tmp "repo") -Recurse -Force
$repo = Join-Path $tmp "repo"
New-Item -ItemType Directory (Join-Path $repo "extension\data") -Force | Out-Null
Copy-Item (Join-Path $repo "data\sponsors_*.json") (Join-Path $repo "extension\data") -Force
Set-Location $repo
git add -A
git commit -m "Update Lanternhire"
git push origin main
$out = Join-Path $env:USERPROFILE "Downloads\lanternhire-extension-full.zip"
if (Test-Path $out) { Remove-Item $out -Force }
Compress-Archive -Path (Join-Path $repo "extension") -DestinationPath $out -Force
$n = (Get-ChildItem (Join-Path $repo "extension\data") -Filter "sponsors_*.json").Count
Write-Host "Done. Sponsor lists in the extension: $n (expect 4: us, uk, ca, nl). Package: $out"
Write-Host "Tell Claude."
& (Join-Path $bk "keep-two-backups.ps1")
