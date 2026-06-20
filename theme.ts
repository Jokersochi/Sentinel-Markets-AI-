/**
 * Geometric Balance - Design System Tokens
 * Fully proportioned using the Golden Ratio (\u03c6 \u2approx 1.618033) for spacing, grids, and typography.
 * Implements high-tech cyber accents, skewed shapes, and visual equilibrium.
 */

// 1. Core Mathematical Constants
export const GOLDEN_RATIO = 1.61803398875;
export const BASE_UNIT_PX = 8;

// 2. Proportional Geometric Spacing Scale (Golden Progression)
// Each step is calculated as: Prev_Step * GOLDEN_RATIO, rounded to nearest pixel
export const spacing = {
  xs: `${Math.round(BASE_UNIT_PX / GOLDEN_RATIO)}px`,      // 5px  (Micro detail spacing)
  sm: `${BASE_UNIT_PX}px`,                                 // 8px  (Base gutter / padding)
  md: `${Math.round(BASE_UNIT_PX * GOLDEN_RATIO)}px`,      // 13px (Balanced unit spacing)
  lg: `${Math.round(BASE_UNIT_PX * Math.pow(GOLDEN_RATIO, 2))}px`, // 21px (Container margin / list gap)
  xl: `${Math.round(BASE_UNIT_PX * Math.pow(GOLDEN_RATIO, 3))}px`, // 34px (Section spacing / large margins)
  xxl: `${Math.round(BASE_UNIT_PX * Math.pow(GOLDEN_RATIO, 4))}px`, // 55px (Hero element layout spacing)
  xxxl: `${Math.round(BASE_UNIT_PX * Math.pow(GOLDEN_RATIO, 5))}px`, // 89px (Display separation block)
};

// 3. Cyber Geometric Color Palette - 'Industrial Obsidian' Dark Theme
export const colors = {
  // Deep space backdrops
  background: '#0B0C10',         // Ultra-dark background
  surface: '#12131C',            // Deep slate surface
  surfaceElevated: '#1D1E2A',    // Elevated card slate
  alternateBlock: '#232530',     // Dynamic alternating block fill
  
  // Tactical cyber borders & lines
  border: '#2C2F3E',             // Subtle inactive frame
  borderMuted: '#1E212E',        // Extremely low-contrast border
  
  // High-fidelity Neon Signal Accents
  accentGreen: '#00FF66',        // Bullish bias / validation neon
  accentRed: '#FF0055',          // Bearish bias / critical exposure
  accentBlue: '#00B2FF',         // Info / systemic dxy momentum
  accentAmber: '#FFB800',        // Alert / neutral consolidation
  
  // High-contrast clean text system
  textPrimary: '#FFFFFF',        // Clear display text
  textSecondary: '#8F94A5',      // Explanatory body text
  textMuted: '#585C6D',          // Meta-labels and timestamps
  textDisabled: '#3D4150'        // Deep disabled state/decorations
};

// 4. Mathematical Typographical Scale (Geometric Scale Factor ~1.414 or \u03c6)
export const typography = {
  fontFamily: {
    monospace: '"JetBrains Mono", "Fira Code", monospace',
    sans: '"Space Grotesk", "Helvetica Neue", sans-serif'
  },
  fontSize: {
    xs: '9px',      // System telemetry labels
    sm: '12px',     // Telemetry stats & indices
    base: '14px',   // Main copy & values
    md: '18px',     // Minor subtitle / card header
    lg: '24px',     // Primary card value / section head
    xl: '34px',     // Display core figures
    xxl: '55px'     // Ultimate telemetry value
  },
  lineHeight: {
    tight: '1.2',
    normal: '1.5',
    spaced: '1.618'
  }
};

// 5. 'Geometric Balance' Skew and Angle Presets
export const skews = {
  subtle: '6deg',       // Tooltips / input text segments
  standard: '10deg',    // Grid item cards
  intense: '16deg',     // Accent headers / hero partitions
  
  // Raw numeric degrees for mathematical transform animations
  angleDegrees: {
    subtle: 6,
    standard: 10,
    intense: 16
  }
};

// 6. CSS Grid Layout Templates matching Golden Ratio viewport subdivisions
// Perfect golden ratio container bounds for high-end wide web dashboards
export const layout = {
  maxContainerWidth: '1440px',
  
  // Multi-column templates (Golden distribution: 61.8% main content / 38.2% side panel)
  grids: {
    goldenTwoColumn: `grid-template-columns: ${GOLDEN_RATIO}fr 1fr;`,
    goldenTwoColumnReverse: `grid-template-columns: 1fr ${GOLDEN_RATIO}fr;`,
    threeColumnBalanced: `grid-template-columns: repeat(3, minmax(0, 1fr));`,
    signalPulseGrid: `grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));`
  },
  
  // Transition presets matching Jetpack Compose spring aesthetics
  transitions: {
    springSoft: 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
    cyberFast: 'all 0.15s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
  }
};

// 7. Utility CSS style generator templates for Skewed Parallelograms
export const cssHelpers = {
  skewContainer: (skewAngle = skews.standard, bg = colors.surface, borderCol = colors.border) => `
    position: relative;
    background: ${bg};
    border: 1px solid ${borderCol};
    transform: skewX(-${skewAngle});
    transform-origin: bottom left;
    transition: ${layout.transitions.springSoft};
    overflow: hidden;
    
    // Reverse-skew children to keep contents perfectly horizontal!
    & > * {
      transform: skewX(${skewAngle});
    }
  `,
  
  alternatingDiagonalGradient: (isOdd = false) => `
    background: ${isOdd 
      ? `linear-gradient(135deg, ${colors.surface} 70%, ${colors.alternateBlock} 100%)`
      : `linear-gradient(135deg, ${colors.alternateBlock} 0%, ${colors.surface} 30%)`
    };
  `
};
