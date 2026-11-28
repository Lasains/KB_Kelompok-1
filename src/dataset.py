from typing import List, Dict, Any
from pathlib import Path
import csv
from src.normalizer import MinMaxNormalizer

DATA_FILE = Path(__file__).resolve().parent.parent / "data" / "dataset.csv"
FIELDNAMES = ["id", "nim", "nama", "ipk", "penghasilan", "label", "split"]


def load_raw_dataset() -> List[Dict[str, Any]]:
    """Load active dataset samples from data/dataset.csv."""
    if not DATA_FILE.exists():
        return []
    samples: List[Dict[str, Any]] = []
    with DATA_FILE.open("r", encoding="utf-8") as f:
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


def save_raw_dataset(samples: List[Dict[str, Any]]) -> None:
    """Overwrite data/dataset.csv with the provided dataset samples."""
    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    with DATA_FILE.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDNAMES)
        writer.writeheader()
        for row in samples:
            writer.writerow({key: row[key] for key in FIELDNAMES})


RAW_DATASET: List[Dict[str, Any]] = load_raw_dataset()


def get_normalized_dataset(normalizer: MinMaxNormalizer) -> List[Dict[str, Any]]:
    results = []
    for row in RAW_DATASET:
        r = dict(row)
        r["ipk_norm"] = round(normalizer.normalize_ipk(r["ipk"]), 4)
        r["penghasilan_norm"] = round(normalizer.normalize_income(r["penghasilan"]), 4)
        results.append(r)
    return results
