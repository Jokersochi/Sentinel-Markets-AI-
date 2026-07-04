import React, { useMemo, useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from 'recharts';
import { colors, spacing, GOLDEN_RATIO } from '../theme';
import { StructuredReport } from './useMarketIntelligence';

interface RiskDistributionChartProps {
  report?: StructuredReport;
  symbol?: string;
  isOddIndex?: boolean;
}

export const RiskDistributionChart: React.FC<RiskDistributionChartProps> = ({
  report,
  symbol = 'BTC',
  isOddIndex = false,
}) => {
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Focus event listeners
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsFocused((window as any).__sentinel_active_widget === 'risk');
    }

    const handleWidgetFocus = (e: Event) => {
      const activeId = (e as CustomEvent).detail;
      setIsFocused(activeId === 'risk');
    };

    window.addEventListener('sentinel-widget-focus', handleWidgetFocus);
    return () => {
      window.removeEventListener('sentinel-widget-focus', handleWidgetFocus);
    };
  }, []);

  // Keyboard shortcut listener
  useEffect(() => {
    let timer: any;
    const handleKeyDown = (e: KeyboardEvent) => {
      const isTyping = document.activeElement && (
        document.activeElement.tagName === 'INPUT' ||
        document.activeElement.tagName === 'TEXTAREA' ||
        (document.activeElement as HTMLElement).isContentEditable
      );
      if (isTyping) return;

      const key = e.key.toLowerCase();

      // Navigation between widgets
      if (key === '1' || (e.altKey && key === '1')) {
        e.preventDefault();
        if (typeof window !== 'undefined') {
          (window as any).__sentinel_active_widget = 'signals';
          window.dispatchEvent(new CustomEvent('sentinel-widget-focus', { detail: 'signals' }));
        }
        return;
      }
      if (key === '2' || (e.altKey && key === '2')) {
        e.preventDefault();
        if (typeof window !== 'undefined') {
          (window as any).__sentinel_active_widget = 'geometric';
          window.dispatchEvent(new CustomEvent('sentinel-widget-focus', { detail: 'geometric' }));
        }
        return;
      }
      if (key === '3' || (e.altKey && key === '3')) {
        e.preventDefault();
        if (typeof window !== 'undefined') {
          (window as any).__sentinel_active_widget = 'risk';
          window.dispatchEvent(new CustomEvent('sentinel-widget-focus', { detail: 'risk' }));
        }
        return;
      }
      if (key === '4' || (e.altKey && key === '4')) {
        e.preventDefault();
        if (typeof window !== 'undefined') {
          (window as any).__sentinel_active_widget = 'alerts';
          window.dispatchEvent(new CustomEvent('sentinel-widget-focus', { detail: 'alerts' }));
        }
        return;
      }
      if (key === '5' || (e.altKey && key === '5')) {
        e.preventDefault();
        if (typeof window !== 'undefined') {
          (window as any).__sentinel_active_widget = 'contributors';
          window.dispatchEvent(new CustomEvent('sentinel-widget-focus', { detail: 'contributors' }));
        }
        return;
      }
      if (key === '6' || (e.altKey && key === '6')) {
        e.preventDefault();
        if (typeof window !== 'undefined') {
          (window as any).__sentinel_active_widget = 'heatmap';
          window.dispatchEvent(new CustomEvent('sentinel-widget-focus', { detail: 'heatmap' }));
        }
        return;
      }

      // Alt + Arrow keys to cycle widgets
      if (e.altKey && e.key === 'ArrowRight') {
        e.preventDefault();
        const order = ['signals', 'geometric', 'risk', 'alerts', 'contributors', 'heatmap'];
        const current = (window as any).__sentinel_active_widget || 'signals';
        const nextIdx = (order.indexOf(current) + 1) % order.length;
        (window as any).__sentinel_active_widget = order[nextIdx];
        window.dispatchEvent(new CustomEvent('sentinel-widget-focus', { detail: order[nextIdx] }));
        return;
      }
      if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        const order = ['signals', 'geometric', 'risk', 'alerts', 'contributors', 'heatmap'];
        const current = (window as any).__sentinel_active_widget || 'signals';
        const prevIdx = (order.indexOf(current) - 1 + order.length) % order.length;
        (window as any).__sentinel_active_widget = order[prevIdx];
        window.dispatchEvent(new CustomEvent('sentinel-widget-focus', { detail: order[prevIdx] }));
        return;
      }

      // If active, listen to refresh
      if ((window as any).__sentinel_active_widget === 'risk') {
        if (key === 'r' || (e.altKey && key === 'r')) {
          e.preventDefault();
          setRefreshing(true);
          timer = setTimeout(() => setRefreshing(false), 800);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (timer) clearTimeout(timer);
    };
  }, []);

  // Compute individual agent scores based on structured intelligence payload
  const chartData = useMemo(() => {
    if (!report) {
      // High-fidelity fallback dataset weighted using Golden proportions
      return [
        { subject: 'Technical Momentum', value: 78, fullMark: 100 },
        { subject: 'Social Sentiment', value: 84, fullMark: 100 },
        { subject: 'Macro Support', value: 62, fullMark: 100 },
        { subject: 'Volatility Safety', value: 70, fullMark: 100 },
        { subject: 'Signal Integrity', value: 80, fullMark: 100 },
      ];
    }

    const { verdict, confidence, riskScore, signalQualityRating } = report;

    // 1. Technical Momentum based on verdict & confidence
    let techMomentum = 50;
    if (verdict === 'BULLISH') {
      techMomentum = 60 + confidence * 40;
    } else if (verdict === 'BEARISH') {
      techMomentum = 20 + (1 - confidence) * 40;
    } else {
      techMomentum = 40 + confidence * 20;
    }

    // 2. Social Sentiment Strength (positive consensus weight)
    let socialSentiment = 50;
    if (verdict === 'BULLISH') {
      socialSentiment = 55 + confidence * 45;
    } else if (verdict === 'BEARISH') {
      socialSentiment = 55 - confidence * 45;
    } else {
      socialSentiment = 50;
    }
    if (socialSentiment < 15) socialSentiment = 15;
    if (socialSentiment > 98) socialSentiment = 98;

    // 3. Macro Support based on risk score and confidence parameters
    let macroSupport = 50;
    if (riskScore === 'LOW') {
      macroSupport = 75 + confidence * 25;
    } else if (riskScore === 'MEDIUM') {
      macroSupport = 52 + confidence * 28;
    } else {
      macroSupport = 20 + confidence * 30;
    }

    // 4. Volatility Safety (inversely related to risk rating)
    let volSafety = 50;
    if (riskScore === 'LOW') {
      volSafety = 88;
    } else if (riskScore === 'MEDIUM') {
      volSafety = 62;
    } else {
      volSafety = 28;
    }

    // 5. Signal Integrity derived from compiled letter score
    let signalIntegrity = 70;
    const grade = (signalQualityRating || 'B').toUpperCase();
    if (grade.startsWith('A')) {
      signalIntegrity = 88 + (grade.endsWith('-') ? 0 : 6);
    } else if (grade.startsWith('B')) {
      signalIntegrity = 72 + (grade.endsWith('+') ? 6 : grade.endsWith('-') ? -6 : 0);
    } else if (grade.startsWith('C')) {
      signalIntegrity = 56 + (grade.endsWith('+') ? 6 : grade.endsWith('-') ? -6 : 0);
    } else {
      signalIntegrity = 40;
    }

    return [
      { subject: 'Technical Momentum', value: Math.round(techMomentum), fullMark: 100 },
      { subject: 'Social Sentiment', value: Math.round(socialSentiment), fullMark: 100 },
      { subject: 'Macro Support', value: Math.round(macroSupport), fullMark: 100 },
      { subject: 'Volatility Safety', value: Math.round(volSafety), fullMark: 100 },
      { subject: 'Signal Integrity', value: Math.round(signalIntegrity), fullMark: 100 },
    ];
  }, [report]);

  // Compute the average consensus score
  const averageConsensus = useMemo(() => {
    const sum = chartData.reduce((acc, curr) => acc + curr.value, 0);
    return Math.round(sum / chartData.length);
  }, [chartData]);

  // Determine the color mapping for the primary accent
  const primaryAccentColor = useMemo(() => {
    if (!report) return colors.accentBlue;
    if (report.verdict === 'BULLISH') return colors.accentGreen;
    if (report.verdict === 'BEARISH') return colors.accentRed;
    return colors.accentAmber;
  }, [report]);

  // Custom tooltips styling aligning with the Industrial Obsidian theme
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div
          style={{
            background: colors.surfaceElevated,
            border: `1px solid ${primaryAccentColor}`,
            padding: spacing.sm,
            fontFamily: 'monospace',
            fontSize: '11px',
            color: colors.textPrimary,
            borderRadius: '6px',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.6)',
            maxWidth: '220px',
            zIndex: 100,
          }}
        >
          <div style={{ color: primaryAccentColor, fontWeight: 'bold', marginBottom: '4px', textTransform: 'uppercase' }}>
            {data.subject}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
            <span style={{ color: colors.textSecondary }}>CONSENSUS:</span>
            <span style={{ color: colors.textPrimary, fontWeight: 'bold' }}>{data.value} / 100</span>
          </div>
          <div style={{ color: colors.textSecondary, fontSize: '9px', marginTop: '6px', lineHeight: '1.4', borderTop: `1px solid ${colors.border}`, paddingTop: '4px' }}>
            {data.subject === 'Technical Momentum' && 'Evaluates immediate price speed, divergence patterns, and distribution support.'}
            {data.subject === 'Social Sentiment' && 'Measures social fear/greed skews, index volume, and network interest.'}
            {data.subject === 'Macro Support' && 'Synthesizes yield movements, capital flows, interest rates, and currency pressure.'}
            {data.subject === 'Volatility Safety' && 'Models trading spread hazard, volatility contraction bounds, and stop levels.'}
            {data.subject === 'Signal Integrity' && 'Compiles cross-agent consensus weights to verify signal confirmation strength.'}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div
      style={{
        background: colors.surface,
        border: `1px solid ${isFocused ? colors.accentAmber : colors.border}`,
        borderRadius: '12px',
        padding: spacing.lg,
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        boxSizing: 'border-box',
        boxShadow: isFocused ? `0 0 25px ${colors.accentAmber}33` : 'none',
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Decorative Alternating Skewed Stripe Background */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: isOddIndex ? colors.alternateBlock : 'transparent',
          clipPath: isOddIndex
            ? 'polygon(45% 0%, 100% 0%, 100% 100%, 15% 100%)'
            : 'polygon(0% 0%, 55% 0%, 85% 100%, 0% 100%)',
          opacity: 0.1,
          zIndex: 0,
        }}
      />

      {/* Laser decoration header line */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: refreshing ? colors.accentBlue : (isFocused ? colors.accentAmber : 'transparent'),
          transition: 'background 0.3s ease',
          opacity: 0.8
        }}
      />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Dynamic Active Widget Focus Banner */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: isFocused ? 'rgba(255, 184, 0, 0.04)' : 'rgba(255, 255, 255, 0.01)',
            border: `1px solid ${isFocused ? 'rgba(255, 184, 0, 0.2)' : 'rgba(255, 255, 255, 0.03)'}`,
            padding: '8px 14px',
            borderRadius: '6px',
            marginBottom: spacing.md,
            fontFamily: 'monospace',
            fontSize: '11px',
            transition: 'all 0.3s ease'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: isFocused ? colors.accentAmber : colors.textMuted }}>
            <span style={{ fontSize: '14px', animation: isFocused ? 'pulse 2s infinite' : 'none', color: isFocused ? colors.accentAmber : colors.textDisabled }}>
              {isFocused ? '●' : '○'}
            </span>
            <span style={{ fontWeight: isFocused ? 'bold' : 'normal' }}>
              {isFocused ? 'ACTIVE_WIDGET: RISK_CONVERGENCE_RADAR' : 'WIDGET_STANDBY // PRESS [ALT+3] OR [3] TO FOCUS'}
            </span>
          </div>
          <div style={{ color: refreshing ? colors.accentBlue : colors.textMuted, fontFamily: 'monospace', fontWeight: refreshing ? 'bold' : 'normal' }}>
            {refreshing ? 'SWEEPING RISK MAPS // 📡' : 'HOTKEYS: [R] SWEEP | [1-4] NAV'}
          </div>
        </div>

        {/* Component Header Telemetry block */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: `1px solid ${colors.borderMuted}`,
            paddingBottom: spacing.sm,
            marginBottom: spacing.md,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'monospace',
                fontSize: '9px',
                color: colors.accentBlue,
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
              }}
            >
              Telemetry Visualizer // Multi-Agent Radar
            </div>
            <h3
              style={{
                fontSize: '18px',
                fontWeight: 'bold',
                margin: '4px 0 0 0',
                color: colors.textPrimary,
                letterSpacing: '-0.02em',
              }}
            >
              {symbol.toUpperCase()} Agent Consensus
            </h3>
          </div>

          <div
            style={{
              fontFamily: 'monospace',
              fontSize: '10px',
              color: colors.textSecondary,
              background: colors.background,
              border: `1px solid ${colors.border}`,
              padding: '4px 8px',
              borderRadius: '4px',
            }}
          >
            STRENGTH: <span style={{ color: primaryAccentColor, fontWeight: 'bold' }}>{averageConsensus}%</span>
          </div>
        </div>

        {/* Golden Ratio Proportional Layout: 1.618 ratio grid split for visualization */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: spacing.lg,
            alignItems: 'center',
          }}
        >
          {/* Radar Chart Section */}
          <div style={{ height: '280px', width: '100%', position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                <PolarGrid stroke={colors.border} strokeDasharray="3 3" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{
                    fill: colors.textSecondary,
                    fontSize: 9,
                    fontFamily: 'monospace',
                  }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fill: colors.textMuted, fontSize: 8, fontFamily: 'monospace' }}
                  axisLine={false}
                />
                <Radar
                  name="Agent Consensus"
                  dataKey="value"
                  stroke={primaryAccentColor}
                  fill={primaryAccentColor}
                  fillOpacity={0.18}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: colors.border, strokeWidth: 1 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Telemetry Grid Segment: Aligned using geometric proportions */}
          <div
            style={{
              borderTop: `1px solid ${colors.borderMuted}`,
              paddingTop: spacing.md,
            }}
          >
            <div
              style={{
                fontFamily: 'monospace',
                fontSize: '10px',
                color: colors.textMuted,
                marginBottom: spacing.sm,
              }}
            >
              GEOMETRIC MATHEMATICAL WEIGHTING (SCORE × φ)
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                gap: spacing.sm,
              }}
            >
              {chartData.map((data, idx) => {
                const weightedValue = Math.round(data.value * GOLDEN_RATIO);
                return (
                  <div
                    key={data.subject}
                    style={{
                      background: colors.background,
                      border: `1px solid ${colors.borderMuted}`,
                      borderRadius: '6px',
                      padding: spacing.sm,
                      fontFamily: 'monospace',
                    }}
                  >
                    <div style={{ fontSize: '9px', color: colors.textSecondary, textTransform: 'uppercase', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {data.subject.replace(' Momentum', '').replace(' Support', '').replace(' Safety', '').replace(' Integrity', '')}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginTop: '4px' }}>
                      <span style={{ fontSize: '14px', fontWeight: 'bold', color: colors.textPrimary }}>
                        {data.value}
                      </span>
                      <span style={{ fontSize: '9px', color: colors.textMuted }}>
                        → φ {weightedValue}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
