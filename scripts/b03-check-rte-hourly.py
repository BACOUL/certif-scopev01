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
# Additional wall-clock columns in the diagnostic annual volume export.
MAX_VOLUME_BYTES = 4_000_000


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



def dst_2025_sensitivity(intensity_raw, volumes_raw, year):
    """Separate sensitivity only for the documented 2025 ODRÉ anomaly.

    Never impute a measured annual factor. Exclude only the two nonexistent
    Paris wall times at the spring clock change, then require exactly the two
    missing autumn UTC slots. Explore explicitly assumed volume scenarios.
    """
    if year != 2025:
        raise ValueError("DST sensitivity limited to documented 2025 anomaly")
    check(intensity_raw, year)
    intensities = {datetime.fromisoformat(r["date_heure_utc"]).astimezone(timezone.utc):
                   Decimal(r["intensite_emissions_conso"])
                   for r in csv.DictReader(StringIO(intensity_raw.decode("utf-8-sig")), delimiter=";")}
    start, end = expected_window(year)
    expected = {start + timedelta(minutes=30*i)
                for i in range((end-start)//timedelta(minutes=30))}
    spring = {datetime(2025,3,30,1,m,tzinfo=timezone.utc) for m in (0,30)}
    autumn = {datetime(2025,10,26,0,m,tzinfo=timezone.utc) for m in (0,30)}
    paris = ZoneInfo("Europe/Paris")
    measured, excluded = {}, {}
    statuses = set()
    reader = csv.DictReader(StringIO(volumes_raw.decode("utf-8-sig")), delimiter=";")
    if not {"date_heure","date","heure","consommation","nature"}.issubset(reader.fieldnames or []):
        raise ValueError("Missing wall-clock evidence columns")
    for row in reader:
        if not (row["consommation"] or "").strip():
            continue
        t = datetime.fromisoformat(row["date_heure"])
        if t.tzinfo is None:
            raise ValueError("Unzoned timestamp")
        stamp = t.astimezone(timezone.utc)
        power = Decimal(row["consommation"])
        if stamp not in expected or not power.is_finite() or power <= 0:
            raise ValueError("Unexpected timestamp or power")
        nature = row["nature"].strip()
        if nature not in {"Données consolidées","Données définitives"}:
            raise ValueError("Unexpected status")
        statuses.add(nature)
        wall = stamp.astimezone(paris)
        supplied = (row["date"],row["heure"])
        if supplied != (wall.strftime("%Y-%m-%d"),wall.strftime("%H:%M")):
            if (stamp not in spring or supplied != ("2025-03-30",f"02:{stamp.minute:02d}")
                or stamp in excluded):
                raise ValueError("Unexpected wall-clock mismatch")
            excluded[stamp] = power
            continue
        if stamp in measured:
            raise ValueError("Unexpected measured duplicate")
        measured[stamp] = power * Decimal("0.5")
    missing = expected - set(measured)
    if not missing and not excluded:
        return weighted_review(intensity_raw, volumes_raw, year)
    if missing != autumn or set(excluded) != spring or not spring.issubset(measured):
        raise ValueError("Anomaly differs from documented DST pattern")
    # Not a statistical confidence interval: only explore the assumption
    # that each missing half-hour's energy lies within observed annual extrema.
    from itertools import product
    total = sum(measured.values())
    numerator = sum(mwh*intensities[t.replace(minute=0)] for t,mwh in measured.items())
    lo, hi = min(measured.values()), max(measured.values())
    scenarios = []
    for a,b in product((lo,hi),repeat=2):
        missing_volumes = (a,b)
        n = numerator + sum(mwh*intensities[t.replace(minute=0)] for t,mwh in zip(sorted(missing),missing_volumes))
        scenarios.append(n/(total+a+b))
    return {"year":year, "hours":len(intensities), "measured_half_hours":len(measured),
            "expected_half_hours":len(expected), "strict_coverage_passed":False,
            "excluded_nonexistent_wall_times":sorted(t.isoformat() for t in excluded),
            "missing_utc":sorted(t.isoformat() for t in missing),
            "volume_status":sorted(statuses),
            "observed_volume_mwh":str(total),
            "assumed_missing_half_hour_mwh_range":[str(lo),str(hi)],
            "observed_only_proxy_gco2e_per_kwh":str((numerator/total).quantize(Decimal("0.000001"))),
            "scenario_proxy_min_gco2e_per_kwh":str(min(scenarios).quantize(Decimal("0.000001"))),
            "scenario_proxy_max_gco2e_per_kwh":str(max(scenarios).quantize(Decimal("0.000001"))),
            "intensity_sha256":sha256(intensity_raw).hexdigest(),
            "volumes_sha256":sha256(volumes_raw).hexdigest(),
            "annual_factor_computed":False, "commercial_approval":False,
            "note":"Assumption-based sensitivity, not a measured annual factor or confidence interval. Missing volumes are not recovered. Exact denominator, geography, losses and gas coverage still require review."}


def read_public_csv(dataset, year, select):
    start, end = expected_window(year)
    timestamp = select.split(",")[0]
    filters = urlencode({"select":select,
        "where":f"{timestamp} >= '{start:%Y-%m-%dT%H:%M:%SZ}' and {timestamp} < '{end:%Y-%m-%dT%H:%M:%SZ}'",
        "delimiter":";", "use_labels":"false", "timezone":"UTC"})
    limit = MAX_VOLUME_BYTES if dataset == VOLUMES_DATASET else MAX_BYTES
    with urlopen(f"{dataset}?{filters}", timeout=25) as response:
        raw = response.read(limit+1)
    if len(raw)>limit:
        raise ValueError("Public CSV exceeds bounded size limit")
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

    paris = ZoneInfo("Europe/Paris")
    spring = {datetime(2025,3,30,1,m,tzinfo=timezone.utc) for m in (0,30)}
    autumn = {datetime(2025,10,26,0,m,tzinfo=timezone.utc) for m in (0,30)}
    with_wall = ["date_heure;date;heure;consommation;nature\n"]
    for i in range(half_hours):
        stamp = start + timedelta(minutes=30*i)
        if stamp in autumn:
            continue
        wall = stamp.astimezone(paris)
        with_wall.append(f"{stamp.isoformat()};{wall:%Y-%m-%d};{wall:%H:%M};100;Données définitives\n")
        if stamp in spring:
            with_wall.append(f"{stamp.isoformat()};2025-03-30;02:{stamp.minute:02d};100;Données définitives\n")
    dst_raw = "".join(with_wall).encode()
    report = dst_2025_sensitivity(intensity,dst_raw,2025)
    assert report["strict_coverage_passed"] is False
    assert report["measured_half_hours"] == 17518
    assert report["scenario_proxy_min_gco2e_per_kwh"] == report["scenario_proxy_max_gco2e_per_kwh"] == "20.000000"
    assert report["commercial_approval"] is False
    for invalid in [with_wall[:-1],with_wall+[with_wall[1]]]:
        try:
            dst_2025_sensitivity(intensity,"".join(invalid).encode(),2025)
        except ValueError:
            continue
        raise AssertionError("Unexpected anomaly accepted")
    print("PASS: hourly coverage, weighted proxy, missing/duplicate/invalid volume rejection; no commercial approval")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--file", type=Path)
    source.add_argument("--fetch", action="store_true")
    source.add_argument("--self-test", action="store_true")
    parser.add_argument("--year", type=int, default=2025)
    parser.add_argument("--dst-2025-sensitivity",action="store_true",help="Separate conditional scenarios for documented DST anomaly")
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
            volume_raw=read_public_csv(VOLUMES_DATASET,args.year,"date_heure,date,heure,consommation,nature" if args.dst_2025_sensitivity else "date_heure,consommation,nature")
        else:
            with args.volumes.open("rb") as file:
                volume_raw=file.read(MAX_VOLUME_BYTES+1)
        if len(volume_raw)>MAX_VOLUME_BYTES:
            raise ValueError("Volume file too large")
        result=(dst_2025_sensitivity if args.dst_2025_sensitivity else weighted_review)(raw,volume_raw,args.year)
    else:
        result=check(raw,args.year)
    print(json.dumps(result,ensure_ascii=False))


if __name__ == "__main__":
    main()
