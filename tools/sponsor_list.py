"""Aggregate {normalized_name: {"n": rows, "routes": [unique routes]}} (UK and CA shape)."""
from common import read_table, normalize_company


def aggregate(path, name_headers, route_headers):
    res = {}
    for r in read_table(path, {"name": name_headers, "route": route_headers}):
        key = normalize_company(r["name"])
        if not key:
            continue
        e = res.setdefault(key, {"n": 0, "routes": []})
        e["n"] += 1
        if r["route"] and r["route"] not in e["routes"]:
            e["routes"].append(r["route"])
    for e in res.values():
        e["routes"].sort()
    return res
