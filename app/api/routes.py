from fastapi import APIRouter, HTTPException, UploadFile, File
from typing import List, Dict, Any
import csv
import io

from src.normalizer import MinMaxNormalizer
from src.dataset import RAW_DATASET, get_normalized_dataset, save_raw_dataset
from src.perceptron import SingleLayerPerceptron
from src.knowledge import load_knowledge_config
from app.schemas.perceptron_schema import (
    DataPoint, TrainRequest, TrainResponse,
    PredictRequest, PredictResponse, SettingsPayload
)

router = APIRouter()

# Load knowledge base configuration (normalization bounds, hyperparameters, label rules)
kb_config = load_knowledge_config()
norm_cfg = kb_config["normalization"]["features"]
hp_cfg = kb_config["model"]["default_hyperparameters"]
label_cfg = kb_config["eligibility_rules"]["labels"]
split_cfg = kb_config.get("dataset_split", {"train_ratio": 0.8, "test_ratio": 0.2})

# Global Singleton state for active model and normalizer
normalizer = MinMaxNormalizer(
    ipk_min=norm_cfg["ipk"]["min"],
    ipk_max=norm_cfg["ipk"]["max"],
    inc_min=norm_cfg["penghasilan"]["min"],
    inc_max=norm_cfg["penghasilan"]["max"],
)
model = SingleLayerPerceptron(
    learning_rate=hp_cfg["learning_rate"],
    max_epochs=hp_cfg["max_epochs"],
    initial_w1=hp_cfg["initial_w1"],
    initial_w2=hp_cfg["initial_w2"],
    initial_bias=hp_cfg["initial_bias"],
    threshold=hp_cfg["threshold"],
)

# Pre-train with default dataset on startup
dataset_cache = get_normalized_dataset(normalizer)
train_split = [d for d in dataset_cache if d["split"] == "train"]
test_split = [d for d in dataset_cache if d["split"] == "test"]
latest_training_result: Dict[str, Any] = model.train(train_split, test_split)

@router.get("/dataset", response_model=List[DataPoint])
def get_dataset():
    """Retrieve full 50 simulated scholarship samples with normalized features."""
    return get_normalized_dataset(normalizer)

@router.get("/model-state")
def get_model_state():
    """Get active perceptron model weights, bias, and performance metrics."""
    return {
        "w1": round(model.w1, 6),
        "w2": round(model.w2, 6),
        "bias": round(model.bias, 6),
        "threshold": model.threshold,
        "learning_rate": model.learning_rate,
        "max_epochs": model.max_epochs,
        "train_accuracy": latest_training_result.get("train_accuracy", 100.0),
        "test_accuracy": latest_training_result.get("test_accuracy", 100.0),
        "converged": latest_training_result.get("converged", True),
        "total_epochs": latest_training_result.get("total_epochs", 1),
        "n_samples": len(get_normalized_dataset(normalizer))
    }

@router.post("/train", response_model=TrainResponse)
def train_model(config: TrainRequest):
    """Train Single-Layer Perceptron from scratch with custom hyperparameters."""
    global model, latest_training_result
    model = SingleLayerPerceptron(
        learning_rate=config.learning_rate,
        max_epochs=config.max_epochs,
        initial_w1=config.initial_w1,
        initial_w2=config.initial_w2,
        initial_bias=config.initial_bias,
        threshold=config.threshold
    )
    current_data = get_normalized_dataset(normalizer)
    train_data = [d for d in current_data if d["split"] == "train"]
    test_data = [d for d in current_data if d["split"] == "test"]

    latest_training_result = model.train(train_data, test_data)
    return latest_training_result

