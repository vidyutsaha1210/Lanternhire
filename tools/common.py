"""Shared helpers: download, link discovery, csv/xlsx row streaming."""
import csv
import os
import re
import sys
import urllib.request
import urllib.parse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from normalize import normalize_company  # noqa: E402,F401

UA = "Mozilla/5.0 (compatible; sponsor-data-builder/1.0)"


def http_get(url, timeout=120, tries=3, wait=20):
    """Plain download. Slow or briefly failing servers (timeout, 429, 5xx) are retried politely; a 403 or any other
    refusal is NEVER retried or worked around: the source stays 'not loaded' and is reported."""
    import time
    import urllib.error
    last = None
    for i in range(tries):
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504):
                raise
            last = e
        except (TimeoutError, urllib.error.URLError, OSError) as e:
            if isinstance(e, urllib.error.URLError) and "Tunnel connection failed" in str(e):
                raise
            last = e
        if i < tries - 1:
            time.sleep(wait * (i + 1))
    raise last


def download(url, dest):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=300) as r, open(dest, "wb") as f:
        while True:
            chunk = r.read(1 << 20)
            if not chunk:
                break
            f.write(chunk)
    return dest


def find_links(html, pattern, base=""):
    """All absolute hrefs in html whose URL matches regex `pattern`."""
    out = []
    for h in re.findall(r'href=["\']([^"\']+)["\']', html, flags=re.I):
        h = h.replace("&amp;", "&")
        u = urllib.parse.urljoin(base, h)
        if re.search(pattern, u, flags=re.I) and u not in out:
            out.append(u)
    return out


def iter_rows(path):
    """Yield each row as a list of strings. CSV or XLSX (streaming)."""
    if path.lower().endswith((".xlsx", ".xlsm")):
        import openpyxl
        wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
        try:
            ws = wb.worksheets[0]
            for row in ws.iter_rows(values_only=True):
                yield ["" if c is None else str(c) for c in row]
        finally:
            wb.close()
        return
    for enc in ("utf-8-sig", "cp1252"):
        try:
            with open(path, newline="", encoding=enc) as f:
                f.read(1 << 16)
            break
        except UnicodeDecodeError:
            continue
    with open(path, newline="", encoding=enc, errors="replace") as f:
        for row in csv.reader(f):
            yield row


def _canon(s):
    return re.sub(r"[^a-z0-9]+", "", str(s).lower())


def read_table(path, required, max_scan=30):
    """Stream dict rows. Finds header row (within max_scan rows) that contains
    every key of `required` ({key: [accepted canonical header names]}).
    Yields dicts keyed by the `required` keys (+ all other columns as 'raw:<canon>')."""
    it = iter_rows(path)
    colmap = None
    for i, row in enumerate(it):
        canon = [_canon(c) for c in row]
        m = {}
        for key, names in required.items():
            for nm in names:
                if _canon(nm) in canon:
                    m[key] = canon.index(_canon(nm))
                    break
        if len(m) == len(required):
            colmap = m
            break
        if i >= max_scan:
            break
    if colmap is None:
        raise ValueError("header row with columns %s not found in %s"
                         % (list(required), path))
    for row in it:
        out = {}
        for k, idx in colmap.items():
            out[k] = row[idx].strip() if idx < len(row) else ""
        yield out
