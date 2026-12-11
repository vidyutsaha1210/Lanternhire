# Lanternhire automatic backup. Run once by double-clicking or: powershell -ExecutionPolicy Bypass -File backup-lanternhire.ps1
# What it does every time it runs:
#   1) Fetches the newest code from GitHub (main branch).
#   2) If the code changed since the last backup, saves a full zip of everything as Lanternhire-YYYYMMDD-HHMMSS.zip in this folder.
#   3) Checks the new zip opens, then deletes older backups so only the newest 2 stay.
# The first run also sets a Windows task that repeats this at every sign-in and every 6 hours. Nothing manual after that.
# It only touches files named Lanternhire-<8 digits>-<6 digits>.zip, so other files in this folder are never deleted.
$ErrorActionPreference = "Stop"
$env:GIT_TERMINAL_PROMPT = "0"   # a scheduled run must never wait for a sign-in prompt
$bk   = Split-Path -Parent $MyInvocation.MyCommand.Path
$log  = Join-Path $bk "backup-lanternhire.log"
$work = Join-Path $env:LOCALAPPDATA "lanternhire-backup"
$repo = Join-Path $work "repo"
$last = Join-Path $bk "last-backup-commit.txt"
$url  = "https://github.com/vidyutsaha1210/Lanternhire.git"
$keep = 2

function Log($m) {
  Add-Content $log ("{0}  {1}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"), $m)
  if ((Get-Item $log).Length -gt 200KB) { Get-Content $log -Tail 200 | Set-Content ($log + ".tmp"); Move-Item ($log + ".tmp") $log -Force }
}

function Cleanup {
  $all = Get-ChildItem $bk -File | Where-Object { $_.Name -match '^Lanternhire-\d{8}-\d{6}\.zip$' } | Sort-Object Name -Descending
  $old = @($all | Select-Object -Skip $keep)
  foreach ($f in $old) { Remove-Item $f.FullName -Force }
  Log ("cleanup ok, kept " + [Math]::Min($keep, @($all).Count) + ", removed " + $old.Count)
}

$backupOk = $false
try {
  New-Item -ItemType Directory $work -Force | Out-Null
  if (Test-Path (Join-Path $repo ".git")) {
    git -C $repo fetch --quiet origin main
    if ($LASTEXITCODE -ne 0) { throw "git fetch failed (sign in to GitHub once with Git Credential Manager)" }
    git -C $repo reset --hard --quiet origin/main
  } else {
    if (Test-Path $repo) { Remove-Item $repo -Recurse -Force }
    git clone --quiet $url $repo
    if ($LASTEXITCODE -ne 0) { throw "git clone failed (sign in to GitHub once with Git Credential Manager)" }
  }
  $sha = (git -C $repo rev-parse HEAD).Trim()
  $prev = if (Test-Path $last) { (Get-Content $last -Raw).Trim() } else { "" }
  $have = @(Get-ChildItem $bk -File | Where-Object { $_.Name -match '^Lanternhire-\d{8}-\d{6}\.zip$' }).Count
  if ($sha -eq $prev -and $have -gt 0) {
    Log "no change since last backup ($($sha.Substring(0,7))), nothing to do"
    $backupOk = $true
  } else {
    $name = "Lanternhire-{0}.zip" -f (Get-Date -Format "yyyyMMdd-HHmmss")
    $tmpZip = Join-Path $work ($name + ".part")
    if (Test-Path $tmpZip) { Remove-Item $tmpZip -Force }
    git -C $repo archive --format=zip -o $tmpZip HEAD
    if ($LASTEXITCODE -ne 0) { throw "git archive failed" }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $z = [System.IO.Compression.ZipFile]::OpenRead($tmpZip)
    $entries = $z.Entries.Count
    $z.Dispose()
    if ($entries -lt 10) { throw "new zip looks incomplete ($entries files), old backups kept" }
    Move-Item $tmpZip (Join-Path $bk $name) -Force
    Set-Content $last $sha
    Log "backup ok: $name ($entries files, commit $($sha.Substring(0,7)))"
    $backupOk = $true
  }
} catch { Log ("backup FAILED: " + $_.Exception.Message) }

# Clean up only after a good backup, so a failure never leaves you with fewer copies.
if ($backupOk) { try { Cleanup } catch { Log ("cleanup FAILED: " + $_.Exception.Message) } }

# Register the schedule (first run only; re-running just refreshes it).
if (-not $env:LANTERNHIRE_NO_TASK) {
  try {
    $me  = Join-Path $bk "backup-lanternhire.ps1"
    $act = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$me`""
    $t1  = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(5) -RepetitionInterval (New-TimeSpan -Hours 6) -RepetitionDuration (New-TimeSpan -Days 3650)
    $t2  = New-ScheduledTaskTrigger -AtLogOn
    $set = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 20)
    Register-ScheduledTask -TaskName "Lanternhire automatic backup" -Action $act -Trigger @($t1, $t2) -Settings $set -User $env:USERNAME -Force | Out-Null
    Unregister-ScheduledTask -TaskName "Lanternhire keep 2 backups" -Confirm:$false -ErrorAction SilentlyContinue   # replaced by this task
    Log "task registered ok"
    if ($Host.Name -eq "ConsoleHost") { Write-Host "Done. Backups now run by themselves at every sign-in and every 6 hours; only the newest $keep are kept. Log: $log" }
  } catch { Log ("task FAILED: " + $_.Exception.Message); Write-Host "Backup ran, but the schedule could not be created. Tell Claude." }
}
