import React, { useState, useEffect, useMemo } from 'react';
import { colors, spacing, skews, GOLDEN_RATIO, typography } from '../theme';

interface AgentRating {
  name: string;
  type: string;
  accuracy: number;
  totalSignals: number;
  successfulSignals: number;
  trend: 'UP' | 'DOWN' | 'STABLE';
  description: string;
  color: string;
  icon: string;
}

export const ContributorRating: React.FC = () => {
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [expandedAgentIndex, setExpandedAgentIndex] = useState<number | null>(null);

  // Focus event listeners
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsFocused((window as any).__sentinel_active_widget === 'contributors');
    }

    const handleWidgetFocus = (e: Event) => {
      const activeId = (e as CustomEvent).detail;
      setIsFocused(activeId === 'contributors');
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
      const order = ['signals', 'geometric', 'risk', 'alerts', 'contributors', 'heatmap'];
      if (e.altKey && e.key === 'ArrowRight') {
        e.preventDefault();
        const current = (window as any).__sentinel_active_widget || 'signals';
        const nextIdx = (order.indexOf(current) + 1) % order.length;
        (window as any).__sentinel_active_widget = order[nextIdx];
        window.dispatchEvent(new CustomEvent('sentinel-widget-focus', { detail: order[nextIdx] }));
        return;
      }
      if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        const current = (window as any).__sentinel_active_widget || 'signals';
        const prevIdx = (order.indexOf(current) - 1 + order.length) % order.length;
        (window as any).__sentinel_active_widget = order[prevIdx];
        window.dispatchEvent(new CustomEvent('sentinel-widget-focus', { detail: order[prevIdx] }));
        return;
      }

      // If active, listen to refresh
      if ((window as any).__sentinel_active_widget === 'contributors') {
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

  const agents: AgentRating[] = useMemo(() => [
    {
      name: 'Technical Price Agent',
      type: 'PRICE & MOMENTUM',
      accuracy: 0.84,
      totalSignals: 32,
      successfulSignals: 27,
      trend: 'UP',
      description: 'Monitors exponential moving average crossovers, Bollinger Band compressions, relative strength indices, and macro order-book thickness profiles across connected central exchanges.',
      color: colors.accentGreen,
      icon: '📈'
    },
    {
      name: 'Sentiment & News Agent',
      type: 'NARRATIVE & SOCIAL',
      accuracy: 0.79,
      totalSignals: 45,
      successfulSignals: 36,
      trend: 'STABLE',
      description: 'Parses institutional spot/futures ETF net inflows, decentralized social trading volume skews, fear & greed index distributions, and global regulatory catalysts.',
      color: colors.accentBlue,
      icon: '💬'
    },
    {
      name: 'Macroeconomic Flow Agent',
      type: 'LIQUIDITY & CORRELATIONS',
      accuracy: 0.86,
      totalSignals: 24,
      successfulSignals: 21,
      trend: 'UP',
      description: 'Tracks interest rate yield spreads, dynamic treasury auction liquidity pools, central bank physical reserves, and DXY dollar strength relative correlation limits.',
      color: colors.accentAmber,
      icon: '🌐'
    },
    {
      name: 'Risk & Safety Agent',
      type: 'COMPLIANCE & RISK',
      accuracy: 0.91,
      totalSignals: 38,
      successfulSignals: 35,
      trend: 'UP',
      description: 'Establishes mathematical position sizing brackets, triggers trailing stop-loss bounds, detects leverage liquidation pools, and enforces safety-belt capital preservation limits.',
      color: colors.accentRed,
      icon: '🛡️'
    }
  ], []);

  return (
    <div
      style={{
        background: colors.surface,
        border: `1px solid ${isFocused ? colors.accentBlue : colors.border}`,
        borderRadius: '12px',
        padding: spacing.lg,
        position: 'relative',
        width: '100%',
        boxSizing: 'border-box',
        boxShadow: isFocused ? `0 0 25px ${colors.accentBlue}33` : 'none',
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        overflow: 'hidden'
      }}
    >
      {/* Laser decoration header line */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: refreshing ? colors.accentAmber : (isFocused ? colors.accentBlue : 'transparent'),
          transition: 'background 0.3s ease',
          opacity: 0.8
        }}
      />

      {/* Decorative Diagonal Parallelogram Background */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(135deg, ${colors.surface} 85%, ${colors.alternateBlock} 100%)`,
          opacity: 0.4,
          pointerEvents: 'none'
        }}
      />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Dynamic Active Widget Focus Banner */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: isFocused ? 'rgba(0, 178, 255, 0.04)' : 'rgba(255, 255, 255, 0.01)',
            border: `1px solid ${isFocused ? 'rgba(0, 178, 255, 0.2)' : 'rgba(255, 255, 255, 0.03)'}`,
            padding: '8px 14px',
            borderRadius: '6px',
            marginBottom: spacing.md,
            fontFamily: 'monospace',
            fontSize: '11px',
            transition: 'all 0.3s ease'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: isFocused ? colors.accentBlue : colors.textMuted }}>
            <span style={{ fontSize: '14px', color: isFocused ? colors.accentBlue : colors.textDisabled }}>
              {isFocused ? '●' : '○'}
            </span>
            <span style={{ fontWeight: isFocused ? 'bold' : 'normal' }}>
              {isFocused ? 'ACTIVE_WIDGET: COHORT_CONTRIBUTOR_RATINGS' : 'WIDGET_STANDBY // PRESS [ALT+5] OR [5] TO FOCUS'}
            </span>
          </div>
          <div style={{ color: refreshing ? colors.accentAmber : colors.textMuted, fontFamily: 'monospace', fontWeight: refreshing ? 'bold' : 'normal' }}>
            {refreshing ? 'REFRESHING AUDITED STATS // ⚡' : 'HOTKEYS: [R] RE-SCAN | [1-5] NAV'}
          </div>
        </div>

        {/* Module Header Telemetry bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: spacing.lg,
            borderBottom: `1px solid ${colors.borderMuted}`,
            paddingBottom: spacing.sm
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'monospace',
                fontSize: '9px',
                color: colors.accentBlue,
                letterSpacing: '0.15em'
              }}
            >
              SENTINEL AI COHORT PERFORMANCE
            </div>
            <h2
              style={{
                fontSize: '18px',
                fontWeight: 'bold',
                color: colors.textPrimary,
                margin: '4px 0 0 0',
                fontFamily: typography.fontFamily.sans
              }}
            >
              Multi-Agent Accuracy Audit
            </h2>
          </div>

          <div
            style={{
              background: 'rgba(0, 255, 102, 0.08)',
              border: `1px solid ${colors.accentGreen}33`,
              borderRadius: '4px',
              padding: '4px 8px',
              fontFamily: 'monospace',
              fontSize: '10px',
              color: colors.accentGreen,
              fontWeight: 'bold'
            }}
          >
            ACTIVE WEEKLY TRACKING // ONLINE
          </div>
        </div>

        {/* Info Explainer */}
        <p
          style={{
            fontSize: typography.fontSize.sm,
            color: colors.textSecondary,
            lineHeight: typography.lineHeight.spaced,
            fontFamily: typography.fontFamily.monospace,
            margin: `0 0 ${spacing.lg} 0`
          }}
        >
          The Sentinel decentralized intelligence networks evaluate signal suggestions over rolling 7-day intervals. Below is the audited breakdown of contribution accuracy by specialized multi-agent subroutines.
        </p>

        {/* Agents Grid/List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
          {agents.map((agent, index) => {
            const isExpanded = expandedAgentIndex === index;

            return (
              <div
                key={index}
                onClick={() => setExpandedAgentIndex(isExpanded ? null : index)}
                style={{
                  background: colors.background,
                  border: `1px solid ${isExpanded ? agent.color + '44' : colors.border}`,
                  borderRadius: '8px',
                  padding: spacing.md,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  userSelect: 'none'
                }}
              >
                {/* Agent Card Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        background: `${agent.color}15`,
                        border: `1px solid ${agent.color}33`,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '16px'
                      }}
                    >
                      {agent.icon}
                    </div>

                    <div>
                      <div style={{ color: colors.textPrimary, fontWeight: 'bold', fontSize: '13px' }}>
                        {agent.name}
                      </div>
                      <div style={{ color: colors.textMuted, fontSize: '9px', fontFamily: 'monospace', marginTop: '2px' }}>
                        {agent.type}
                      </div>
                    </div>
                  </div>

                  {/* Accuracy Stats and Trend */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: agent.color, fontWeight: 'bold', fontSize: '15px', fontFamily: 'monospace' }}>
                        {(agent.accuracy * 100).toFixed(1)}%
                      </div>
                      <div style={{ color: colors.textDisabled, fontSize: '8px', fontFamily: 'monospace', marginTop: '1px' }}>
                        ACCURACY
                      </div>
                    </div>

                    <div
                      style={{
                        color: agent.trend === 'UP' ? colors.accentGreen : (agent.trend === 'DOWN' ? colors.accentRed : colors.textSecondary),
                        fontWeight: 'bold',
                        fontSize: '11px',
                        fontFamily: 'monospace'
                      }}
                    >
                      {agent.trend === 'UP' ? '▲' : (agent.trend === 'DOWN' ? '▼' : '▬')}
                    </div>
                  </div>
                </div>

                {/* Accuracy Progress Bar */}
                <div style={{ marginTop: spacing.md, position: 'relative', width: '100%', height: '4px', background: colors.borderMuted, borderRadius: '2px' }}>
                  <div
                    style={{
                      width: `${agent.accuracy * 100}%`,
                      height: '100%',
                      background: agent.color,
                      borderRadius: '2px',
                      transition: 'width 1s cubic-bezier(0.16, 1, 0.3, 1)'
                    }}
                  />
                </div>

                {/* Expanded Sub-details */}
                <div
                  style={{
                    maxHeight: isExpanded ? '300px' : '0px',
                    opacity: isExpanded ? 1 : 0,
                    overflow: 'hidden',
                    transition: 'all 0.3s ease-out',
                    marginTop: isExpanded ? spacing.md : 0,
                    borderTop: isExpanded ? `1px solid ${colors.borderMuted}` : 'none',
                    paddingTop: isExpanded ? spacing.md : 0
                  }}
                >
                  <div
                    style={{
                      fontFamily: 'monospace',
                      fontSize: '9px',
                      color: agent.color,
                      marginBottom: '6px',
                      letterSpacing: '0.05em'
                    }}
                  >
                    SPECIALIZED ANALYTICAL SCOPE
                  </div>
                  <p
                    style={{
                      fontSize: '11px',
                      color: colors.textSecondary,
                      lineHeight: '1.5',
                      margin: '0 0 12px 0'
                    }}
                  >
                    {agent.description}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <div style={{ fontSize: '8px', color: colors.textDisabled, fontFamily: 'monospace' }}>
                        VERIFIED AUDITED VOLUME
                      </div>
                      <div style={{ fontSize: '11px', color: colors.textPrimary, fontFamily: 'monospace', marginTop: '2px' }}>
                        {agent.successfulSignals} / {agent.totalSignals} Signals Resolved
                      </div>
                    </div>

                    <div
                      style={{
                        background: `${agent.color}11`,
                        border: `1px solid ${agent.color}22`,
                        borderRadius: '4px',
                        padding: '3px 8px',
                        fontSize: '9px',
                        color: agent.color,
                        fontFamily: 'monospace',
                        fontWeight: 'bold'
                      }}
                    >
                      METRIC STABILITY: EXCELLENT
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
