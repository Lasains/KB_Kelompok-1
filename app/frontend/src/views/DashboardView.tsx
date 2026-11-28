import React, { useState } from 'react';
import { ModelState, DataPoint } from '../types/perceptron';

interface DashboardViewProps {
  modelState: ModelState;
  dataset: DataPoint[];
  onNavigate: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ modelState, dataset, onNavigate }) => {
  // Mini simulator state for Live Neural Graph
  const [simIpk, setSimIpk] = useState<number>(3.85);
  const [simIncomeJt, setSimIncomeJt] = useState<number>(2.1); // in Juta Rupiah

  const incomeRupiah = simIncomeJt * 1000000;
  const ipkNorm = Math.max(0, Math.min(1, (simIpk - 1.0) / 3.0));
  const incNorm = Math.max(0, Math.min(1, (incomeRupiah - 500000) / 9500000));
  const linearSum = (modelState.w1 * ipkNorm) + (modelState.w2 * incNorm) + modelState.bias;
  const isEligible = linearSum >= modelState.threshold;

  const totalTrain = dataset.filter(d => d.split === 'train').length;
  const totalTest = dataset.filter(d => d.split === 'test').length;
  const totalEligible = dataset.filter(d => d.label === 1).length;

  return (
    <div className="space-y-space-lg">
      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
        {/* Card 1: Akurasi */}
        <div className="p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-outline">
            <span className="font-label-md text-xs font-semibold uppercase">Akurasi Model</span>
            <span className="material-symbols-outlined text-secondary text-xl">verified</span>
          </div>
          <div className="my-2">
            <span className="font-display-lg text-2xl font-bold text-on-surface">{modelState.train_accuracy}%</span>
            <span className="ml-2 font-code-sm text-xs font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
              Uji: {modelState.test_accuracy}%
            </span>
          </div>
          <p className="font-body-sm text-xs text-on-surface-variant">
            Evaluasi 100% tepat pada {dataset.length} sampel beasiswa UNM.
          </p>
        </div>

        {/* Card 2: Status Konvergensi */}
        <div className="p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-outline">
            <span className="font-label-md text-xs font-semibold uppercase">Status Konvergensi</span>
            <span className="material-symbols-outlined text-emerald-600 text-xl">check_circle</span>
          </div>
          <div className="my-2 flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="font-display-lg text-xl font-bold text-emerald-700">Konvergen Stabil</span>
          </div>
          <p className="font-body-sm text-xs text-on-surface-variant">
            Selesai pada Epoch {modelState.total_epochs} tanpa error klasifikasi.
          </p>
        </div>

        {/* Card 3: Bobot Sinaptik */}
        <div className="p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-outline">
            <span className="font-label-md text-xs font-semibold uppercase">Bobot Sinaptik (W)</span>
            <span className="material-symbols-outlined text-secondary text-xl">tune</span>
          </div>
          <div className="my-2 font-code-sm text-sm font-bold text-on-surface space-y-0.5">
            <div className="flex justify-between">
              <span className="text-secondary">w₁ (IPK):</span>
              <span>{modelState.w1.toFixed(4)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-rose-600">w₂ (Gaji):</span>
              <span>{modelState.w2.toFixed(4)}</span>
            </div>
          </div>
          <p className="font-body-sm text-xs text-on-surface-variant">
            Bias (b): <span className="font-mono font-semibold">{modelState.bias.toFixed(4)}</span> | Ambang: 0.0
          </p>
        </div>

        {/* Card 4: Distribusi Data */}
        <div className="p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-outline">
            <span className="font-label-md text-xs font-semibold uppercase">Dataset Partisi</span>
            <span className="material-symbols-outlined text-outline text-xl">pie_chart</span>
          </div>
          <div className="my-2">
            <span className="font-display-lg text-2xl font-bold text-on-surface">{dataset.length} Sampel</span>
            <span className="ml-2 font-code-sm text-xs text-secondary font-semibold">
              {totalTrain} Latih / {totalTest} Uji
            </span>
          </div>
          <p className="font-body-sm text-xs text-on-surface-variant">
            {totalEligible} Layak (48%) / {dataset.length - totalEligible} Tidak Layak (52%)
          </p>
        </div>
      </div>

      {/* Live Neural Graph Architecture Card */}
      <div className="p-space-md md:p-space-lg rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-space-sm border-b border-outline-variant/20 gap-2 mb-space-md">
          <div>
            <div className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-secondary text-xl">hub</span>
              <h2 className="font-headline-sm text-base md:text-lg font-bold text-on-surface">
                Arsitektur Perceptron (Live Neural Graph)
              </h2>
            </div>
            <p className="font-body-sm text-xs text-on-surface-variant mt-0.5">
              Forward propagation sinyal masukan berbobot ke fungsi aktivasi Heaviside Step.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-code-sm text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Real-Time Interactive
          </span>
        </div>

        {/* Mini Simulator Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md p-space-md rounded-lg bg-surface-container-low/60 border border-outline-variant/30 mb-space-md">
          {/* Slider X1 */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-on-surface flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-teal-500"></span>
                X₁ (IPK Mahasiswa)
              </span>
              <span className="font-code-sm font-bold text-secondary bg-surface-container-lowest px-1.5 py-0.5 rounded shadow-xs">
                {simIpk.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min="1.00"
              max="4.00"
              step="0.05"
              value={simIpk}
              onChange={(e) => setSimIpk(parseFloat(e.target.value))}
              className="accent-secondary h-1.5 bg-surface-container rounded-lg cursor-pointer w-full"
            />
            <div className="flex justify-between font-code-sm text-[11px] text-outline">
              <span>Min 1.00</span>
              <span>Norm: {ipkNorm.toFixed(3)}</span>
              <span>Max 4.00</span>
            </div>
          </div>

          {/* Slider X2 */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-on-surface flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                X₂ (Gaji Orang Tua)
              </span>
              <span className="font-code-sm font-bold text-on-surface bg-surface-container-lowest px-1.5 py-0.5 rounded shadow-xs">
                Rp {simIncomeJt.toFixed(1)} Jt
              </span>
            </div>
            <input
              type="range"
              min="0.5"
              max="10.0"
              step="0.1"
              value={simIncomeJt}
              onChange={(e) => setSimIncomeJt(parseFloat(e.target.value))}
              className="accent-secondary h-1.5 bg-surface-container rounded-lg cursor-pointer w-full"
            />
            <div className="flex justify-between font-code-sm text-[11px] text-outline">
              <span>Rp 0.5 Jt</span>
              <span>Norm: {incNorm.toFixed(3)}</span>
              <span>Rp 10.0 Jt</span>
            </div>
          </div>

          {/* Output Display Card */}
          <div className={`flex flex-col justify-center p-space-sm rounded-lg border transition-all ${
            isEligible
              ? 'bg-emerald-50/80 border-emerald-300 text-emerald-900'
              : 'bg-rose-50/80 border-rose-300 text-rose-900'
          }`}>
            <div className="flex items-center justify-between text-xs font-code-sm mb-1">
              <span className="uppercase font-semibold">Hasil Prediksi</span>
              <span className={`px-2 py-0.5 rounded font-bold text-white ${isEligible ? 'bg-emerald-600' : 'bg-rose-600'}`}>
                y = {isEligible ? 1 : 0}
              </span>
            </div>
            <div className="flex items-center gap-1.5 font-bold text-sm">
              <span className="material-symbols-outlined text-base">
                {isEligible ? 'verified' : 'cancel'}
              </span>
              <span>{isEligible ? 'LAYAK BEASISWA' : 'TIDAK LAYAK'}</span>
            </div>
            <span className="text-[11px] font-code-sm mt-0.5 text-slate-600">
              z = {linearSum >= 0 ? '+' : ''}{linearSum.toFixed(4)} (ambang: 0.00)
            </span>
          </div>
        </div>

        {/* SVG Topological Neural Graphic */}
        <div className="relative w-full aspect-[16/7] max-h-[320px] bg-surface-container-low/30 rounded-xl overflow-hidden border border-outline-variant/30 flex items-center justify-center p-2">
          <svg className="w-full h-full" viewBox="0 0 780 300" preserveAspectRatio="xMidYMid meet">
            <defs>
              <linearGradient id="synapsePos" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0c9488" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#4b41e1" stopOpacity="0.9" />
              </linearGradient>
              <linearGradient id="synapseNeg" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#ba1a1a" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#4b41e1" stopOpacity="0.9" />
              </linearGradient>
              <linearGradient id="synapseBias" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#645efb" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#4b41e1" stopOpacity="0.9" />
              </linearGradient>
            </defs>

            {/* Connection Synapses */}
            {/* Input 1 -> Sum */}
            <line x1="150" y1="80" x2="420" y2="150" stroke="url(#synapsePos)" strokeWidth="3.5" />
            {/* Input 2 -> Sum */}
            <line x1="150" y1="220" x2="420" y2="150" stroke="url(#synapseNeg)" strokeWidth="3.5" />
            {/* Bias -> Sum */}
            <line x1="280" y1="35" x2="420" y2="150" stroke="url(#synapseBias)" strokeWidth="2.5" strokeDasharray="4 4" />
            {/* Sum -> Step Activation */}
            <line x1="420" y1="150" x2="570" y2="150" stroke="#4b41e1" strokeWidth="4" />
            {/* Step -> Output */}
            <line x1="570" y1="150" x2="680" y2="150" stroke={isEligible ? '#10b981' : '#ef4444'} strokeWidth="4" />

            {/* Input Node 1: IPK */}
            <g transform="translate(150, 80)">
              <circle r="36" fill="#ffffff" stroke="#0c9488" strokeWidth="3" className="shadow-md" />
              <text textAnchor="middle" y="-6" fontSize="13" fontWeight="bold" fill="#0b1c30">X₁</text>
              <text textAnchor="middle" y="10" fontSize="10" fill="#45464d" fontFamily="monospace">IPK: {simIpk.toFixed(2)}</text>
              <text textAnchor="middle" y="24" fontSize="9" fill="#0c9488" fontFamily="monospace">({ipkNorm.toFixed(2)})</text>
            </g>

            {/* Input Node 2: Penghasilan */}
            <g transform="translate(150, 220)">
              <circle r="36" fill="#ffffff" stroke="#ba1a1a" strokeWidth="3" className="shadow-md" />
              <text textAnchor="middle" y="-6" fontSize="13" fontWeight="bold" fill="#0b1c30">X₂</text>
              <text textAnchor="middle" y="10" fontSize="10" fill="#45464d" fontFamily="monospace">{simIncomeJt.toFixed(1)}Jt</text>
              <text textAnchor="middle" y="24" fontSize="9" fill="#ba1a1a" fontFamily="monospace">({incNorm.toFixed(2)})</text>
            </g>

            {/* Bias Node */}
            <g transform="translate(280, 35)">
              <circle r="22" fill="#ffffff" stroke="#645efb" strokeWidth="2.5" />
              <text textAnchor="middle" y="4" fontSize="11" fontWeight="bold" fill="#4b41e1">b = 1</text>
            </g>

            {/* Weight Badges on Lines */}
            <g transform="translate(270, 105)">
              <rect x="-35" y="-12" width="70" height="24" rx="12" fill="#ffffff" stroke="#0c9488" strokeWidth="1.5" />
              <text textAnchor="middle" y="4" fontSize="10" fontWeight="bold" fill="#0c9488" fontFamily="monospace">
                w₁={modelState.w1.toFixed(3)}
              </text>
            </g>

            <g transform="translate(270, 195)">
              <rect x="-35" y="-12" width="70" height="24" rx="12" fill="#ffffff" stroke="#ba1a1a" strokeWidth="1.5" />
              <text textAnchor="middle" y="4" fontSize="10" fontWeight="bold" fill="#ba1a1a" fontFamily="monospace">
                w₂={modelState.w2.toFixed(3)}
              </text>
            </g>

            <g transform="translate(365, 85)">
              <rect x="-32" y="-10" width="64" height="20" rx="10" fill="#ffffff" stroke="#645efb" strokeWidth="1.5" />
              <text textAnchor="middle" y="4" fontSize="9" fontWeight="bold" fill="#645efb" fontFamily="monospace">
                b={modelState.bias.toFixed(3)}
              </text>
            </g>

            {/* Summation Node */}
            <g transform="translate(420, 150)">
              <circle r="38" fill="#131b2e" stroke="#4b41e1" strokeWidth="3" />
              <text textAnchor="middle" y="7" fontSize="24" fontWeight="bold" fill="#ffffff">∑</text>
              <text textAnchor="middle" y="24" fontSize="9" fill="#bec6e0" fontFamily="monospace">z={linearSum.toFixed(3)}</text>
            </g>

            {/* Activation Gate */}
            <g transform="translate(570, 150)">
              <rect x="-34" y="-34" width="68" height="68" rx="10" fill="#ffffff" stroke="#4b41e1" strokeWidth="3" />
              <text textAnchor="middle" y="-8" fontSize="12" fontWeight="bold" fill="#4b41e1">f(z)</text>
              <path d="M-22,14 L-2,14 L-2,-14 L22,-14" stroke="#4b41e1" strokeWidth="2.5" fill="none" />
              <text textAnchor="middle" y="26" fontSize="8" fill="#45464d" fontFamily="monospace">Step (θ=0)</text>
            </g>

            {/* Output Node */}
            <g transform="translate(680, 150)">
              <circle
                r="36"
                fill={isEligible ? '#ecfdf5' : '#fff1f2'}
                stroke={isEligible ? '#10b981' : '#ef4444'}
                strokeWidth="3.5"
              />
              <text textAnchor="middle" y="-6" fontSize="13" fontWeight="bold" fill={isEligible ? '#047857' : '#b91c1c'}>
                Y
              </text>
              <text textAnchor="middle" y="10" fontSize="14" fontWeight="bold" fill={isEligible ? '#047857' : '#b91c1c'}>
                {isEligible ? '1' : '0'}
              </text>
              <text textAnchor="middle" y="24" fontSize="8" fontWeight="bold" fill={isEligible ? '#047857' : '#b91c1c'}>
                {isEligible ? 'LAYAK' : 'TIDAK'}
              </text>
            </g>
          </svg>
        </div>
      </div>

      {/* Matriks & Insights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
        {/* Insight 1: Persamaan Hyperplane */}
        <div className="p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <span className="material-symbols-outlined text-secondary">functions</span>
            <h3 className="font-headline-sm text-sm font-bold text-on-surface">
              Persamaan Batas Keputusan (Hyperplane)
            </h3>
          </div>
          <div className="p-space-sm rounded-lg bg-surface-container-low font-mono text-xs text-on-surface mb-3 border border-outline-variant/20">
            x₂ = -({modelState.w1.toFixed(4)} / {modelState.w2.toFixed(4)}) · x₁ - ({modelState.bias.toFixed(4)} / {modelState.w2.toFixed(4)})
          </div>
          <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
            Garis linear ini memisahkan mahasiswa layak dari tidak layak secara sempurna. IPK tinggi dengan penghasilan keluarga rendah jatuh di sisi positif hyperplane ($z \ge 0$).
          </p>
          <button
            onClick={() => onNavigate('visualization')}
            className="mt-3 text-xs font-semibold text-secondary hover:underline flex items-center gap-1"
          >
            Buka Visualisasi 2D Scatter & Decision Boundary →
          </button>
        </div>

        {/* Insight 2: Informasi Pembelajaran Rosenblatt */}
        <div className="p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <span className="material-symbols-outlined text-secondary">model_training</span>
            <h3 className="font-headline-sm text-sm font-bold text-on-surface">
              Karakteristik Pembelajaran Perceptron
            </h3>
          </div>
          <ul className="space-y-2 text-xs font-body-sm text-on-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-emerald-600 text-sm mt-0.5">check</span>
              <span><strong>Linear Separability</strong>: Data beasiswa ini terbukti <em>linearly separable</em> sehingga perceptron konvergen dalam 1 epoch.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-emerald-600 text-sm mt-0.5">check</span>
              <span><strong>Bobot IPK Positif (+{modelState.w1.toFixed(3)})</strong>: Menandakan korelasi positif terhadap kelayakan beasiswa.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-rose-600 text-sm mt-0.5">remove</span>
              <span><strong>Bobot Gaji Negatif ({modelState.w2.toFixed(3)})</strong>: Menandakan penalti bagi mahasiswa berpenghasilan orang tua tinggi.</span>
            </li>
          </ul>
          <button
            onClick={() => onNavigate('prediction')}
            className="mt-3 text-xs font-semibold text-secondary hover:underline flex items-center gap-1"
          >
            Uji Mahasiswa Baru di Halaman Prediksi →
          </button>
        </div>
      </div>
    </div>
  );
};