@router.post("/predict", response_model=PredictResponse)
def predict_eligibility(req: PredictRequest):
    """Predict scholarship eligibility for single candidate."""
    ipk_norm = normalizer.normalize_ipk(req.ipk)
    inc_norm = normalizer.normalize_income(req.penghasilan)

    pred, z = model.predict(ipk_norm, inc_norm)
    label_text = "Layak" if pred == 1 else "Tidak Layak"
    confidence_margin = abs(z)

    # Decision hyperplane formula representation
    formula = f"z = ({model.w1:.4f} * {ipk_norm:.4f}) + ({model.w2:.4f} * {inc_norm:.4f}) + ({model.bias:.4f}) = {z:.4f}"

    return {
        "nim": req.nim or "250210500000",
        "nama": req.nama or "Calon Mahasiswa",
        "ipk": req.ipk,
        "penghasilan": req.penghasilan,
        "ipk_norm": round(ipk_norm, 4),
        "penghasilan_norm": round(inc_norm, 4),
        "linear_sum": round(z, 6),
        "prediction": pred,
        "label_text": label_text,
        "confidence_margin": round(confidence_margin, 6),
        "decision_formula": formula
    }

@router.get("/training-history")
def get_training_history():
    """Get full per-epoch calculation breakdown for export / table display."""
    return latest_training_result

@router.post("/upload-csv")
async def upload_csv_dataset(file: UploadFile = File(...)):
    """Parse, split 80:20, persist to data/dataset.csv, and retrain on the uploaded CSV."""
    global RAW_DATASET, dataset_cache, model, latest_training_result
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Hanya berkas CSV yang diizinkan.")
    
    content = await file.read()
    try:
        decoded = content.decode("utf-8")
        rows = list(csv.DictReader(io.StringIO(decoded)))
        total_rows = len(rows)
        if total_rows < 10:
            raise HTTPException(status_code=400, detail="Minimal 10 data sampel diperlukan.")

        train_ratio = float(split_cfg.get("train_ratio", 0.8))
        train_count = max(1, min(total_rows - 1, round(total_rows * train_ratio)))

        new_samples = []
        for idx, row in enumerate(rows, start=1):
            ipk = float(row.get("ipk") or row.get("IPK") or 3.0)
            inc_raw = row.get("penghasilan") or row.get("Penghasilan") or row.get("Pendapatan_Orang_Tua") or 2000000
            inc = int(float(inc_raw))

            raw_label = row.get("label") or row.get("Label") or row.get("Status_Kelayakan")
            if raw_label is not None and str(raw_label).strip() != "":
                label_str = str(raw_label).strip().lower()
                if label_str in ("1", "layak", "true", "ya"):
                    label = 1
                elif label_str in ("0", "tidak layak", "false", "tidak"):
                    label = 0
                else:
                    label = int(float(label_str))
            else:
                label = 1 if (ipk >= 3.0 and inc <= 3000000) else 0

            raw_split = (row.get("split") or "").strip().lower()
            split = raw_split if raw_split in ("train", "test") else ("train" if idx <= train_count else "test")
            nim = row.get("nim") or row.get("NIM") or f"250210502{idx:03d}"
            nama = row.get("nama") or row.get("Nama") or f"Mahasiswa {idx}"
            new_samples.append({
                "id": idx,
                "nim": nim,
                "nama": nama,
                "ipk": ipk,
                "penghasilan": inc,
                "label": label,
                "split": split
            })

        save_raw_dataset(new_samples)
        RAW_DATASET.clear()
        RAW_DATASET.extend(new_samples)
        dataset_cache = get_normalized_dataset(normalizer)
        train_data = [d for d in dataset_cache if d["split"] == "train"]
        test_data = [d for d in dataset_cache if d["split"] == "test"]
        model = SingleLayerPerceptron(
            learning_rate=model.learning_rate,
            max_epochs=model.max_epochs,
            initial_w1=hp_cfg["initial_w1"],
            initial_w2=hp_cfg["initial_w2"],
            initial_bias=hp_cfg["initial_bias"],
            threshold=model.threshold,
        )
        latest_training_result = model.train(train_data, test_data)

        actual_train = len(train_data)
        actual_test = len(test_data)
        return {
            "status": "success",
            "total_records": total_rows,
            "train_records": actual_train,
            "test_records": actual_test,
            "message": f"Dataset berhasil disimpan permanen ({actual_train} latih, {actual_test} uji)."
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Gagal memproses berkas CSV: {str(e)}")
