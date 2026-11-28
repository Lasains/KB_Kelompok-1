from typing import List, Dict, Any, Tuple
import math

class SingleLayerPerceptron:
    """
    Pure Python Single-Layer Perceptron (Rosenblatt 1958) from scratch.
    Equation:
      z = w1 * x1 + w2 * x2 + b
      y_pred = 1 if z >= threshold else 0
    Perceptron Learning Rule:
      error = y_target - y_pred
      w_i_new = w_i_old + alpha * error * x_i
      b_new = b_old + alpha * error
    """
    def __init__(
        self,
        learning_rate: float = 0.1,
        max_epochs: int = 50,
        initial_w1: float = 0.0,
        initial_w2: float = 0.0,
        initial_bias: float = 0.0,
        threshold: float = 0.0
    ):
        self.learning_rate = float(learning_rate)
        self.max_epochs = int(max_epochs)
        self.w1 = float(initial_w1)
        self.w2 = float(initial_w2)
        self.bias = float(initial_bias)
        self.threshold = float(threshold)
        self.history: List[Dict[str, Any]] = []

    def activate(self, z: float) -> int:
        return 1 if z >= self.threshold else 0

    def compute_linear(self, x1: float, x2: float, w1: float = None, w2: float = None, b: float = None) -> float:
        _w1 = self.w1 if w1 is None else w1
        _w2 = self.w2 if w2 is None else w2
        _b = self.bias if b is None else b
        return (_w1 * x1) + (_w2 * x2) + _b

    def predict(self, x1: float, x2: float) -> Tuple[int, float]:
        z = self.compute_linear(x1, x2)
        pred = self.activate(z)
        return pred, z

    def train(self, train_data: List[Dict[str, Any]], test_data: List[Dict[str, Any]]) -> Dict[str, Any]:
        self.history = []
        converged = False

        # Epoch 0: Record initial state before updates
        epoch0_train_acc, epoch0_train_errs = self._evaluate(train_data)
        self.history.append({
            "epoch": 0,
            "w1": round(self.w1, 6),
            "w2": round(self.w2, 6),
            "bias": round(self.bias, 6),
            "train_accuracy": round(epoch0_train_acc, 4),
            "total_errors": epoch0_train_errs,
            "converged": epoch0_train_errs == 0,
            "steps": []
        })

        if epoch0_train_errs == 0:
            converged = True

        for ep in range(1, self.max_epochs + 1):
            if converged:
                break

            epoch_steps: List[Dict[str, Any]] = []
            epoch_error_count = 0

            for sample in train_data:
                x1 = sample["ipk_norm"]
                x2 = sample["penghasilan_norm"]
                target = int(sample["label"])

                # Forward pass
                z = self.compute_linear(x1, x2)
                pred = self.activate(z)
                error = target - pred

                # Gradients / weight updates
                delta_w1 = self.learning_rate * error * x1
                delta_w2 = self.learning_rate * error * x2
                delta_b = self.learning_rate * error

                # Update weights
                w1_before = self.w1
                w2_before = self.w2
                b_before = self.bias

                self.w1 += delta_w1
                self.w2 += delta_w2
                self.bias += delta_b

                if error != 0:
                    epoch_error_count += 1

                epoch_steps.append({
                    "sample_id": sample["id"],
                    "nim": sample.get("nim", ""),
                    "nama": sample.get("nama", ""),
                    "x1": round(x1, 4),
                    "x2": round(x2, 4),
                    "target": target,
                    "linear_output": round(z, 6),
                    "prediction": pred,
                    "error": error,
                    "delta_w1": round(delta_w1, 6),
                    "delta_w2": round(delta_w2, 6),
                    "delta_b": round(delta_b, 6),
                    "w1_after": round(self.w1, 6),
                    "w2_after": round(self.w2, 6),
                    "b_after": round(self.bias, 6)
                })

            train_acc, actual_errors = self._evaluate(train_data)
            is_conv = (actual_errors == 0)

            self.history.append({
                "epoch": ep,
                "w1": round(self.w1, 6),
                "w2": round(self.w2, 6),
                "bias": round(self.bias, 6),
                "train_accuracy": round(train_acc, 4),
                "total_errors": actual_errors,
                "converged": is_conv,
                "steps": epoch_steps
            })

            if is_conv:
                converged = True
                break

        final_train_acc, _ = self._evaluate(train_data)
        final_test_acc, _ = self._evaluate(test_data)

        return {
            "final_w1": round(self.w1, 6),
            "final_w2": round(self.w2, 6),
            "final_bias": round(self.bias, 6),
            "total_epochs": len(self.history) - 1,
            "converged": converged,
            "train_accuracy": round(final_train_acc, 4),
            "test_accuracy": round(final_test_acc, 4),
            "history": self.history
        }

    def _evaluate(self, data: List[Dict[str, Any]]) -> Tuple[float, int]:
        if not data:
            return 0.0, 0
        correct = 0
        for sample in data:
            x1 = sample["ipk_norm"]
            x2 = sample["penghasilan_norm"]
            target = int(sample["label"])
            pred, _ = self.predict(x1, x2)
            if pred == target:
                correct += 1
        acc = (correct / len(data)) * 100.0
        errors = len(data) - correct
        return acc, errors
