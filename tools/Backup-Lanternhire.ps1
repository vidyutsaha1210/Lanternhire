<#
Lanternhire auto-backup. Runs by itself (Windows Task Scheduler) and does nothing
unless a NEW RELEASE exists (manifest version or git tag changed since last backup).
It also updates ITSELF from GitHub (tools/Backup-Lanternhire.ps1 in the repo) whenever a new
version of this script is published, so nothing is ever copied by hand.
On a new release (or new code after 24 hours) it: zips the whole project, verifies the zip, keeps the latest 2
full zips, and removes older zips and stray store packages from this folder.
It never asks anything and never touches money, logins or your project files.
Usage: -Install (set up automatic runs)  -Uninstall  -Force (back up now)
#>
param([switch]$Install, [switch]$Uninstall, [switch]$Force, [switch]$Loop)
$ErrorActionPreference = 'Stop'
$BackupDir = $PSScriptRoot
$StateFile = Join-Path $BackupDir 'backup-state.json'
$LogFile   = Join-Path $BackupDir 'backup-log.txt'
$AlertFile = Join-Path $BackupDir 'ATTENTION-backup-failed.txt'
$Keep      = 2
$TaskName  = 'Lanternhire Auto Backup'
$SkipDirs  = @('node_modules', '.cache', '.wrangler')

function Log($m) { Add-Content -Path $LogFile -Value ("{0:yyyy-MM-dd HH:mm:ss}  {1}" -f (Get-Date), $m) }

$StartupCmd = Join-Path ([Environment]::GetFolderPath('Startup')) 'Lanternhire-Auto-Backup.cmd'
if ($Uninstall) {
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
    Remove-Item $StartupCmd -Force -ErrorAction SilentlyContinue
    Write-Host 'Automatic backup removed.'; return
}
if ($Install) {
    $me = "$env:USERDOMAIN\$env:USERNAME"
    try {
        $action = New-ScheduledTaskAction -Execute 'powershell.exe' `
            -Argument ('-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "{0}"' -f $PSCommandPath)
        $t1 = New-ScheduledTaskTrigger -AtLogOn -User $me
        $t2 = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(2) `
            -RepetitionInterval (New-TimeSpan -Hours 2) -RepetitionDuration (New-TimeSpan -Days 3650)
        $set = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
        $pr = New-ScheduledTaskPrincipal -UserId $me -LogonType Interactive -RunLevel Limited
        Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger @($t1, $t2) -Settings $set -Principal $pr -Force | Out-Null
        Remove-Item $StartupCmd -Force -ErrorAction SilentlyContinue
        Write-Host 'Installed as a scheduled task (at sign-in and every 2 hours).'
        Start-ScheduledTask -TaskName $TaskName
    } catch {
        # Windows blocked scheduled tasks for this account: use the Startup folder instead (no admin needed)
        $line = 'start "" /min powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "{0}" -Loop' -f $PSCommandPath
        Set-Content -Path $StartupCmd -Value ('@echo off' + [Environment]::NewLine + $line) -Encoding ASCII
        Start-Process powershell.exe -WindowStyle Hidden -ArgumentList ('-NoProfile -ExecutionPolicy Bypass -File "{0}" -Loop' -f $PSCommandPath)
        Write-Host 'Scheduled tasks are blocked here, so it was installed in your Startup folder instead (starts at every sign-in, checks every 2 hours). Running now.'
    }
    return
}
if ($Loop) {
    $own = New-Object System.Threading.Mutex($false, 'LanternhireBackupLoop')
    if (-not $own.WaitOne(0)) { return }
    while ($true) {
        & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $PSCommandPath
        Start-Sleep -Seconds 7200
    }
}

