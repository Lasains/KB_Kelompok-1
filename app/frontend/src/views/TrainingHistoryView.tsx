import React, { useState, useEffect } from 'react';
import { ModelState, EpochHistory } from '../types/perceptron';
import { exportHistoryCSV } from '../lib/api';

const LOG_PAGE_SIZE = 20;

interface TrainingHistoryViewProps {
  modelState: ModelState;
  history: EpochHistory[];
}

export const TrainingHistoryView: React.FC<TrainingHistoryViewProps> = ({ modelState, history }) => {
  const [currentPage, setCurrentPage] = useState(1);

  const logRows = history.flatMap((ep) =>
    (ep.steps && ep.steps.length > 0 ? ep.steps : []).map((step, idx) => ({
      epoch: ep.epoch,
      step,
      idx,
    }))
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [history]);

  const totalPages = Math.max(1, Math.ceil(logRows.length / LOG_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * LOG_PAGE_SIZE;
  const paginatedRows = logRows.slice(startIndex, startIndex + LOG_PAGE_SIZE);
  const endIndex = startIndex + paginatedRows.length;

  const handleExport = () => {
    exportHistoryCSV(history);
  };

  return (
    <div className="space-y-space-lg">
      {/* Header Banner & Download Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs gap-3">
        <div>
          <h2 className="font-headline-sm text-base font-bold text-on-surface flex items-center gap-1.5">
            <span className="material-symbols-outlined text-secondary text-lg">timeline</span>
            Rekapitulasi Pelatihan Perceptron (Per Epoch)
          </h2>
          <p className="font-body-sm text-xs text-on-surface-variant">
            Dokumentasi lengkap pembaruan bobot dan kalkulasi matematis manual sesuai target luaran Bab 4 Proposal.
          </p>
        </div>
        <button
          onClick={handleExport}
          className="px-4 py-2 rounded-lg bg-secondary text-white text-xs font-semibold hover:bg-secondary/90 transition shadow-xs flex items-center gap-2 self-start sm:self-auto shrink-0 active:scale-95"
        >
          <span className="material-symbols-outlined text-base">download</span>
          <span>Unduh Log Pelatihan (CSV)</span>
        </button>
      </div>

      {/* Trajectory Curves Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
        {/* Card 1: Kurva Akurasi & Error */}
        <div className="min-w-0 p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-headline-sm text-xs font-bold text-on-surface uppercase tracking-wider flex items-center gap-1.5">
              <span className="material-symbols-outlined text-emerald-600 text-base">monitoring</span>
              Kurva Akurasi Pelatihan (% vs Epoch)
            </h3>
            <span className="font-code-sm text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
              Puncak: {modelState.train_accuracy}%
            </span>
          </div>

          <div className="h-48 w-full bg-surface-container-low/40 rounded-lg p-2 border border-outline-variant/20 overflow-x-auto">
            <div className="flex items-end justify-between gap-1.5 h-full min-w-full w-max">
              {history.map((ep) => (
                <div
                  key={ep.epoch}
                  title={`Epoch ${ep.epoch}: ${ep.train_accuracy}%`}
                  className="flex-1 min-w-[24px] flex flex-col items-center h-full justify-end group relative"
                >
                  <div
                    style={{ height: `${Math.max(10, ep.train_accuracy)}%` }}
                    className="w-full max-w-[28px] bg-secondary rounded-t transition-all group-hover:bg-secondary/80 flex items-start justify-center"
                  >
                    <span className="text-[9px] text-white font-code-sm font-bold opacity-0 group-hover:opacity-100 mt-1">
                      {ep.train_accuracy}%
                    </span>
                  </div>
                  <span className="text-[10px] font-code-sm text-outline mt-1 whitespace-nowrap">
                    E{ep.epoch}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Card 2: Evolusi Bobot Sinaptik */}
        <div className="min-w-0 p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-headline-sm text-xs font-bold text-on-surface uppercase tracking-wider flex items-center gap-1.5">
              <span className="material-symbols-outlined text-secondary text-base">show_chart</span>
              Evolusi Bobot Sinaptik & Bias
            </h3>
            <div className="flex items-center gap-2 text-[10px] font-code-sm">
              <span className="text-secondary font-bold">w₁ (IPK)</span>
              <span className="text-rose-600 font-bold">w₂ (Gaji)</span>
              <span className="text-slate-700 font-bold">b (Bias)</span>
            </div>
          </div>

          <div className="max-h-48 overflow-y-auto pr-1 space-y-2 text-xs font-code-sm">
            {history.map((ep) => (
              <div key={ep.epoch} className="p-2 rounded bg-surface-container-low/60 border border-outline-variant/20 flex items-center justify-between gap-2">
                <span className="font-bold text-on-surface shrink-0">Epoch {ep.epoch}</span>
                <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
                  <span className="text-secondary">w₁ = {ep.w1.toFixed(4)}</span>
                  <span className="text-rose-600">w₂ = {ep.w2.toFixed(4)}</span>
                  <span className="text-slate-700">b = {ep.bias.toFixed(4)}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${ep.converged ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                    {ep.converged ? 'Konvergen' : 'Latih'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Epoch Detail Calculation Table */}
      <div className="p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
        <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
          <h3 className="font-headline-sm text-sm font-bold text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary text-base">table_view</span>
            Tabel Log Detail Pembaruan Bobot (Perceptron Learning Rule)
          </h3>
          <span className="font-code-sm text-xs text-outline">
            {logRows.length === 0
              ? 'Menampilkan 0 entri'
              : `Menampilkan ${startIndex + 1}–${endIndex} dari ${logRows.length} entri (Halaman ${safePage}/${totalPages})`}
          </span>
        </div>

        <div className="overflow-x-auto max-h-[420px] rounded-lg border border-outline-variant/30">
          <table className="w-full text-left text-xs font-code-sm border-collapse">
            <thead className="bg-surface-container sticky top-0 z-10 border-b border-outline-variant/30 text-on-surface">
              <tr>
                <th className="py-2.5 px-3">Epoch</th>
                <th className="py-2.5 px-3">Sampel</th>
                <th className="py-2.5 px-3">x₁ (IPK)</th>
                <th className="py-2.5 px-3">x₂ (Gaji)</th>
                <th className="py-2.5 px-3">Target (y)</th>
                <th className="py-2.5 px-3">Linear (z)</th>
                <th className="py-2.5 px-3">Pred (ŷ)</th>
                <th className="py-2.5 px-3">Error (e)</th>
                <th className="py-2.5 px-3">Δw₁</th>
                <th className="py-2.5 px-3">Δw₂</th>
                <th className="py-2.5 px-3">Δb</th>
                <th className="py-2.5 px-3">w₁ Baru</th>
                <th className="py-2.5 px-3">w₂ Baru</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {paginatedRows.map(({ epoch, step, idx }) => (
                <tr
                  key={`${epoch}-${step.sample_id}-${idx}`}
                  className={`hover:bg-surface-container-low/70 transition ${
                    step.error !== 0 ? 'bg-amber-50/40' : ''
                  }`}
                >
                  <td className="py-2 px-3 font-bold text-secondary">E{epoch}</td>
                  <td className="py-2 px-3 text-slate-600">#{step.sample_id} ({step.nama})</td>
                  <td className="py-2 px-3">{step.x1.toFixed(3)}</td>
                  <td className="py-2 px-3">{step.x2.toFixed(3)}</td>
                  <td className="py-2 px-3 font-bold">{step.target}</td>
                  <td className="py-2 px-3">{step.linear_output.toFixed(4)}</td>
                  <td className="py-2 px-3 font-semibold">{step.prediction}</td>
                  <td className={`py-2 px-3 font-bold ${step.error !== 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {step.error}
                  </td>
                  <td className="py-2 px-3 text-slate-600">{step.delta_w1.toFixed(4)}</td>
                  <td className="py-2 px-3 text-slate-600">{step.delta_w2.toFixed(4)}</td>
                  <td className="py-2 px-3 text-slate-600">{step.delta_b.toFixed(4)}</td>
                  <td className="py-2 px-3 text-secondary font-semibold">{step.w1_after.toFixed(4)}</td>
                  <td className="py-2 px-3 text-rose-600 font-semibold">{step.w2_after.toFixed(4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t border-outline-variant/20">
            <span className="text-xs text-on-surface-variant">
              Maksimal {LOG_PAGE_SIZE} data per halaman
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage(1)}
                disabled={safePage === 1}
                className="px-2.5 py-1 rounded-lg border border-outline-variant/40 text-xs font-semibold hover:bg-surface-container-low transition disabled:opacity-40"
              >
                Awal
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                className="px-2.5 py-1 rounded-lg border border-outline-variant/40 text-xs font-semibold hover:bg-surface-container-low transition disabled:opacity-40"
              >
                Sebelumnya
              </button>
              <span className="px-2.5 py-1 text-xs font-semibold text-on-surface">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage === totalPages}
                className="px-2.5 py-1 rounded-lg border border-outline-variant/40 text-xs font-semibold hover:bg-surface-container-low transition disabled:opacity-40"
              >
                Berikutnya
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage(totalPages)}
                disabled={safePage === totalPages}
                className="px-2.5 py-1 rounded-lg border border-outline-variant/40 text-xs font-semibold hover:bg-surface-container-low transition disabled:opacity-40"
              >
                Akhir
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
