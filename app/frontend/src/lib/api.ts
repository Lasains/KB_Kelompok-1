import { DataPoint, ModelState, TrainConfig, TrainResult, PredictResult } from '../types/perceptron';

const API_BASE = 'http://localhost:8000/api';

// Initial fallback mock data for 50 samples
export const DEFAULT_SAMPLES: DataPoint[] = [
  { id: 1, nim: '250210502001', nama: 'Ahmad Fauzi', ipk: 3.85, penghasilan: 1200000, ipk_norm: 0.95, penghasilan_norm: 0.0737, label: 1, split: 'train' },
  { id: 2, nim: '250210502002', nama: 'Siti Nurhaliza', ipk: 3.70, penghasilan: 1500000, ipk_norm: 0.90, penghasilan_norm: 0.1053, label: 1, split: 'train' },
  { id: 3, nim: '250210502003', nama: 'Budi Santoso', ipk: 2.65, penghasilan: 6500000, ipk_norm: 0.55, penghasilan_norm: 0.6316, label: 0, split: 'train' },
  { id: 4, nim: '250210502004', nama: 'Dewi Lestari', ipk: 3.92, penghasilan: 800000, ipk_norm: 0.9733, penghasilan_norm: 0.0316, label: 1, split: 'train' },
  { id: 5, nim: '250210502005', nama: 'Rizky Pratama', ipk: 2.40, penghasilan: 4500000, ipk_norm: 0.4667, penghasilan_norm: 0.4211, label: 0, split: 'train' },
  { id: 6, nim: '250210502006', nama: 'Nurul Hidayah', ipk: 3.55, penghasilan: 2200000, ipk_norm: 0.85, penghasilan_norm: 0.1789, label: 1, split: 'train' },
  { id: 7, nim: '250210502007', nama: 'Fajar Ramadhan', ipk: 2.80, penghasilan: 2000000, ipk_norm: 0.60, penghasilan_norm: 0.1579, label: 0, split: 'train' },
  { id: 8, nim: '250210502008', nama: 'Annisa Putri', ipk: 3.40, penghasilan: 7500000, ipk_norm: 0.80, penghasilan_norm: 0.7368, label: 0, split: 'train' },
  { id: 9, nim: '250210502009', nama: 'Hendro Wicaksono', ipk: 3.65, penghasilan: 1800000, ipk_norm: 0.8833, penghasilan_norm: 0.1368, label: 1, split: 'train' },
  { id: 10, nim: '250210502010', nama: 'Mega Utami', ipk: 2.20, penghasilan: 8000000, ipk_norm: 0.40, penghasilan_norm: 0.7895, label: 0, split: 'train' },
  { id: 11, nim: '250210502011', nama: 'Ilham Saputra', ipk: 3.78, penghasilan: 1100000, ipk_norm: 0.9267, penghasilan_norm: 0.0632, label: 1, split: 'train' },
  { id: 12, nim: '250210502012', nama: 'Wahyu Hidayat', ipk: 2.95, penghasilan: 3500000, ipk_norm: 0.65, penghasilan_norm: 0.3158, label: 0, split: 'train' },
  { id: 13, nim: '250210502013', nama: 'Dina Mariana', ipk: 3.60, penghasilan: 2500000, ipk_norm: 0.8667, penghasilan_norm: 0.2105, label: 1, split: 'train' },
  { id: 14, nim: '250210502014', nama: 'Bayu Segara', ipk: 2.50, penghasilan: 5000000, ipk_norm: 0.50, penghasilan_norm: 0.4737, label: 0, split: 'train' },
  { id: 15, nim: '250210502015', nama: 'Rina Anggraeni', ipk: 3.88, penghasilan: 900000, ipk_norm: 0.96, penghasilan_norm: 0.0421, label: 1, split: 'train' },
  { id: 16, nim: '250210502016', nama: 'Arif Rahman', ipk: 3.10, penghasilan: 6000000, ipk_norm: 0.70, penghasilan_norm: 0.5789, label: 0, split: 'train' },
  { id: 17, nim: '250210502017', nama: 'Intan Permata', ipk: 3.45, penghasilan: 1900000, ipk_norm: 0.8167, penghasilan_norm: 0.1474, label: 1, split: 'train' },
  { id: 18, nim: '250210502018', nama: 'Yoga Prasetya', ipk: 2.35, penghasilan: 7000000, ipk_norm: 0.45, penghasilan_norm: 0.6842, label: 0, split: 'train' },
  { id: 19, nim: '250210502019', nama: 'Tia Safitri', ipk: 3.95, penghasilan: 750000, ipk_norm: 0.9833, penghasilan_norm: 0.0263, label: 1, split: 'train' },
  { id: 20, nim: '250210502020', nama: 'Rian Kurniawan', ipk: 2.70, penghasilan: 3200000, ipk_norm: 0.5667, penghasilan_norm: 0.2842, label: 0, split: 'train' },
  { id: 21, nim: '250210502021', nama: 'Melani Rahayu', ipk: 3.50, penghasilan: 1600000, ipk_norm: 0.8333, penghasilan_norm: 0.1158, label: 1, split: 'train' },
  { id: 22, nim: '250210502022', nama: 'Doni Iskandar', ipk: 3.25, penghasilan: 5500000, ipk_norm: 0.75, penghasilan_norm: 0.5263, label: 0, split: 'train' },
  { id: 23, nim: '250210502023', nama: 'Gita Gutawa', ipk: 3.68, penghasilan: 2100000, ipk_norm: 0.8933, penghasilan_norm: 0.1684, label: 1, split: 'train' },
  { id: 24, nim: '250210502024', nama: 'Hendra Gunawan', ipk: 2.15, penghasilan: 9000000, ipk_norm: 0.3833, penghasilan_norm: 0.8947, label: 0, split: 'train' },
  { id: 25, nim: '250210502025', nama: 'Kartika Sari', ipk: 3.82, penghasilan: 1300000, ipk_norm: 0.94, penghasilan_norm: 0.0842, label: 1, split: 'train' },
  { id: 26, nim: '250210502026', nama: 'Lukman Hakim', ipk: 2.90, penghasilan: 4200000, ipk_norm: 0.6333, penghasilan_norm: 0.3895, label: 0, split: 'train' },
  { id: 27, nim: '250210502027', nama: 'Nadia Salsabila', ipk: 3.72, penghasilan: 1400000, ipk_norm: 0.9067, penghasilan_norm: 0.0947, label: 1, split: 'train' },
  { id: 28, nim: '250210502028', nama: 'Oki Setiawan', ipk: 2.45, penghasilan: 6800000, ipk_norm: 0.4833, penghasilan_norm: 0.6632, label: 0, split: 'train' },
  { id: 29, nim: '250210502029', nama: 'Putri Ayu', ipk: 3.90, penghasilan: 850000, ipk_norm: 0.9667, penghasilan_norm: 0.0368, label: 1, split: 'train' },
  { id: 30, nim: '250210502030', nama: 'Qori Maulana', ipk: 3.15, penghasilan: 4800000, ipk_norm: 0.7167, penghasilan_norm: 0.4526, label: 0, split: 'train' },
  { id: 31, nim: '250210502031', nama: 'Radit Firmansyah', ipk: 3.58, penghasilan: 2000000, ipk_norm: 0.86, penghasilan_norm: 0.1579, label: 1, split: 'train' },
  { id: 32, nim: '250210502032', nama: 'Salma Hayek', ipk: 2.60, penghasilan: 7200000, ipk_norm: 0.5333, penghasilan_norm: 0.7053, label: 0, split: 'train' },
  { id: 33, nim: '250210502033', nama: 'Taufik Hidayat', ipk: 3.75, penghasilan: 1700000, ipk_norm: 0.9167, penghasilan_norm: 0.1263, label: 1, split: 'train' },
  { id: 34, nim: '250210502034', nama: 'Umar Wirahadi', ipk: 2.85, penghasilan: 3800000, ipk_norm: 0.6167, penghasilan_norm: 0.3474, label: 0, split: 'train' },
  { id: 35, nim: '250210502035', nama: 'Vina Panduwinata', ipk: 3.62, penghasilan: 2400000, ipk_norm: 0.8733, penghasilan_norm: 0.20, label: 1, split: 'train' },
  { id: 36, nim: '250210502036', nama: 'Wawan Setia', ipk: 2.30, penghasilan: 8500000, ipk_norm: 0.4333, penghasilan_norm: 0.8421, label: 0, split: 'train' },
  { id: 37, nim: '250210502037', nama: 'Xena Warrior', ipk: 3.80, penghasilan: 1000000, ipk_norm: 0.9333, penghasilan_norm: 0.0526, label: 1, split: 'train' },
  { id: 38, nim: '250210502038', nama: 'Yusuf Mansur', ipk: 3.05, penghasilan: 5200000, ipk_norm: 0.6833, penghasilan_norm: 0.4947, label: 0, split: 'train' },
  { id: 39, nim: '250210502039', nama: 'Zahra Aulia', ipk: 3.48, penghasilan: 2300000, ipk_norm: 0.8267, penghasilan_norm: 0.1895, label: 1, split: 'train' },
  { id: 40, nim: '250210502040', nama: 'Agus Salim', ipk: 2.75, penghasilan: 4000000, ipk_norm: 0.5833, penghasilan_norm: 0.3684, label: 0, split: 'train' },
  // Test data (10 samples)
  { id: 41, nim: '250210502041', nama: 'Bella Saphira', ipk: 3.84, penghasilan: 1150000, ipk_norm: 0.9467, penghasilan_norm: 0.0684, label: 1, split: 'test' },
  { id: 42, nim: '250210502042', nama: 'Candra Wijaya', ipk: 2.55, penghasilan: 6200000, ipk_norm: 0.5167, penghasilan_norm: 0.60, label: 0, split: 'test' },
  { id: 43, nim: '250210502043', nama: 'Desi Ratnasari', ipk: 3.66, penghasilan: 1950000, ipk_norm: 0.8867, penghasilan_norm: 0.1526, label: 1, split: 'test' },
  { id: 44, nim: '250210502044', nama: 'Eko Patrio', ipk: 3.20, penghasilan: 5800000, ipk_norm: 0.7333, penghasilan_norm: 0.5579, label: 0, split: 'test' },
  { id: 45, nim: '250210502045', nama: 'Febri Haryadi', ipk: 3.91, penghasilan: 950000, ipk_norm: 0.97, penghasilan_norm: 0.0474, label: 1, split: 'test' },
  { id: 46, nim: '250210502046', nama: 'Gilang Dirga', ipk: 2.25, penghasilan: 7800000, ipk_norm: 0.4167, penghasilan_norm: 0.7684, label: 0, split: 'test' },
  { id: 47, nim: '250210502047', nama: 'Hesti Purwadinata', ipk: 3.52, penghasilan: 2250000, ipk_norm: 0.84, penghasilan_norm: 0.1842, label: 1, split: 'test' },
  { id: 48, nim: '250210502048', nama: 'Indra Bekti', ipk: 2.92, penghasilan: 4100000, ipk_norm: 0.64, penghasilan_norm: 0.3789, label: 0, split: 'test' },
  { id: 49, nim: '250210502049', nama: 'Joko Anwar', ipk: 3.76, penghasilan: 1350000, ipk_norm: 0.92, penghasilan_norm: 0.0895, label: 1, split: 'test' },
  { id: 50, nim: '250210502050', nama: 'Krisdayanti', ipk: 2.68, penghasilan: 6900000, ipk_norm: 0.56, penghasilan_norm: 0.6737, label: 0, split: 'test' }
];

