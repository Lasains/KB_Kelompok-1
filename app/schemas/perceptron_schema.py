from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class DataPoint(BaseModel):
    id: int
    nim: str
    nama: str
    ipk: float
    penghasilan: int
    ipk_norm: float
    penghasilan_norm: float
    label: int
    split: str

class TrainRequest(BaseModel):
    learning_rate: float = Field(default=0.1, gt=0.0, le=1.0)
    max_epochs: int = Field(default=50, ge=1, le=500)
    initial_w1: float = Field(default=0.0)
    initial_w2: float = Field(default=0.0)
    initial_bias: float = Field(default=0.0)
    threshold: float = Field(default=0.0)

class EpochStepDetail(BaseModel):
    sample_id: int
    nim: str
    nama: str
    x1: float
    x2: float
    target: int
    linear_output: float
    prediction: int
    error: int
    delta_w1: float
    delta_w2: float
    delta_b: float
    w1_after: float
    w2_after: float
    b_after: float

class EpochHistory(BaseModel):
    epoch: int
    w1: float
    w2: float
    bias: float
    train_accuracy: float
    total_errors: int
    converged: bool
    steps: Optional[List[EpochStepDetail]] = None

class TrainResponse(BaseModel):
    final_w1: float
    final_w2: float
    final_bias: float
    total_epochs: int
    converged: bool
    train_accuracy: float
    test_accuracy: float
    history: List[EpochHistory]

class PredictRequest(BaseModel):
    ipk: float = Field(..., ge=1.0, le=4.0)
    penghasilan: int = Field(..., ge=0)
    nama: Optional[str] = "Calon Mahasiswa"
    nim: Optional[str] = "250210500000"

class PredictResponse(BaseModel):
    nim: str
    nama: str
    ipk: float
    penghasilan: int
    ipk_norm: float
    penghasilan_norm: float
    linear_sum: float
    prediction: int
    label_text: str
    confidence_margin: float
    decision_formula: str

class SettingsPayload(BaseModel):
    learning_rate: float = 0.1
    max_epochs: int = 50
    initial_w1: float = 0.0
    initial_w2: float = 0.0
    initial_bias: float = 0.0
    threshold: float = 0.0
    ipk_min: float = 1.0
    ipk_max: float = 4.0
    inc_min: float = 500000.0
    inc_max: float = 10000000.0
