import json
from pathlib import Path
from typing import Dict, Any

KNOWLEDGE_FILE = Path(__file__).resolve().parent.parent / "knowledge" / "perceptron_rules.json"


def load_knowledge_config() -> Dict[str, Any]:
    """Load knowledge base rules, normalization bounds, and default hyperparameters."""
    with KNOWLEDGE_FILE.open("r", encoding="utf-8") as f:
        return json.load(f)
