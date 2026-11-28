import React, { useState, useEffect } from 'react';
import { ModelState, DataPoint, EpochHistory } from '../types/perceptron';

interface VisualizationViewProps {
  modelState: ModelState;
  dataset: DataPoint[];
  history: EpochHistory[];
}

export const VisualizationView: React.FC<VisualizationViewProps> = ({ modelState, dataset, history }) => {
  // Epoch Scrubber state
  const [selectedEpoch, setSelectedEpoch] = useState<number>(history.length > 0 ? history.length - 1 : 1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Probe testing coordinate
  const [probeIpk, setProbeIpk] = useState<number>(3.65);
  const [probeIncJt, setProbeIncJt] = useState<number>(2.5);

  const currentEpData = history[selectedEpoch] || {
    w1: modelState.w1,
    w2: modelState.w2,
    bias: modelState.bias,
    epoch: selectedEpoch,
    train_accuracy: modelState.train_accuracy,
    total_errors: 0
  };

  const activeW1 = currentEpData.w1;
  const activeW2 = currentEpData.w2;
  const activeB = currentEpData.bias;

  // Probe calculation
  const probeIpkNorm = Math.max(0, Math.min(1, (probeIpk - 1.0) / 3.0));
  const probeIncNorm = Math.max(0, Math.min(1, (probeIncJt * 1000000 - 500000) / 9500000));
  const probeZ = (activeW1 * probeIpkNorm) + (activeW2 * probeIncNorm) + activeB;
  const probePred = probeZ >= modelState.threshold ? 1 : 0;

  // Auto-play animation loop
  useEffect(() => {
    let timer: any;
    if (isPlaying) {
      timer = setInterval(() => {
        setSelectedEpoch((prev) => {
          if (prev >= history.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 700);
    }
    return () => clearInterval(timer);
  }, [isPlaying, history.length]);

  // Compute Decision Boundary Line points
  // x2_norm = - (w1/w2) * x1_norm - (b/w2)
  // We want coordinates in actual IPK (1.0 - 4.0) and Income (0.5M - 10.0M)
  // For SVG Canvas (width: 500, height: 400, padding: 40)
  const svgW = 560;
  const svgH = 420;
  const padL = 60;
  const padR = 30;
  const padT = 30;
  const padB = 50;

  const toSvgX = (ipk: number) => {
    const norm = (ipk - 1.0) / 3.0; // 0 to 1
    return padL + norm * (svgW - padL - padR);
  };

  const toSvgY = (inc: number) => {
    const norm = (inc - 500000) / 9500000; // 0 to 1
    // Y axis is inverted: 0 at bottom, 1 at top
    return svgH - padB - norm * (svgH - padT - padB);
  };

  // Line endpoints:
  // When x1_norm = 0 (IPK = 1.0) -> x2_norm = - b / w2
  // When x1_norm = 1 (IPK = 4.0) -> x2_norm = - (w1 + b) / w2
  let p1X = toSvgX(1.0);
  let p1Y = svgH / 2;
  let p2X = toSvgX(4.0);
  let p2Y = svgH / 2;

  if (Math.abs(activeW2) > 1e-6) {
    const x2_norm_at_0 = -activeB / activeW2;
    const x2_norm_at_1 = -(activeW1 + activeB) / activeW2;

    const inc_at_0 = 500000 + x2_norm_at_0 * 9500000;
    const inc_at_1 = 500000 + x2_norm_at_1 * 9500000;

    p1Y = toSvgY(inc_at_0);
    p2Y = toSvgY(inc_at_1);
  }

  return (
    <div className="space-y-space-lg">
      {/* Control Bar */}
      <div className="p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-space-md items-center">
          {/* Epoch Scrubber with Playback */}
          <div className="md:col-span-8 flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-on-surface flex items-center gap-1.5">
                <span className="material-symbols-outlined text-secondary text-base">history</span>
                Epoch Iteration Scrubber:
                <span className="font-bold text-secondary font-code-sm ml-1">
                  Epoch {selectedEpoch} / {Math.max(1, history.length - 1)}
                </span>
              </span>
              <span className="font-code-sm text-[11px] text-outline">
                Akurasi Epoch: <span className="text-emerald-700 font-bold">{currentEpData.train_accuracy}%</span> ({currentEpData.total_errors} error)
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-2 rounded-lg bg-secondary text-white hover:bg-secondary/90 transition shadow-xs flex items-center justify-center shrink-0"
                title={isPlaying ? 'Pause Animasi' : 'Play Animasi Iterasi'}
              >
                <span className="material-symbols-outlined text-base">
                  {isPlaying ? 'pause' : 'play_arrow'}
                </span>
              </button>

              <button
                onClick={() => setSelectedEpoch(Math.max(0, selectedEpoch - 1))}
                disabled={selectedEpoch <= 0}
                className="p-2 rounded-lg bg-surface-container hover:bg-surface-container-high transition text-on-surface disabled:opacity-40 shrink-0"
              >
                <span className="material-symbols-outlined text-base">skip_previous</span>
              </button>

              <input
                type="range"
                min="0"
                max={Math.max(1, history.length - 1)}
                value={selectedEpoch}
                onChange={(e) => {
                  setSelectedEpoch(parseInt(e.target.value));
                  setIsPlaying(false);
                }}
                className="accent-secondary h-2 bg-surface-container rounded-lg cursor-pointer flex-1"
              />

              <button
                onClick={() => setSelectedEpoch(Math.min(history.length - 1, selectedEpoch + 1))}
                disabled={selectedEpoch >= history.length - 1}
                className="p-2 rounded-lg bg-surface-container hover:bg-surface-container-high transition text-on-surface disabled:opacity-40 shrink-0"
              >
                <span className="material-symbols-outlined text-base">skip_next</span>
              </button>
            </div>
          </div>

          {/* Quick Stats Capsule */}
          <div className="md:col-span-4 flex items-center justify-end gap-2 text-xs font-code-sm">
            <div className="px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/30">
              <span className="text-secondary font-bold">w₁ = {activeW1.toFixed(4)}</span>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/30">
              <span className="text-rose-600 font-bold">w₂ = {activeW2.toFixed(4)}</span>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/30">
              <span className="text-on-surface font-bold">b = {activeB.toFixed(4)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2D Scatter Plot & Decision Boundary Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        {/* Plot Area (8 cols) */}
        <div className="lg:col-span-8 p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
          <div className="flex items-center justify-between pb-space-xs border-b border-outline-variant/20 mb-2">
            <div>
              <h2 className="font-headline-sm text-base font-bold text-on-surface flex items-center gap-1.5">
                <span className="material-symbols-outlined text-secondary text-lg">scatter_plot</span>
                2D Decision Boundary Space (Rosenblatt Plane)
              </h2>
              <p className="font-body-sm text-xs text-on-surface-variant">
                Sumbu X: IPK Mahasiswa (1.00 – 4.00) | Sumbu Y: Penghasilan Orang Tua (Rp 0.5M – 10M)
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-code-sm">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                Layak (Y=1)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                Tidak Layak (Y=0)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-0.5 bg-secondary font-bold"></span>
                Decision Boundary
              </span>
            </div>
          </div>

          {/* SVG Cartesian Graphic */}
          <div className="relative w-full aspect-[4/3] bg-surface-bright rounded-lg overflow-hidden border border-outline-variant/30 flex items-center justify-center">
            <svg className="w-full h-full" viewBox={`0 0 ${svgW} ${svgH}`}>
              <defs>
                <clipPath id="plotBounds">
                  <rect x={padL} y={padT} width={svgW - padL - padR} height={svgH - padT - padB} />
                </clipPath>
              </defs>

              {/* Grid Lines */}
              {[1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0].map((v) => (
                <g key={`grid-x-${v}`}>
                  <line
                    x1={toSvgX(v)}
                    y1={padT}
                    x2={toSvgX(v)}
                    y2={svgH - padB}
                    stroke="#e2e8f0"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={toSvgX(v)}
                    y={svgH - padB + 16}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#64748b"
                    fontFamily="monospace"
                  >
                    {v.toFixed(1)}
                  </text>
                </g>
              ))}

              {[0.5, 2.0, 4.0, 6.0, 8.0, 10.0].map((v) => (
                <g key={`grid-y-${v}`}>
                  <line
                    x1={padL}
                    y1={toSvgY(v * 1000000)}
                    x2={svgW - padR}
                    y2={toSvgY(v * 1000000)}
                    stroke="#e2e8f0"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL - 8}
                    y={toSvgY(v * 1000000) + 3}
                    textAnchor="end"
                    fontSize="10"
                    fill="#64748b"
                    fontFamily="monospace"
                  >
                    {v.toFixed(1)}M
                  </text>
                </g>
              ))}

              {/* Axis Labels */}
              <text
                x={(padL + svgW - padR) / 2}
                y={svgH - 12}
                textAnchor="middle"
                fontSize="11"
                fontWeight="bold"
                fill="#0b1c30"
              >
                Indeks Prestasi Kumulatif (IPK)
              </text>
              <text
                x="16"
                y={(padT + svgH - padB) / 2}
                textAnchor="middle"
                fontSize="11"
                fontWeight="bold"
                fill="#0b1c30"
                transform={`rotate(-90 16 ${(padT + svgH - padB) / 2})`}
              >
                Gaji Orang Tua (Rp)
              </text>

              {/* Decision Boundary Line */}
              <g clipPath="url(#plotBounds)">
                <line
                  x1={p1X}
                  y1={p1Y}
                  x2={p2X}
                  y2={p2Y}
                  stroke="#4b41e1"
                  strokeWidth="3.5"
                  className="transition-all duration-300"
                />
              </g>

              {/* Data Points */}
              {dataset.map((pt) => {
                const cx = toSvgX(pt.ipk);
                const cy = toSvgY(pt.penghasilan);
                const isElig = pt.label === 1;
                return (
                  <circle
                    key={pt.id}
                    cx={cx}
                    cy={cy}
                    r="4.5"
                    fill={isElig ? '#10b981' : '#ef4444'}
                    stroke="#ffffff"
                    strokeWidth="1.5"
                    className="hover:scale-150 transition cursor-pointer"
                  >
                    <title>
                      {pt.nama} ({pt.nim}) | IPK: {pt.ipk.toFixed(2)}, Gaji: Rp {pt.penghasilan.toLocaleString('id-ID')} | {isElig ? 'Layak' : 'Tidak Layak'}
                    </title>
                  </circle>
                );
              })}

              {/* Live Probe Marker */}
              <g transform={`translate(${toSvgX(probeIpk)}, ${toSvgY(probeIncJt * 1000000)})`}>
                <circle r="9" fill="none" stroke="#645efb" strokeWidth="2.5" className="animate-ping" />
                <circle r="6" fill="#645efb" stroke="#ffffff" strokeWidth="2" />
                <text x="12" y="4" fontSize="10" fontWeight="bold" fill="#4b41e1" fontFamily="monospace">
                  Probe ({probePred === 1 ? 'Layak' : 'Tidak'})
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* Live Testing Probe Controls (4 cols) */}
        <div className="lg:col-span-4 space-y-space-md">
          <div className="p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
            <h3 className="font-headline-sm text-sm font-bold text-on-surface mb-2 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-secondary text-base">my_location</span>
              Uji Koordinat Manual (Live Probe)
            </h3>
            <p className="font-body-sm text-xs text-on-surface-variant mb-space-md">
              Geser nilai untuk menempatkan titik uji langsung pada diagram Kartesius.
            </p>

            <div className="space-y-space-md">
              {/* Probe IPK */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="font-semibold text-on-surface">IPK Titik Uji:</span>
                  <span className="font-code-sm font-bold text-secondary bg-surface-container-low px-2 py-0.5 rounded">
                    {probeIpk.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min="1.00"
                  max="4.00"
                  step="0.05"
                  value={probeIpk}
                  onChange={(e) => setProbeIpk(parseFloat(e.target.value))}
                  className="accent-secondary h-1.5 bg-surface-container rounded-lg cursor-pointer w-full"
                />
              </div>

              {/* Probe Gaji */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="font-semibold text-on-surface">Penghasilan:</span>
                  <span className="font-code-sm font-bold text-on-surface bg-surface-container-low px-2 py-0.5 rounded">
                    Rp {probeIncJt.toFixed(1)} Juta
                  </span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="10.0"
                  step="0.1"
                  value={probeIncJt}
                  onChange={(e) => setProbeIncJt(parseFloat(e.target.value))}
                  className="accent-secondary h-1.5 bg-surface-container rounded-lg cursor-pointer w-full"
                />
              </div>

              {/* Probe Status Card */}
              <div className={`p-space-sm rounded-lg border transition-all ${
                probePred === 1
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}>
                <div className="flex items-center justify-between text-xs font-code-sm mb-1">
                  <span className="font-semibold uppercase">Hasil Klasifikasi Probe</span>
                  <span className={`px-2 py-0.5 rounded font-bold text-white ${probePred === 1 ? 'bg-emerald-600' : 'bg-rose-600'}`}>
                    Y = {probePred}
                  </span>
                </div>
                <div className="font-bold text-sm flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base">
                    {probePred === 1 ? 'verified' : 'cancel'}
                  </span>
                  <span>{probePred === 1 ? 'LAYAK BEASISWA' : 'TIDAK LAYAK'}</span>
                </div>
                <div className="text-[11px] font-code-sm mt-1 text-slate-600">
                  z = {probeZ.toFixed(4)} (ambang: 0.0)
                </div>
              </div>
            </div>
          </div>

          {/* Hyperplane Mathematical Legend */}
          <div className="p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
            <h4 className="font-headline-sm text-xs font-bold text-on-surface uppercase mb-2">
              Teori Batas Keputusan
            </h4>
            <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
              Persamaan garis pemisah diperoleh saat hasil penjumlahan linear bernilai nol ($z = 0$):
            </p>
            <div className="my-2 p-2 rounded bg-surface-container-low font-mono text-[11px] text-secondary font-semibold">
              w₁·x₁ + w₂·x₂ + b = 0
            </div>
            <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
              Diubah untuk sumbu Y (Penghasilan ter-normalisasi):
            </p>
            <div className="my-2 p-2 rounded bg-surface-container-low font-mono text-[11px] text-on-surface">
              x₂ = -({(activeW1 / activeW2).toFixed(3)})·x₁ - ({(activeB / activeW2).toFixed(3)})
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
