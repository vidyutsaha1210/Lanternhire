#!/usr/bin/env python3
"""Lanternhire `status` scan: every automatic check in one run, read-only.

Usage: python3 tools/status.py [--backup-log PATH] [--store-version X.Y.Z]

Needs `gh` signed in for the repo (in a Claude session: attach the repo with
add_repo access "push", then run with GH_TOKEN unset: `env -u GH_TOKEN`).
The store version cannot be fetched from the sandbox shell; Claude fetches
https://clients2.google.com/service/update2/crx?response=updatecheck&prodversion=130&acceptformat=crx3&x=id%3Ddfbkmiecblipfnifkgadbdnmfncckifg%26uc
with WebFetch and passes the version in with --store-version.
Prints one line per check: OK / ATTENTION / UNKNOWN. Exit code 1 on any ATTENTION.
"""
import argparse, datetime as dt, json, os, re, subprocess, sys

REPO = "vidyutsaha1210/Lanternhire"
ENV = {k: v for k, v in os.environ.items() if k != "GH_TOKEN"}
now = dt.datetime.now(dt.timezone.utc)
bad = []


def gh(*a):
    r = subprocess.run(["gh", *a], capture_output=True, text=True, env=ENV)
    if r.returncode:
        raise RuntimeError(r.stderr.strip()[:200])
    return r.stdout


def api(path):
    return json.loads(gh("api", path))


def say(level, msg):
    print(f"{level:9} {msg}")
    if level == "ATTENTION":
        bad.append(msg)


def check(name, fn):
    try:
        fn()
    except Exception as e:  # a failed check is reported, never hidden
        say("UNKNOWN", f"{name}: {e}")


def version_and_tag():
    v = json.load(open("extension/manifest.json"))["version"]
    tags = [t["name"] for t in api(f"repos/{REPO}/tags?per_page=30")]
    say("OK" if f"v{v}" in tags else "ATTENTION", f"manifest {v}; tag v{v} {'exists' if f'v{v}' in tags else 'MISSING'}")
    return v


def store(v, sv):
    if not sv:
        say("UNKNOWN", "store version not supplied (Claude: WebFetch the update URL in this file's header)")
    else:
        say("OK" if sv == v else "ATTENTION", f"store has {sv}, manifest has {v}" + ("" if sv == v else " (review pending or not uploaded)"))


def workflows():
    runs = api(f"repos/{REPO}/actions/runs?per_page=100")["workflow_runs"]
    latest = {}
    for r in runs:
        latest.setdefault(r["name"], r)
    for n, r in latest.items():
        ok = r["conclusion"] in ("success", None) and r["status"] != "failure"
        say("OK" if ok else "ATTENTION", f"workflow {n}: {r['conclusion'] or r['status']} ({r['event']}, {r['created_at']})")
    # weekly pack check: Sunday 12:11 UTC; flag if this week's scheduled run is missing 6+ hours after due
    packs = [r for r in runs if r["name"] == "refresh-packs"]
    due = now.replace(hour=12, minute=11, second=0, microsecond=0) - dt.timedelta(days=(now.weekday() + 1) % 7)
    if due > now:
        due -= dt.timedelta(days=7)
    got = any(dt.datetime.fromisoformat(r["created_at"].replace("Z", "+00:00")) >= due for r in packs)
    late = (now - due).total_seconds() / 3600
    say("OK" if got else ("ATTENTION" if late > 6 else "UNKNOWN"),
        f"weekly pack check due {due:%d %b %H:%M} UTC: {'ran' if got else f'not run yet ({late:.0f}h late; review once it runs)'}")
    # Actions minutes used this month, from run durations (GitHub billing page needs the owner's login)
    month = now.strftime("%Y-%m")
    mins = 0.0
    for r in api(f"repos/{REPO}/actions/runs?per_page=100&created=>={month}-01")["workflow_runs"]:
        try:
            t = api(f"repos/{REPO}/actions/runs/{r['id']}/timing")
            mins += t.get("run_duration_ms", 0) / 60000
        except RuntimeError:
            pass
    say("OK" if mins < 1000 else "ATTENTION", f"Actions run time this month (all runs, approx, last 100): {mins:.0f} min (free plan 2,000; Pro 3,000)")


def prs_alerts():
    prs = api(f"repos/{REPO}/pulls?state=open")
    say("OK" if not prs else "ATTENTION", f"open pull requests: {len(prs)}" + "".join(f"\n          #{p['number']} {p['title']}" for p in prs))
    try:
        al = api(f"repos/{REPO}/dependabot/alerts?state=open")
        say("OK" if not al else "ATTENTION", f"open Dependabot alerts: {len(al)}")
    except RuntimeError as e:
        say("UNKNOWN", f"Dependabot alerts: {e}")


def backup(path):
    if not path or not os.path.exists(path):
        say("UNKNOWN", "backup log not supplied (Claude: stage backup-log.txt from the backup folder and pass --backup-log)")
        return
    lines = [l for l in open(path, encoding="utf-8", errors="ignore").read().splitlines() if l.strip()]
    last = lines[-1]
    m = re.match(r"(\d{4}-\d\d-\d\d \d\d:\d\d)", last)
    ok = " OK " in last
    say("OK" if ok else "ATTENTION", f"backup log last line: {last[:90]}")
    say("OK", "backup folder rule: keep latest 2 zips; check folder listing for ATTENTION-backup-failed.txt and zip count")


def checklist_due():
    today = now.date()
    for l in open("CHECKLIST.md", encoding="utf-8"):
        m = re.search(r"(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})", l)
        if m and l.lstrip().startswith("- "):
            d = dt.datetime.strptime(" ".join(m.groups()), "%d %b %Y").date()
            if d <= today:
                say("ATTENTION", f"checklist item DUE: {l.strip()[:110]}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--backup-log")
    ap.add_argument("--store-version")
    ap.add_argument("--laptop", choices=["on", "off"], help="result of the device-bridge check, made by the session before this script")
    a = ap.parse_args()
    if a.laptop == "on":
        say("OK", "laptop connected: browser checks (GitHub billing, Code scanning, Search Console, Bing, store dashboards) are run in the built-in browser")
    elif a.laptop == "off":
        say("ATTENTION", "laptop NOT connected: browser-only checks skipped, backup log not readable; run them at the next status with the laptop on")
    else:
        say("UNKNOWN", "laptop connection not checked: pass --laptop on|off")
    v = None
    try:
        v = version_and_tag()
    except Exception as e:
        say("UNKNOWN", f"version/tag: {e}")
    if v:
        store(v, a.store_version)
    check("workflows", workflows)
    check("PRs/alerts", prs_alerts)
    check("backup", lambda: backup(a.backup_log))
    check("checklist", checklist_due)
    sys.exit(1 if bad else 0)
