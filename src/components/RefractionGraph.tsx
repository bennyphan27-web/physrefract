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

  const validRecords = records.filter((r) => !isNaN(r.sinI) && !isNaN(r.sinR));
  const { slope, rSquared, count } = calculateStatistics(records);

  // Graph geometry (SVG coordinate space 480x320)
  const PADDING = { top: 30, right: 35, bottom: 50, left: 55 };
  const WIDTH = 480;
  const HEIGHT = 320;
  const PLOT_WIDTH = WIDTH - PADDING.left - PADDING.right;
  const PLOT_HEIGHT = HEIGHT - PADDING.top - PADDING.bottom;

  const scaleX = (sinI: number) => PADDING.left + sinI * PLOT_WIDTH;
  const scaleY = (sinR: number) => PADDING.top + (1.0 - sinR) * PLOT_HEIGHT;

  const ticks = [0, 0.2, 0.4, 0.6, 0.8, 1.0];

  const theoK = n1 / n2;
  const trendX1 = scaleX(0);
  const trendY1 = scaleY(0);
  const trendX2 = scaleX(1.0);
  const trendY2 = scaleY(slope || theoK);

  return (
    <div className="phys-card p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#D9E7F5]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-[#EAF6FF] border border-[#D9E7F5] text-[#1557C0] flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-[#17243A] text-sm sm:text-base">
              Biểu đồ quan hệ sin(i) và sin(r)
            </h4>
            <p className="text-xs text-[#53647D]">
              Đồ thị thực nghiệm và đường xu hướng tuyến tính
            </p>
          </div>
        </div>

        {count >= 2 && (
          <div className="flex flex-wrap items-center gap-2 text-xs phys-metric">
            <span className="px-3 py-1.5 bg-[#ECFDF5] border border-[#BCEAD5] rounded-[10px] text-[#16A36A] font-bold">
              sin(r) ≈ {formatVNNumber(slope, 3)} × sin(i)
            </span>
            <span className="px-3 py-1.5 bg-[#EAF6FF] border border-[#D9E7F5] rounded-[10px] text-[#1557C0] font-bold">
              R² = {rSquared.toFixed(3)}
            </span>
          </div>
        )}
      </div>

      {/* SVG Plot */}
      <div className="relative w-full aspect-[480/320] select-none bg-[#F7FAFE] rounded-[16px] border border-[#D9E7F5] overflow-hidden">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full h-full">
          {/* Background grid lines */}
          {ticks.map((t) => (
            <g key={`grid-x-${t}`}>
              <line
                x1={scaleX(t)}
                y1={PADDING.top}
                x2={scaleX(t)}
                y2={HEIGHT - PADDING.bottom}
                stroke="#D9E7F5"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <text
                x={scaleX(t)}
                y={HEIGHT - PADDING.bottom + 18}
                fill="#53647D"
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
                stroke="#D9E7F5"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <text
                x={PADDING.left - 10}
                y={scaleY(t) + 3.5}
                fill="#53647D"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
                textAnchor="end"
              >
                {t.toFixed(1)}
              </text>
            </g>
          ))}

          {/* Coordinate Axes */}
          <line
            x1={PADDING.left}
            y1={scaleY(0)}
            x2={WIDTH - PADDING.right + 15}
            y2={scaleY(0)}
            stroke="#53647D"
            strokeWidth="2"
          />
          <line
            x1={PADDING.left}
            y1={scaleY(0)}
            x2={PADDING.left}
            y2={PADDING.top - 15}
            stroke="#53647D"
            strokeWidth="2"
          />

          {/* Axis Labels */}
          <text
            x={WIDTH - PADDING.right + 5}
            y={scaleY(0) + 18}
            fill="#1557C0"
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
            fill="#16A36A"
            fontSize="11"
            fontWeight="bold"
            fontFamily="JetBrains Mono, monospace"
            textAnchor="start"
          >
            ↑ Trục Y: sin(r)
          </text>

          {/* Trendline */}
          {validRecords.length >= 2 && (
            <g>
              <line
                x1={trendX1}
                y1={trendY1}
                x2={trendX2}
                y2={trendY2}
                stroke="#16A36A"
                strokeWidth="2.5"
                strokeDasharray="5 3"
                strokeOpacity="0.9"
              />
              <text
                x={trendX2 - 10}
                y={trendY2 - 8}
                fill="#16A36A"
                fontSize="10"
                fontWeight="700"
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
                <circle
                  cx={px}
                  cy={py}
                  r={isHovered ? 9 : 6.5}
                  fill="#49A8E8"
                  fillOpacity={isHovered ? 0.35 : 0.2}
                  className="transition-all"
                />
                <circle
                  cx={px}
                  cy={py}
                  r={isHovered ? 5.5 : 4.5}
                  fill="#1557C0"
                  stroke="#FFFFFF"
                  strokeWidth={isHovered ? 2 : 1.5}
                />
                <text
                  x={px + 7}
                  y={py - 6}
                  fill="#17243A"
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

        {/* Floating Tooltip */}
        {hoveredPoint && (
          <div
            className="absolute z-10 px-3 py-2 bg-white border border-[#B6D3EE] rounded-[12px] shadow-lg text-xs phys-metric text-[#17243A] pointer-events-none transform -translate-x-1/2 -translate-y-full -mt-2"
            style={{
              left: `${(scaleX(hoveredPoint.sinI) / WIDTH) * 100}%`,
              top: `${(scaleY(hoveredPoint.sinR) / HEIGHT) * 100}%`,
            }}
          >
            <div className="font-bold text-[#1557C0] mb-0.5">Điểm đo #{hoveredPoint.stt}</div>
            <div>Góc tới i = {hoveredPoint.iDeg}° → sin(i) = {hoveredPoint.sinI.toFixed(3)}</div>
            <div>Góc khúc xạ r = {hoveredPoint.rDeg}° → sin(r) = {hoveredPoint.sinR.toFixed(3)}</div>
            <div className="text-[#16A36A] font-bold mt-0.5">
              Tỉ số sin(i)/sin(r) = {formatVNNumber(hoveredPoint.ratio, 2)}
            </div>
          </div>
        )}

        {/* Empty state hint */}
        {validRecords.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-[#53647D] text-xs text-center p-4">
            <Info className="w-6 h-6 mb-1.5 text-[#49A8E8]" />
            <span className="font-semibold text-[#17243A]">Chưa có điểm dữ liệu nào trên biểu đồ</span>
            <span className="mt-0.5">Hãy đo các góc và bấm "Thêm vào bảng" hoặc "Tạo bộ dữ liệu thực nghiệm".</span>
          </div>
        )}
      </div>

      <div className="text-xs text-[#53647D] flex flex-wrap items-center justify-between gap-2 px-1">
        <span>Các điểm thực nghiệm phân bố dọc theo một đường thẳng đi qua gốc tọa độ (0, 0).</span>
        <span className="text-[#16A36A] font-bold">Tỉ số sin(i)/sin(r) không đổi</span>
      </div>
    </div>
  );
};