# 0. self-update: fetch the latest copy of this script from the project's own GitHub repo.
#    It is only used if it parses cleanly; the old copy is kept as .previous.
try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $new = Join-Path $env:TEMP 'Backup-Lanternhire.ps1.new'   # outside OneDrive, so sync cannot lock it
    Invoke-WebRequest -UseBasicParsing -Uri 'https://raw.githubusercontent.com/vidyutsaha1210/Lanternhire/main/tools/Backup-Lanternhire.ps1' -OutFile $new
    $perr = $null
    [void][System.Management.Automation.Language.Parser]::ParseFile($new, [ref]$null, [ref]$perr)
    $ok = ((Get-Item $new).Length -gt 3000) -and (-not $perr -or $perr.Count -eq 0)
    if ($ok -and ((Get-FileHash $new).Hash -ne (Get-FileHash $PSCommandPath).Hash)) {
        Copy-Item $PSCommandPath ($PSCommandPath + '.previous') -Force
        Move-Item $new $PSCommandPath -Force
        Log 'script updated from GitHub'
        & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $PSCommandPath
        return
    }
    Remove-Item $new -Force -ErrorAction SilentlyContinue
} catch {
    Remove-Item (Join-Path $env:TEMP 'Backup-Lanternhire.ps1.new') -Force -ErrorAction SilentlyContinue
    Log "script self-update skipped: $($_.Exception.Message)"
}

