import React, { useState } from 'react';
import { ModelState, PredictResult } from '../types/perceptron';
import { predictEligibility } from '../lib/api';

interface PredictionViewProps {
  modelState: ModelState;
}

export const PredictionView: React.FC<PredictionViewProps> = ({ modelState }) => {
  const [nim, setNim] = useState('');
  const [nama, setNama] = useState('');
  const [ipk, setIpk] = useState<number>(3.75);
  const [penghasilan, setPenghasilan] = useState<number>(1800000);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PredictResult | null>(null);

  const isIdentityFilled = nim.trim().length > 0 && nama.trim().length > 0;

  // Live normalizer preview
  const ipkNorm = Math.max(0, Math.min(1, (ipk - 1.0) / 3.0));
  const incNorm = Math.max(0, Math.min(1, (penghasilan - 500000) / 9500000));
  const liveZ = (modelState.w1 * ipkNorm) + (modelState.w2 * incNorm) + modelState.bias;
  const livePred = liveZ >= modelState.threshold ? 1 : 0;

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isIdentityFilled) return;
    setIsLoading(true);
    try {
      const res = await predictEligibility(ipk, penghasilan, nama.trim(), nim.trim());
      setResult(res);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setNim('');
    setNama('');
    setIpk(3.20);
    setPenghasilan(2500000);
    setResult(null);
  };

  return (
    <div className="space-y-space-lg">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        {/* Left Column: Form Evaluasi (7 cols) */}
        <div className="lg:col-span-7 space-y-space-md">
          <div className="p-space-md md:p-space-lg rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
            <div className="flex items-center gap-2 pb-space-sm border-b border-outline-variant/20 mb-space-md">
              <span className="material-symbols-outlined text-secondary text-xl">assignment_ind</span>
              <h2 className="font-headline-sm text-base md:text-lg font-bold text-on-surface">
                Formulir Evaluasi Mahasiswa
              </h2>
            </div>

            <form onSubmit={handleEvaluate} className="space-y-space-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1 font-label-md">
                    NIM Mahasiswa
                  </label>
                  <input
                    type="text"
                    value={nim}
                    onChange={(e) => setNim(e.target.value)}
                    required
                    placeholder="250210502xxx"
                    className="w-full px-3 py-2 rounded-lg border border-outline-variant/40 bg-surface-container-low/40 text-sm font-code-sm text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1 font-label-md">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    required
                    placeholder="Masukkan nama calon"
                    className="w-full px-3 py-2 rounded-lg border border-outline-variant/40 bg-surface-container-low/40 text-sm text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary/20"
                  />
                </div>
              </div>

              {/* Input X1: IPK */}
              <div className="p-space-sm rounded-lg bg-surface-container-low/50 border border-outline-variant/20">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-on-surface flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
                    Variabel X₁: Indeks Prestasi Kumulatif (IPK)
                  </label>
                  <span className="font-code-sm text-xs font-bold text-secondary bg-surface-container-lowest px-2 py-0.5 rounded shadow-xs">
                    {ipk.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min="1.00"
                  max="4.00"
                  step="0.01"
                  value={ipk}
                  onChange={(e) => setIpk(parseFloat(e.target.value))}
                  className="accent-secondary h-2 bg-surface-container rounded-lg cursor-pointer w-full mb-1"
                />
                <div className="flex justify-between text-[11px] font-code-sm text-outline">
                  <span>Skala Min: 1.00</span>
                  <span>Normalisasi: {ipkNorm.toFixed(4)}</span>
                  <span>Skala Max: 4.00</span>
                </div>
              </div>

              {/* Input X2: Penghasilan */}
              <div className="p-space-sm rounded-lg bg-surface-container-low/50 border border-outline-variant/20">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-on-surface flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                    Variabel X₂: Penghasilan Orang Tua (Rp/Bulan)
                  </label>
                  <span className="font-code-sm text-xs font-bold text-on-surface bg-surface-container-lowest px-2 py-0.5 rounded shadow-xs">
                    Rp {penghasilan.toLocaleString('id-ID')}
                  </span>
                </div>
                <input
                  type="range"
                  min="500000"
                  max="10000000"
                  step="100000"
                  value={penghasilan}
                  onChange={(e) => setPenghasilan(parseInt(e.target.value))}
                  className="accent-secondary h-2 bg-surface-container rounded-lg cursor-pointer w-full mb-1"
                />
                <div className="flex justify-between text-[11px] font-code-sm text-outline">
                  <span>Rp 500.000</span>
                  <span>Normalisasi: {incNorm.toFixed(4)}</span>
                  <span>Rp 10.000.000</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-space-sm pt-2">
                <button
                  type="submit"
                  disabled={isLoading || !isIdentityFilled}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-secondary text-white font-semibold text-sm hover:bg-secondary/90 transition shadow-sm active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="material-symbols-outlined text-lg">batch_prediction</span>
                  <span>{isLoading ? 'Menghitung...' : 'Evaluasi Kelayakan Sekarang'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="py-2.5 px-4 rounded-lg border border-outline-variant/40 bg-surface-container-lowest text-on-surface text-sm font-semibold hover:bg-surface-container-low transition"
                >
                  Reset
                </button>
              </div>
            </form>
          </div>

          {/* Normalization Reference Card */}
          <div className="p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
            <h3 className="font-headline-sm text-xs font-bold text-on-surface uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-secondary text-base">tune</span>
              Formula Standardisasi Min-Max
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-code-sm">
              <div className="p-2 rounded bg-surface-container-low border border-outline-variant/20">
                <span className="text-secondary font-semibold">x₁ (IPK) = </span>
                <span>({ipk.toFixed(2)} - 1.0) / 3.0 = </span>
                <span className="font-bold text-on-surface">{ipkNorm.toFixed(4)}</span>
              </div>
              <div className="p-2 rounded bg-surface-container-low border border-outline-variant/20">
                <span className="text-rose-600 font-semibold">x₂ (Gaji) = </span>
                <span>({penghasilan / 1000000}M - 0.5M) / 9.5M = </span>
                <span className="font-bold text-on-surface">{incNorm.toFixed(4)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Breakdown & Hasil Keputusan (5 cols) */}
        <div className="lg:col-span-5 space-y-space-md">
          {!isIdentityFilled ? (
            <div className="p-space-lg rounded-xl bg-surface-container-lowest border border-dashed border-outline-variant/50 shadow-xs text-center space-y-2">
              <span className="material-symbols-outlined text-3xl text-outline">badge</span>
              <h3 className="font-headline-sm text-sm font-bold text-on-surface">
                Menunggu Identitas Mahasiswa
              </h3>
              <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                Masukkan <strong>NIM</strong> dan <strong>Nama Lengkap</strong> terlebih dahulu untuk menampilkan hasil prediksi kelayakan beasiswa.
              </p>
            </div>
          ) : !result ? (
            <div className="p-space-lg rounded-xl bg-surface-container-lowest border border-dashed border-outline-variant/50 shadow-xs text-center space-y-2">
              <span className="material-symbols-outlined text-3xl text-outline">batch_prediction</span>
              <h3 className="font-headline-sm text-sm font-bold text-on-surface">
                Siap Dievaluasi
              </h3>
              <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                Atur nilai <strong>IPK</strong> dan <strong>Penghasilan Orang Tua</strong>, lalu klik tombol <strong>"Evaluasi Kelayakan Sekarang"</strong> untuk melihat hasil prediksi.
              </p>
            </div>
          ) : (
            <>
              {/* Decision Result Card */}
              <div className={`p-space-md md:p-space-lg rounded-xl border shadow-sm transition-all ${
                result.prediction === 1
                  ? 'bg-emerald-50/70 border-emerald-300'
                  : 'bg-rose-50/70 border-rose-300'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-code-sm text-xs uppercase font-semibold text-outline">
                    Status Kelayakan Rekomendasi
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    result.prediction === 1 ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                  }`}>
                    {result.prediction === 1 ? 'Y = 1' : 'Y = 0'}
                  </span>
                </div>

                <div className="flex items-center gap-3 my-3">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white ${
                    result.prediction === 1 ? 'bg-emerald-600' : 'bg-rose-600'
                  }`}>
                    <span className="material-symbols-outlined text-2xl">
                      {result.prediction === 1 ? 'verified' : 'cancel'}
                    </span>
                  </div>
                  <div>
                    <h3 className={`font-headline-md text-xl font-bold tracking-tight ${
                      result.prediction === 1 ? 'text-emerald-900' : 'text-rose-900'
                    }`}>
                      {result.prediction === 1 ? 'LAYAK BEASISWA' : 'TIDAK LAYAK'}
                    </h3>
                    <p className="font-body-sm text-xs text-slate-600">
                      {result.nama} ({result.nim})
                    </p>
                  </div>
                </div>

                <p className="font-body-sm text-xs leading-relaxed text-slate-700 mt-2">
                  {result.prediction === 1
                    ? 'Mahasiswa memenuhi kualifikasi prestasi akademik yang memadai dan berada dalam batas kuota prioritas bantuan ekonomi.'
                    : 'Kombinasi rasio IPK terhadap pendapatan orang tua belum memenuhi ambang batas aktivasi model perceptron.'}
                </p>
              </div>

              {/* Mathematical Step Breakdown */}
              <div className="p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
                <h3 className="font-headline-sm text-sm font-bold text-on-surface mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-lg">calculate</span>
                  Breakdown Komputasi Single-Layer Perceptron
                </h3>

                <div className="space-y-2.5 text-xs font-code-sm">
                  <div className="p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/20">
                    <div className="text-outline text-[11px] mb-1">1. Penjumlahan Linear (z = w₁x₁ + w₂x₂ + b):</div>
                    <div className="text-on-surface font-semibold">{result.decision_formula}</div>
                    <div className="text-secondary font-bold text-sm mt-1">z = {result.linear_sum.toFixed(6)}</div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/20">
                    <div className="text-outline text-[11px] mb-1">2. Fungsi Aktivasi Heaviside Step:</div>
                    <div className="text-on-surface">f(z) = 1 jika z ≥ 0.0, f(z) = 0 jika z &lt; 0.0</div>
                    <div className="mt-1 font-semibold">
                      Karena z ({result.linear_sum.toFixed(4)}) {result.linear_sum >= 0 ? '≥' : '<'} 0.0 → <span className="font-bold text-secondary">Output = {result.prediction}</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/20">
                    <div className="text-outline text-[11px] mb-1">3. Jarak ke Garis Batas Keputusan (Margin):</div>
                    <div className="text-on-surface font-bold">
                      |z| = {result.confidence_margin.toFixed(4)} {result.confidence_margin > 0.1 ? '(Confidence Kuat)' : '(Mendekati Garis Batas)'}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
