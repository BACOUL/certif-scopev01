#!/usr/bin/env python3
"""Read-only evidence check; not a new emissions factor.
Use an explicitly requested public RTE export or a local copy. No API key.
"""
import argparse
import csv
from datetime import datetime, timedelta, timezone
from io import StringIO
import json
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen
from zoneinfo import ZoneInfo

DATASET = "https://odre.opendatasoft.com/api/explore/v2.1/catalog/datasets/part-enr-intensite-ges-conso-tr/exports/csv"
MAX_BYTES = 1_000_000


def expected_window(year):
    paris = ZoneInfo("Europe/Paris")
    return tuple(datetime(y, 1, 1, tzinfo=paris).astimezone(timezone.utc) for y in (year, year + 1))


def check(raw, year):
    start, end = expected_window(year)
    count = (end - start) // timedelta(hours=1)
    expected = {start + timedelta(hours=i) for i in range(count)}
    seen = set()
    for row in csv.DictReader(StringIO(raw.decode("utf-8-sig")), delimiter=";"):
        stamp = datetime.fromisoformat(row["date_heure_utc"])
        if stamp.tzinfo is None or stamp not in expected or stamp in seen:
            raise ValueError(f"Unexpected or duplicate UTC hour: {stamp}")
        if int(row["intensite_emissions_conso"]) < 0:
            raise ValueError(f"Invalid intensity: {stamp}")
        seen.add(stamp)
    if seen != expected:
        raise ValueError(f"Missing UTC hours: {len(expected - seen)}")
    return {"year": year, "unique_hours": count, "first_utc": min(seen).isoformat(),
            "last_utc": max(seen).isoformat(), "annual_factor_computed": False}


def self_test():
    year = 2025
    start, end = expected_window(year)
    count = (end - start) // timedelta(hours=1)
    header = "date_heure_utc;intensite_emissions_conso\n"
    rows = [f"{start + timedelta(hours=i):%Y-%m-%dT%H:%M:%S%z};20\n" for i in range(count)]
    assert check((header + "".join(rows)).encode(), year)["unique_hours"] == 8760
    for invalid in [rows[:-1], rows[:-1] + [rows[0]], ["2025-01-01T00:00:00;20\n"]]:
        try:
            check((header + "".join(invalid)).encode(), year)
        except ValueError:
            continue
        raise AssertionError("Invalid coverage accepted")
    print("PASS: complete coverage accepted; missing, duplicate and unzoned hours rejected")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--file", type=Path)
    source.add_argument("--fetch", action="store_true")
    source.add_argument("--self-test", action="store_true")
    parser.add_argument("--year", type=int, default=2025)
    args = parser.parse_args()
    if args.self_test:
        self_test()
        return
    if args.fetch:
        start, end = expected_window(args.year)
        filters = urlencode({
            "select": "date_heure_utc,intensite_emissions_conso",
            "where": f"date_heure_utc >= '{start:%Y-%m-%dT%H:%M:%SZ}' and date_heure_utc < '{end:%Y-%m-%dT%H:%M:%SZ}'",
            "delimiter": ";", "use_labels": "false",
        })
        with urlopen(f"{DATASET}?{filters}", timeout=25) as response:
            raw = response.read(MAX_BYTES + 1)
    else:
        with args.file.open("rb") as file:
            raw = file.read(MAX_BYTES + 1)
    if len(raw) > MAX_BYTES:
        raise ValueError("File too large")
    print(json.dumps(check(raw, args.year), ensure_ascii=False))


if __name__ == "__main__":
    main()
