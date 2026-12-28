#!/usr/bin/env python3
"""Compare an official Base Carbone CSV to the archived direct-emission rows.
Read only. No account credentials, network requests, or factor approval.
The CSV version is supplied by the operator, not inferred from its contents.
"""
import argparse
import csv
from decimal import Decimal, InvalidOperation
import hashlib
import io
import json
from pathlib import Path
import re
import unicodedata

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / "docs/refonte/evidence/B03_ADEME_PHYSICAL_20261127.json"
MAX_BYTES = 100_000_000

def norm(s):
    return re.sub(r"[^a-z0-9]+", "", "".join(c for c in unicodedata.normalize("NFKD", str(s).casefold()) if not unicodedata.combining(c)))

FIELDS = ("Identifiant_de_l'élément", "Type_Ligne", "Type_poste",
          "Localisation_géographique", "Unité_français",
          "Total_poste_non_décomposé", "Statut_de_l'élément")
COMPONENTS = ("CO2f", "CH4f", "N2O", "CO2b", "CH4b", "Autres_GES")
META = ("Nom_base_français", "Nom_attribut_français", "Nom_frontière_français",
        "Période_de_validité", "Date_de_modification", "Contributeur",
        "Type_de_l'élément", "Code_de_la_catégorie",
        "Incertitude") + COMPONENTS
def field(row, key):
    value = row.get(norm(key))
    return "" if value is None else str(value).strip()

def number(s):
    n = Decimal(s.replace(",", "."))
    if not n.is_finite() or n < 0:
        raise ValueError("Invalid emission factor")
    return n

def same_metadata(key, a, b):
    # CSV decimal commas and scientific notation can encode the same gas
    # contribution as the API. No tolerance, no rescaling, no blank as zero.
    if key not in COMPONENTS or not a or not b:
        return a == b
    try:
        return number(a) == number(b)
    except (InvalidOperation, ValueError):
        return False

def targets():
    archive = json.loads(ARCHIVE.read_text(encoding="utf-8"))
    rows = {r["key"]: r["row"] for r in archive["references"]}
    for kind, id_, post in (("electricity_2024", "43642", "Combustion à la centrale"),
                             ("fuel_oil_pci", "14085", "Combustion")):
        found = [r["row"] for r in archive["candidates"]
                 if r["row"].get("Identifiant_de_l'élément") == id_
                 and r["row"].get("Type_poste") == post]
        unique = {json.dumps(r, sort_keys=True): r for r in found}
        if len(unique) != 1:
            raise ValueError("Ambiguous archived evidence: " + kind)
        rows[kind] = next(iter(unique.values()))
    return {k: {norm(n): v for n, v in row.items()} for k,row in rows.items()}

def analyze(raw, delimiter=";"):
    if len(raw) > MAX_BYTES:
        raise ValueError("CSV exceeds size limit")
    try:
        decoded = raw.decode("utf-8-sig")
        encoding = "utf-8-sig"
    except UnicodeDecodeError:
        # Official v23.12 legacy CSV export uses Windows-1252.
        decoded = raw.decode("cp1252")
        encoding = "cp1252"
    reader = csv.DictReader(io.StringIO(decoded), delimiter=delimiter)
    headers = [norm(s) for s in reader.fieldnames or []]
    if len(set(headers)) != len(headers) or not set(map(norm,FIELDS)).issubset(headers):
        raise ValueError("Unsupported CSV headers; use the detailed ADEME export (postes)")
    base = targets()
    ids = {field(row,FIELDS[0]) for row in base.values()}
    matches = {k: [] for k in base}
    electricity_2025 = []
    replacement_candidates = []
    row_count = 0
    for original in reader:
        row_count += 1
        if None in original or any(v is None for v in original.values()):
            raise ValueError("Malformed CSV row")
        row = {norm(k):v for k,v in original.items()}
        id_ = field(row,FIELDS[0])
        if norm(field(row,"Type_Ligne")) != "poste":
            continue
        if id_ in ids:
            for k, old in base.items():
                if id_ == field(old,FIELDS[0]) and norm(field(row,"Type_poste")) == norm(field(old,"Type_poste")):
                    matches[k].append(row)
        if id_ in {"48823", "48825"} and norm(field(row,"Type_poste")) == "combustion":
            replacement_candidates.append({n:field(row,n) for n in FIELDS+META+("Source",)})
        if (norm(field(row,"Type_poste")) == "combustionalacentrale"
            and norm(field(row,"Localisation_géographique")) == "francecontinentale"
            and norm(field(row,"Unité_français")) == "kgco2ekwh"
            and "2025" in field(row,"Nom_attribut_français")
            and "mixmoyen" in norm(field(row,"Nom_attribut_français"))
            and norm(field(row,"Nom_base_français")) == "electricite"):
            electricity_2025.append({n:field(row,n) for n in FIELDS+META})
    result = []
    for k,old in base.items():
        candidates = matches[k]
        entry = {"source":k,"archived_id":field(old,FIELDS[0]),
                 "archived_value":field(old,"Total_poste_non_décomposé"),
                 "matches":len(candidates)}
        if len(candidates) != 1:
            entry["status"] = "MISSING" if not candidates else "AMBIGUOUS"
        else:
            row = candidates[0]
            entry["current"] = {n:field(row,n) for n in FIELDS+META}
            changed = [n for n in FIELDS+META if n != "Total_poste_non_décomposé"
                       and not same_metadata(n, field(old,n), field(row,n))]
            value = number(field(row,"Total_poste_non_décomposé"))
            entry["value_changed"] = value != number(entry["archived_value"])
            entry["metadata_changed"] = changed
            entry["status"] = "REVIEW_CHANGE" if changed or entry["value_changed"] else "EXACT_MATCH"
        result.append(entry)
    return {"csv_sha256":hashlib.sha256(raw).hexdigest(),"encoding":encoding,"row_count":row_count,
            "official_origin_verified":False,"commercial_approval":False,
            "rows":result,"electricity_2025_candidates":electricity_2025,"road_fuel_replacement_candidates":replacement_candidates,
            "notes":"Exact matches compare data only; validate year, PRG, gas coverage, licence and applicability separately."}

