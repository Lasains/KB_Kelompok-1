# Academic Perceptron – Sistem Klasifikasi Kelayakan Beasiswa Berbasis Web

> **Mata Kuliah**: Kecerdasan Buatan  
> **Program Studi**: Teknik Komputer, Jurusan Teknik Informatika dan Komputer  
> **Universitas**: Universitas Negeri Makassar (UNM) – Tahun 2026  
> **Disusun Oleh**: Kelompok 1  
> - Ahmad Anugrah Satya (250210502012)
> - Muh. Ikhsan (250210502015)
> - Amelya Rahma (250210502003)
> - Fitriani (250210500005)

---

## 📌 Ringkasan Proyek

Proyek ini mengimplementasikan algoritma **Single-Layer Perceptron dari awal (from scratch)** menggunakan Python (FastAPI) dan antarmuka web interaktif berbasis React (Vite + TypeScript + Tailwind CSS) untuk mengklasifikasikan kelayakan penerima beasiswa berdasarkan 2 fitur masukan:
1. **$X_1$ (IPK)**: Rentang nilai $1.00 - 4.00$
2. **$X_2$ (Penghasilan Orang Tua)**: Rentang nilai $\text{Rp } 500.000 - \text{Rp } 10.000.000$

Output sistem berupa klasifikasi biner:
- **1 (Layak)**: $z \ge 0$
- **0 (Tidak Layak)**: $z < 0$

Sistem desain diimplementasikan sesuai acuan resmi **Google Stitch** dan [DESAIN.md](docs/DESAIN.md) (*Academic Perceptron*).

---

## 🚀 Fitur Utama

1. **Dashboard Kelayakan Beasiswa**:
   - Kartu metrik: Akurasi Model ($100\%$), Status Konvergensi, Total Sampel ($50$), Bobot Sinaptik ($w_1, w_2$) & Bias ($b$).
   - **Arsitektur Perceptron (Live Neural Graph)**: Diagram SVG interaktif dengan slider input langsung ($X_1, X_2$), garis sinapsis bergradien, dan node aktivasi step.
2. **Prediksi Kelayakan Beasiswa**:
   - Formulir evaluasi calon penerima beasiswa baru dengan live preview normalisasi Min-Max.
   - Breakdown matematis penjumlahan linear ($z = w_1 x_1 + w_2 x_2 + b$), margin keyakinan, dan badge status berkedip.
3. **Visualisasi Algoritma Perceptron (2D Cartesian Plane)**:
   - Scatter plot 2D sebaran data mahasiswa (Layak vs Tidak Layak).
   - Garis batas keputusan dinamis (*Decision Boundary Line*): $x_2 = -\frac{w_1}{w_2} x_1 - \frac{b}{w_2}$.
   - **Epoch Iteration Scrubber**: Slider dan tombol Play/Pause untuk melihat garis batas bergerak memisahkan data pada tiap epoch.
   - **Live Testing Probe**: Titik probe interaktif untuk menguji sembarang koordinat pada bidang Kartesius secara real-time.
4. **Riwayat Training (Training History)**:
   - Kurva akurasi pelatihan dan kurva evolusi bobot ($w_1, w_2, b$).
   - Tabel detail iterasi kalkulasi per sampel data (target, prediksi, error, delta bobot).
   - Tombol **"Unduh Log Pelatihan (CSV)"** untuk lampiran laporan akhir kelompok.
5. **Manajemen Dataset Mahasiswa**:
   - Tabel 50 sampel simulasi (40 data latih, 10 data uji) lengkap dengan nilai normalisasi.
   - Pencarian data berdasarkan nama/NIM dan filter status/split.
   - Modal unggah dan validasi berkas CSV dataset kustom.
6. **Pengaturan Hyperparameters & Sistem**:
   - Konfigurasi Learning Rate ($\alpha$), batas maksimum epoch, inisialisasi bobot, dan ambang batas ($\theta$).
   - Pelatihan ulang model instan.

---

## 🛠️ Struktur Repositori

Struktur direktori disesuaikan dengan panduan repositori UAS Kecerdasan Buatan (`KB_Kelompok-01/`):

```text
KB_Kelompok-01/
├── README.md
├── requirements.txt
├── knowledge/                       # Basis pengetahuan, aturan, & parameter default
│   └── perceptron_rules.json
├── data/                            # Dataset latih & kasus uji
│   ├── dataset.csv                  # Dataset aktif (default 50 sampel, diganti saat upload CSV)
│   └── real_scholarship_dataset.csv
├── src/                             # Inti AI (Single-Layer Perceptron from scratch)
│   ├── dataset.py                   # Loader dataset & split 80:20
│   ├── knowledge.py                 # Loader basis pengetahuan JSON
│   ├── normalizer.py                # Min-Max normalizer scaler
│   └── perceptron.py                # Algoritma Rosenblatt Single-Layer Perceptron murni
├── app/                             # Antarmuka (Backend API + Frontend Web)
│   ├── main.py                      # Entry point FastAPI & CORS
│   ├── run.py                       # Runner Uvicorn
│   ├── api/routes.py                # Endpoints REST API (/train, /predict, /dataset, dll.)
│   ├── schemas/                     # Pydantic v2 schemas
│   └── frontend/                    # Vite + React 18 + TypeScript + Tailwind CSS
│       ├── src/
│       └── package.json
├── docs/                            # Dokumen proyek & artefak desain
│   ├── Brief UAS KCB.pdf
│   ├── DESAIN.md                    # Sistem desain resmi Academic Perceptron
│   ├── PRD.md                       # Product Requirements Document
│   └── stitch_designs/              # 7 Berkas HTML dan tangkapan layar desain Google Stitch
├── start.sh                         # Skrip peluncur otomatis Linux/macOS
└── start.bat                        # Skrip peluncur otomatis Windows
```

---

## 💻 Cara Menjalankan Aplikasi

### Opsi 1: Menjalankan Sekaligus via `start.sh`
```bash
./start.sh
```
Aplikasi akan membuka:
- **Frontend UI**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:8000](http://localhost:8000)
- **Dokumentasi Swagger API**: [http://localhost:8000/docs](http://localhost:8000/docs)

### Opsi 2: Menjalankan Terpisah

**Backend** (jalankan dari root proyek):
```bash
pip install -r requirements.txt
./venv/bin/python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

**Frontend**:
```bash
cd app/frontend
npm install
npm run dev
```

---

## 🛡️ Batasan & Keamanan
Sesuai aturan keamanan proyek, direktori `daftar_pustaka` dan `Dokumen` tidak disentuh atau dimodifikasi.
