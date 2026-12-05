from typing import List, Dict, Any
from pathlib import Path
import csv
import os
import tempfile
from src.normalizer import MinMaxNormalizer

DATA_FILE = Path(__file__).resolve().parent.parent / "data" / "dataset.csv"
TMP_DATA_FILE = Path(tempfile.gettempdir()) / "sikap_dataset.csv"
FIELDNAMES = ["id", "nim", "nama", "ipk", "penghasilan", "label", "split"]


def _resolve_read_path() -> Path:
    """Prefer temporary uploaded dataset in serverless environments if present."""
    if os.environ.get("VERCEL") and TMP_DATA_FILE.exists():
        return TMP_DATA_FILE
    if not DATA_FILE.exists() and TMP_DATA_FILE.exists():
        return TMP_DATA_FILE
    return DATA_FILE


def load_raw_dataset() -> List[Dict[str, Any]]:
    """Load active dataset samples from data/dataset.csv (or /tmp on Vercel)."""
    target = _resolve_read_path()
    if not target.exists():
        return []
    samples: List[Dict[str, Any]] = []
    with target.open("r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            samples.append({
                "id": int(row["id"]),
                "nim": row["nim"],
                "nama": row["nama"],
                "ipk": float(row["ipk"]),
                "penghasilan": int(row["penghasilan"]),
                "label": int(row["label"]),
                "split": row["split"],
            })
    return samples


def _write_csv(path: Path, samples: List[Dict[str, Any]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDNAMES)
        writer.writeheader()
        for row in samples:
            writer.writerow({key: row[key] for key in FIELDNAMES})


def save_raw_dataset(samples: List[Dict[str, Any]]) -> None:
    """Persist dataset samples to data/dataset.csv, falling back to /tmp on read-only filesystems."""
    if os.environ.get("VERCEL"):
        _write_csv(TMP_DATA_FILE, samples)
        return
    try:
        _write_csv(DATA_FILE, samples)
    except OSError:
        _write_csv(TMP_DATA_FILE, samples)


RAW_DATASET: List[Dict[str, Any]] = load_raw_dataset()


def get_normalized_dataset(normalizer: MinMaxNormalizer) -> List[Dict[str, Any]]:
    results = []
    for row in RAW_DATASET:
        r = dict(row)
        r["ipk_norm"] = round(normalizer.normalize_ipk(r["ipk"]), 4)
        r["penghasilan_norm"] = round(normalizer.normalize_income(r["penghasilan"]), 4)
        results.append(r)
    return results
