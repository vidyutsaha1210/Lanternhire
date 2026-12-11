# Keeps only the newest 2 Lanternhire-*.zip backups in this folder, and sets a Windows task to repeat this every 15 minutes.
$bk = Split-Path -Parent $MyInvocation.MyCommand.Path
$log = Join-Path $bk "keep-two-backups.log"
function Log($m) { Add-Content $log ("{0}  {1}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"), $m) }
try {
  $old = Get-ChildItem $bk -File | Where-Object { $_.Name -match "^Lanternhire-\d{8}-\d{6}\.zip$" } | Sort-Object Name -Descending | Select-Object -Skip 2
  $old | Remove-Item -Force
  Log ("cleanup ok, removed " + @($old).Count)
} catch { Log ("cleanup FAILED: " + $_.Exception.Message) }
if ($MyInvocation.InvocationName -ne "." -and -not $env:LANTERNHIRE_NO_TASK) {
  try {
    $me = Join-Path $bk "keep-two-backups.ps1"
    $act = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$me`""
    $t1 = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 15) -RepetitionDuration (New-TimeSpan -Days 3650)
    $t2 = New-ScheduledTaskTrigger -AtLogOn
    $set = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
    Register-ScheduledTask -TaskName "Lanternhire keep 2 backups" -Action $act -Trigger @($t1, $t2) -Settings $set -User $env:USERNAME -Force | Out-Null
    Log "task registered ok"; Write-Host "Done. Only the newest 2 backups are kept, and a task now repeats this every 15 minutes."
  } catch { Log ("task FAILED: " + $_.Exception.Message); Write-Host "Cleanup done, but the schedule could not be created. Tell Claude." }
}