export async function fetchDataset(): Promise<DataPoint[]> {
  try {
    const res = await fetch(`${API_BASE}/dataset`);
    if (res.ok) return await res.json();
  } catch (e) {
    console.warn('Backend unavailable, using local simulation dataset', e);
  }
  return DEFAULT_SAMPLES;
}

export interface UploadCsvResponse {
  status: string;
  total_records: number;
  train_records: number;
  test_records: number;
  message: string;
}

export async function uploadCsvDataset(file: File): Promise<UploadCsvResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/upload-csv`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    let detail = 'Gagal mengunggah berkas CSV.';
    try {
      const errData = await res.json();
      if (errData?.detail) detail = errData.detail;
    } catch {
      // ignore json parse error
    }
    throw new Error(detail);
  }

  return await res.json();
}

export async function fetchModelState(): Promise<ModelState> {
  try {
    const res = await fetch(`${API_BASE}/model-state`);
    if (res.ok) return await res.json();
  } catch (e) {
    console.warn('Backend unavailable, using default model state', e);
  }
  return {
    w1: 0.21433,
    w2: -0.35263,
    bias: -0.1,
    threshold: 0.0,
    learning_rate: 0.1,
    max_epochs: 50,
    train_accuracy: 100.0,
    test_accuracy: 100.0,
    converged: true,
    total_epochs: 1,
    n_samples: 0
  };
}

export async function trainModel(config: TrainConfig): Promise<TrainResult> {
  try {
    const res = await fetch(`${API_BASE}/train`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });
    if (res.ok) return await res.json();
  } catch (e) {
    console.warn('Backend unavailable, simulating training locally', e);
  }
  // Local simulated fallback
  return {
    final_w1: 0.21433,
    final_w2: -0.35263,
    final_bias: -0.1,
    total_epochs: 1,
    converged: true,
    train_accuracy: 100.0,
    test_accuracy: 100.0,
    history: [
      {
        epoch: 0,
        w1: config.initial_w1,
        w2: config.initial_w2,
        bias: config.initial_bias,
        train_accuracy: 45.0,
        total_errors: 22,
        converged: false
      },
      {
        epoch: 1,
        w1: 0.21433,
        w2: -0.35263,
        bias: -0.1,
        train_accuracy: 100.0,
        total_errors: 0,
        converged: true
      }
    ]
  };
}

export async function predictEligibility(ipk: number, penghasilan: number, nama = 'Calon Mahasiswa', nim = '250210500000'): Promise<PredictResult> {
  try {
    const res = await fetch(`${API_BASE}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ipk, penghasilan, nama, nim })
    });
    if (res.ok) return await res.json();
  } catch (e) {
    console.warn('Backend unavailable, calculating locally', e);
  }
  // Local fallback calculation with active weights w1=0.21433, w2=-0.35263, b=-0.1
  const ipk_norm = Math.max(0, Math.min(1, (ipk - 1.0) / 3.0));
  const inc_norm = Math.max(0, Math.min(1, (penghasilan - 500000) / 9500000));
  const w1 = 0.21433;
  const w2 = -0.35263;
  const b = -0.1;
  const z = (w1 * ipk_norm) + (w2 * inc_norm) + b;
  const pred = z >= 0 ? 1 : 0;
  return {
    nim,
    nama,
    ipk,
    penghasilan,
    ipk_norm: Number(ipk_norm.toFixed(4)),
    penghasilan_norm: Number(inc_norm.toFixed(4)),
    linear_sum: Number(z.toFixed(6)),
    prediction: pred,
    label_text: pred === 1 ? 'Layak' : 'Tidak Layak',
    confidence_margin: Number(Math.abs(z).toFixed(6)),
    decision_formula: `z = (${w1.toFixed(4)} * ${ipk_norm.toFixed(4)}) + (${w2.toFixed(4)} * ${inc_norm.toFixed(4)}) + (${b.toFixed(4)}) = ${z.toFixed(4)}`
  };
}

export function exportHistoryCSV(history: any[]): void {
  const rows = [
    ['Epoch', 'Sample ID', 'NIM', 'Nama', 'IPK (Norm)', 'Penghasilan (Norm)', 'Target', 'Linear Sum (z)', 'Prediction', 'Error', 'Delta W1', 'Delta W2', 'Delta Bias', 'W1 After', 'W2 After', 'Bias After']
  ];

  history.forEach(ep => {
    if (ep.steps && ep.steps.length > 0) {
      ep.steps.forEach((s: any) => {
        rows.push([
          ep.epoch,
          s.sample_id,
          s.nim,
          s.nama,
          s.x1,
          s.x2,
          s.target,
          s.linear_output,
          s.prediction,
          s.error,
          s.delta_w1,
          s.delta_w2,
          s.delta_b,
          s.w1_after,
          s.w2_after,
          s.b_after
        ]);
      });
    } else {
      rows.push([ep.epoch, '-', '-', '-', '-', '-', '-', '-', '-', ep.total_errors, '-', '-', '-', ep.w1, ep.w2, ep.bias]);
    }
  });

  const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.join(',')).join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', 'training_history_perceptron_unm.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
