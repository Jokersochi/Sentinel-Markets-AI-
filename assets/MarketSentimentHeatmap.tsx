import React, { useState, useEffect, useMemo } from 'react';
import { colors, spacing, skews, GOLDEN_RATIO, typography } from '../theme';

interface HeatmapAsset {
  symbol: string;
  name: string;
  sector: 'CRYPTO' | 'EQUITIES' | 'COMMODITIES' | 'INDICES';
  verdict: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  confidence: number; // 0.0 to 1.0
  volatility: 'HIGH' | 'MEDIUM' | 'LOW';
  impliedVolatilityPct: number; // e.g. 84% for SOL, 12% for SPY
}

export const MarketSentimentHeatmap: React.FC = () => {
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'matrix' | 'grid'>('matrix');
  const [selectedAsset, setSelectedAsset] = useState<HeatmapAsset | null>(null);
  const [simulatePulse, setSimulatePulse] = useState<boolean>(true);

  // Focus event listeners
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsFocused((window as any).__sentinel_active_widget === 'heatmap');
    }

    const handleWidgetFocus = (e: Event) => {
      const activeId = (e as CustomEvent).detail;
      setIsFocused(activeId === 'heatmap');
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
      if ((window as any).__sentinel_active_widget === 'heatmap') {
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

  // Static high-fidelity sector-wide data
  const assets: HeatmapAsset[] = useMemo(() => [
    { symbol: 'BTC', name: 'Bitcoin', sector: 'CRYPTO', verdict: 'BULLISH', confidence: 0.85, volatility: 'MEDIUM', impliedVolatilityPct: 48 },
    { symbol: 'ETH', name: 'Ethereum', sector: 'CRYPTO', verdict: 'BULLISH', confidence: 0.78, volatility: 'MEDIUM', impliedVolatilityPct: 54 },
    { symbol: 'SOL', name: 'Solana', sector: 'CRYPTO', verdict: 'BULLISH', confidence: 0.74, volatility: 'HIGH', impliedVolatilityPct: 78 },
    { symbol: 'NVDA', name: 'NVIDIA', sector: 'EQUITIES', verdict: 'BEARISH', confidence: 0.65, volatility: 'HIGH', impliedVolatilityPct: 42 },
    { symbol: 'XAU/USD', name: 'Gold Spot', sector: 'COMMODITIES', verdict: 'NEUTRAL', confidence: 0.72, volatility: 'LOW', impliedVolatilityPct: 14 },
    { symbol: 'SPY', name: 'S&P 500 ETF', sector: 'INDICES', verdict: 'NEUTRAL', confidence: 0.60, volatility: 'LOW', impliedVolatilityPct: 11 },
    { symbol: 'AAPL', name: 'Apple', sector: 'EQUITIES', verdict: 'BULLISH', confidence: 0.68, volatility: 'LOW', impliedVolatilityPct: 18 },
    { symbol: 'MSFT', name: 'Microsoft', sector: 'EQUITIES', verdict: 'BULLISH', confidence: 0.70, volatility: 'LOW', impliedVolatilityPct: 16 },
    { symbol: 'WIF', name: 'dogwifhat', sector: 'CRYPTO', verdict: 'BEARISH', confidence: 0.52, volatility: 'HIGH', impliedVolatilityPct: 115 },
    { symbol: 'COIN', name: 'Coinbase Global', sector: 'EQUITIES', verdict: 'BULLISH', confidence: 0.82, volatility: 'HIGH', impliedVolatilityPct: 68 },
    { symbol: 'TSLA', name: 'Tesla', sector: 'EQUITIES', verdict: 'BEARISH', confidence: 0.71, volatility: 'HIGH', impliedVolatilityPct: 51 },
    { symbol: 'USDT', name: 'Tether USD', sector: 'CRYPTO', verdict: 'NEUTRAL', confidence: 0.95, volatility: 'LOW', impliedVolatilityPct: 1.5 }
  ], []);

  // Map confidence level into 3 groups
  const getConfidenceGroup = (conf: number): 'LOW' | 'MEDIUM' | 'HIGH' => {
    if (conf >= 0.80) return 'HIGH';
    if (conf >= 0.65) return 'MEDIUM';
    return 'LOW';
  };

  // Map verdict to sentiment color
  const getSentimentColor = (verdict: 'BULLISH' | 'BEARISH' | 'NEUTRAL') => {
    switch (verdict) {
      case 'BULLISH': return colors.accentGreen;
      case 'BEARISH': return colors.accentRed;
      case 'NEUTRAL': return colors.accentAmber;
      default: return colors.textSecondary;
    }
  };

  return (
    <div
      style={{
        background: colors.surface,
        border: `1px solid ${isFocused ? colors.accentAmber : colors.border}`,
        borderRadius: '12px',
        padding: spacing.lg,
        position: 'relative',
        width: '100%',
        boxSizing: 'border-box',
        boxShadow: isFocused ? `0 0 25px ${colors.accentAmber}33` : 'none',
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
          background: refreshing ? colors.accentGreen : (isFocused ? colors.accentAmber : 'transparent'),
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
            <span style={{ fontSize: '14px', color: isFocused ? colors.accentAmber : colors.textDisabled }}>
              {isFocused ? '●' : '○'}
            </span>
            <span style={{ fontWeight: isFocused ? 'bold' : 'normal' }}>
              {isFocused ? 'ACTIVE_WIDGET: MARKET_SENTIMENT_HEATMAP' : 'WIDGET_STANDBY // PRESS [ALT+6] OR [6] TO FOCUS'}
            </span>
          </div>
          <div style={{ color: refreshing ? colors.accentGreen : colors.textMuted, fontFamily: 'monospace', fontWeight: refreshing ? 'bold' : 'normal' }}>
            {refreshing ? 'REFRESHING HEATMAP CORE // 🌡️' : 'HOTKEYS: [R] RE-SCAN | [1-6] NAV'}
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
            paddingBottom: spacing.sm,
            flexWrap: 'wrap',
            gap: '12px'
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'monospace',
                fontSize: '9px',
                color: colors.accentAmber,
                letterSpacing: '0.15em'
              }}
            >
              SENTINEL MARKET RISK & SENTIMENT MATRIX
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
              Market Sentiment Heatmap
            </h2>
          </div>

          {/* Interactive Controls */}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <div
              style={{
                display: 'flex',
                background: colors.background,
                borderRadius: '6px',
                border: `1px solid ${colors.border}`,
                padding: '2px'
              }}
            >
              <button
                onClick={() => setViewMode('matrix')}
                style={{
                  background: viewMode === 'matrix' ? colors.surfaceElevated : 'transparent',
                  border: 'none',
                  borderRadius: '4px',
                  color: viewMode === 'matrix' ? colors.accentAmber : colors.textSecondary,
                  fontSize: '10px',
                  fontFamily: 'monospace',
                  padding: '6px 12px',
                  cursor: 'pointer',
                  fontWeight: viewMode === 'matrix' ? 'bold' : 'normal',
                  transition: 'all 0.15s ease'
                }}
              >
                CONF/VOL MATRIX
              </button>
              <button
                onClick={() => setViewMode('grid')}
                style={{
                  background: viewMode === 'grid' ? colors.surfaceElevated : 'transparent',
                  border: 'none',
                  borderRadius: '4px',
                  color: viewMode === 'grid' ? colors.accentAmber : colors.textSecondary,
                  fontSize: '10px',
                  fontFamily: 'monospace',
                  padding: '6px 12px',
                  cursor: 'pointer',
                  fontWeight: viewMode === 'grid' ? 'bold' : 'normal',
                  transition: 'all 0.15s ease'
                }}
              >
                SECTOR HEAT TILES
              </button>
            </div>

            <button
              onClick={() => setSimulatePulse(p => !p)}
              style={{
                background: simulatePulse ? 'rgba(0, 255, 102, 0.08)' : 'transparent',
                border: `1px solid ${simulatePulse ? colors.accentGreen + '33' : colors.border}`,
                borderRadius: '6px',
                padding: '6px 10px',
                fontSize: '10px',
                fontFamily: 'monospace',
                color: simulatePulse ? colors.accentGreen : colors.textMuted,
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              {simulatePulse ? 'PULSE: ON' : 'PULSE: OFF'}
            </button>
          </div>
        </div>

        {/* Matrix View Layout */}
        {viewMode === 'matrix' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
            <p
              style={{
                fontSize: typography.fontSize.sm,
                color: colors.textSecondary,
                fontFamily: typography.fontFamily.monospace,
                lineHeight: typography.lineHeight.spaced,
                margin: '0 0 10px 0'
              }}
            >
              This 2D Matrix maps **Agent Confidence Levels** (Columns) against **Asset Volatility Brackets** (Rows). Tiles are colored according to net sentiment bias (Emerald = Bullish, Red = Bearish, Gold = Neutral).
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '80px 1fr 1fr 1fr',
                gap: '8px',
                background: 'rgba(0,0,0,0.2)',
                padding: '12px',
                borderRadius: '8px',
                border: `1px solid ${colors.borderMuted}`
              }}
            >
              {/* Header Corner */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', color: colors.textDisabled, fontFamily: 'monospace', fontWeight: 'bold' }}>
                VOL \ CONF
              </div>

              {/* Column Headers */}
              {['LOW (<65%)', 'MED (65-80%)', 'HIGH (>80%)'].map((label, idx) => (
                <div
                  key={idx}
                  style={{
                    textAlign: 'center',
                    fontFamily: 'monospace',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    color: colors.textSecondary,
                    padding: '4px 0'
                  }}
                >
                  {label}
                </div>
              ))}

              {/* Rows */}
              {(['HIGH', 'MEDIUM', 'LOW'] as const).map((volGroup) => (
                <React.Fragment key={volGroup}>
                  {/* Row Header */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      fontFamily: 'monospace',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      color: colors.textSecondary,
                      borderRight: `1px solid ${colors.borderMuted}`,
                      paddingRight: '6px'
                    }}
                  >
                    <div>{volGroup}</div>
                    <div style={{ fontSize: '8px', color: colors.textMuted, marginTop: '2px' }}>VOLATILITY</div>
                  </div>

                  {/* Matrix Cells */}
                  {(['LOW', 'MEDIUM', 'HIGH'] as const).map((confGroup) => {
                    const cellAssets = assets.filter(
                      a => a.volatility === volGroup && getConfidenceGroup(a.confidence) === confGroup
                    );

                    return (
                      <div
                        key={confGroup}
                        style={{
                          background: colors.background,
                          border: `1px solid ${colors.border}`,
                          borderRadius: '6px',
                          minHeight: '80px',
                          padding: '6px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px',
                          transition: 'all 0.2s ease',
                          boxShadow: 'inset 0 0 10px rgba(0,0,0,0.5)'
                        }}
                      >
                        {cellAssets.length === 0 ? (
                          <div
                            style={{
                              flex: 1,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '8px',
                              color: colors.textDisabled,
                              fontFamily: 'monospace'
                            }}
                          >
                            NO ASSETS
                          </div>
                        ) : (
                          cellAssets.map(asset => {
                            const sentColor = getSentimentColor(asset.verdict);
                            const pulseAnimationClass = simulatePulse && asset.volatility === 'HIGH' ? 'heatmap-pulse-fast' : (simulatePulse && asset.volatility === 'MEDIUM' ? 'heatmap-pulse-medium' : '');

                            return (
                              <div
                                key={asset.symbol}
                                onClick={() => setSelectedAsset(asset)}
                                className={pulseAnimationClass}
                                style={{
                                  background: `${sentColor}12`,
                                  border: `1px solid ${sentColor}44`,
                                  borderRadius: '4px',
                                  padding: '6px 8px',
                                  cursor: 'pointer',
                                  transition: 'all 0.15s ease',
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center'
                                }}
                              >
                                <span style={{ fontFamily: 'monospace', fontSize: '11px', fontWeight: 'bold', color: colors.textPrimary }}>
                                  {asset.symbol}
                                </span>
                                <span style={{ fontSize: '9px', fontFamily: 'monospace', color: sentColor, fontWeight: 'bold' }}>
                                  {asset.verdict.slice(0, 4)}
                                </span>
                              </div>
                            );
                          })
                        )}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}

        {/* Grid View Layout */}
        {viewMode === 'grid' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
            <p
              style={{
                fontSize: typography.fontSize.sm,
                color: colors.textSecondary,
                fontFamily: typography.fontFamily.monospace,
                lineHeight: typography.lineHeight.spaced,
                margin: '0 0 10px 0'
              }}
            >
              Heatmap representation of individual assets. Color denotes **Sentiment Intensity** (Bullish/Bearish). Opacity represents **Agent Confidence** levels, and glow frequency represents relative **Asset Volatility**.
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
                gap: '10px'
              }}
            >
              {assets.map(asset => {
                const sentColor = getSentimentColor(asset.verdict);
                const isAssetSelected = selectedAsset?.symbol === asset.symbol;

                return (
                  <div
                    key={asset.symbol}
                    onClick={() => setSelectedAsset(asset)}
                    style={{
                      background: colors.background,
                      border: `1px solid ${isAssetSelected ? sentColor : colors.border}`,
                      borderRadius: '8px',
                      padding: '10px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      position: 'relative',
                      overflow: 'hidden',
                      boxShadow: isAssetSelected ? `0 0 15px ${sentColor}33` : 'none'
                    }}
                  >
                    {/* Visual indicators mapping volatility & confidence */}
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        width: '32px',
                        height: '32px',
                        background: `radial-gradient(circle, ${sentColor}1A 0%, transparent 70%)`,
                        pointerEvents: 'none'
                      }}
                    />

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: '12px', fontWeight: 'bold', color: colors.textPrimary, fontFamily: 'monospace' }}>
                        {asset.symbol}
                      </span>
                      <span
                        style={{
                          fontSize: '8px',
                          fontFamily: 'monospace',
                          background: `${sentColor}1A`,
                          color: sentColor,
                          padding: '2px 4px',
                          borderRadius: '3px',
                          fontWeight: 'bold'
                        }}
                      >
                        {asset.sector}
                      </span>
                    </div>

                    <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span style={{ fontSize: '9px', color: colors.textSecondary }}>
                        CONFIDENCE
                      </span>
                      <span style={{ fontSize: '11px', fontWeight: 'bold', color: colors.textPrimary, fontFamily: 'monospace' }}>
                        {(asset.confidence * 100).toFixed(0)}%
                      </span>
                    </div>

                    {/* Simple Custom Mini-gauge bar */}
                    <div style={{ width: '100%', height: '3px', background: colors.borderMuted, borderRadius: '1.5px', marginTop: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${asset.confidence * 100}%`, height: '100%', background: sentColor, borderRadius: '1.5px' }} />
                    </div>

                    <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '8px', color: colors.textMuted, fontFamily: 'monospace' }}>
                        VOL: {asset.impliedVolatilityPct}%
                      </span>
                      <div
                        style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          background: sentColor,
                          animation: simulatePulse ? `heatmap-blink ${asset.volatility === 'HIGH' ? '0.6s' : (asset.volatility === 'MEDIUM' ? '1.2s' : '2.5s')} infinite ease-in-out` : 'none'
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Selected Asset Telemetry Detail Panel */}
        {selectedAsset && (
          <div
            style={{
              marginTop: spacing.lg,
              background: colors.background,
              border: `1px solid ${getSentimentColor(selectedAsset.verdict)}44`,
              borderRadius: '8px',
              padding: spacing.md,
              animation: 'fadeIn 0.3s ease'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '14px', fontWeight: 'bold', color: colors.textPrimary, fontFamily: 'monospace' }}>
                  {selectedAsset.symbol} // {selectedAsset.name}
                </span>
                <span
                  style={{
                    fontSize: '9px',
                    fontFamily: 'monospace',
                    background: `${getSentimentColor(selectedAsset.verdict)}1C`,
                    color: getSentimentColor(selectedAsset.verdict),
                    padding: '3px 6px',
                    borderRadius: '4px',
                    fontWeight: 'bold'
                  }}
                >
                  {selectedAsset.verdict}
                </span>
              </div>
              <button
                onClick={() => setSelectedAsset(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: colors.textMuted,
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontFamily: 'monospace'
                }}
              >
                [CLOSE]
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '12px',
                fontFamily: 'monospace',
                fontSize: '11px'
              }}
            >
              <div>
                <span style={{ color: colors.textDisabled }}>AGENT CONFIDENCE: </span>
                <span style={{ color: getSentimentColor(selectedAsset.verdict), fontWeight: 'bold' }}>
                  {(selectedAsset.confidence * 100).toFixed(1)}% Conviction
                </span>
              </div>
              <div>
                <span style={{ color: colors.textDisabled }}>HISTORICAL VOLATILITY: </span>
                <span style={{ color: colors.textPrimary, fontWeight: 'bold' }}>
                  {selectedAsset.volatility} PROFILE ({selectedAsset.impliedVolatilityPct}% Implied)
                </span>
              </div>
              <div>
                <span style={{ color: colors.textDisabled }}>SECTOR CATEGORY: </span>
                <span style={{ color: colors.accentBlue, fontWeight: 'bold' }}>
                  {selectedAsset.sector}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Styled Animations Injection */}
      <style>{`
        @keyframes heatmap-blink {
          0%, 100% { opacity: 0.2; transform: scale(0.85); }
          50% { opacity: 1; transform: scale(1.15); }
        }
        .heatmap-pulse-fast {
          animation: pulse-fast 1s infinite alternate;
        }
        .heatmap-pulse-medium {
          animation: pulse-medium 1.8s infinite alternate;
        }
        @keyframes pulse-fast {
          0% { box-shadow: 0 0 2px rgba(255,255,255,0.05); }
          100% { box-shadow: 0 0 8px rgba(0, 178, 255, 0.15); }
        }
        @keyframes pulse-medium {
          0% { box-shadow: 0 0 1px rgba(255,255,255,0.02); }
          100% { box-shadow: 0 0 5px rgba(0, 178, 255, 0.08); }
        }
      `}</style>
    </div>
  );
};
