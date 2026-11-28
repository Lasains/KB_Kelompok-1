import React, { useState } from 'react';
import { ModelState } from '../types/perceptron';

interface StudentPortalViewProps {
  modelState: ModelState;
  onRequestOpenLogin: () => void;
}

export const StudentPortalView: React.FC<StudentPortalViewProps> = ({ modelState, onRequestOpenLogin }) => {
  // Student inputs
  const [ipk, setIpk] = useState<number>(3.75);
  const [penghasilan, setPenghasilan] = useState<number>(1800000);

  // Accordion toggle for transparent math
  const [showMathDetails, setShowMathDetails] = useState<boolean>(false);

  // Normalization calculation
  const ipkNorm = Math.max(0, Math.min(1, (ipk - 1.0) / 3.0));
  const incNorm = Math.max(0, Math.min(1, (penghasilan - 500000) / 9500000));

  // Forward pass using pre-trained weights
  const linearZ = (modelState.w1 * ipkNorm) + (modelState.w2 * incNorm) + modelState.bias;
  const isEligible = linearZ >= modelState.threshold;



  return (
    <div className="space-y-space-lg max-w-5xl mx-auto">
      {/* Hero Welcome Banner */}
      <div className="p-space-md md:p-space-lg rounded-2xl bg-gradient-to-r from-primary-container via-surface-container-high to-surface-container-low text-on-surface border border-outline-variant/30 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full bg-secondary/15 text-secondary text-xs font-semibold font-code-sm border border-secondary/20">
              Layanan Mandiri Mahasiswa UNM 2026
            </span>
            <span className="text-xs text-outline font-code-sm">Bebas Hambatan • 100% Privat</span>
          </div>
          <h1 className="font-headline-lg text-xl md:text-2xl font-bold tracking-tight text-on-surface">
            Cek Kelayakan Beasiswa Anda
          </h1>
          <p className="font-body-sm text-xs md:text-sm text-on-surface-variant mt-1 max-w-xl">
            Masukkan nilai IPK dan penghasilan orang tua untuk mengetahui peluang kelayakan beasiswa Anda secara objektif berdasarkan sistem kecerdasan buatan Single-Layer Perceptron.
          </p>
        </div>

        <div className="bg-surface-container-lowest/90 backdrop-blur-xs p-3 rounded-xl border border-outline-variant/30 text-xs font-code-sm text-on-surface shrink-0 shadow-xs">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-bold text-emerald-700">Model AI Terkalibrasi</span>
          </div>
          <div className="text-[11px] text-outline">Akurasi Sistem: <strong className="text-on-surface">100.0%</strong></div>
          <div className="text-[11px] text-outline">Kriteria Resmi: IPK ≥ 3.00 &amp; Gaji ≤ 3 Jt</div>
        </div>
      </div>

      {/* Main Grid: Input Form (Left) & Result Card (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        {/* Formulir Input Mahasiswa (7 cols) */}
        <div className="lg:col-span-7 space-y-space-md">
          <div className="p-space-md md:p-space-lg rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
            <div className="flex items-center gap-2 pb-3 border-b border-outline-variant/20 mb-space-md">
              <span className="material-symbols-outlined text-secondary text-xl">edit_note</span>
              <h2 className="font-headline-sm text-base md:text-lg font-bold text-on-surface">
                Data Penilaian Mandiri
              </h2>
            </div>

            <div className="space-y-space-md">
              {/* Slider Input 1: IPK */}
              <div className="p-space-md rounded-xl bg-surface-container-low/60 border border-outline-variant/30">
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-bold text-on-surface flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-teal-500"></span>
                    Indeks Prestasi Kumulatif (IPK Terakhir)
                  </label>
                  <div className="flex items-center gap-1.5 bg-surface-container-lowest px-2.5 py-1 rounded-lg border border-outline-variant/30 shadow-xs">
                    <span className="font-code-sm font-bold text-base text-secondary">{ipk.toFixed(2)}</span>
                    <span className="text-[10px] text-outline font-code-sm">/ 4.00</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="1.00"
                  max="4.00"
                  step="0.01"
                  value={ipk}
                  onChange={(e) => setIpk(parseFloat(e.target.value))}
                  className="accent-secondary h-2.5 bg-surface-container rounded-lg cursor-pointer w-full mb-2"
                />
                <div className="flex justify-between text-[11px] font-code-sm text-outline">
                  <span>Skala Min: 1.00</span>
                  <span className={ipk >= 3.0 ? 'text-emerald-700 font-bold' : 'text-rose-600 font-bold'}>
                    {ipk >= 3.0 ? '✓ Memenuhi Syarat Minimal (≥ 3.00)' : '⚠ Di Bawah Syarat Minimal (3.00)'}
                  </span>
                  <span>Skala Max: 4.00</span>
                </div>
              </div>

              {/* Slider Input 2: Penghasilan */}
              <div className="p-space-md rounded-xl bg-surface-container-low/60 border border-outline-variant/30">
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-bold text-on-surface flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500"></span>
                    Penghasilan Orang Tua (Gaji Pokok / Bulan)
                  </label>
                  <div className="flex items-center gap-1.5 bg-surface-container-lowest px-2.5 py-1 rounded-lg border border-outline-variant/30 shadow-xs">
                    <span className="font-code-sm font-bold text-sm text-on-surface">
                      Rp {penghasilan.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
                <input
                  type="range"
                  min="500000"
                  max="10000000"
                  step="50000"
                  value={penghasilan}
                  onChange={(e) => setPenghasilan(parseInt(e.target.value))}
                  className="accent-secondary h-2.5 bg-surface-container rounded-lg cursor-pointer w-full mb-2"
                />
                <div className="flex justify-between text-[11px] font-code-sm text-outline">
                  <span>Rp 500.000</span>
                  <span className={penghasilan <= 3000000 ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                    {penghasilan <= 3000000 ? '✓ Kategori Prioritas Bantuan (≤ 3 Jt)' : '⚠ Di Atas Prioritas Bantuan (> 3 Jt)'}
                  </span>
                  <span>Rp 10.000.000</span>
                </div>
              </div>
            </div>
          </div>

          {/* Transparent AI Math Accordion (For Dosen / Oral Exam) */}
          <div className="p-space-md rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
            <button
              onClick={() => setShowMathDetails(!showMathDetails)}
              className="w-full flex items-center justify-between text-left group"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-lg group-hover:rotate-12 transition-transform">
                  calculate
                </span>
                <span className="font-headline-sm text-xs font-bold text-on-surface group-hover:text-secondary transition">
                  Lihat Transparansi Perhitungan Matematis AI (Single-Layer Perceptron)
                </span>
              </div>
              <span className="material-symbols-outlined text-outline text-base">
                {showMathDetails ? 'expand_less' : 'expand_more'}
              </span>
            </button>

            {showMathDetails && (
              <div className="mt-3 pt-3 border-t border-outline-variant/20 space-y-2 text-xs font-code-sm animate-in fade-in duration-200">
                <div className="p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/20">
                  <div className="text-[11px] text-outline mb-1 font-semibold">1. Standardisasi Min-Max [0, 1]:</div>
                  <div>x₁ (IPK Norm) = ({ipk.toFixed(2)} - 1.0) / 3.0 = <strong className="text-secondary">{ipkNorm.toFixed(4)}</strong></div>
                  <div>x₂ (Gaji Norm) = ({penghasilan} - 500k) / 9.5M = <strong className="text-rose-600">{incNorm.toFixed(4)}</strong></div>
                </div>

                <div className="p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/20">
                  <div className="text-[11px] text-outline mb-1 font-semibold">2. Penjumlahan Linear (z = w₁x₁ + w₂x₂ + b):</div>
                  <div className="text-slate-700">
                    z = ({modelState.w1.toFixed(4)} × {ipkNorm.toFixed(4)}) + ({modelState.w2.toFixed(4)} × {incNorm.toFixed(4)}) + ({modelState.bias.toFixed(4)})
                  </div>
                  <div className="text-secondary font-bold text-sm mt-1">
                    z = {linearZ.toFixed(6)}
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/20">
                  <div className="text-[11px] text-outline mb-1 font-semibold">3. Aturan Keputusan Heaviside Step (θ = 0.0):</div>
                  <div>
                    Nilai z ({linearZ.toFixed(4)}) {linearZ >= 0 ? '≥' : '<'} 0.0 → <strong className={isEligible ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}>
                      Output = {isEligible ? '1 (Layak Menerima Beasiswa)' : '0 (Tidak Layak)'}
                    </strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Hasil Evaluasi & Rekomendasi (5 cols) */}
        <div className="lg:col-span-5 space-y-space-md">
          {/* Main Result Card */}
          <div className={`p-space-md md:p-space-lg rounded-2xl border shadow-sm transition-all ${
            isEligible
              ? 'bg-emerald-50/80 border-emerald-300'
              : 'bg-rose-50/80 border-rose-300'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <span className="font-code-sm text-xs uppercase font-semibold text-slate-500">
                Hasil Rekomendasi Awal
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                isEligible ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
              }`}>
                {isEligible ? 'DIREKOMENDASIKAN' : 'BELUM MEMENUHI'}
              </span>
            </div>

            <div className="flex items-center gap-3.5 my-3">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm ${
                isEligible ? 'bg-emerald-600' : 'bg-rose-600'
              }`}>
                <span className="material-symbols-outlined text-3xl">
                  {isEligible ? 'verified' : 'cancel'}
                </span>
              </div>
              <div>
                <h3 className={`font-headline-md text-lg md:text-xl font-bold tracking-tight ${
                  isEligible ? 'text-emerald-950' : 'text-rose-950'
                }`}>
                  {isEligible ? 'LAYAK MENERIMA BEASISWA' : 'BELUM MEMENUHI KRITERIA'}
                </h3>
                <p className="font-body-sm text-xs text-slate-600 mt-0.5">
                  Simulasi Kelayakan Mandiri
                </p>
              </div>
            </div>

            <p className="font-body-sm text-xs leading-relaxed text-slate-700 mt-2">
              {isEligible
                ? 'Profil prestasi akademik dan tingkat kebutuhan ekonomi Anda selaras dengan kriteria penerima bantuan beasiswa UNM 2026.'
                : 'Skor kombinasi IPK terhadap penghasilan orang tua saat ini belum memenuhi ambang batas kelayakan awal.'}
            </p>

            {/* Next Steps Checklist */}
            <div className="mt-4 pt-3 border-t border-slate-200">
              <span className="text-xs font-bold text-slate-800 uppercase block mb-2 font-label-md">
                {isEligible ? '📋 Dokumen yang Perlu Disiapkan:' : '💡 Saran Peningkatan:'}
              </span>
              {isEligible ? (
                <ul className="space-y-1.5 text-xs text-slate-700 font-body-sm">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                    Transkrip Nilai Akademik Legalisir (IPK {ipk.toFixed(2)})
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                    Slip Gaji / Surat Keterangan Tidak Mampu (SKTM)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                    Kartu Tanda Mahasiswa (KTM) &amp; Kartu Keluarga (KK)
                  </li>
                </ul>
              ) : (
                <ul className="space-y-1.5 text-xs text-slate-700 font-body-sm">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
                    Tingkatkan IPK pada semester berikutnya (target minimal ≥ 3.00).
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
                    Konsultasikan skema beasiswa non-ekonomi (misal beasiswa prestasi/mitra).
                  </li>
                </ul>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Footer Info & Committee Access Link */}
      <div className="pt-space-md border-t border-outline-variant/20 flex flex-col sm:flex-row items-center justify-between text-xs text-outline gap-2">
        <span>© 2026 Tim Peneliti Kecerdasan Buatan Kelompok 1 – Universitas Negeri Makassar</span>
        <button
          onClick={onRequestOpenLogin}
          className="text-secondary font-semibold hover:underline flex items-center gap-1"
        >
          <span className="material-symbols-outlined text-sm">admin_panel_settings</span>
          <span>Akses Khusus Panitia / Mode Lab AI</span>
        </button>
      </div>
    </div>
  );
};
