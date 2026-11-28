export interface DataPoint {
  id: number;
  nim: string;
  nama: string;
  ipk: number;
  penghasilan: number;
  ipk_norm: number;
  penghasilan_norm: number;
  label: 0 | 1;
  split: 'train' | 'test';
}

export interface EpochStepDetail {
  sample_id: number;
  nim: string;
  nama: string;
  x1: number;
  x2: number;
  target: number;
  linear_output: number;
  prediction: number;
  error: number;
  delta_w1: number;
  delta_w2: number;
  delta_b: number;
  w1_after: number;
  w2_after: number;
  b_after: number;
}

export interface EpochHistory {
  epoch: number;
  w1: number;
  w2: number;
  bias: number;
  train_accuracy: number;
  total_errors: number;
  converged: boolean;
  steps?: EpochStepDetail[];
}

export interface ModelState {
  w1: number;
  w2: number;
  bias: number;
  threshold: number;
  learning_rate: number;
  max_epochs: number;
  train_accuracy: number;
  test_accuracy: number;
  converged: boolean;
  total_epochs: number;
  n_samples: number;
}

export interface TrainConfig {
  learning_rate: number;
  max_epochs: number;
  initial_w1: number;
  initial_w2: number;
  initial_bias: number;
  threshold: number;
}

export interface TrainResult {
  final_w1: number;
  final_w2: number;
  final_bias: number;
  total_epochs: number;
  converged: boolean;
  train_accuracy: number;
  test_accuracy: number;
  history: EpochHistory[];
}

export interface PredictResult {
  nim: string;
  nama: string;
  ipk: number;
  penghasilan: number;
  ipk_norm: number;
  penghasilan_norm: number;
  linear_sum: number;
  prediction: 0 | 1;
  label_text: 'Layak' | 'Tidak Layak';
  confidence_margin: number;
  decision_formula: string;
}
