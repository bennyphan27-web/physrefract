import React from 'react';
import { Plus, Minus, RotateCcw, PlusCircle, CheckCircle2, Sliders, Eye, Sun } from 'lucide-react';
import { calculateRefraction } from '../utils/physics';

interface ControlPanelProps {
  iDeg: number;
  onAngleChange: (angle: number) => void;
  onReset: () => void;
  onMeasure: () => void;
  onAddToTable: () => void;
  isMeasured: boolean;
  canAddToTable?: boolean;
  n1?: number;
  n2?: number;
  laserColor: string;
  onLaserColorChange: (color: string) => void;
  showProtractor: boolean;
  onToggleProtractor: () => void;
  showReflection: boolean;
  onToggleReflection: () => void;
}

const PRESET_ANGLES = [0, 20, 40, 60, 80];

const LASER_COLORS = [
  { label: 'Đỏ (650nm)', value: '#ef4444' },
  { label: 'Lục (532nm)', value: '#10b981' },
  { label: 'Lam (450nm)', value: '#3b82f6' },
  { label: 'Tím (405nm)', value: '#a855f7' },
];

export const ControlPanel: React.FC<ControlPanelProps> = ({
  iDeg,
  onAngleChange,
  onReset,
  onMeasure,
  onAddToTable,
  isMeasured,
  canAddToTable = true,
  n1 = 1.0,
  n2 = 1.5,
  laserColor,
  onLaserColorChange,
  showProtractor,
  onToggleProtractor,
  showReflection,
  onToggleReflection,
}) => {
  const { rDeg } = calculateRefraction(iDeg, n1, n2);

  const handleStep = (delta: number) => {
    const next = Math.min(85, Math.max(0, iDeg + delta));
    onAngleChange(next);
  };

  return (
    <div className="bg-white/95 border border-pink-200/80 rounded-2xl p-5 shadow-xs space-y-5">
      {/* Title & Large Interactive Readout */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-pink-100">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-emerald-50 rounded-xl text-emerald-700 border border-emerald-200 shadow-2xs">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">ĐIỀU CHỈNH GÓC TỚI</h3>
            <p className="text-xs text-slate-500">Thay đổi góc tới i và quan sát góc khúc xạ r</p>
          </div>
        </div>

        {/* Big angle displays (Pastel Peach & Pastel Cyan) */}
        <div className="flex items-center space-x-2">
          <div className="px-4 py-2 bg-[#FEF3C7]/90 border border-[#FDE68A] rounded-xl text-center shadow-2xs">
            <div className="text-[10px] uppercase font-bold tracking-wider text-amber-800">Góc tới i</div>
            <div className="text-2xl font-black text-amber-950 font-mono">
              {isMeasured ? `${iDeg}°` : `${iDeg}°`}
            </div>
          </div>
          <div className="px-4 py-2 bg-[#CFFAFE]/90 border border-[#A5F3FC] rounded-xl text-center shadow-2xs">
            <div className="text-[10px] uppercase font-bold tracking-wider text-cyan-800">Góc khúc xạ r</div>
            <div className="text-2xl font-black text-cyan-950 font-mono">
              {isMeasured ? `${rDeg.toFixed(1)}°` : '???°'}
            </div>
          </div>
        </div>
      </div>

      {/* Main Slider & Quick Increment Buttons */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>0° (Pháp tuyến)</span>
          <span className="text-pink-700 font-mono font-bold text-sm bg-pink-50 px-2 py-0.5 rounded-md border border-pink-200/70">i = {iDeg}°</span>
          <span>80° (Nghiêng)</span>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => handleStep(-1)}
            disabled={iDeg <= 0}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-pink-50/70 hover:bg-pink-100 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed border border-pink-200/70 transition-all active:scale-95 shadow-2xs cursor-pointer"
            title="Giảm 1 độ"
          >
            <Minus className="w-4 h-4" />
          </button>

          <input
            type="range"
            min="0"
            max="80"
            step="1"
            value={iDeg}
            onChange={(e) => onAngleChange(Number(e.target.value))}
            className="w-full h-3 bg-pink-100 rounded-lg appearance-none cursor-pointer accent-pink-600 hover:accent-pink-500 transition-all focus:outline-none focus:ring-2 focus:ring-pink-400/40"
          />

          <button
            onClick={() => handleStep(1)}
            disabled={iDeg >= 80}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-pink-50/70 hover:bg-pink-100 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed border border-pink-200/70 transition-all active:scale-95 shadow-2xs cursor-pointer"
            title="Tăng 1 độ"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Fast presets */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-slate-500 font-medium">Góc nhanh:</span>
          <div className="flex items-center space-x-1.5 sm:space-x-2">
            {PRESET_ANGLES.map((angle) => (
              <button
                key={angle}
                onClick={() => onAngleChange(angle)}
                className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg border transition-all cursor-pointer ${
                  iDeg === angle
                    ? 'bg-pink-600 text-white border-pink-600 shadow-2xs'
                    : 'bg-white hover:bg-pink-50 text-slate-700 border-pink-200/70 hover:text-pink-900'
                }`}
              >
                {angle}°
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
        <button
          onClick={onReset}
          className="flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 font-medium text-sm transition-all active:scale-98 shadow-2xs"
        >
          <RotateCcw className="w-4 h-4 text-slate-500" />
          <span>Đặt lại góc</span>
        </button>

        <button
          onClick={onMeasure}
          className={`flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl font-bold text-sm transition-all active:scale-98 shadow-sm ${
            isMeasured
              ? 'bg-cyan-50 text-cyan-800 border border-cyan-300'
              : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-900/20 hover:scale-102'
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>{isMeasured ? '✓ Đã đo góc' : '📐 ĐO GÓC'}</span>
        </button>

        {canAddToTable && (
          <button
            onClick={onAddToTable}
            disabled={!isMeasured}
            className={`flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl font-bold text-sm transition-all active:scale-98 shadow-sm ${
              isMeasured
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/20 hover:scale-102 cursor-pointer'
                : 'bg-slate-100 text-slate-400 border border-slate-200 opacity-60 cursor-not-allowed'
            }`}
            title={!isMeasured ? 'Em cần bấm [📐 ĐO GÓC] trước khi thêm vào bảng' : 'Thêm kết quả đo vào bảng số liệu'}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Thêm vào bảng</span>
          </button>
        )}
      </div>

      {/* Auxiliary Settings: Color & Protractor Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
        <div className="flex items-center space-x-2">
          <span>Tia Laser:</span>
          <div className="flex items-center space-x-1.5">
            {LASER_COLORS.map((c) => (
              <button
                key={c.value}
                onClick={() => onLaserColorChange(c.value)}
                style={{ backgroundColor: c.value }}
                className={`w-5 h-5 rounded-full border-2 transition-all ${
                  laserColor === c.value
                    ? 'border-slate-900 scale-110 shadow-sm'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
                title={c.label}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <label className="flex items-center space-x-1.5 cursor-pointer select-none text-slate-600 hover:text-slate-900">
            <input
              type="checkbox"
              checked={showProtractor}
              onChange={onToggleProtractor}
              className="rounded bg-white border-slate-300 text-emerald-600 focus:ring-emerald-500/30"
            />
            <span>Thước đo độ</span>
          </label>

          <label className="flex items-center space-x-1.5 cursor-pointer select-none text-slate-600 hover:text-slate-900">
            <input
              type="checkbox"
              checked={showReflection}
              onChange={onToggleReflection}
              className="rounded bg-white border-slate-300 text-emerald-600 focus:ring-emerald-500/30"
            />
            <span>Tia phản xạ</span>
          </label>
        </div>
      </div>
    </div>
  );
};
