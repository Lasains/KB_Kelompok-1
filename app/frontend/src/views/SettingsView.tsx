import React, { useState } from 'react';
import { ModelState, TrainConfig } from '../types/perceptron';

interface SettingsViewProps {
  modelState: ModelState;
  onRetrain: (config: TrainConfig) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ modelState, onRetrain }) => {
  const [lr, setLr] = useState(modelState.learning_rate || 0.1);
  const [maxEpochs, setMaxEpochs] = useState(modelState.max_epochs || 50);
  const [initW1, setInitW1] = useState(0.0);
  const [initW2, setInitW2] = useState(0.0);
  const [initBias, setInitBias] = useState(0.0);
  const [threshold, setThreshold] = useState(0.0);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRetrain({
      learning_rate: lr,
      max_epochs: maxEpochs,
      initial_w1: initW1,
      initial_w2: initW2,
      initial_bias: initBias,
      threshold
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleReset = () => {
    setLr(0.1);
    setMaxEpochs(50);
    setInitW1(0.0);
    setInitW2(0.0);
    setInitBias(0.0);
    setThreshold(0.0);
  };

  return (
    <div className="space-y-space-lg">
      <div className="max-w-3xl space-y-space-md">
        <div className="p-space-md md:p-space-lg rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
          <div className="pb-space-sm border-b border-outline-variant/20 mb-space-md">
            <h2 className="font-headline-sm text-base md:text-lg font-bold text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary">tune</span>
              Konfigurasi Hyperparameter Algoritma Perceptron
            </h2>
            <p className="font-body-sm text-xs text-on-surface-variant mt-1">
              Sesuaikan laju pembelajaran ($\alpha$), batas epoch, dan bobot inisialisasi model Rosenblatt.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-space-md">
            {/* Learning Rate */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <label className="font-semibold text-on-surface font-label-md">
                  Laju Pembelajaran / Learning Rate (α)
                </label>
                <span className="font-code-sm font-bold text-secondary bg-surface-container-low px-2 py-0.5 rounded">
                  {lr.toFixed(3)}
                </span>
              </div>
              <input
                type="range"
                min="0.005"
                max="1.0"
                step="0.005"
                value={lr}
                onChange={(e) => setLr(parseFloat(e.target.value))}
                className="accent-secondary h-2 bg-surface-container rounded-lg cursor-pointer w-full"
              />
              <span className="text-[11px] font-code-sm text-outline">
                Rekomendasi nilai: 0.05 – 0.2 untuk kestabilan langkah gradien.
              </span>
            </div>

            {/* Max Epochs */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <label className="font-semibold text-on-surface font-label-md">
                  Maksimum Iterasi (Max Epochs)
                </label>
                <span className="font-code-sm font-bold text-on-surface bg-surface-container-low px-2 py-0.5 rounded">
                  {maxEpochs} Epoch
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="200"
                step="10"
                value={maxEpochs}
                onChange={(e) => setMaxEpochs(parseInt(e.target.value))}
                className="accent-secondary h-2 bg-surface-container rounded-lg cursor-pointer w-full"
              />
            </div>

            {/* Initial Weights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-lg bg-surface-container-low/50 border border-outline-variant/20">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">Inisial w₁ (IPK)</label>
                <input
                  type="number"
                  step="0.01"
                  value={initW1}
                  onChange={(e) => setInitW1(parseFloat(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 rounded border border-outline-variant/40 bg-surface-container-lowest text-xs font-mono text-on-surface"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">Inisial w₂ (Gaji)</label>
                <input
                  type="number"
                  step="0.01"
                  value={initW2}
                  onChange={(e) => setInitW2(parseFloat(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 rounded border border-outline-variant/40 bg-surface-container-lowest text-xs font-mono text-on-surface"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">Inisial Bias (b)</label>
                <input
                  type="number"
                  step="0.01"
                  value={initBias}
                  onChange={(e) => setInitBias(parseFloat(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 rounded border border-outline-variant/40 bg-surface-container-lowest text-xs font-mono text-on-surface"
                />
              </div>
            </div>

            {/* Threshold */}
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Ambang Batas Step Function (Threshold θ)
              </label>
              <input
                type="number"
                step="0.01"
                value={threshold}
                onChange={(e) => setThreshold(parseFloat(e.target.value) || 0)}
                className="w-full max-w-xs px-3 py-1.5 rounded border border-outline-variant/40 bg-surface-container-lowest text-xs font-mono text-on-surface"
              />
              <span className="block text-[11px] font-code-sm text-outline mt-1">
                Standar Rosenblatt: θ = 0.0 (z ≥ 0 menghasilkan kelas 1 / Layak).
              </span>
            </div>

            {saveSuccess && (
              <div className="p-3 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200 flex items-center gap-2">
                <span className="material-symbols-outlined text-base">check_circle</span>
                <span>Hyperparameter berhasil diperbarui dan model telah dilatih ulang!</span>
              </div>
            )}

            <div className="flex gap-2 pt-3">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-secondary text-white font-semibold text-xs hover:bg-secondary/90 transition shadow-xs flex items-center gap-1.5 active:scale-95"
              >
                <span className="material-symbols-outlined text-base">refresh</span>
                <span>Terapkan &amp; Latih Ulang Model</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2.5 rounded-lg border border-outline-variant/40 bg-surface-container-lowest text-xs font-semibold hover:bg-surface-container-low transition"
              >
                Reset Default
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