def self_test():
    base = targets()
    def fixture(rows):
        out = io.StringIO()
        headers = list(dict.fromkeys(FIELDS+META))
        writer = csv.DictWriter(out,fieldnames=headers,delimiter=";")
        writer.writeheader()
        for row in rows:
            writer.writerow({k:field(row,k) for k in headers})
        return out.getvalue().encode()
    rows = list(base.values())
    report = analyze(fixture(rows))
    assert len(report["rows"]) == 7
    assert all(r["status"] == "EXACT_MATCH" for r in report["rows"])
    assert report["commercial_approval"] is False
    legacy = fixture(rows).decode("utf-8").encode("cp1252")
    assert analyze(legacy)["encoding"] == "cp1252"
    assert all(r["status"] == "EXACT_MATCH" for r in analyze(legacy)["rows"])
    formatted = [dict(r) for r in rows]
    diesel = formatted[list(base).index("diesel_b7")]
    diesel.update({"co2f": "2,47", "ch4f": "9,21E-04"})
    assert all(r["status"] == "EXACT_MATCH" for r in analyze(fixture(formatted))["rows"])
    for changed_gas in ["9,21001E-04", "0", "", "NaN", "unknown"]:
        diesel["ch4f"] = changed_gas
        result = analyze(fixture(formatted))["rows"][list(base).index("diesel_b7")]
        assert result["status"] == "REVIEW_CHANGE" and result["metadata_changed"] == ["CH4f"]
    assert not same_metadata("CO2b", "", "0")
    assert not same_metadata("Période_de_validité", "2017", "2017.0")
    archived = dict(rows[0], **{norm("Statut_de_l'élément"):"Archivé"})
    assert analyze(fixture([archived]+rows[1:]))["rows"][0]["status"] == "REVIEW_CHANGE"
    candidate = dict(rows[0], **{norm(FIELDS[0]):"48823",norm("Type_poste"):"Combustion",norm("Localisation_géographique"):"Europe"})
    assert len(analyze(fixture(rows+[candidate]))["road_fuel_replacement_candidates"]) == 1
    assert analyze(fixture(rows[:-1]))["rows"][-1]["status"] == "MISSING"
    assert analyze(fixture(rows+[rows[0]]))["rows"][0]["status"] == "AMBIGUOUS"
    changed = dict(rows[0], **{norm("Total_poste_non_décomposé"):"0,0519"})
    assert analyze(fixture([changed]+rows[1:]))["rows"][0]["value_changed"]
    total = dict(rows[0], **{norm("Type_Ligne"):"Elément"})
    assert analyze(fixture([total]+rows[1:]))["rows"][0]["status"] == "MISSING"
    wrong_geo = dict(rows[0], **{norm("Localisation_géographique"):"Corse"})
    assert analyze(fixture([wrong_geo]+rows[1:]))["rows"][0]["status"] == "REVIEW_CHANGE"
    print("PASS ADEME export comparison: seven historical rows, changed values, missing/duplicate rows, lifecycle total exclusion and geography; no approval.")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--file",type=Path)
    source.add_argument("--self-test",action="store_true")
    parser.add_argument("--delimiter",choices=[";",","],default=";")
    parser.add_argument("--version",default="unspecified")
    args = parser.parse_args()
    if args.self_test:
        self_test()
        return
    with args.file.open("rb") as f:
        raw = f.read(MAX_BYTES+1)
    report = analyze(raw,args.delimiter)
    report["operator_declared_version"] = args.version
    print(json.dumps(report,ensure_ascii=False,indent=2))

if __name__ == "__main__":
    main()
