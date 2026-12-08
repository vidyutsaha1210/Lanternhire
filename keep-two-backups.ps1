# Keeps only the newest 2 Joyvia-*.zip backups in this folder, and sets itself to run every day automatically.
$bk = Split-Path -Parent $MyInvocation.MyCommand.Path
Get-ChildItem $bk -Filter "Joyvia-*.zip" | Sort-Object Name -Descending | Select-Object -Skip 2 | Remove-Item -Force
$me = Join-Path $bk "keep-two-backups.ps1"
$act = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$me`""
$trg = @((New-ScheduledTaskTrigger -Daily -At 12:00), (New-ScheduledTaskTrigger -AtLogOn))
Register-ScheduledTask -TaskName "Joyvia keep 2 backups" -Action $act -Trigger $trg -Force | Out-Null
Write-Host "Done. Only the newest 2 backups are kept, and this now runs by itself every day."
