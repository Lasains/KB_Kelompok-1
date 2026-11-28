import React from 'react';
import { ModelState } from '../types/perceptron';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  modelState: ModelState;
  isLoggedIn: boolean;
  currentMode: 'student' | 'lab';
  setCurrentMode: (mode: 'student' | 'lab') => void;
  onRequestLogin: () => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  modelState,
  isLoggedIn,
  currentMode,
  setCurrentMode,
  onRequestLogin,
  onLogout,
}) => {
  const labMenuItems = [
    { id: 'dashboard', label: 'Dashboard Lab', icon: 'dashboard', badge: 'Live' },
    { id: 'prediction', label: 'Prediksi Beasiswa', icon: 'batch_prediction', badge: null },
    { id: 'visualization', label: 'Visualisasi Perceptron', icon: 'hub', badge: '2D' },
    { id: 'training', label: 'Riwayat Training', icon: 'model_training', badge: `${modelState.train_accuracy}%` },
    { id: 'dataset', label: 'Dataset Mahasiswa', icon: 'table_chart', badge: modelState.n_samples > 0 ? `${modelState.n_samples}` : '—' },
    { id: 'settings', label: 'Pengaturan', icon: 'settings', badge: null },
  ];

  return (
    <aside className="w-64 bg-surface-container-lowest border-r border-outline-variant/30 flex flex-col justify-between shrink-0 h-screen sticky top-0 select-none shadow-sm z-30">
      <div>
        {/* Brand Header */}
        <div className="p-space-md border-b border-outline-variant/20 flex items-center gap-space-sm">
          <div className="w-10 h-10 rounded-xl bg-primary-container text-white flex items-center justify-center font-bold text-lg shadow-sm border border-secondary/30">
            <span className="material-symbols-outlined text-secondary-fixed">psychology</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-headline-sm text-headline-sm font-bold tracking-tight text-on-surface">ScholarAI</span>
              <span className={`text-[10px] uppercase tracking-wider font-code-sm px-1.5 py-0.5 rounded font-semibold ${
                currentMode === 'lab' ? 'bg-indigo-100 text-indigo-800' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {currentMode === 'lab' ? 'Lab Panitia' : 'Mahasiswa'}
              </span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant text-xs">UNM Teknik Komputer 2026</p>
          </div>
        </div>

        {/* Mode Switcher Pill */}
        <div className="p-space-sm">
          <div className="p-1 rounded-xl bg-surface-container-low border border-outline-variant/30 flex text-xs font-semibold">
            <button
              onClick={() => {
                setCurrentMode('student');
                setActiveTab('student_portal');
              }}
              className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1 transition ${
                currentMode === 'student'
                  ? 'bg-surface-container-lowest text-on-surface shadow-xs font-bold'
                  : 'text-outline hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-sm">school</span>
              <span>Mahasiswa</span>
            </button>
            <button
              onClick={() => {
                if (isLoggedIn) {
                  setCurrentMode('lab');
                  setActiveTab('dashboard');
                } else {
                  onRequestLogin();
                }
              }}
              className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1 transition ${
                currentMode === 'lab'
                  ? 'bg-secondary text-white shadow-xs font-bold'
                  : 'text-outline hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-sm">
                {isLoggedIn ? 'science' : 'lock'}
              </span>
              <span>Lab Panitia</span>
            </button>
          </div>
        </div>

        {/* Navigation Content */}
        <div className="p-space-sm">
          {currentMode === 'student' ? (
            <div className="space-y-1">
              <p className="px-space-sm py-1 text-[11px] font-semibold text-outline uppercase tracking-wider font-code-sm">
                Layanan Mahasiswa
              </p>
              <button
                onClick={() => setActiveTab('student_portal')}
                className="w-full flex items-center gap-space-sm px-space-sm py-2.5 rounded-lg text-sm font-semibold bg-secondary text-white shadow-sm shadow-secondary/25"
              >
                <span className="material-symbols-outlined text-[20px]">how_to_reg</span>
                <span>Cek Kelayakan Beasiswa</span>
              </button>

              <div className="mt-4 p-3 rounded-xl bg-surface-container-low/60 border border-outline-variant/20 text-xs text-on-surface-variant space-y-1.5">
                <div className="font-semibold text-on-surface flex items-center gap-1">
                  <span className="material-symbols-outlined text-emerald-600 text-sm">verified_user</span>
                  <span>Akses Publik Mahasiswa</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600">
                  Data Anda tidak disimpan di server. Cukup masukkan IPK dan Gaji untuk melihat peluang beasiswa.
                </p>
              </div>

              {!isLoggedIn && (
                <button
                  onClick={onRequestLogin}
                  className="w-full mt-3 flex items-center justify-center gap-2 p-2 rounded-lg border border-dashed border-outline-variant/60 text-xs font-semibold text-secondary hover:bg-surface-container-low transition"
                >
                  <span className="material-symbols-outlined text-sm">lock</span>
                  <span>Login Panitia / Mode Lab</span>
                </button>
              )}
            </div>
          ) : (
            <div>
              <p className="px-space-sm py-1.5 text-[11px] font-semibold text-outline uppercase tracking-wider font-code-sm">
                Menu Lab Panitia
              </p>
              <nav className="space-y-1 mt-1">
                {labMenuItems.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center justify-between px-space-sm py-2 rounded-lg text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-secondary text-white font-semibold shadow-xs'
                          : 'text-on-surface hover:bg-surface-container-low text-slate-700 hover:text-on-surface'
                      }`}
                    >
                      <div className="flex items-center gap-space-sm">
                        <span className={`material-symbols-outlined text-[18px] ${isActive ? 'text-white' : 'text-on-surface-variant'}`}>
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`text-[10px] font-code-sm px-1.5 py-0.5 rounded-full font-semibold ${
                            isActive ? 'bg-white/20 text-white' : 'bg-surface-container text-secondary'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          )}
        </div>
      </div>

      {/* Footer Info & Auth Status */}
      <div className="p-space-md border-t border-outline-variant/20 bg-surface-container-low/50">
        {currentMode === 'lab' && isLoggedIn ? (
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-code-sm text-[11px] font-semibold text-outline uppercase">Sesi Panitia</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                Terotentikasi
              </span>
            </div>
            <button
              onClick={onLogout}
              className="w-full py-1.5 px-3 rounded-lg bg-surface-container hover:bg-rose-50 hover:text-rose-700 text-on-surface-variant text-xs font-semibold transition flex items-center justify-center gap-1.5 border border-outline-variant/30"
            >
              <span className="material-symbols-outlined text-sm">logout</span>
              <span>Keluar Mode Lab</span>
            </button>
          </div>
        ) : (
          <div className="text-[11px] font-code-sm text-outline leading-tight">
            <div>Sistem AI Perceptron</div>
            <div className="text-on-surface font-semibold mt-0.5">Kelompok 1 • UNM 2026</div>
          </div>
        )}
      </div>
    </aside>
  );
};
