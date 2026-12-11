import React, { useState } from 'react';
import { MeasurementRecord } from '../types';
import { calculateStatistics, formatVNNumber } from '../utils/physics';
import { TrendingUp, Info } from 'lucide-react';

interface RefractionGraphProps {
  records: MeasurementRecord[];
  n1?: number;
  n2?: number;
}

export const RefractionGraph: React.FC<RefractionGraphProps> = ({
  records,
  n1 = 1.0,
  n2 = 1.5,
}) => {
  const [hoveredPoint, setHoveredPoint] = useState<MeasurementRecord | null>(null);

  // Filter valid positive records
  const validRecords = records.filter(r => !isNaN(r.sinI) && !isNaN(r.sinR));
  const { meanRatio, slope, rSquared, count } = calculateStatistics(records);

  // Graph geometry (SVG coordinate space 500x340)
  const PADDING = { top: 30, right: 35, bottom: 50, left: 55 };
  const WIDTH = 480;
  const HEIGHT = 320;
  const PLOT_WIDTH = WIDTH - PADDING.left - PADDING.right;
  const PLOT_HEIGHT = HEIGHT - PADDING.top - PADDING.bottom;

  // Domain & Range: 0 to 1.0 for both sin(i) and sin(r)
  const scaleX = (sinI: number) => PADDING.left + sinI * PLOT_WIDTH;
  const scaleY = (sinR: number) => PADDING.top + (1.0 - sinR) * PLOT_HEIGHT;

  // Grid tick values
  const ticks = [0, 0.2, 0.4, 0.6, 0.8, 1.0];

  // Theoretical line end point: at sin(i) = 1.0, sin(r) = n1/n2 = 1.0/1.5 = 0.667
  const theoK = n1 / n2;
  const trendX1 = scaleX(0);
  const trendY1 = scaleY(0);
  const trendX2 = scaleX(1.0);
  const trendY2 = scaleY(slope || theoK);

  return (
    <div className="bg-white border border-pink-200/80 rounded-2xl p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-pink-100">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-[#EDE9FE] text-[#7C3AED] rounded-lg border border-[#DDD6FE]">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">BIỂU ĐỒ QUAN HỆ sin(i) VÀ sin(r)</h4>
            <p className="text-xs text-slate-500">Đồ thị thực nghiệm và đường xu hướng tuyến tính</p>
          </div>
        </div>

        {count >= 2 && (
          <div className="flex items-center space-x-2 text-xs font-mono">
            <span className="px-2.5 py-1 bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg text-[#15803D] font-bold">
              sin(r) ≈ {formatVNNumber(slope, 3)} × sin(i)
            </span>
            <span className="px-2 py-1 bg-[#ECFEFF] border border-[#A5F3FC] rounded-lg text-[#0E7490] font-bold">
              R² = {rSquared.toFixed(3)}
            </span>
          </div>
        )}
      </div>

      {/* SVG Plot */}
      <div className="relative w-full aspect-[480/320] select-none bg-[#F8FAFC] rounded-xl border border-slate-200/80 overflow-hidden">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full h-full">
          {/* Background grid lines */}
          {ticks.map((t) => (
            <g key={`grid-x-${t}`}>
              <line
                x1={scaleX(t)}
                y1={PADDING.top}
                x2={scaleX(t)}
                y2={HEIGHT - PADDING.bottom}
                stroke="#E2E8F0"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <text
                x={scaleX(t)}
                y={HEIGHT - PADDING.bottom + 18}
                fill="#64748B"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
                textAnchor="middle"
              >
                {t.toFixed(1)}
              </text>
            </g>
          ))}

          {ticks.map((t) => (
            <g key={`grid-y-${t}`}>
              <line
                x1={PADDING.left}
                y1={scaleY(t)}
                x2={WIDTH - PADDING.right}
                y2={scaleY(t)}
                stroke="#E2E8F0"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <text
                x={PADDING.left - 10}
                y={scaleY(t) + 3.5}
                fill="#64748B"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
                textAnchor="end"
              >
                {t.toFixed(1)}
              </text>
            </g>
          ))}

          {/* Coordinate Axes */}
          {/* X Axis */}
          <line
            x1={PADDING.left}
            y1={scaleY(0)}
            x2={WIDTH - PADDING.right + 15}
            y2={scaleY(0)}
            stroke="#64748B"
            strokeWidth="2"
          />
          {/* Y Axis */}
          <line
            x1={PADDING.left}
            y1={scaleY(0)}
            x2={PADDING.left}
            y2={PADDING.top - 15}
            stroke="#64748B"
            strokeWidth="2"
          />

          {/* Axis Labels */}
          <text
            x={WIDTH - PADDING.right + 5}
            y={scaleY(0) + 18}
            fill="#0284C7"
            fontSize="11"
            fontWeight="bold"
            fontFamily="JetBrains Mono, monospace"
            textAnchor="end"
          >
            Trục X: sin(i) →
          </text>
          <text
            x={PADDING.left - 10}
            y={PADDING.top - 12}
            fill="#059669"
            fontSize="11"
            fontWeight="bold"
            fontFamily="JetBrains Mono, monospace"
            textAnchor="start"
          >
            ↑ Trục Y: sin(r)
          </text>

          {/* Trendline (Đường hồi quy tuyến tính qua gốc tọa độ) */}
          {validRecords.length >= 2 && (
            <g>
              <line
                x1={trendX1}
                y1={trendY1}
                x2={trendX2}
                y2={trendY2}
                stroke="#10B981"
                strokeWidth="2.5"
                strokeDasharray="5 3"
                strokeOpacity="0.85"
              />
              <text
                x={trendX2 - 10}
                y={trendY2 - 8}
                fill="#059669"
                fontSize="10"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
                textAnchor="end"
              >
                Đường xu hướng (k ≈ {formatVNNumber(slope, 3)})
              </text>
            </g>
          )}

          {/* Data Points */}
          {validRecords.map((r, idx) => {
            const px = scaleX(r.sinI);
            const py = scaleY(r.sinR);
            const isHovered = hoveredPoint?.id === r.id;

            return (
              <g
                key={r.id || `pt-${idx}`}
                className="cursor-pointer transition-transform"
                onMouseEnter={() => setHoveredPoint(r)}
                onMouseLeave={() => setHoveredPoint(null)}
              >
                {/* Glow ring */}
                <circle
                  cx={px}
                  cy={py}
                  r={isHovered ? 8 : 6}
                  fill="#0284C7"
                  fillOpacity={isHovered ? 0.35 : 0.15}
                  className="transition-all"
                />
                {/* Main point */}
                <circle
                  cx={px}
                  cy={py}
                  r={isHovered ? 5.5 : 4.5}
                  fill="#0284C7"
                  stroke="#FFFFFF"
                  strokeWidth={isHovered ? 2 : 1.5}
                />
                {/* Point coordinate note */}
                <text
                  x={px + 7}
                  y={py - 6}
                  fill="#1E293B"
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="bold"
                >
                  i={r.iDeg}°
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Tooltip when hovering over a point */}
        {hoveredPoint && (
          <div
            className="absolute z-10 px-3 py-2 bg-white/95 border border-cyan-300 rounded-xl shadow-lg text-xs font-mono text-slate-800 pointer-events-none transform -translate-x-1/2 -translate-y-full -mt-2 backdrop-blur-md"
            style={{
              left: `${(scaleX(hoveredPoint.sinI) / WIDTH) * 100}%`,
              top: `${(scaleY(hoveredPoint.sinR) / HEIGHT) * 100}%`,
            }}
          >
            <div className="font-bold text-cyan-800 mb-0.5">Điểm đo #{hoveredPoint.stt}</div>
            <div>Góc tới i = {hoveredPoint.iDeg}° → sin(i) = {hoveredPoint.sinI.toFixed(3)}</div>
            <div>Góc khúc xạ r = {hoveredPoint.rDeg}° → sin(r) = {hoveredPoint.sinR.toFixed(3)}</div>
            <div className="text-emerald-700 font-bold mt-0.5">
              Tỉ số sin(i)/sin(r) = {formatVNNumber(hoveredPoint.ratio, 2)}
            </div>
          </div>
        )}

        {/* Empty state hint */}
        {validRecords.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 text-xs text-center p-4">
            <Info className="w-6 h-6 mb-1 text-slate-400" />
            <span>Chưa có điểm dữ liệu nào trên biểu đồ.</span>
            <span>Hãy đo các góc và bấm "Thêm vào bảng" hoặc "Tạo bộ dữ liệu thực nghiệm".</span>
          </div>
        )}
      </div>

      <div className="text-xs text-slate-500 flex items-center justify-between px-1">
        <span>💡 Các điểm thực nghiệm phân bố dọc theo một đường thẳng đi qua gốc tọa độ (0,0).</span>
        <span className="text-emerald-700 font-semibold">Tỉ số sin(i)/sin(r) không đổi</span>
      </div>
    </div>
  );
};
