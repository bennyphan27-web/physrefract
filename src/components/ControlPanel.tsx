import React from 'react';
import { Plus, Minus, RotateCcw, PlusCircle, Sliders, Eye, Check } from 'lucide-react';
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
    <div className="phys-card p-4 sm:p-5 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3 pb-3.5 border-b border-[#D9E7F5]">
        <div className="w-10 h-10 rounded-[14px] bg-[#EAF6FF] border border-[#D9E7F5] text-[#1557C0] flex items-center justify-center shrink-0">
          <Sliders className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h3 className="font-bold text-[#17243A] text-base leading-snug">Điều chỉnh góc tới</h3>
          <p className="text-xs text-[#53647D]">Thay đổi góc tới i và quan sát góc khúc xạ r</p>
        </div>
      </div>

      {/* Prominent Scientific Readout Tiles (NutriFuture Metric Style) */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3.5 bg-[#F7FAFE] border border-[#D9E7F5] rounded-[16px] text-center">
          <div className="text-[11px] uppercase font-bold tracking-wider text-[#53647D]">
            Góc tới i
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#1557C0] phys-metric mt-1">
            {iDeg}°
          </div>
        </div>
        <div className="p-3.5 bg-[#EAF6FF]/75 border border-[#B6D3EE] rounded-[16px] text-center">
          <div className="text-[11px] uppercase font-bold tracking-wider text-[#53647D]">
            Góc khúc xạ r
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#0284C7] phys-metric mt-1">
            {isMeasured ? `${rDeg.toFixed(1)}°` : '???°'}
          </div>
        </div>
      </div>

      {/* Main Slider & Touch-Friendly +/- Buttons */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-[#53647D]">
          <span>0° (Pháp tuyến)</span>
          <span className="text-[#1557C0] phys-metric font-bold text-sm">i = {iDeg}°</span>
          <span>80° (Nghiêng)</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            disabled={iDeg <= 0}
            className="w-11 h-11 shrink-0 flex items-center justify-center rounded-[12px] bg-[#F7FAFE] hover:bg-[#EAF6FF] text-[#17243A] disabled:opacity-40 disabled:cursor-not-allowed border border-[#D9E7F5] transition-colors active:scale-95 cursor-pointer"
            title="Giảm 1 độ"
            aria-label="Giảm 1 độ"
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
            aria-label="Thanh trượt điều chỉnh góc tới i"
            className="phys-slider w-full"
          />

          <button
            type="button"
            onClick={() => handleStep(1)}
            disabled={iDeg >= 80}
            className="w-11 h-11 shrink-0 flex items-center justify-center rounded-[12px] bg-[#F7FAFE] hover:bg-[#EAF6FF] text-[#17243A] disabled:opacity-40 disabled:cursor-not-allowed border border-[#D9E7F5] transition-colors active:scale-95 cursor-pointer"
            title="Tăng 1 độ"
            aria-label="Tăng 1 độ"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Fast Presets */}
        <div className="space-y-1.5 pt-1">
          <div className="text-xs text-[#53647D] font-semibold">Góc nhanh:</div>
          <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {PRESET_ANGLES.map((angle) => (
              <button
                key={angle}
                type="button"
                onClick={() => onAngleChange(angle)}
                className={`min-h-[40px] px-2 text-xs sm:text-sm phys-metric font-bold rounded-[12px] border transition-all cursor-pointer ${
                  iDeg === angle
                    ? 'bg-[#1557C0] text-white border-[#1557C0] shadow-[0_4px_12px_-2px_rgba(21,87,192,0.28)]'
                    : 'bg-white hover:bg-[#EAF6FF] text-[#17243A] border-[#D9E7F5] hover:border-[#49A8E8]'
                }`}
              >
                {angle}°
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Action Buttons */}
      <div className={`grid grid-cols-1 ${canAddToTable ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-2.5 pt-1`}>
        <button
          type="button"
          onClick={onReset}
          className="phys-btn phys-btn-secondary w-full"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span>Đặt lại góc</span>
        </button>

        <button
          type="button"
          onClick={onMeasure}
          className={`phys-btn w-full ${
            isMeasured
              ? 'bg-[#ECFDF5] text-[#16A36A] border border-[#BCEAD5] hover:bg-[#DCFCE7]'
              : 'phys-btn-cyan'
          }`}
        >
          {isMeasured ? <Check className="w-4 h-4 shrink-0" /> : <Eye className="w-4 h-4 shrink-0" />}
          <span>{isMeasured ? 'Đã đo góc' : 'Đo góc'}</span>
        </button>

        {canAddToTable && (
          <button
            type="button"
            onClick={onAddToTable}
            disabled={!isMeasured}
            className="phys-btn phys-btn-primary w-full"
            title={!isMeasured ? 'Em cần bấm [Đo góc] trước khi thêm vào bảng' : 'Thêm kết quả đo vào bảng số liệu'}
          >
            <PlusCircle className="w-4 h-4 shrink-0" />
            <span>Thêm vào bảng</span>
          </button>
        )}
      </div>

      {/* Auxiliary Settings: Laser Color & Protractor Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-[#D9E7F5] text-xs text-[#53647D]">
        <div className="flex items-center gap-2.5">
          <span className="font-semibold">Tia Laser:</span>
          <div className="flex items-center gap-2">
            {LASER_COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => onLaserColorChange(c.value)}
                style={{ backgroundColor: c.value }}
                className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                  laserColor === c.value
                    ? 'border-[#17243A] scale-110 ring-2 ring-[#49A8E8]/50'
                    : 'border-white shadow-xs opacity-75 hover:opacity-100'
                }`}
                title={c.label}
                aria-label={c.label}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 min-h-[36px] cursor-pointer select-none text-[#17243A] font-medium">
            <input
              type="checkbox"
              checked={showProtractor}
              onChange={onToggleProtractor}
              className="w-4 h-4 rounded border-[#B6D3EE] text-[#1557C0] focus:ring-[#49A8E8]"
            />
            <span>Thước đo độ</span>
          </label>

          <label className="flex items-center gap-2 min-h-[36px] cursor-pointer select-none text-[#17243A] font-medium">
            <input
              type="checkbox"
              checked={showReflection}
              onChange={onToggleReflection}
              className="w-4 h-4 rounded border-[#B6D3EE] text-[#1557C0] focus:ring-[#49A8E8]"
            />
            <span>Tia phản xạ</span>
          </label>
        </div>
      </div>
    </div>
  );
};
