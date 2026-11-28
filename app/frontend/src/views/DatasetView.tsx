import React, { useState, useRef, useEffect } from 'react';
import { DataPoint } from '../types/perceptron';
import { uploadCsvDataset, fetchDataset } from '../lib/api';

const PAGE_SIZE = 50;

interface DatasetViewProps {
  dataset: DataPoint[];
  onUploadCsvSuccess?: (newData: DataPoint[]) => void;
}

export const DatasetView: React.FC<DatasetViewProps> = ({ dataset, onUploadCsvSuccess }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSplit, setFilterSplit] = useState<'all' | 'train' | 'test'>('all');
  const [filterLabel, setFilterLabel] = useState<'all' | '1' | '0'>('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewLines, setPreviewLines] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const trainCount = dataset.filter((d) => d.split === 'train').length;
  const testCount = dataset.filter((d) => d.split === 'test').length;

  const filteredData = dataset.filter((d) => {
    const matchesSearch =
      d.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.nim.includes(searchTerm);
    const matchesSplit = filterSplit === 'all' || d.split === filterSplit;
    const matchesLabel =
      filterLabel === 'all' || d.label.toString() === filterLabel;
    return matchesSearch && matchesSplit && matchesLabel;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterSplit, filterLabel, dataset]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedData = filteredData.slice(startIndex, startIndex + PAGE_SIZE);
  const endIndex = startIndex + paginatedData.length;

  const handleFileChange = (file: File | null) => {
    setUploadError(null);
    if (!file) {
      setSelectedFile(null);
      setPreviewLines([]);
      return;
    }
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setUploadError('Hanya berkas dengan ekstensi .csv yang diizinkan.');
      setSelectedFile(null);
      setPreviewLines([]);
      return;
    }
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = (ev.target?.result as string) || '';
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      setPreviewLines(lines.slice(0, 6));
    };
    reader.readAsText(file);
  };

  const resetModal = () => {
    setShowUploadModal(false);
    setSelectedFile(null);
    setPreviewLines([]);
    setUploadError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setUploadError('Silakan pilih berkas CSV terlebih dahulu.');
      return;
    }
    setIsUploading(true);
    setUploadError(null);
    try {
      await uploadCsvDataset(selectedFile);
      const updatedDataset = await fetchDataset();
      if (onUploadCsvSuccess) {
        onUploadCsvSuccess(updatedDataset);
      }
      resetModal();
    } catch (err: any) {
      setUploadError(err?.message || 'Gagal mengunggah berkas CSV.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-space-lg">
      {/* Top Banner & Actions */}
      <div className="p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="font-headline-sm text-base font-bold text-on-surface flex items-center gap-1.5">
            <span className="material-symbols-outlined text-secondary text-lg">dataset</span>
            Dataset Mahasiswa ({dataset.length} Sampel)
          </h2>
          <p className="font-body-sm text-xs text-on-surface-variant">
            Data terdistribusi 80% Latih ({trainCount} sampel) dan 20% Uji ({testCount} sampel) dengan normalisasi Min-Max.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowUploadModal(true)}
            className="px-3.5 py-2 rounded-lg bg-secondary text-white text-xs font-semibold hover:bg-secondary/90 transition shadow-xs flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-base">upload_file</span>
            <span>Unggah CSV</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md">
          {/* Search Input */}
          <div>
            <label className="block text-xs font-semibold text-outline mb-1">Cari Nama / NIM</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Ketik nama atau NIM..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-outline-variant/40 bg-surface-container-low/40 text-xs text-on-surface focus:outline-none focus:border-secondary"
              />
              <span className="material-symbols-outlined absolute left-2 top-2 text-sm text-outline">
                search
              </span>
            </div>
          </div>

          {/* Filter Split */}
          <div>
            <label className="block text-xs font-semibold text-outline mb-1">Partisi Split</label>
            <select
              value={filterSplit}
              onChange={(e: any) => setFilterSplit(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-outline-variant/40 bg-surface-container-low/40 text-xs text-on-surface focus:outline-none focus:border-secondary"
            >
              <option value="all">Semua Data ({dataset.length})</option>
              <option value="train">Data Latih / Train ({trainCount})</option>
              <option value="test">Data Uji / Test ({testCount})</option>
            </select>
          </div>

          {/* Filter Status */}
          <div>
            <label className="block text-xs font-semibold text-outline mb-1">Status Kelayakan</label>
            <select
              value={filterLabel}
              onChange={(e: any) => setFilterLabel(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-outline-variant/40 bg-surface-container-low/40 text-xs text-on-surface focus:outline-none focus:border-secondary"
            >
              <option value="all">Semua Status</option>
              <option value="1">Layak (Y=1)</option>
              <option value="0">Tidak Layak (Y=0)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Dataset Table */}
      <div className="p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
        <div className="flex justify-between items-center mb-3">
          <span className="font-code-sm text-xs font-semibold text-outline">
            {filteredData.length === 0
              ? 'Menampilkan 0 entri'
              : `Menampilkan ${startIndex + 1}–${endIndex} dari ${filteredData.length} entri`}
          </span>
          <span className="font-code-sm text-xs text-outline">
            Halaman {safePage} dari {totalPages}
          </span>
        </div>

        <div className="overflow-x-auto max-h-[460px] rounded-lg border border-outline-variant/30">
          <table className="w-full text-left text-xs font-code-sm border-collapse">
            <thead className="bg-surface-container sticky top-0 z-10 border-b border-outline-variant/30 text-on-surface">
              <tr>
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">NIM</th>
                <th className="py-2.5 px-3">Nama Mahasiswa</th>
                <th className="py-2.5 px-3">IPK (X₁)</th>
                <th className="py-2.5 px-3">Gaji Ortu (X₂)</th>
                <th className="py-2.5 px-3">IPK Norm</th>
                <th className="py-2.5 px-3">Gaji Norm</th>
                <th className="py-2.5 px-3">Label (Y)</th>
                <th className="py-2.5 px-3">Split</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {paginatedData.map((d) => (
                <tr key={d.id} className="hover:bg-surface-container-low/60 transition">
                  <td className="py-2 px-3 text-outline">{d.id}</td>
                  <td className="py-2 px-3 font-semibold text-on-surface">{d.nim}</td>
                  <td className="py-2 px-3">{d.nama}</td>
                  <td className="py-2 px-3 font-bold text-secondary">{d.ipk.toFixed(2)}</td>
                  <td className="py-2 px-3">Rp {d.penghasilan.toLocaleString('id-ID')}</td>
                  <td className="py-2 px-3 text-slate-600">{d.ipk_norm.toFixed(3)}</td>
                  <td className="py-2 px-3 text-slate-600">{d.penghasilan_norm.toFixed(3)}</td>
                  <td className="py-2 px-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        d.label === 1
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border border-rose-200'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${d.label === 1 ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                      {d.label === 1 ? 'Layak' : 'Tidak Layak'}
                    </span>
                  </td>
                  <td className="py-2 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] uppercase font-semibold ${
                        d.split === 'train' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {d.split}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t border-outline-variant/20">
            <span className="text-xs text-on-surface-variant">
              Maksimal {PAGE_SIZE} data per halaman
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

      {/* Rationale Min-Max Normalization */}
      <div className="p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
        <h3 className="font-headline-sm text-sm font-bold text-on-surface mb-2 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-secondary text-base">info</span>
          Mengapa Standardisasi Min-Max Krusial bagi Single-Layer Perceptron?
        </h3>
        <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed mb-2">
          Sesuai <strong>Bab 2.4 Proposal (Sinsomboonthong, 2022)</strong>, rentang nilai IPK (1.00 – 4.00) dan gaji orang tua (Rp 500.000 – Rp 10.000.000) terpaut hingga 6 digit magnitudo. Jika data tidak dinormalisasi ke rentang [0, 1], gradien penyesuaian bobot akan didominasi sepenuhnya oleh variabel penghasilan sehingga algoritma perceptron akan mengalami ledakan gradien atau gagal konvergen.
        </p>
      </div>

      {/* Modal Upload CSV (Screen 4) */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-2xl max-w-xl w-full p-space-lg shadow-xl border border-outline-variant/30 space-y-space-md">
            <div className="flex justify-between items-center pb-2 border-b border-outline-variant/20">
              <h3 className="font-headline-sm text-base font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary">cloud_upload</span>
                Unggah &amp; Pratinjau Berkas CSV Dataset
              </h3>
              <button
                onClick={resetModal}
                className="text-outline hover:text-on-surface transition"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <p className="font-body-sm text-xs text-on-surface-variant">
              Pilih berkas <code className="bg-surface-container px-1 py-0.5 rounded">.csv</code> dengan kolom minimal{' '}
              <code className="bg-surface-container px-1 py-0.5 rounded">nim,nama,ipk,penghasilan</code> (opsional:{' '}
              <code className="bg-surface-container px-1 py-0.5 rounded">label,split</code>). Backend otomatis membagi 80% data latih dan 20% data uji.
            </p>

            <form onSubmit={handleUploadSubmit} className="space-y-3">
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = e.dataTransfer.files?.[0] || null;
                  handleFileChange(dropped);
                }}
                className="cursor-pointer rounded-xl border-2 border-dashed border-outline-variant/50 hover:border-secondary bg-surface-container-low/40 p-6 text-center transition"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                  className="hidden"
                />
                <span className="material-symbols-outlined text-3xl text-secondary mb-1 block">
                  upload_file
                </span>
                {selectedFile ? (
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-on-surface">{selectedFile.name}</p>
                    <p className="text-[11px] text-on-surface-variant">
                      {(selectedFile.size / 1024).toFixed(2)} KB — klik untuk mengganti berkas
                    </p>
                  </div>
                ) : (
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-on-surface">
                      Klik untuk memilih berkas CSV atau seret ke sini
                    </p>
                    <p className="text-[11px] text-on-surface-variant">Minimal 10 baris data</p>
                  </div>
                )}
              </div>

              {previewLines.length > 0 && (
                <div className="rounded-lg border border-outline-variant/30 bg-surface-container-low/50 p-2.5">
                  <p className="text-[11px] font-semibold text-outline mb-1">Pratinjau isi berkas:</p>
                  <pre className="text-[11px] font-mono text-on-surface overflow-x-auto whitespace-pre">
                    {previewLines.join('\n')}
                  </pre>
                </div>
              )}

              {uploadError && (
                <div className="p-2 rounded bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200">
                  {uploadError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={resetModal}
                  disabled={isUploading}
                  className="px-4 py-2 rounded-lg border border-outline-variant/40 text-xs font-semibold hover:bg-surface-container-low transition disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isUploading || !selectedFile}
                  className="px-4 py-2 rounded-lg bg-secondary text-white text-xs font-semibold hover:bg-secondary/90 transition shadow-xs disabled:opacity-50"
                >
                  {isUploading ? 'Mengunggah...' : 'Unggah & Perbarui Dataset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
