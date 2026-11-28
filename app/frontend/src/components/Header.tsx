import React from 'react';
import { ModelState } from '../types/perceptron';

interface HeaderProps {
  activeTab: string;
  modelState: ModelState;
  currentMode: 'student' | 'lab';
  isLoggedIn: boolean;
  onRequestLogin: () => void;
  onLogout: () => void;
  onQuickTrain?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  modelState,
  currentMode,
  isLoggedIn,
  onRequestLogin,
  onLogout,
  onQuickTrain,
}) => {
  const titles: Record<string, { title: string; subtitle: string }> = {
    student_portal: {
      title: 'Portal Cek Kelayakan Beasiswa Mahasiswa',
      subtitle: 'Pemeriksaan mandiri berbasis algoritma kecerdasan buatan Single-Layer Perceptron.'
    },
    dashboard: {
      title: 'Dashboard Kelayakan Beasiswa (Lab Panitia)',
      subtitle: 'Monitoring telemetri model Single-Layer Perceptron secara transparan dan terukur.'
    },
    prediction: {
      title: 'Prediksi Kelayakan Beasiswa (Audit Internal)',
      subtitle: 'Formulir inferensi dan audit langkah matematis klasifikasi calon penerima beasiswa.'
    },
    visualization: {
      title: 'Visualisasi Algoritma Single-Layer Perceptron',
      subtitle: 'Observasi 2D Decision Boundary, sebaran titik sampel, dan live testing probe.'
    },
    training: {
      title: 'Riwayat Pelatihan Model (Training History)',
      subtitle: 'Kurva akurasi, evolusi perubahan bobot sinaptik, dan log iterasi per epoch.'
    },
    dataset: {
      title: 'Manajemen Dataset Mahasiswa',
      subtitle: '50 sampel simulasi (40 data latih, 10 data uji) dengan standardisasi Min-Max.'
    },
    settings: {
      title: 'Pengaturan Model & Preferensi Sistem',
      subtitle: 'Konfigurasi hyperparameter learning rate, ambang batas, dan inisialisasi bobot.'
    }
  };

  const current = titles[activeTab] || titles.student_portal;

  return (
    <header className="bg-surface-container-lowest border-b border-outline-variant/30 px-space-lg py-3.5 sticky top-0 z-20 flex flex-col md:flex-row md:items-center md:justify-between gap-3 shadow-xs">
      <div>
        <div className="flex items-center gap-2 text-xs font-code-sm text-outline mb-0.5">
          <span>ScholarAI UNM</span>
          <span>/</span>
          <span className="text-secondary font-semibold uppercase">
            {currentMode === 'student' ? 'Mode Mahasiswa' : 'Mode Lab Panitia'}
          </span>
        </div>
        <h1 className="font-headline-md text-lg md:text-xl font-bold text-on-surface">
          {current.title}
        </h1>
      </div>

      {/* Right Header Status & Controls */}
      <div className="flex items-center gap-2.5 flex-wrap">
        {/* Mode Tag */}
        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-code-sm font-semibold ${
          currentMode === 'lab'
            ? 'bg-indigo-50 border-indigo-200 text-indigo-900'
            : 'bg-emerald-50 border-emerald-200 text-emerald-900'
        }`}>
          <span className={`w-2 h-2 rounded-full ${currentMode === 'lab' ? 'bg-indigo-600' : 'bg-emerald-500 animate-pulse'}`}></span>
          <span>{currentMode === 'lab' ? 'Mode Lab Panitia' : 'Mode Mahasiswa'}</span>
        </div>

        {/* Auth Button */}
        {isLoggedIn ? (
          <button
            onClick={onLogout}
            className="flex items-center gap-1 px-3 py-1 rounded-lg bg-surface-container hover:bg-rose-50 hover:text-rose-700 text-on-surface text-xs font-semibold transition border border-outline-variant/30"
            title="Keluar dari sesi panitia"
          >
            <span className="material-symbols-outlined text-sm">lock_open</span>
            <span>Logout Panitia</span>
          </button>
        ) : (
          <button
            onClick={onRequestLogin}
            className="flex items-center gap-1 px-3 py-1 rounded-lg bg-secondary text-white text-xs font-semibold hover:bg-secondary/90 transition shadow-xs active:scale-95"
            title="Login untuk membuka laboratorium AI"
          >
            <span className="material-symbols-outlined text-sm">lock</span>
            <span>Login Panitia</span>
          </button>
        )}

        {/* Quick Train button only visible in Lab mode */}
        {currentMode === 'lab' && onQuickTrain && (
          <button
            onClick={onQuickTrain}
            className="flex items-center gap-1 px-3 py-1 rounded-lg bg-surface-container-high hover:bg-secondary hover:text-white text-on-surface text-xs font-semibold transition border border-outline-variant/30"
          >
            <span className="material-symbols-outlined text-sm">play_arrow</span>
            <span>Latih Ulang</span>
          </button>
        )}
      </div>
    </header>
  );
};
