#!/usr/bin/env python3
"""Read-only evidence check; not a new emissions factor.
Use an explicitly requested public RTE export or a local copy. No API key.
"""
import argparse
import csv
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from hashlib import sha256
from io import StringIO
import json
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen
from zoneinfo import ZoneInfo

DATASET = "https://odre.opendatasoft.com/api/explore/v2.1/catalog/datasets/part-enr-intensite-ges-conso-tr/exports/csv"
VOLUMES_DATASET = "https://odre.opendatasoft.com/api/explore/v2.1/catalog/datasets/eco2mix-national-cons-def/exports/csv"
MAX_BYTES = 2_000_000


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


def weighted_review(intensity_raw, volumes_raw, year):
    """Diagnostic cross-check only. Eco2mix's realised half-hourly MW is a
    proxy for the exact denominator of the direct-intensity dataset.
    Do not approve a commercial factor from this calculation."""
    check(intensity_raw, year)
    intensities = {datetime.fromisoformat(r["date_heure_utc"]).astimezone(timezone.utc):
                   Decimal(r["intensite_emissions_conso"])
                   for r in csv.DictReader(StringIO(intensity_raw.decode("utf-8-sig")), delimiter=";")}
    start, end = expected_window(year)
    expected = {start + timedelta(minutes=30*i)
                for i in range((end-start)//timedelta(minutes=30))}
    volumes = {}
    statuses = set()
    reader = csv.DictReader(StringIO(volumes_raw.decode("utf-8-sig")), delimiter=";")
    if not {"date_heure", "consommation", "nature"}.issubset(reader.fieldnames or []):
        raise ValueError("Missing eco2mix volume columns")
    for row in reader:
        # The source contains quarter-hour forecasts as well as realised
        # half-hourly consumption. Empty values are not measured volumes.
        if not (row["consommation"] or "").strip():
            continue
        stamp = datetime.fromisoformat(row["date_heure"])
        if stamp.tzinfo is None:
            raise ValueError("Unzoned volume timestamp")
        stamp = stamp.astimezone(timezone.utc)
        if stamp not in expected or stamp in volumes:
            raise ValueError(f"Unexpected or duplicate half-hour: {stamp}")
        power = Decimal(row["consommation"])
        if not power.is_finite() or power <= 0:
            raise ValueError(f"Invalid consumption power: {stamp}")
        nature = (row["nature"] or "").strip()
        if nature not in {"Données consolidées", "Données définitives"}:
            raise ValueError(f"Unexpected data status: {nature}")
        statuses.add(nature)
        volumes[stamp] = power * Decimal("0.5")
    if set(volumes) != expected:
        raise ValueError(f"Missing half-hour volumes: {len(expected-set(volumes))}")
    total_mwh = sum(volumes.values())
    weighted = sum(mwh * intensities[stamp.replace(minute=0)]
                   for stamp,mwh in volumes.items()) / total_mwh
    return {"year":year, "hours":len(intensities), "half_hours":len(volumes),
            "volume_status":sorted(statuses), "volume_mwh":str(total_mwh),
            "proxy_weighted_gco2e_per_kwh":str(weighted.quantize(Decimal("0.001"))),
            "arithmetic_mean_gco2e_per_kwh":str((sum(intensities.values())/len(intensities)).quantize(Decimal("0.001"))),
            "intensity_sha256":sha256(intensity_raw).hexdigest(),
            "volumes_sha256":sha256(volumes_raw).hexdigest(),
            "annual_factor_computed":False, "commercial_approval":False,
            "note":"Review proxy: published half-hour MW interpreted as 0.5 h energy; exact method denominator, geography, timestamp convention, losses and gas coverage require verification."}


def read_public_csv(dataset, year, select):
    start, end = expected_window(year)
    timestamp = select.split(",")[0]
    filters = urlencode({"select":select,
        "where":f"{timestamp} >= '{start:%Y-%m-%dT%H:%M:%SZ}' and {timestamp} < '{end:%Y-%m-%dT%H:%M:%SZ}'",
        "delimiter":";", "use_labels":"false"})
    with urlopen(f"{dataset}?{filters}", timeout=25) as response:
        raw = response.read(MAX_BYTES+1)
    if len(raw)>MAX_BYTES:
        raise ValueError("File too large")
    return raw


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
    # Synthetic half-hour MW: constant intensity gives identical means,
    # irrespective of different consumption power. A high intensity in a
    # high-volume hour must instead change the weighted mean.
    volume_header = "date_heure;consommation;nature\n"
    half_hours = (end-start)//timedelta(minutes=30)
    vr = [f"{start+timedelta(minutes=30*i):%Y-%m-%dT%H:%M:%S%z};{200 if i<2 else 100};Données consolidées\n" for i in range(half_hours)]
    def vol(rows):
        return (volume_header+"".join(rows)).encode()
    intensity = (header+"".join(rows)).encode()
    report = weighted_review(intensity, vol(vr), year)
    assert report["proxy_weighted_gco2e_per_kwh"] == "20.000"
    assert report["half_hours"] == 17520 and report["commercial_approval"] is False
    varied = (header+rows[0].replace(";20\n",";200\n")+"".join(rows[1:])).encode()
    report = weighted_review(varied,vol(vr),year)
    assert Decimal(report["proxy_weighted_gco2e_per_kwh"]) > Decimal(report["arithmetic_mean_gco2e_per_kwh"])
    for invalid in [vr[:-1],vr[:-1]+[vr[0]],vr[0:1]+[vr[1].replace(";100;",";0;").replace(";200;",";0;")]+vr[2:]]:
        try:
            weighted_review(intensity,vol(invalid),year)
        except ValueError:
            continue
        raise AssertionError("Invalid half-hour volumes accepted")
    print("PASS: hourly coverage, weighted proxy, missing/duplicate/invalid volume rejection; no commercial approval")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--file", type=Path)
    source.add_argument("--fetch", action="store_true")
    source.add_argument("--self-test", action="store_true")
    parser.add_argument("--year", type=int, default=2025)
    weights = parser.add_mutually_exclusive_group()
    weights.add_argument("--volumes",type=Path,help="Local eco2mix CSV (date_heure,consommation,nature)")
    weights.add_argument("--fetch-volumes",action="store_true",help="Fetch public eco2mix data for review proxy only")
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
    if args.volumes or args.fetch_volumes:
        if args.fetch_volumes:
            volume_raw=read_public_csv(VOLUMES_DATASET,args.year,"date_heure,consommation,nature")
        else:
            with args.volumes.open("rb") as file:
                volume_raw=file.read(MAX_BYTES+1)
        if len(volume_raw)>MAX_BYTES:
            raise ValueError("Volume file too large")
        result=weighted_review(raw,volume_raw,args.year)
    else:
        result=check(raw,args.year)
    print(json.dumps(result,ensure_ascii=False))


if __name__ == "__main__":
    main()