$mutex = New-Object System.Threading.Mutex($false, 'LanternhireBackupMutex')
if (-not $mutex.WaitOne(0)) { return }
try {
    # 1. find the project
    $project = $null
    $cfg = Join-Path $BackupDir 'project-path.txt'
    if (Test-Path $cfg) { $p = (Get-Content $cfg -Raw).Trim(); if ($p -and (Test-Path $p)) { $project = $p } }
    if (-not $project) {
        foreach ($r in @("$env:USERPROFILE\Projects", "$env:USERPROFILE\Documents", $env:USERPROFILE)) {
            if (-not (Test-Path $r)) { continue }
            $hit = Get-ChildItem $r -Directory -Filter '*lanternhire*' -ErrorAction SilentlyContinue |
                   Where-Object { $_.FullName -notlike '*Project-Backups*' } | Select-Object -First 1
            if ($hit) { $project = $hit.FullName; break }
        }
    }
    $remote = -not $project   # no local project folder: back up the public GitHub copy instead
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $Repo = 'vidyutsaha1210/Lanternhire'

    # 2. detect a release: manifest version + latest git tag
    $version = 'unknown'; $tag = ''
    if ($remote) {
        $raw = (Invoke-WebRequest -UseBasicParsing -Uri "https://raw.githubusercontent.com/$Repo/main/extension/manifest.json").Content
        $version = ($raw | ConvertFrom-Json).version
    } else {
        $mf = Get-ChildItem $project -Recurse -Depth 3 -Filter manifest.json -ErrorAction SilentlyContinue |
              Where-Object { $_.FullName -notmatch '\\(node_modules|dist|build)\\' } | Select-Object -First 1
        if ($mf) { try { $version = (Get-Content $mf.FullName -Raw | ConvertFrom-Json).version } catch {} }
        if ((Test-Path (Join-Path $project '.git')) -and (Get-Command git -ErrorAction SilentlyContinue)) {
            try { $tag = (& git -C $project describe --tags --abbrev=0 2>$null) } catch {}
        }
    }
    $sha = ''
    if ($remote) {
        $hdr = @{ 'User-Agent' = 'lanternhire-backup' }
        try { $tag = (Invoke-RestMethod -Uri "https://api.github.com/repos/$Repo/releases/latest" -Headers $hdr).tag_name } catch {}
        try { $sha = (Invoke-RestMethod -Uri "https://api.github.com/repos/$Repo/commits/main" -Headers $hdr).sha } catch {}
    }
    $fingerprint = "$version|$tag"
    if ($remote) {   # a website-only release has no new extension version: also back up when site/ changed
        try { $siteSha = (Invoke-RestMethod -Uri "https://api.github.com/repos/$Repo/commits?path=site&per_page=1" -Headers $hdr)[0].sha; $fingerprint = "$version|$tag|site-" + $siteSha.Substring(0, 8) } catch {}
    }
    $last = ''; $lastSha = ''; $lastAt = $null
    if (Test-Path $StateFile) {
        try { $st = Get-Content $StateFile -Raw | ConvertFrom-Json; $last = $st.fingerprint; $lastSha = $st.sha; $lastAt = [datetime]$st.at } catch {}
    }
    # a new release backs up at once; other new code on main backs up at most once a day
    $newRelease = ($fingerprint -ne $last)
    $newCode = ($remote -and $sha -and ($sha -ne $lastSha) -and $lastAt -and (((Get-Date) - $lastAt).TotalHours -ge 24))
    if (-not $Force -and -not $newRelease -and -not $newCode) { return }

    # 3. zip everything (except node_modules/caches), verify, then rename
    Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
    $name = 'Lanternhire-{0:yyyyMMdd-HHmmss}.zip' -f (Get-Date)
    $tmp  = Join-Path $BackupDir ($name + '.tmp')
    $final = Join-Path $BackupDir $name
    $count = 0
    if ($remote) {
        Invoke-WebRequest -UseBasicParsing -Uri "https://codeload.github.com/$Repo/zip/refs/heads/main" -OutFile $tmp
    } else {
        $zip = [System.IO.Compression.ZipFile]::Open($tmp, 'Create')
        try {
            $root = (Resolve-Path $project).Path.TrimEnd('\')
            $stack = New-Object System.Collections.Stack
            $stack.Push($root)
            while ($stack.Count) {
                $dir = $stack.Pop()
                foreach ($d in Get-ChildItem $dir -Directory -Force -ErrorAction SilentlyContinue) {
                    if ($SkipDirs -notcontains $d.Name) { $stack.Push($d.FullName) }
                }
                foreach ($f in Get-ChildItem $dir -File -Force -ErrorAction SilentlyContinue) {
                    $rel = $f.FullName.Substring($root.Length + 1).Replace('\', '/')
                    try {
                        $fs = [System.IO.File]::Open($f.FullName, 'Open', 'Read', 'ReadWrite')
                        $e = $zip.CreateEntry($rel, [System.IO.Compression.CompressionLevel]::Optimal)
                        $es = $e.Open(); $fs.CopyTo($es); $es.Dispose(); $fs.Dispose()
                        $count++
                    } catch { Log "skipped (locked): $rel" }
                }
            }
        } finally { $zip.Dispose() }

    }
    $chk = [System.IO.Compression.ZipFile]::OpenRead($tmp)
    $n = $chk.Entries.Count; $chk.Dispose()
    if ($remote) { $count = $n }
    if ($n -ne $count -or $n -eq 0) { Remove-Item $tmp -Force; throw "Zip verification failed ($n of $count files)." }
    Move-Item $tmp $final -Force

    # 4. cleanup: keep latest $Keep full zips; remove stray packages and temp files
    Get-ChildItem $BackupDir -Filter 'Lanternhire-*.zip' | Sort-Object Name -Descending |
        Select-Object -Skip $Keep | Remove-Item -Force
    Get-ChildItem $BackupDir -Filter 'lanternhire-firefox-*.zip' -ErrorAction SilentlyContinue | Remove-Item -Force
    Get-ChildItem $BackupDir -Filter '*.tmp' -ErrorAction SilentlyContinue | Remove-Item -Force

    @{ fingerprint = $fingerprint; version = $version; tag = $tag; sha = $sha; zip = $name; at = (Get-Date).ToString('s') } |
        ConvertTo-Json | Set-Content $StateFile
    if (Test-Path $AlertFile) { Remove-Item $AlertFile -Force }
    Log "OK  release $fingerprint  ->  $name  ($count files)"
}
catch {
    Log "FAILED: $($_.Exception.Message)"
    Set-Content $AlertFile ("Backup failed {0}: {1}" -f (Get-Date), $_.Exception.Message)
}
finally { $mutex.ReleaseMutex() }
