import React, { useState } from 'react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const [username, setUsername] = useState('panitia');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    // Verification check (default: panitia / kelompok1unm or admin / 123456)
    setTimeout(() => {
      const u = username.trim().toLowerCase();
      const p = password.trim();

      if ((u === 'panitia' || u === 'admin') && (p === 'kelompok1unm' || p === '123456')) {
        setIsLoading(false);
        setPassword('');
        onLoginSuccess();
        onClose();
      } else {
        setIsLoading(false);
        setErrorMsg('Username atau kata sandi panitia salah. Gunakan username: panitia, password: kelompok1unm');
      }
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-space-lg shadow-2xl border border-outline-variant/30 space-y-space-md">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center">
              <span className="material-symbols-outlined text-xl">lock</span>
            </div>
            <div>
              <h3 className="font-headline-sm text-base font-bold text-on-surface">
                Otentikasi Panitia Seleksi
              </h3>
              <p className="text-xs text-on-surface-variant font-body-sm">
                Akses Mode Laboratorium AI &amp; Audit Model
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-outline hover:text-on-surface transition p-1 rounded-lg hover:bg-surface-container-low"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Info Banner */}
        <div className="p-3 rounded-lg bg-surface-container-low/70 border border-outline-variant/20 text-xs text-on-surface-variant leading-relaxed">
          Area ini memuat fitur pelatihan algoritma, modifikasi dataset, dan visualisasi bobot neural. Khusus untuk panitia beasiswa BAAK &amp; penguji akademik.
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-space-md">
          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1 font-label-md">
              Username Panitia
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="panitia atau admin"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-outline-variant/40 bg-surface-container-low/40 text-xs font-mono text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary/20"
              />
              <span className="material-symbols-outlined absolute left-2.5 top-2.5 text-base text-outline">
                badge
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1 font-label-md">
              Kata Sandi (Password)
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-outline-variant/40 bg-surface-container-low/40 text-xs text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary/20"
              />
              <span className="material-symbols-outlined absolute left-2.5 top-2.5 text-base text-outline">
                key
              </span>
            </div>
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200 flex items-start gap-1.5">
              <span className="material-symbols-outlined text-base mt-0.5 shrink-0">error</span>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Preset Helper for Presentation Demo */}
          <div className="p-2 rounded bg-indigo-50/70 border border-indigo-100 text-[11px] text-indigo-900 flex items-center justify-between">
            <span>Kredensial Demo Ujian:</span>
            <code className="font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-indigo-200">
              panitia / kelompok1unm
            </code>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-3 rounded-lg border border-outline-variant/40 text-xs font-semibold text-on-surface hover:bg-surface-container-low transition"
            >
              Kembali ke Mode Mahasiswa
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 py-2 px-3 rounded-lg bg-secondary text-white text-xs font-semibold hover:bg-secondary/90 transition shadow-xs flex items-center justify-center gap-1.5 active:scale-95"
            >
              <span className="material-symbols-outlined text-sm">login</span>
              <span>{isLoading ? 'Memverifikasi...' : 'Masuk Mode Lab'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
