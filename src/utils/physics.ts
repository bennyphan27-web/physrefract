import { MeasurementRecord } from '../types';

export const degToRad = (deg: number): number => (deg * Math.PI) / 180;
export const radToDeg = (rad: number): number => (rad * 180) / Math.PI;

/**
 * Calculates angle of refraction r based on Snell's law:
 * n1 * sin(i) = n2 * sin(r) => sin(r) = (n1 / n2) * sin(i)
 * Returns { rDeg, isTotalInternalReflection }
 */
export function calculateRefraction(iDeg: number, n1: number = 1.0, n2: number = 1.5): {
  rDeg: number;
  sinI: number;
  sinR: number;
  ratio: number;
  isTotalInternalReflection: boolean;
} {
  const iRad = degToRad(iDeg);
  const sinI = Math.sin(iRad);
  const sinRValue = (n1 * sinI) / n2;

  if (sinRValue > 1.0) {
    return {
      rDeg: 90,
      sinI,
      sinR: 1,
      ratio: NaN,
      isTotalInternalReflection: true,
    };
  }

  const rRad = Math.asin(sinRValue);
  const rDeg = radToDeg(rRad);
  const sinR = Math.sin(rRad);
  const ratio = sinR === 0 ? (n2 / n1) : sinI / sinR;

  return {
    rDeg,
    sinI,
    sinR,
    ratio,
    isTotalInternalReflection: false,
  };
}

/**
 * Creates a clean record for the experimental table
 */
export function createMeasurementRecord(
  stt: number,
  iDeg: number,
  n1: number = 1.0,
  n2: number = 1.5,
  predictedR?: number,
  predictedComparison?: string
): MeasurementRecord {
  const { rDeg, sinI, sinR, ratio } = calculateRefraction(iDeg, n1, n2);
  const diffDeg = predictedR !== undefined ? Math.abs(rDeg - predictedR) : undefined;

  return {
    id: `rec-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    stt,
    iDeg: Number(iDeg.toFixed(1)),
    predictedComparison: predictedComparison || (predictedR !== undefined ? `r ≈ ${predictedR}°` : undefined),
    predictedR: predictedR !== undefined ? Number(predictedR.toFixed(1)) : undefined,
    rDeg: Number(rDeg.toFixed(1)),
    diffDeg: diffDeg !== undefined ? Number(diffDeg.toFixed(1)) : undefined,
    sinI: Number(sinI.toFixed(3)),
    sinR: Number(sinR.toFixed(3)),
    ratio: Number(ratio.toFixed(2)),
    timestamp: Date.now(),
  };
}

/**
 * SGK KHTN 9 standard textbook comparison reference data
 */
export const SGK_REFERENCE_DATA = [
  { i: 0, rSGK: 0, rSim: 0, sinI: '0,000', sinR: '0,000', ratio: '1,50' },
  { i: 20, rSGK: 13.0, rSim: 13.2, sinI: '0,342', sinR: '0,228', ratio: '1,50' },
  { i: 40, rSGK: 25.0, rSim: 25.4, sinI: '0,643', sinR: '0,429', ratio: '1,50' },
  { i: 60, rSGK: 35.0, rSim: 35.3, sinI: '0,866', sinR: '0,577', ratio: '1,50' },
  { i: 80, rSGK: 41.0, rSim: 41.0, sinI: '0,985', sinR: '0,657', ratio: '1,50' },
];

/**
 * Generates the standard 5-point dataset for 0, 20, 40, 60, 80 degrees
 */
export function generateStandardDataset(
  n1: number = 1.0,
  n2: number = 1.5,
  estimates?: Record<number, number | undefined>,
  predictedComp?: string
): MeasurementRecord[] {
  const angles = [0, 20, 40, 60, 80];
  return angles.map((angle, idx) => {
    const predicted = estimates ? estimates[angle] : undefined;
    return createMeasurementRecord(idx + 1, angle, n1, n2, predicted, predictedComp);
  });
}

/**
 * Calculates mean ratio and linear regression for sin(i) vs sin(r)
 */
export function calculateStatistics(records: MeasurementRecord[]) {
  const validRecords = records.filter(r => r.iDeg > 0 && !isNaN(r.ratio) && isFinite(r.ratio));
  
  if (validRecords.length === 0) {
    return { meanRatio: 1.5, slope: 0.667, rSquared: 1.0, count: 0 };
  }

  const sumRatio = validRecords.reduce((acc, r) => acc + r.ratio, 0);
  const meanRatio = sumRatio / validRecords.length;

  // Linear regression of sin(r) on sin(i) -> sin(r) = k * sin(i)
  // Force through origin: k = sum(sin(i) * sin(r)) / sum(sin(i)^2)
  let sumXY = 0;
  let sumX2 = 0;
  let sumY2 = 0;

  validRecords.forEach(r => {
    sumXY += r.sinI * r.sinR;
    sumX2 += r.sinI * r.sinI;
    sumY2 += r.sinR * r.sinR;
  });

  const slope = sumX2 > 0 ? sumXY / sumX2 : 0.667;
  const rSquared = sumX2 > 0 && sumY2 > 0 ? Math.min(0.9999, Math.pow(sumXY, 2) / (sumX2 * sumY2)) : 0.999;

  return {
    meanRatio: Number(meanRatio.toFixed(2)),
    slope: Number(slope.toFixed(3)),
    rSquared: Number(rSquared.toFixed(3)),
    count: validRecords.length,
  };
}

/**
 * Formats Vietnamese decimal format (e.g. 1.5 -> "1,50")
 */
export function formatVNNumber(num: number, decimals: number = 2): string {
  if (isNaN(num) || !isFinite(num)) return '-';
  return num.toFixed(decimals).replace('.', ',');
}
