/**
 * PHYSLAB 9 — Shared Ecosystem Design Tokens & Theme Configuration
 * Template Reference: PhysRefract 9 (Modern Scientific Dashboard – Blue Edition)
 *
 * Designed to support all 5 PHYSLAB 9 interactive physics laboratories:
 * 1. PhysReflect  (reflect) — Blue accent
 * 2. PhysRefract  (refract) — Cyan accent (active template)
 * 3. PhysLens     (lens)    — Indigo accent
 * 4. PhysMagnify  (magnify) — Sky Blue accent
 * 5. PhysPrism    (prism)   — Spectrum accent
 */

export type PhysLabAppId = 'reflect' | 'refract' | 'lens' | 'magnify' | 'prism';

export interface PhysLabAppTheme {
  id: PhysLabAppId;
  brandName: string;
  subjectTag: string;
  labTitle: string;
  accentName: string;
  accentHex: string;
  accentStrongHex: string;
  accentSoftHex: string;
}

export const PHYSLAB_TOKENS = {
  colors: {
    primaryBlue: '#1557C0',
    secondaryBlue: '#2878D0',
    cyan: '#49A8E8',
    lightBlue: '#EAF6FF',
    background: '#F3F7FC',
    cardBackground: '#FFFFFF',
    heading: '#17243A',
    bodyText: '#53647D',
    border: '#D9E7F5',
    success: '#16A36A',
    warning: '#E9A23B',
    danger: '#DC4C64',
  },
  radii: {
    card: '22px',
    inner: '14px',
    control: '12px',
  },
  spacing: {
    containerDesktop: '1280px',
    cardPaddingMobile: '16px',
    cardPaddingDesktop: '24px',
    sectionGap: '20px',
  },
  breakpoints: {
    mobileSm: 375,
    mobileMd: 390,
    mobileLg: 430,
    tablet: 768,
    laptop: 1024,
    desktop: 1440,
  },
} as const;

export const PHYSLAB_ECOSYSTEM_THEMES: Record<PhysLabAppId, PhysLabAppTheme> = {
  reflect: {
    id: 'reflect',
    brandName: 'PhysReflect',
    subjectTag: 'KHTN 9 • PHẢN XẠ ÁNH SÁNG',
    labTitle: 'PHÒNG THÍ NGHIỆM PHẢN XẠ ÁNH SÁNG',
    accentName: 'Blue',
    accentHex: '#2878D0',
    accentStrongHex: '#1557C0',
    accentSoftHex: '#EBF3FF',
  },
  refract: {
    id: 'refract',
    brandName: 'PhysRefract',
    subjectTag: 'KHTN 9 • KHÚC XẠ ÁNH SÁNG',
    labTitle: 'PHÒNG THÍ NGHIỆM KHÚC XẠ ÁNH SÁNG',
    accentName: 'Cyan',
    accentHex: '#49A8E8',
    accentStrongHex: '#0284C7',
    accentSoftHex: '#EAF6FF',
  },
  lens: {
    id: 'lens',
    brandName: 'PhysLens',
    subjectTag: 'KHTN 9 • THẤU KÍNH',
    labTitle: 'PHÒNG THÍ NGHIỆM THẤU KÍNH',
    accentName: 'Indigo',
    accentHex: '#4F46E5',
    accentStrongHex: '#4338CA',
    accentSoftHex: '#EEF2FF',
  },
  magnify: {
    id: 'magnify',
    brandName: 'PhysMagnify',
    subjectTag: 'KHTN 9 • KÍNH LÚP',
    labTitle: 'PHÒNG THÍ NGHIỆM KÍNH LÚP',
    accentName: 'Sky Blue',
    accentHex: '#0EA5E9',
    accentStrongHex: '#0369A1',
    accentSoftHex: '#E0F2FE',
  },
  prism: {
    id: 'prism',
    brandName: 'PhysPrism',
    subjectTag: 'KHTN 9 • TÁN SẮC ÁNH SÁNG',
    labTitle: 'PHÒNG THÍ NGHIỆM LĂNG KÍNH',
    accentName: 'Spectrum',
    accentHex: '#6366F1',
    accentStrongHex: '#1557C0',
    accentSoftHex: '#EEF4FF',
  },
};

export const ACTIVE_PHYSLAB_APP: PhysLabAppTheme = PHYSLAB_ECOSYSTEM_THEMES.refract;
