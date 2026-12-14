import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { degToRad, calculateRefraction } from '../utils/physics';
import { Eye, Zap, Compass, RotateCcw } from 'lucide-react';

interface SimulationCanvasProps {
  iDeg: number;
  onAngleChange: (angle: number) => void;
  n1?: number;
  n2?: number;
  medium1Name?: string;
  medium2Name?: string;
  laserColor?: string;
  showProtractor?: boolean;
  showNormals?: boolean;
  showReflection?: boolean;
  showLabels?: boolean;
  isMeasured?: boolean;
  onMeasure?: () => void;
}

export const SimulationCanvas: React.FC<SimulationCanvasProps> = ({
  iDeg,
  onAngleChange,
  n1 = 1.0,
  n2 = 1.5,
  medium1Name = 'KHÔNG KHÍ',
  medium2Name = 'THỦY TINH',
  laserColor = '#ef4444', // red 500
  showProtractor = true,
  showNormals = true,
  showReflection = true,
  showLabels = true,
  isMeasured = false,
  onMeasure,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Center coordinates (Point of incidence I)
  const CX = 300;
  const CY = 220;
  const GLASS_RADIUS = 165;
  const PROTRACTOR_RADIUS = 195;
  const LASER_DISTANCE = 190;

  // Physics calculation
  const { rDeg, sinI, sinR, isTotalInternalReflection } = useMemo(
    () => calculateRefraction(iDeg, n1, n2),
    [iDeg, n1, n2]
  );

  // Incident ray emitter coords (in top-left quadrant)
  const iRad = degToRad(iDeg);
  const laserX = CX - LASER_DISTANCE * Math.sin(iRad);
  const laserY = CY - LASER_DISTANCE * Math.cos(iRad);

  // Refracted ray end coords (in bottom-right quadrant)
  const rRad = degToRad(rDeg);
  const RAY_OUT_LENGTH = 205;
  const refractedX = CX + RAY_OUT_LENGTH * Math.sin(rRad);
  const refractedY = CY + RAY_OUT_LENGTH * Math.cos(rRad);

  // Reflected ray (in top-right quadrant)
  const reflectedX = CX + 180 * Math.sin(iRad);
  const reflectedY = CY - 180 * Math.cos(iRad);

  // Laser body orientation angle
  const laserAngleDeg = -iDeg; // pointing towards (CX, CY)

  // Drag interaction to rotate laser directly in SVG
  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    (e.target as Element).setPointerCapture?.(e.pointerId);
    handlePointerMove(e);
  };

  const handlePointerMove = useCallback((e: React.PointerEvent | PointerEvent) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    // Scale to viewBox coordinates
    const scaleX = 600 / rect.width;
    const scaleY = 440 / rect.height;
    const x = clientX * scaleX;
    const y = clientY * scaleY;

    // We only allow incident light in top-left region (x <= CX and y <= CY)
    const dx = CX - x;
    const dy = CY - y;

    if (dy > 5) {
      let angleRad = Math.atan2(dx, dy);
      let angleDeg = (angleRad * 180) / Math.PI;
      // Clamp between 0° and 85°
      if (angleDeg < 0) angleDeg = 0;
      if (angleDeg > 85) angleDeg = 85;
      onAngleChange(Math.round(angleDeg));
    }
  }, [CX, CY, onAngleChange]);

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    try {
      (e.target as Element).releasePointerCapture?.(e.pointerId);
    } catch {
      // ignore
    }
  };

  // Helper for drawing angle arcs
  const describeArc = (
    centerX: number,
    centerY: number,
    radius: number,
    startAngleDeg: number,
    endAngleDeg: number,
    sweepFlag: number = 1
  ) => {
    const startRad = degToRad(startAngleDeg);
    const endRad = degToRad(endAngleDeg);
    const x1 = centerX + radius * Math.cos(startRad);
    const y1 = centerY + radius * Math.sin(startRad);
    const x2 = centerX + radius * Math.cos(endRad);
    const y2 = centerY + radius * Math.sin(endRad);
    const largeArcFlag = Math.abs(endAngleDeg - startAngleDeg) <= 180 ? '0' : '1';
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} ${sweepFlag} ${x2} ${y2}`;
  };

  // Arc path for angle i: from normal (top, -90°) counter-clockwise to incident ray (-90° - i)
  const arcIPath = useMemo(() => {
    if (iDeg < 1) return '';
    const startAngle = -90;
    const endAngle = -90 - iDeg;
    return describeArc(CX, CY, 45, startAngle, endAngle, 0);
  }, [CX, CY, iDeg]);

  // Arc path for angle r: from normal (bottom, 90°) counter-clockwise or clockwise to refracted ray (90° - r)
  const arcRPath = useMemo(() => {
    if (rDeg < 1) return '';
    const startAngle = 90;
    const endAngle = 90 - rDeg;
    return describeArc(CX, CY, 42, startAngle, endAngle, 0);
  }, [CX, CY, rDeg]);

  // Protractor tick generation (1°, 5°, 10° marks measured radially from Normal NN' across all 360°)
  const protractorTicks = useMemo(() => {
    const ticks: Array<{
      quadrant: 'TL' | 'TR' | 'BL' | 'BR';
      deg: number;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      isCard: boolean;
      isMajor: boolean;
      isSemi: boolean;
      labelAngle?: { textX: number; textY: number; rotDeg: number; displayDeg: number };
    }> = [];

    // All 4 quadrants (continuous 360° circular protractor):
    // TL: Top-left (0° Top Normal to 90° Left Interface)
    // TR: Top-right (0° Top Normal to 90° Right Interface)
    // BL: Bottom-left (0° Bottom Normal to 90° Left Interface)
    // BR: Bottom-right (0° Bottom Normal to 90° Right Interface)
    const quadrants: Array<{ name: 'TL' | 'TR' | 'BL' | 'BR'; signX: number; signY: number }> = [
      { name: 'TL', signX: -1, signY: -1 },
      { name: 'TR', signX: 1, signY: -1 },
      { name: 'BL', signX: -1, signY: 1 },
      { name: 'BR', signX: 1, signY: 1 },
    ];

    quadrants.forEach((q) => {
      for (let deg = 0; deg <= 90; deg += 1) {
        // Avoid duplicate ticks at shared cardinal axes
        if (deg === 0 && (q.name === 'TR' || q.name === 'BL')) continue;
        if (deg === 90 && (q.name === 'TR' || q.name === 'BL')) continue;

        const rad = degToRad(deg);
        const sinV = Math.sin(rad);
        const cosV = Math.cos(rad);

        const isCard = deg === 0 || deg === 90;
        const isMajor = !isCard && deg % 10 === 0;
        const isSemi = !isCard && !isMajor && deg % 5 === 0;

        const tickLength = isCard ? 17 : isMajor ? 14 : isSemi ? 9 : 5;
        const rInner = PROTRACTOR_RADIUS - tickLength;
        const rOuter = PROTRACTOR_RADIUS;

        // Strictly radial lines concentric with point of incidence (CX, CY)
        const x1 = CX + q.signX * rInner * sinV;
        const y1 = CY + q.signY * rInner * cosV;
        const x2 = CX + q.signX * rOuter * sinV;
        const y2 = CY + q.signY * rOuter * cosV;

        let labelAngle = undefined;
        if (isMajor) {
          const textR = PROTRACTOR_RADIUS - 27;
          const textX = CX + q.signX * textR * sinV;
          const textY = CY + q.signY * textR * cosV;
          // Tangential rotation keeping numbers upright in all 4 quadrants
          const rotDeg = q.name === 'TR' || q.name === 'BL' ? deg : -deg;
          labelAngle = { textX, textY, rotDeg, displayDeg: deg };
        }

        ticks.push({
          quadrant: q.name,
          deg,
          x1,
          y1,
          x2,
          y2,
          isCard,
          isMajor,
          isSemi,
          labelAngle,
        });
      }
    });

    return ticks;
  }, [CX, CY, PROTRACTOR_RADIUS]);

  return (
    <div className="phys-card relative w-full overflow-hidden">
      {/* Top Header & Live Telemetry Readouts */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-5 py-3 bg-white border-b border-[#D9E7F5]">
        <div className="min-w-0">
          <div className="text-xs sm:text-sm font-bold text-[#17243A]">
            Mô phỏng 2D thời gian thực
          </div>
          <div className="text-[11px] sm:text-xs text-[#53647D]">
            <span className="sm:hidden">Kéo Laser để xoay</span>
            <span className="hidden sm:inline">
              Kéo trực tiếp nguồn sáng hoặc dùng thanh trượt điều chỉnh
            </span>
          </div>
        </div>

        {/* Live dynamic angle readouts */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#EAF6FF] border border-[#D9E7F5] rounded-[12px] text-[#1557C0] phys-metric font-bold text-xs sm:text-sm">
            <span className="text-[#53647D] text-[11px] font-sans font-semibold">i =</span>
            <span>{iDeg}°</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F0F9FF] border border-[#B6D3EE] rounded-[12px] text-[#0284C7] phys-metric font-bold text-xs sm:text-sm">
            <span className="text-[#53647D] text-[11px] font-sans font-semibold">r =</span>
            <span>{isMeasured ? `${rDeg.toFixed(1)}°` : '???°'}</span>
          </div>
        </div>
      </div>

      {/* SVG Canvas Container (High-contrast optical dark stage) */}
      <div className="relative w-full aspect-[600/440] select-none touch-none bg-radial from-[#0F1B2E] via-[#091221] to-[#050A14]">
        <svg
          ref={svgRef}
          viewBox="0 0 600 440"
          className="w-full h-full cursor-crosshair"
          onPointerDown={isDragging ? undefined : undefined}
          onPointerMove={isDragging ? handlePointerMove : undefined}
          onPointerUp={isDragging ? handlePointerUp : undefined}
        >
          <defs>
            {/* Glow filter for Laser beam */}
            <filter id="laserGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Subtle glass gradient */}
            <radialGradient id="glassGradient" cx="50%" cy="0%" r="90%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.25" />
              <stop offset="60%" stopColor="#0284c7" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#0369a1" stopOpacity="0.32" />
            </radialGradient>

            {/* Medium 1 Air gradient */}
            <linearGradient id="airGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f172a" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#1e293b" stopOpacity="0.15" />
            </linearGradient>

            {/* Laser pointer head marker */}
            <linearGradient id="laserBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="50%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>

          {/* BACKGROUND MEDIUMS */}
          {/* Môi trường 1: Không khí (Top half) */}
          <rect
            x="0"
            y="0"
            width="600"
            height={CY}
            fill="url(#airGradient)"
          />

          {/* MÔI TRƯỜNG 2: BÁN TRỤ THỦY TINH (Semicircular Glass Block) */}
          {/* Semicircle with center at CX, CY pointing downwards */}
          <path
            d={`M ${CX - GLASS_RADIUS} ${CY} A ${GLASS_RADIUS} ${GLASS_RADIUS} 0 0 0 ${CX + GLASS_RADIUS} ${CY} Z`}
            fill="url(#glassGradient)"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeOpacity="0.5"
            className="transition-all duration-300"
          />

          {/* Glass edge highlights */}
          <path
            d={`M ${CX - GLASS_RADIUS + 4} ${CY + 2} A ${GLASS_RADIUS - 4} ${GLASS_RADIUS - 4} 0 0 0 ${CX + GLASS_RADIUS - 4} ${CY + 2}`}
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="1"
            strokeOpacity="0.3"
          />

          {/* PROTRACTOR (Thước đo góc 360° liên tục 4 góc phần tư, phân cấp 1°/5°/10°) */}
          {showProtractor && (
            <g>
              {/* Full 360° Concentric Circles */}
              <circle
                cx={CX}
                cy={CY}
                r={PROTRACTOR_RADIUS}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.25"
                strokeOpacity="0.6"
              />
              <circle
                cx={CX}
                cy={CY}
                r={PROTRACTOR_RADIUS - 14}
                fill="none"
                stroke="#0ea5e9"
                strokeWidth="0.75"
                strokeOpacity="0.3"
              />

              {/* Graduated Ticks & Tangential Degree Numbers across all 4 Quadrants */}
              {protractorTicks.map((t, idx) => (
                <g key={`tick-${t.quadrant}-${t.deg}-${idx}`}>
                  <line
                    x1={t.x1}
                    y1={t.y1}
                    x2={t.x2}
                    y2={t.y2}
                    stroke={
                      t.isCard
                        ? '#a5f3fc'
                        : t.isMajor
                        ? '#67e8f9'
                        : t.isSemi
                        ? '#38bdf8'
                        : '#7b93ad'
                    }
                    strokeWidth={t.isCard ? 2 : t.isMajor ? 1.55 : t.isSemi ? 1.1 : 0.75}
                    strokeOpacity={t.isCard ? 0.95 : t.isMajor ? 0.9 : t.isSemi ? 0.72 : 0.6}
                    strokeLinecap="round"
                  />
                  {t.labelAngle && (
                    <text
                      transform={`translate(${t.labelAngle.textX.toFixed(2)}, ${t.labelAngle.textY.toFixed(2)}) rotate(${t.labelAngle.rotDeg})`}
                      fill="#7dd3fc"
                      fontSize="9.5"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="600"
                      textAnchor="middle"
                      dominantBaseline="central"
                      opacity="0.95"
                    >
                      {t.labelAngle.displayDeg}°
                    </text>
                  )}
                </g>
              ))}

              {/* Cardinal 0° (on Normal NN') and 90° (on Interface) Markings */}
              <text
                x={CX - 13}
                y={CY - (PROTRACTOR_RADIUS - 27)}
                fill="#fcd34d"
                fontSize="10"
                fontWeight="bold"
                fontFamily="JetBrains Mono, monospace"
                textAnchor="middle"
                dominantBaseline="central"
              >
                0°
              </text>
              <text
                x={CX}
                y={CY + PROTRACTOR_RADIUS + 14}
                fill="#67e8f9"
                fontSize="10.5"
                fontWeight="bold"
                fontFamily="JetBrains Mono, monospace"
                textAnchor="middle"
              >
                0°
              </text>
              <text
                x={CX - PROTRACTOR_RADIUS - 7}
                y={CY - 7}
                fill="#7dd3fc"
                fontSize="10.5"
                fontWeight="bold"
                fontFamily="JetBrains Mono, monospace"
                textAnchor="end"
              >
                90°
              </text>
              <text
                x={CX + PROTRACTOR_RADIUS + 7}
                y={CY - 7}
                fill="#7dd3fc"
                fontSize="10.5"
                fontWeight="bold"
                fontFamily="JetBrains Mono, monospace"
                textAnchor="start"
              >
                90°
              </text>

              {/* Angle Intersection Markers on Protractor Rim */}
              {iDeg > 0 && (
                <circle
                  cx={CX - PROTRACTOR_RADIUS * Math.sin(iRad)}
                  cy={CY - PROTRACTOR_RADIUS * Math.cos(iRad)}
                  r="4"
                  fill="#f59e0b"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  className="animate-pulse"
                />
              )}
              {rDeg > 0 && (
                <circle
                  cx={CX + PROTRACTOR_RADIUS * Math.sin(rRad)}
                  cy={CY + PROTRACTOR_RADIUS * Math.cos(rRad)}
                  r="4"
                  fill="#06b6d4"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  className="animate-pulse"
                />
              )}
            </g>
          )}

          {/* MẶT PHÂN CÁCH (Interface Line) */}
          <line
            x1="20"
            y1={CY}
            x2="580"
            y2={CY}
            stroke="#94a3b8"
            strokeWidth="1.5"
            strokeOpacity="0.8"
          />

          {/* PHÁP TUYẾN NN' (Normal Line) */}
          {showNormals && (
            <g>
              <line
                x1={CX}
                y1="35"
                x2={CX}
                y2="405"
                stroke="#10b981"
                strokeWidth="1.75"
                strokeDasharray="6 4"
                strokeOpacity="0.85"
              />
              {/* Normal Labels */}
              <text
                x={CX + 8}
                y="52"
                fill="#34d399"
                fontSize="12"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                N (Pháp tuyến)
              </text>
              <text
                x={CX + 8}
                y="395"
                fill="#34d399"
                fontSize="12"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                N'
              </text>
            </g>
          )}

          {/* ANGLE ARCS & LABELS */}
          {/* Incident Angle Arc (i) */}
          {arcIPath && (
            <g>
              <path
                d={arcIPath}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* i angle badge at center */}
              <g transform={`translate(${CX - 28 * Math.sin(degToRad(iDeg / 2))}, ${CY - 28 * Math.cos(degToRad(iDeg / 2))})`}>
                <circle r="10" fill="#78350f" stroke="#f59e0b" strokeWidth="1" />
                <text
                  x="0"
                  y="3.5"
                  fill="#fef3c7"
                  fontSize="9"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="JetBrains Mono, monospace"
                >
                  i
                </text>
              </g>
            </g>
          )}

          {/* Refracted Angle Arc (r) */}
          {arcRPath && (
            <g>
              <path
                d={arcRPath}
                fill="none"
                stroke="#06b6d4"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* r angle badge at center */}
              <g transform={`translate(${CX + 26 * Math.sin(degToRad(rDeg / 2))}, ${CY + 26 * Math.cos(degToRad(rDeg / 2))})`}>
                <circle r="10" fill="#164e63" stroke="#06b6d4" strokeWidth="1" />
                <text
                  x="0"
                  y="3.5"
                  fill="#cffafe"
                  fontSize="9"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="JetBrains Mono, monospace"
                >
                  r
                </text>
              </g>
            </g>
          )}

          {/* PARTIAL REFLECTED RAY (Tia phản xạ một phần) */}
          {showReflection && iDeg > 0 && (
            <g opacity="0.35">
              <line
                x1={CX}
                y1={CY}
                x2={reflectedX}
                y2={reflectedY}
                stroke={laserColor}
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <text
                x={reflectedX + 5}
                y={reflectedY - 5}
                fill="#fca5a5"
                fontSize="10"
                fontStyle="italic"
                opacity="0.8"
              >
                Tia phản xạ
              </text>
            </g>
          )}

          {/* REFRACTED RAY (Tia khúc xạ IR) */}
          <g>
            {/* Soft wide glow */}
            <line
              x1={CX}
              y1={CY}
              x2={refractedX}
              y2={refractedY}
              stroke={laserColor}
              strokeWidth="6"
              strokeOpacity="0.4"
              filter="url(#laserGlow)"
            />
            {/* Core beam */}
            <line
              x1={CX}
              y1={CY}
              x2={refractedX}
              y2={refractedY}
              stroke={laserColor}
              strokeWidth="2.75"
              strokeLinecap="round"
            />
            {/* Core white highlight */}
            <line
              x1={CX}
              y1={CY}
              x2={refractedX}
              y2={refractedY}
              stroke="#ffffff"
              strokeWidth="1"
              strokeOpacity="0.8"
            />

            {/* Direction arrow on refracted ray */}
            {rDeg > 0 && (
              <circle
                cx={CX + (refractedX - CX) * 0.55}
                cy={CY + (refractedY - CY) * 0.55}
                r="3"
                fill="#ffffff"
              />
            )}
          </g>

          {/* INCIDENT RAY (Tia tới SI) */}
          <g>
            {/* Soft wide glow */}
            <line
              x1={laserX}
              y1={laserY}
              x2={CX}
              y2={CY}
              stroke={laserColor}
              strokeWidth="7"
              strokeOpacity="0.45"
              filter="url(#laserGlow)"
            />
            {/* Core beam */}
            <line
              x1={laserX}
              y1={laserY}
              x2={CX}
              y2={CY}
              stroke={laserColor}
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Core white highlight */}
            <line
              x1={laserX}
              y1={laserY}
              x2={CX}
              y2={CY}
              stroke="#ffffff"
              strokeWidth="1.2"
              strokeOpacity="0.9"
            />

            {/* Direction arrow on incident ray */}
            {iDeg > 0 && (
              <circle
                cx={laserX + (CX - laserX) * 0.5}
                cy={laserY + (CY - laserY) * 0.5}
                r="3.5"
                fill="#ffffff"
              />
            )}
          </g>

          {/* POINT OF INCIDENCE I (Điểm tới I) */}
          <g>
            <circle cx={CX} cy={CY} r="6" fill="#38bdf8" fillOpacity="0.4" className="animate-ping" />
            <circle cx={CX} cy={CY} r="4" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
            <text
              x={CX - 16}
              y={CY + 18}
              fill="#ffffff"
              fontSize="12"
              fontWeight="bold"
              fontFamily="JetBrains Mono, monospace"
            >
              I
            </text>
          </g>

          {/* LASER EMITTER DEVICE (Nguồn phát Laser) */}
          <g
            transform={`translate(${laserX}, ${laserY}) rotate(${laserAngleDeg})`}
            className="cursor-grab active:cursor-grabbing group"
            onPointerDown={handlePointerDown}
          >
            {/* Drag Handle Ring */}
            <circle
              r="22"
              fill="#ef4444"
              fillOpacity="0.15"
              stroke="#f87171"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              className="group-hover:scale-110 transition-transform"
            />
            {/* Laser Casing */}
            <rect
              x="-24"
              y="-12"
              width="36"
              height="24"
              rx="5"
              fill="url(#laserBodyGrad)"
              stroke="#64748b"
              strokeWidth="1.5"
            />
            {/* Nozzle */}
            <rect x="12" y="-5" width="8" height="10" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
            {/* Power LED */}
            <circle cx="-14" cy="0" r="3.5" fill="#ef4444" filter="url(#laserGlow)" />
            {/* Grip ridges */}
            <line x1="-6" y1="-8" x2="-6" y2="8" stroke="#475569" strokeWidth="1.5" />
            <line x1="-2" y1="-8" x2="-2" y2="8" stroke="#475569" strokeWidth="1.5" />
            <line x1="2" y1="-8" x2="2" y2="8" stroke="#475569" strokeWidth="1.5" />
          </g>

          {/* MEDIUM LABELS & DESCRIPTIONS */}
          {showLabels && (
            <g>
              {/* Medium 1: Air */}
              <g transform="translate(12, 16)">
                <rect x="0" y="0" width="160" height="40" rx="8" fill="#0f172a" fillOpacity="0.85" stroke="#334155" strokeWidth="1" />
                <text x="10" y="17" fill="#e2e8f0" fontSize="10.5" fontWeight="bold">
                  {medium1Name}
                </text>
                <text x="10" y="31" fill="#38bdf8" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">
                  Chiết suất n₁ = {n1.toFixed(2)}
                </text>
              </g>

              {/* Medium 2: Glass */}
              <g transform="translate(12, 384)">
                <rect x="0" y="0" width="160" height="40" rx="8" fill="#0c4a6e" fillOpacity="0.85" stroke="#0284c7" strokeWidth="1" />
                <text x="10" y="17" fill="#e2e8f0" fontSize="10.5" fontWeight="bold">
                  {medium2Name} (Bán trụ)
                </text>
                <text x="10" y="31" fill="#7dd3fc" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">
                  Chiết suất n₂ = {n2.toFixed(2)}
                </text>
              </g>

              {/* Ray Labels */}
              <g transform={`translate(${laserX - 55}, ${Math.max(25, laserY - 15)})`}>
                <text fill="#fca5a5" fontSize="11" fontWeight="600">
                  TIA TỚI (SI)
                </text>
              </g>

              <g transform={`translate(${Math.min(480, refractedX + 10)}, ${Math.min(420, refractedY + 5)})`}>
                <text fill="#67e8f9" fontSize="11" fontWeight="600">
                  TIA KHÚC XẠ (IR)
                </text>
              </g>

              {/* Interface label */}
              <text x={CX + PROTRACTOR_RADIUS + 7} y={CY + 14} fill="#94a3b8" fontSize="9.5" fontWeight="600">
                MẶT PHÂN CÁCH
              </text>
            </g>
          )}
        </svg>

        {/* Floating Read Angle Action */}
        <div className="absolute bottom-3 left-3 right-3 sm:left-4 sm:right-4 flex items-center justify-end gap-2 pointer-events-none text-xs text-slate-300">

          {onMeasure && (
            <button
              type="button"
              onClick={onMeasure}
              className={`pointer-events-auto inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full font-semibold text-xs transition-all active:scale-95 cursor-pointer shadow-lg ${
                isMeasured
                  ? 'bg-[#16A36A] hover:bg-[#15803D] text-white'
                  : 'bg-[#1557C0] hover:bg-[#1249A3] text-white border border-[#49A8E8]/50'
              }`}
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>{isMeasured ? 'Đã đọc góc' : 'Đọc góc đo'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
