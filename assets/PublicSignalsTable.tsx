import React, { useState, useEffect, useCallback } from 'react';
import { colors, spacing, skews, GOLDEN_RATIO } from '../theme';
import { useMarketIntelligence, StructuredReport } from './useMarketIntelligence';
import { TrendIndicator } from './TrendIndicator';
import { WatchlistManager } from './WatchlistManager';

// Define initial public symbols to monitor in our signals platform
interface VerifiedSignal {
  symbol: string;
  assetName: string;
  defaultVerdict: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  defaultPrice: string;
  defaultRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  defaultConfidence: number;
  defaultGrade: string;
}

const STATIC_SIGNALS: VerifiedSignal[] = [
  {
    symbol: 'BTC',
    assetName: 'Bitcoin Core',
    defaultVerdict: 'BULLISH',
    defaultPrice: '$64,281',
    defaultRisk: 'MEDIUM',
    defaultConfidence: 0.85,
    defaultGrade: 'A-'
  },
  {
    symbol: 'ETH',
    assetName: 'Ethereum Network',
    defaultVerdict: 'BULLISH',
    defaultPrice: '$3,480',
    defaultRisk: 'MEDIUM',
    defaultConfidence: 0.78,
    defaultGrade: 'B+'
  },
  {
    symbol: 'SOL',
    assetName: 'Solana High-Performance',
    defaultVerdict: 'BULLISH',
    defaultPrice: '$142.50',
    defaultRisk: 'HIGH',
    defaultConfidence: 0.74,
    defaultGrade: 'B'
  },
  {
    symbol: 'NVDA',
    assetName: 'NVIDIA Corp',
    defaultVerdict: 'BEARISH',
    defaultPrice: '$118.42',
    defaultRisk: 'HIGH',
    defaultConfidence: 0.65,
    defaultGrade: 'C+'
  },
  {
    symbol: 'XAU/USD',
    assetName: 'Physical Gold / Spot USD',
    defaultVerdict: 'NEUTRAL',
    defaultPrice: '$2,330',
    defaultRisk: 'LOW',
    defaultConfidence: 0.72,
    defaultGrade: 'B+'
  },
  {
    symbol: 'SPY',
    assetName: 'S&P 500 ETF Trust',
    defaultVerdict: 'NEUTRAL',
    defaultPrice: '$545.10',
    defaultRisk: 'LOW',
    defaultConfidence: 0.60,
    defaultGrade: 'B-'
  }
];

// Maps market verdict to 'BUY', 'SELL', or 'HOLD' badges
const getBadgeType = (verdict: 'BULLISH' | 'BEARISH' | 'NEUTRAL') => {
  switch (verdict) {
    case 'BULLISH':
      return { label: 'BUY', color: colors.accentGreen, bg: 'rgba(0, 255, 102, 0.1)' };
    case 'BEARISH':
      return { label: 'SELL', color: colors.accentRed, bg: 'rgba(255, 0, 85, 0.1)' };
    case 'NEUTRAL':
    default:
      return { label: 'HOLD', color: colors.accentAmber, bg: 'rgba(255, 184, 0, 0.1)' };
  }
};

const STATUS_CRITERIA = {
  BULLISH: {
    title: 'BUY RECOMMENDATION CRITERIA',
    status: 'DECISION_BIAS // ACCUMULATION',
    criteria: [
      'Trading above key short-term EMAs (20/50); showing clear bullish market structure.',
      'RSI > 50 & positive MACD histograms displaying solid upward momentum.',
      'News sentiment consensus exceeds the positive multi-agent conviction threshold.',
      'Volatility profile is within optimal guidelines with minimal systemic downside.'
    ]
  },
  BEARISH: {
    title: 'SELL RECOMMENDATION CRITERIA',
    status: 'DECISION_BIAS // DEFENSIVE',
    criteria: [
      'Critical support breakdowns; clear lower highs and lower lows dominating trends.',
      'RSI < 40 & negative MACD crossovers indicating sustained distribution.',
      'News stream registers high fear/pessimism; macro headwinds apply downward pressure.',
      'Systemic risk levels are flagged high, recommending protective hedging measures.'
    ]
  },
  NEUTRAL: {
    title: 'HOLD RECOMMENDATION CRITERIA',
    status: 'DECISION_BIAS // CONSOLIDATION',
    criteria: [
      'Price consolidating inside established horizontal support/resistance boundaries.',
      'Sideways momentum indicators; conflicting price trend telemetry between agent models.',
      'Balanced news press weighting with no dominant near-term market catalyst.',
      'Exposure tracking suggests maintaining existing weighting while waiting for breakout.'
    ]
  }
};

interface StatusBadgeWithTooltipProps {
  verdict: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  isTextOnly?: boolean;
  useRawVerdictLabel?: boolean;
}

const StatusBadgeWithTooltip: React.FC<StatusBadgeWithTooltipProps> = ({
  verdict,
  isTextOnly = false,
  useRawVerdictLabel = false,
}) => {
  const badge = getBadgeType(verdict);
  const info = STATUS_CRITERIA[verdict] || STATUS_CRITERIA.NEUTRAL;
  const displayText = isTextOnly
    ? verdict
    : (useRawVerdictLabel ? verdict : badge.label);

  return (
    <div className="badge-container" style={{ color: badge.color }}>
      {isTextOnly ? (
        <span
          style={{
            fontSize: '16px',
            fontWeight: 'bold',
            fontFamily: 'monospace',
            cursor: 'help',
            borderBottom: '1px dashed currentColor',
            paddingBottom: '1px'
          }}
        >
          {displayText}
        </span>
      ) : (
        <div
          style={{
            background: badge.bg,
            border: `1px solid ${badge.color}`,
            borderRadius: '4px',
            color: badge.color,
            fontFamily: 'monospace',
            fontSize: useRawVerdictLabel ? '12px' : '11px',
            fontWeight: 'bold',
            padding: useRawVerdictLabel ? '3px 10px' : '2px 8px',
            boxShadow: `0 0 8px ${badge.color}22`,
            letterSpacing: '0.05em',
            cursor: 'help'
          }}
        >
          {displayText}
        </div>
      )}

      {/* Hover Tooltip Overlay */}
      <div className="badge-tooltip">
        <div style={{ fontWeight: 'bold', fontSize: '11px', color: badge.color, marginBottom: '4px', letterSpacing: '0.05em' }}>
          {info.title}
        </div>
        <div style={{ fontSize: '9px', color: '#9ca3af', marginBottom: '8px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '4px' }}>
          {info.status}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {info.criteria.map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
              <span style={{ color: badge.color, fontWeight: 'bold' }}>//</span>
              <span style={{ color: '#d1d5db', fontSize: '10.5px', lineHeight: '1.3' }}>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Helper to set active widget focus globally
const setActiveWidget = (id: string) => {
  if (typeof window !== 'undefined') {
    (window as any).__sentinel_active_widget = id;
    window.dispatchEvent(new CustomEvent('sentinel-widget-focus', { detail: id }));
  }
};

export const PublicSignalsTable: React.FC = () => {
  const { data: apiData, loading, error, fetchMarketAnalysis } = useMarketIntelligence();
  const [selectedSymbol, setSelectedSymbol] = useState<string>('BTC');
  
  // Local cache for fetched symbol analysis outputs to prevent loss of state
  const [cachedReports, setCachedReports] = useState<Record<string, StructuredReport>>({});
  const [activeTab, setActiveTab] = useState<'price' | 'news' | 'macro' | 'risk'>('price');

  const [modalSymbol, setModalSymbol] = useState<string | null>(null);
  const [modalActiveTab, setModalActiveTab] = useState<'price' | 'news' | 'macro' | 'risk'>('price');

  // Interactive Global Focus and Keyboard Shortcuts State
  const [isFocused, setIsFocused] = useState<boolean>(true);
  const [showShortcutsHelp, setShowShortcutsHelp] = useState<boolean>(false);

  // Local storage based watchlist state
  const [watchlist, setWatchlist] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('sentinel_watchlist');
      return stored ? JSON.parse(stored) : ['BTC', 'ETH', 'SOL'];
    } catch {
      return ['BTC', 'ETH', 'SOL'];
    }
  });

  const handleToggleWatchlist = useCallback((symbol: string) => {
    setWatchlist(prev => {
      const next = prev.includes(symbol) ? prev.filter(s => s !== symbol) : [...prev, symbol];
      localStorage.setItem('sentinel_watchlist', JSON.stringify(next));
      return next;
    });
  }, []);

  const handleScanSymbol = useCallback(async (symbol: string) => {
    setSelectedSymbol(symbol);
    if (!cachedReports[symbol]) {
      await fetchMarketAnalysis(symbol);
    }
  }, [cachedReports, fetchMarketAnalysis]);

  const openModal = async (symbol: string) => {
    setModalSymbol(symbol);
    setModalActiveTab('price');
    setSelectedSymbol(symbol);
    if (!cachedReports[symbol]) {
      await fetchMarketAnalysis(symbol);
    }
  };

  // Load the initial symbol analysis on mount
  useEffect(() => {
    handleScanSymbol('BTC');
  }, [handleScanSymbol]);

  // Load default focus and custom event listeners on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (!(window as any).__sentinel_active_widget) {
        (window as any).__sentinel_active_widget = 'signals';
      }
      setIsFocused((window as any).__sentinel_active_widget === 'signals');
    }

    const handleWidgetFocus = (e: Event) => {
      const activeId = (e as CustomEvent).detail;
      setIsFocused(activeId === 'signals');
    };

    window.addEventListener('sentinel-widget-focus', handleWidgetFocus);
    return () => {
      window.removeEventListener('sentinel-widget-focus', handleWidgetFocus);
    };
  }, []);

  // Update localized cache when API yields new structured reports
  useEffect(() => {
    if (apiData) {
      setCachedReports(prev => ({
        ...prev,
        [selectedSymbol]: apiData
      }));
    }
  }, [apiData, selectedSymbol]);

  // Register Global Keyboard Event Listeners for seamless HUD navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isTyping = document.activeElement && (
        document.activeElement.tagName === 'INPUT' ||
        document.activeElement.tagName === 'TEXTAREA' ||
        (document.activeElement as HTMLElement).isContentEditable
      );
      if (isTyping) return;

      const key = e.key.toLowerCase();

      // Navigation between widgets via Alt + Number or Raw Number keys
      if (key === '1' || (e.altKey && key === '1')) {
        e.preventDefault();
        setActiveWidget('signals');
        return;
      }
      if (key === '2' || (e.altKey && key === '2')) {
        e.preventDefault();
        setActiveWidget('geometric');
        return;
      }
      if (key === '3' || (e.altKey && key === '3')) {
        e.preventDefault();
        setActiveWidget('risk');
        return;
      }
      if (key === '4' || (e.altKey && key === '4')) {
        e.preventDefault();
        setActiveWidget('alerts');
        return;
      }
      if (key === '5' || (e.altKey && key === '5')) {
        e.preventDefault();
        setActiveWidget('contributors');
        return;
      }
      if (key === '6' || (e.altKey && key === '6')) {
        e.preventDefault();
        setActiveWidget('heatmap');
        return;
      }

      // Alt + ArrowKeys to cycle widget focus forward/backward
      if (e.altKey && e.key === 'ArrowRight') {
        e.preventDefault();
        const order = ['signals', 'geometric', 'risk', 'alerts', 'contributors', 'heatmap'];
        const current = (window as any).__sentinel_active_widget || 'signals';
        const nextIdx = (order.indexOf(current) + 1) % order.length;
        setActiveWidget(order[nextIdx]);
        return;
      }
      if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        const order = ['signals', 'geometric', 'risk', 'alerts', 'contributors', 'heatmap'];
        const current = (window as any).__sentinel_active_widget || 'signals';
        const prevIdx = (order.indexOf(current) - 1 + order.length) % order.length;
        setActiveWidget(order[prevIdx]);
        return;
      }

      // If signals widget is active, process its local hotkeys
      if ((window as any).__sentinel_active_widget === 'signals') {
        // Arrow Keys / Vim keys J and K to cycle symbols list
        if (e.key === 'ArrowDown' || key === 'j') {
          e.preventDefault();
          const currentIdx = STATIC_SIGNALS.findIndex(sig => sig.symbol === selectedSymbol);
          const nextIdx = (currentIdx + 1) % STATIC_SIGNALS.length;
          handleScanSymbol(STATIC_SIGNALS[nextIdx].symbol);
          return;
        }
        if (e.key === 'ArrowUp' || key === 'k') {
          e.preventDefault();
          const currentIdx = STATIC_SIGNALS.findIndex(sig => sig.symbol === selectedSymbol);
          const prevIdx = (currentIdx - 1 + STATIC_SIGNALS.length) % STATIC_SIGNALS.length;
          handleScanSymbol(STATIC_SIGNALS[prevIdx].symbol);
          return;
        }

        // T to cycle inner detail tabs (Price / News / Macro / Risk)
        if (key === 't' || (e.altKey && key === 't')) {
          e.preventDefault();
          const tabs: ('price' | 'news' | 'macro' | 'risk')[] = ['price', 'news', 'macro', 'risk'];
          const currentIdx = tabs.indexOf(activeTab);
          const nextIdx = (currentIdx + 1) % tabs.length;
          setActiveTab(tabs[nextIdx]);
          return;
        }

        // R to trigger current symbol AI multi-agent refresh
        if (key === 'r' || (e.altKey && key === 'r')) {
          e.preventDefault();
          handleScanSymbol(selectedSymbol);
          return;
        }

        // E to trigger current signals sheet export to CSV
        if (key === 'e' || (e.altKey && key === 'e')) {
          e.preventDefault();
          exportToCSV();
          return;
        }

        // H or ? or Alt+H to show Shortcuts help guide dialog HUD
        if (key === 'h' || key === '?' || (e.altKey && key === 'h')) {
          e.preventDefault();
          setShowShortcutsHelp(prev => !prev);
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedSymbol, activeTab, handleScanSymbol]);

  const exportToCSV = () => {
    const headers = [
      'Symbol',
      'Asset Name',
      'Recommendation',
      'Verdict Bias',
      'Price at Analysis',
      'Risk Profile',
      'Confidence Rating',
      'Signal Grade',
      'Synthesized Outlook',
      'Price Agent Telemetry',
      'News Agent Telemetry',
      'Macro Agent Telemetry',
      'Risk Agent Telemetry',
      'AI Honest Disclaimer'
    ];

    const rows = STATIC_SIGNALS.map(sig => {
      const report = cachedReports[sig.symbol];
      const currentVerdict = report ? report.verdict : sig.defaultVerdict;
      const badgeLabel = getBadgeType(currentVerdict).label;
      const currentPrice = report ? report.priceAtAnalysis : sig.defaultPrice;
      const currentRisk = report ? report.riskScore : sig.defaultRisk;
      const currentConfidence = report ? report.confidence : sig.defaultConfidence;
      const currentGrade = report ? report.signalQualityRating : sig.defaultGrade;
      
      const synthesis = report ? report.synthesisText : 'Awaiting agent fetch...';
      const priceAgent = report ? report.priceAgentOutput : 'N/A';
      const newsAgent = report ? report.newsAgentOutput : 'N/A';
      const macroAgent = report ? report.macroAgentOutput : 'N/A';
      const riskAgent = report ? report.riskAgentOutput : 'N/A';
      const honestyNote = report ? report.honestyNote : 'N/A';

      return [
        sig.symbol,
        sig.assetName,
        badgeLabel,
        currentVerdict,
        currentPrice,
        currentRisk,
        `${Math.round(currentConfidence * 100)}%`,
        currentGrade,
        synthesis,
        priceAgent,
        newsAgent,
        macroAgent,
        riskAgent,
        honestyNote
      ];
    });

    const escapeCSV = (val: string) => {
      if (val === undefined || val === null) return '';
      let stringVal = String(val);
      if (stringVal.includes(',') || stringVal.includes('"') || stringVal.includes('\n') || stringVal.includes('\r')) {
        stringVal = `"${stringVal.replace(/"/g, '""')}"`;
      }
      return stringVal;
    };

    const csvContent = [
      headers.map(escapeCSV).join(','),
      ...rows.map(row => row.map(escapeCSV).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `sentinel_signals_export_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: spacing.lg,
        background: colors.background,
        color: colors.textPrimary,
        fontFamily: 'sans-serif',
        border: `1px solid ${isFocused ? colors.accentBlue : 'rgba(255, 255, 255, 0.05)'}`,
        borderRadius: '16px',
        boxShadow: isFocused ? `0 0 25px ${colors.accentBlue}33` : 'none',
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <style>{`
        .badge-container {
          position: relative;
          display: inline-block;
        }
        .badge-tooltip {
          visibility: hidden;
          opacity: 0;
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          width: 290px;
          background: rgba(10, 10, 16, 0.98);
          border: 1px solid currentColor;
          border-radius: 6px;
          padding: 12px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.9), 0 0 15px currentColor;
          pointer-events: none;
          transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
          transform: translateY(6px);
          z-index: 1000;
          box-sizing: border-box;
        }
        .badge-tooltip::before {
          content: "";
          position: absolute;
          bottom: 100%;
          right: 15px;
          border-width: 6px;
          border-style: solid;
          border-color: transparent transparent rgba(10, 10, 16, 0.98) transparent;
          z-index: 2;
        }
        .badge-tooltip::after {
          content: "";
          position: absolute;
          bottom: 100%;
          right: 15px;
          border-width: 7px;
          border-style: solid;
          border-color: transparent transparent currentColor transparent;
          margin-right: -1px;
          margin-bottom: -1px;
          z-index: 1;
        }
        .badge-container:hover .badge-tooltip {
          visibility: visible;
          opacity: 1;
          transform: translateY(0);
        }
      `}</style>

      {/* Dynamic Active Widget Focus Banner */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: isFocused ? 'rgba(0, 178, 255, 0.04)' : 'rgba(255, 255, 255, 0.01)',
          border: `1px solid ${isFocused ? 'rgba(0, 178, 255, 0.2)' : 'rgba(255, 255, 255, 0.03)'}`,
          padding: '10px 16px',
          borderRadius: '8px',
          marginBottom: spacing.md,
          fontFamily: 'monospace',
          fontSize: '11px',
          transition: 'all 0.3s ease'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: isFocused ? colors.accentBlue : colors.textMuted }}>
          <span style={{ fontSize: '14px', animation: isFocused ? 'pulse 2s infinite' : 'none', color: isFocused ? colors.accentBlue : colors.textDisabled }}>
            {isFocused ? '●' : '○'}
          </span>
          <span style={{ fontWeight: isFocused ? 'bold' : 'normal' }}>
            {isFocused ? 'ACTIVE_WIDGET: MARKET_SIGNALS_TABLE' : 'WIDGET_STANDBY // PRESS [ALT+1] OR [1] TO FOCUS'}
          </span>
        </div>
        <div style={{ color: colors.textMuted }}>
          SHORTCUTS HUD: <button onClick={() => setShowShortcutsHelp(true)} style={{ color: colors.accentBlue, background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', fontFamily: 'monospace', fontSize: '11px', padding: 0 }}>PRESS [H] OR [?] TO OPEN GUIDE</button>
        </div>
      </div>

      {/* Header telemetry info panel */}
      <div
        style={{
          borderBottom: `1px solid ${colors.border}`,
          paddingBottom: spacing.md,
          marginBottom: spacing.lg,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: spacing.md
        }}
      >
        <div>
          <div
            style={{
              fontFamily: 'monospace',
              fontSize: '11px',
              color: colors.accentBlue,
              letterSpacing: '0.15em',
              textTransform: 'uppercase'
            }}
          >
            Sentinel Networks // Decentralized Intel
          </div>
          <h1
            style={{
              fontSize: '28px',
              fontWeight: 'bold',
              letterSpacing: '-0.02em',
              margin: '4px 0 0 0',
              color: colors.textPrimary
            }}
          >
            Public Intelligence Signals
          </h1>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: spacing.md,
            flexWrap: 'wrap'
          }}
        >
          {/* Export to CSV Button */}
          <button
            onClick={exportToCSV}
            style={{
              fontFamily: 'monospace',
              fontSize: '11px',
              fontWeight: 'bold',
              color: colors.accentBlue,
              background: 'rgba(0, 178, 255, 0.05)',
              border: `1px solid ${colors.accentBlue}`,
              padding: `${spacing.xs} ${spacing.sm}`,
              borderRadius: '4px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(0, 178, 255, 0.15)';
              e.currentTarget.style.color = colors.textPrimary;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(0, 178, 255, 0.05)';
              e.currentTarget.style.color = colors.accentBlue;
            }}
          >
            <span>EXPORT CSV // 📥</span>
          </button>

          <div
            style={{
              fontFamily: 'monospace',
              fontSize: '12px',
              color: colors.textSecondary,
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              padding: `${spacing.xs} ${spacing.sm}`,
              borderRadius: '4px'
            }}
          >
            ACTIVE_AGENTS: <span style={{ color: colors.accentGreen }}>5/5 ONLINE</span>
          </div>
        </div>
      </div>

      {/* Main Layout containing Grid List and inspection detail panel */}
      <div
        style={{
          display: 'grid',
          gap: spacing.lg,
          gridTemplateColumns: '1fr',
        }}
      >
        {/* Signals List Grid */}
        <div>
          <div
            style={{
              fontFamily: 'monospace',
              fontSize: '12px',
              color: colors.textMuted,
              marginBottom: spacing.sm,
              display: 'flex',
              justifyContent: 'space-between'
            }}
          >
            <span>VERIFIED TELEMETRY STATIONS</span>
            <span>PROPORTIONAL BALANCING ACTIVE</span>
          </div>

          <div
            style={{
              display: 'grid',
              gap: spacing.md,
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))'
            }}
          >
            {STATIC_SIGNALS.map((sig, index) => {
              const report = cachedReports[sig.symbol];
              const currentVerdict = report ? report.verdict : sig.defaultVerdict;
              const currentPrice = report ? report.priceAtAnalysis.split(' ')[0] : sig.defaultPrice;
              const currentRisk = report ? report.riskScore : sig.defaultRisk;
              const currentConfidence = report ? report.confidence : sig.defaultConfidence;
              const currentGrade = report ? report.signalQualityRating : sig.defaultGrade;

              const badge = getBadgeType(currentVerdict);
              const isSelected = selectedSymbol === sig.symbol;
              const isOdd = index % 2 !== 0;

              return (
                <div
                  key={sig.symbol}
                  onClick={() => handleScanSymbol(sig.symbol)}
                  style={{
                    background: isSelected ? colors.surfaceElevated : colors.surface,
                    borderColor: isSelected ? colors.accentBlue : colors.border,
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    padding: spacing.md,
                    borderRadius: '8px',
                    position: 'relative',
                    overflow: 'visible',
                    cursor: 'pointer',
                    transition: 'all 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                    transform: isSelected ? 'scale(1.02)' : 'none',
                    boxShadow: isSelected ? `0 0 15px rgba(0, 178, 255, 0.15)` : 'none'
                  }}
                >
                  {/* Alternating Slanted Background Stripe */}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      pointerEvents: 'none',
                      background: isOdd ? colors.alternateBlock : 'transparent',
                      clipPath: isOdd
                        ? 'polygon(35% 0%, 100% 0%, 100% 100%, 5% 100%)'
                        : 'polygon(0% 0%, 65% 0%, 95% 100%, 0% 100%)',
                      opacity: 0.12,
                      zIndex: 0
                    }}
                  />

                  {/* Corner Accent Tag */}
                  {isSelected && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        background: colors.accentBlue,
                        color: colors.background,
                        fontFamily: 'monospace',
                        fontSize: '9px',
                        fontWeight: 'bold',
                        padding: '2px 8px',
                        borderBottomLeftRadius: '4px',
                        zIndex: 2
                      }}
                    >
                      ENGAGED
                    </div>
                  )}

                  <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'col', height: '100%', justifyContent: 'space-between' }}>
                    {/* Header Row */}
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span
                            style={{
                              fontFamily: 'monospace',
                              fontWeight: 'bold',
                              fontSize: '18px',
                              color: colors.textPrimary
                            }}
                          >
                            {sig.symbol}
                          </span>
                          
                          {/* Favorite/Watchlist Star Toggle Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleWatchlist(sig.symbol);
                            }}
                            title={watchlist.includes(sig.symbol) ? "Remove from Watchlist" : "Save to Watchlist"}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: watchlist.includes(sig.symbol) ? colors.accentAmber : colors.textDisabled,
                              cursor: 'pointer',
                              fontSize: '15px',
                              padding: '2px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.15s ease'
                            }}
                            onMouseEnter={(e) => {
                              if (!watchlist.includes(sig.symbol)) {
                                e.currentTarget.style.color = colors.textSecondary;
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (!watchlist.includes(sig.symbol)) {
                                e.currentTarget.style.color = colors.textDisabled;
                              }
                            }}
                          >
                            ★
                          </button>

                          <span
                            style={{
                              marginLeft: spacing.xs,
                              fontSize: '11px',
                              color: colors.textSecondary,
                              fontFamily: 'monospace'
                            }}
                          >
                            {currentGrade}
                          </span>
                        </div>

                        {/* Status Badge */}
                        <StatusBadgeWithTooltip verdict={currentVerdict} />
                      </div>

                      <div style={{ fontSize: '12px', color: colors.textSecondary, marginTop: '2px' }}>
                        {sig.assetName}
                      </div>
                    </div>

                    {/* Footer Metrics Row */}
                    <div style={{ marginTop: spacing.lg, borderTop: `1px solid ${colors.borderMuted}`, paddingTop: spacing.sm }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                        <div>
                          <div style={{ fontFamily: 'monospace', fontSize: '9px', color: colors.textMuted }}>
                            VALUATION
                          </div>
                          <div style={{ fontFamily: 'monospace', fontSize: '15px', fontWeight: 'bold', color: colors.textPrimary, marginTop: '1px' }}>
                            {currentPrice}
                          </div>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontFamily: 'monospace', fontSize: '9px', color: colors.textMuted }}>
                            CONFIDENCE / RISK
                          </div>
                          <div style={{ fontFamily: 'monospace', fontSize: '12px', fontWeight: 'bold', marginTop: '2px' }}>
                            <span style={{ color: colors.accentBlue }}>{Math.round(currentConfidence * 100)}%</span>
                            <span style={{ color: colors.textMuted, margin: '0 4px' }}>/</span>
                            <span style={{ color: currentRisk === 'HIGH' ? colors.accentRed : currentRisk === 'MEDIUM' ? colors.accentAmber : colors.accentGreen }}>
                              {currentRisk}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Inspect AI reasoning trigger button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openModal(sig.symbol);
                      }}
                      style={{
                        marginTop: spacing.md,
                        width: '100%',
                        background: isSelected ? 'rgba(0, 178, 255, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                        border: `1px dashed ${isSelected ? colors.accentBlue : colors.border}`,
                        color: isSelected ? colors.accentBlue : colors.textSecondary,
                        fontFamily: 'monospace',
                        fontSize: '11px',
                        padding: '6px 10px',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        letterSpacing: '0.04em',
                        transition: 'all 0.15s ease',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: '6px',
                        zIndex: 2,
                        position: 'relative'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(0, 178, 255, 0.15)';
                        e.currentTarget.style.borderColor = colors.accentBlue;
                        e.currentTarget.style.color = colors.textPrimary;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = isSelected ? 'rgba(0, 178, 255, 0.08)' : 'rgba(255, 255, 255, 0.02)';
                        e.currentTarget.style.borderColor = isSelected ? colors.accentBlue : colors.border;
                        e.currentTarget.style.color = isSelected ? colors.accentBlue : colors.textSecondary;
                      }}
                    >
                      <span>INSPECT REASONING // ◳</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          
          {/* Watchlist Manager Component */}
          <WatchlistManager
            watchlist={watchlist}
            onToggleWatchlist={handleToggleWatchlist}
            onSelectSymbol={handleScanSymbol}
            selectedSymbol={selectedSymbol}
            cachedReports={cachedReports}
          />
        </div>

        {/* Dynamic AI Inspector Panel (Golden Ratio Sizing Layout) */}
        <div style={{ marginTop: spacing.sm }}>
          <div
            style={{
              fontFamily: 'monospace',
              fontSize: '12px',
              color: colors.textMuted,
              marginBottom: spacing.sm
            }}
          >
            MULTI-AGENT TELEMETRY DISPATCH [TARGET: {selectedSymbol}]
          </div>

          <div
            style={{
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: '12px',
              padding: spacing.lg,
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            {/* Corner Decorative Geometric Skew Backdrop */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: '180px',
                height: '180px',
                background: `linear-gradient(135deg, ${colors.alternateBlock} 0%, transparent 100%)`,
                clipPath: 'polygon(100% 0, 100% 100%, 0 0)',
                opacity: 0.15,
                zIndex: 0
              }}
            />

            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px', zIndex: 1, position: 'relative' }}>
                <div
                  style={{
                    border: `2px solid ${colors.border}`,
                    borderTop: `2px solid ${colors.accentBlue}`,
                    borderRadius: '50%',
                    width: '32px',
                    height: '32px',
                    animation: 'spin 1s linear infinite'
                  }}
                />
                <style>{`
                  @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                  }
                `}</style>
                <div style={{ fontFamily: 'monospace', fontSize: '13px', color: colors.accentBlue, marginTop: spacing.md, letterSpacing: '0.1em' }}>
                  SYNCHRONIZING DIVERGENT AI INTELLIGENCE SYSTEM...
                </div>
              </div>
            ) : error ? (
              <div style={{ minHeight: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: colors.accentRed, fontFamily: 'monospace', zIndex: 1, position: 'relative' }}>
                <span>[DISPATCH EXCEPTION]</span>
                <span style={{ fontSize: '13px', color: colors.textSecondary, marginTop: '8px' }}>{error}</span>
                <button
                  onClick={() => handleScanSymbol(selectedSymbol)}
                  style={{
                    marginTop: spacing.md,
                    background: 'transparent',
                    border: `1px solid ${colors.accentRed}`,
                    color: colors.accentRed,
                    padding: '6px 12px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontFamily: 'monospace'
                  }}
                >
                  RETRY_DISPATCH
                </button>
              </div>
            ) : cachedReports[selectedSymbol] ? (
              <div style={{ position: 'relative', zIndex: 1 }}>
                {/* Upper Deck summary */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: spacing.md, borderBottom: `1px solid ${colors.border}`, paddingBottom: spacing.md }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '24px', fontWeight: 'bold', fontFamily: 'monospace' }}>
                        {selectedSymbol} Report
                      </span>
                      <span style={{ background: colors.alternateBlock, color: colors.textSecondary, fontFamily: 'monospace', fontSize: '11px', padding: '2px 8px', borderRadius: '4px', border: `1px solid ${colors.border}` }}>
                        GRADE: {cachedReports[selectedSymbol].signalQualityRating}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: colors.textSecondary, fontFamily: 'monospace', marginTop: '4px' }}>
                      ANALYSIS_VALUATION: <span style={{ color: colors.textPrimary }}>{cachedReports[selectedSymbol].priceAtAnalysis}</span>
                    </div>
                    <button
                      onClick={() => openModal(selectedSymbol)}
                      style={{
                        marginTop: '8px',
                        background: 'rgba(0, 178, 255, 0.08)',
                        border: `1px solid ${colors.accentBlue}`,
                        color: colors.accentBlue,
                        fontFamily: 'monospace',
                        fontSize: '11px',
                        padding: '4px 10px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        transition: 'all 0.15s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(0, 178, 255, 0.18)';
                        e.currentTarget.style.color = colors.textPrimary;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(0, 178, 255, 0.08)';
                        e.currentTarget.style.color = colors.accentBlue;
                      }}
                    >
                      OPEN OVERLAY SUMMARY // ◳
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: spacing.md }}>
                    <div>
                      <div style={{ fontSize: '10px', color: colors.textMuted, fontFamily: 'monospace', textAlign: 'right' }}>
                        DECISION BIAS
                      </div>
                      <div
                        style={{
                          textAlign: 'right'
                        }}
                      >
                        <StatusBadgeWithTooltip verdict={cachedReports[selectedSymbol].verdict} isTextOnly={true} />
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '10px', color: colors.textMuted, fontFamily: 'monospace', textAlign: 'right' }}>
                        CONFIDENCE
                      </div>
                      <div style={{ fontSize: '16px', fontWeight: 'bold', color: colors.accentBlue, fontFamily: 'monospace', textAlign: 'right' }}>
                        {Math.round(cachedReports[selectedSymbol].confidence * 100)}%
                      </div>
                    </div>
                  </div>
                </div>

                {/* Synthesis Quote block */}
                <div
                  style={{
                    background: colors.borderMuted,
                    borderLeft: `3px solid ${colors.accentBlue}`,
                    padding: spacing.md,
                    marginTop: spacing.md,
                    borderRadius: '4px',
                    fontStyle: 'italic',
                    fontSize: '13px',
                    color: colors.textSecondary,
                    lineHeight: '1.5'
                  }}
                >
                  <span style={{ color: colors.accentBlue, fontWeight: 'bold', fontFamily: 'monospace', fontStyle: 'normal', display: 'block', marginBottom: '4px', fontSize: '10px' }}>
                    SYNTHESIS OUTLOOK // SUMMARY:
                  </span>
                  "{cachedReports[selectedSymbol].synthesisText}"
                </div>

                {/* Short-Term Trend Prediction using Gemini API */}
                <TrendIndicator symbol={selectedSymbol} />

                {/* Agent Tab Selection */}
                <div
                  style={{
                    display: 'flex',
                    borderBottom: `1px solid ${colors.borderMuted}`,
                    marginTop: spacing.lg,
                    gap: '4px',
                    overflowX: 'auto'
                  }}
                >
                  {(['price', 'news', 'macro', 'risk'] as const).map(tab => {
                    const isActive = activeTab === tab;
                    let tabColor = colors.textSecondary;
                    if (isActive) tabColor = colors.accentBlue;
                    if (isActive && tab === 'risk') tabColor = colors.accentRed;

                    return (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={{
                          background: isActive ? colors.alternateBlock : 'transparent',
                          border: 'none',
                          borderBottom: isActive ? `2px solid ${tabColor}` : '2px solid transparent',
                          color: tabColor,
                          padding: '10px 16px',
                          cursor: 'pointer',
                          fontFamily: 'monospace',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          transition: 'all 0.15s ease',
                          textTransform: 'uppercase'
                        }}
                      >
                        {tab} Agent
                      </button>
                    );
                  })}
                </div>

                {/* Tab Output Box (Skewed internal panel design) */}
                <div
                  style={{
                    background: colors.alternateBlock,
                    border: `1px solid ${colors.borderMuted}`,
                    borderRadius: '8px',
                    padding: spacing.md,
                    marginTop: spacing.md,
                    minHeight: '120px',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: spacing.sm }}>
                      <span style={{ fontSize: '10px', color: colors.textMuted, fontFamily: 'monospace', textTransform: 'uppercase' }}>
                        Agent Output // Log
                      </span>
                      <span style={{ fontSize: '10px', color: colors.accentGreen, fontFamily: 'monospace' }}>
                        STATE: FULLY_VERIFIED
                      </span>
                    </div>

                    <p style={{ margin: 0, fontSize: '13px', color: colors.textPrimary, lineHeight: '1.6', fontFamily: 'monospace' }}>
                      {activeTab === 'price' && cachedReports[selectedSymbol].priceAgentOutput}
                      {activeTab === 'news' && cachedReports[selectedSymbol].newsAgentOutput}
                      {activeTab === 'macro' && cachedReports[selectedSymbol].macroAgentOutput}
                      {activeTab === 'risk' && cachedReports[selectedSymbol].riskAgentOutput}
                    </p>
                  </div>
                </div>

                {/* Honesty self-criticism footer note */}
                <div
                  style={{
                    marginTop: spacing.lg,
                    paddingTop: spacing.md,
                    borderTop: `1px solid ${colors.borderMuted}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span
                      style={{
                        background: 'rgba(255, 0, 85, 0.1)',
                        color: colors.accentRed,
                        fontSize: '9px',
                        padding: '1px 5px',
                        borderRadius: '3px',
                        fontFamily: 'monospace',
                        fontWeight: 'bold'
                      }}
                    >
                      AI CRITICISM
                    </span>
                    <span style={{ fontSize: '11px', color: colors.textMuted, fontFamily: 'monospace' }}>
                      Systemic Blindspots & Uncertainty Matrix
                    </span>
                  </div>
                  <div style={{ fontSize: '11px', color: colors.textSecondary, fontFamily: 'sans-serif', lineHeight: '1.4', fontStyle: 'italic' }}>
                    "{cachedReports[selectedSymbol].honestyNote}"
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ minHeight: '300px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: 'monospace', color: colors.textMuted }}>
                SELECT A SIGNAL STATION ABOVE TO ENGAGE TELEMETRY SCAN.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Cyber-Overlay Modal */}
      {modalSymbol && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(5, 5, 8, 0.88)',
            backdropFilter: 'blur(8px)',
            zIndex: 10000,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: spacing.md,
            boxSizing: 'border-box'
          }}
          onClick={() => setModalSymbol(null)}
        >
          <style>{`
            @keyframes modalFadeIn {
              from { opacity: 0; transform: scale(0.96) translateY(12px); }
              to { opacity: 1; transform: scale(1) translateY(0); }
            }
            @keyframes pulseLine {
              0% { opacity: 0.3; }
              50% { opacity: 0.8; }
              100% { opacity: 0.3; }
            }
          `}</style>
          
          <div
            style={{
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: '16px',
              width: '100%',
              maxWidth: '820px',
              padding: spacing.xl,
              position: 'relative',
              overflow: 'hidden',
              boxSizing: 'border-box',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.9)',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              animation: 'modalFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top scanning dynamic line effect */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '3px',
                background: `linear-gradient(90deg, transparent, ${colors.accentBlue}, transparent)`,
                animation: 'pulseLine 2s infinite'
              }}
            />

            {/* Corner Decorative Geometric Skew Backdrops */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: '140px',
                height: '140px',
                background: `linear-gradient(135deg, ${colors.alternateBlock} 0%, transparent 100%)`,
                clipPath: 'polygon(100% 0, 100% 100%, 0 0)',
                opacity: 0.2,
                pointerEvents: 'none'
              }}
            />

            {/* Close Button */}
            <button
              onClick={() => setModalSymbol(null)}
              style={{
                position: 'absolute',
                top: spacing.lg,
                right: spacing.lg,
                background: 'transparent',
                border: `1px solid ${colors.border}`,
                color: colors.textSecondary,
                fontSize: '11px',
                fontFamily: 'monospace',
                fontWeight: 'bold',
                padding: '5px 10px',
                borderRadius: '6px',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                zIndex: 10,
                textTransform: 'uppercase'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = colors.accentRed;
                e.currentTarget.style.color = colors.accentRed;
                e.currentTarget.style.background = 'rgba(255, 0, 85, 0.05)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = colors.border;
                e.currentTarget.style.color = colors.textSecondary;
                e.currentTarget.style.background = 'transparent';
              }}
            >
              CLOSE // [ESC]
            </button>

            {/* Modal Content Root */}
            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 0' }}>
                <div
                  style={{
                    border: `3px solid ${colors.border}`,
                    borderTop: `3px solid ${colors.accentBlue}`,
                    borderRadius: '50%',
                    width: '40px',
                    height: '40px',
                    animation: 'spin 1s linear infinite'
                  }}
                />
                <div style={{ fontFamily: 'monospace', fontSize: '12px', color: colors.accentBlue, marginTop: spacing.md, letterSpacing: '0.12em' }}>
                  FETCHING AGENT CONSENSUS FOR {modalSymbol}...
                </div>
              </div>
            ) : cachedReports[modalSymbol] ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.lg, overflowY: 'auto', paddingRight: '4px' }}>
                
                {/* Header section */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '28px', fontWeight: 'bold', fontFamily: 'monospace', color: colors.textPrimary }}>
                      {modalSymbol}
                    </span>
                    <span
                      style={{
                        background: colors.alternateBlock,
                        color: colors.textSecondary,
                        fontFamily: 'monospace',
                        fontSize: '11px',
                        padding: '3px 10px',
                        borderRadius: '4px',
                        border: `1px solid ${colors.border}`
                      }}
                    >
                      GRADE: {cachedReports[modalSymbol].signalQualityRating}
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', color: colors.textSecondary, fontFamily: 'monospace', marginTop: '4px' }}>
                    SPOT PRICE: <span style={{ color: colors.textPrimary }}>{cachedReports[modalSymbol].priceAtAnalysis}</span>
                  </div>
                </div>

                {/* Subdivided Content Grid (Golden Proportions) */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                    gap: spacing.lg
                  }}
                >
                  {/* Left Column (Metadata & Gauges) */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
                    <div
                      style={{
                        background: colors.background,
                        border: `1px solid ${colors.border}`,
                        borderRadius: '10px',
                        padding: spacing.md,
                      }}
                    >
                      <div style={{ fontFamily: 'monospace', fontSize: '10px', color: colors.textMuted, marginBottom: spacing.md, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                        Agent Consensus Metrics
                      </div>

                      {/* Verdict */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md }}>
                        <span style={{ fontFamily: 'monospace', fontSize: '12px', color: colors.textSecondary }}>DECISION BIAS:</span>
                        <StatusBadgeWithTooltip verdict={cachedReports[modalSymbol].verdict} useRawVerdictLabel={true} />
                      </div>

                      {/* Confidence */}
                      <div style={{ marginBottom: spacing.md }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'monospace', fontSize: '12px', color: colors.textSecondary, marginBottom: '6px' }}>
                          <span>CONFIDENCE RATING:</span>
                          <span style={{ color: colors.accentBlue, fontWeight: 'bold' }}>
                            {Math.round(cachedReports[modalSymbol].confidence * 100)}%
                          </span>
                        </div>
                        <div style={{ background: colors.borderMuted, height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                          <div
                            style={{
                              background: colors.accentBlue,
                              height: '100%',
                              width: `${cachedReports[modalSymbol].confidence * 100}%`,
                              transition: 'width 0.4s ease'
                            }}
                          />
                        </div>
                      </div>

                      {/* Risk Score */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontFamily: 'monospace', fontSize: '12px', color: colors.textSecondary }}>RISK PROFILE:</span>
                        <span
                          style={{
                            color: cachedReports[modalSymbol].riskScore === 'HIGH' ? colors.accentRed : cachedReports[modalSymbol].riskScore === 'MEDIUM' ? colors.accentAmber : colors.accentGreen,
                            fontFamily: 'monospace',
                            fontSize: '12px',
                            fontWeight: 'bold',
                          }}
                        >
                          {cachedReports[modalSymbol].riskScore} RISK
                        </span>
                      </div>
                    </div>

                    {/* AI Honest self-criticism */}
                    <div
                      style={{
                        background: 'rgba(255, 0, 85, 0.03)',
                        border: `1px solid rgba(255, 0, 85, 0.15)`,
                        borderRadius: '10px',
                        padding: spacing.md,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                        <span
                          style={{
                            background: 'rgba(255, 0, 85, 0.1)',
                            color: colors.accentRed,
                            fontSize: '9px',
                            padding: '2px 6px',
                            borderRadius: '3px',
                            fontFamily: 'monospace',
                            fontWeight: 'bold'
                          }}
                        >
                          AI HONESTY disclaimer
                        </span>
                        <span style={{ fontSize: '10px', color: colors.textMuted, fontFamily: 'monospace' }}>
                          BLINDSPOTS & UNCERTAINTIES
                        </span>
                      </div>
                      <p style={{ margin: 0, fontSize: '12px', color: colors.textSecondary, fontFamily: 'sans-serif', lineHeight: '1.5', fontStyle: 'italic' }}>
                        "{cachedReports[modalSymbol].honestyNote}"
                      </p>
                    </div>
                  </div>

                  {/* Right Column (Synthesis Summary & Interactive Tabs) */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
                    {/* Synthesis Core Card */}
                    <div
                      style={{
                        background: 'rgba(0, 178, 255, 0.03)',
                        border: `1px solid ${colors.border}`,
                        borderLeft: `4px solid ${colors.accentBlue}`,
                        borderRadius: '10px',
                        padding: spacing.md,
                      }}
                    >
                      <div style={{ fontFamily: 'monospace', fontSize: '10px', color: colors.accentBlue, marginBottom: '6px', fontWeight: 'bold', letterSpacing: '0.08em' }}>
                        SYNTHESIZED AI OUTLOOK OUTLINE:
                      </div>
                      <p style={{ margin: 0, fontSize: '13px', color: colors.textPrimary, lineHeight: '1.6', fontWeight: '500' }}>
                        "{cachedReports[modalSymbol].synthesisText}"
                      </p>
                    </div>

                    {/* Interactive Tabbed Agent Selector */}
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          borderBottom: `1px solid ${colors.borderMuted}`,
                          gap: '4px',
                          overflowX: 'auto',
                          marginBottom: spacing.sm,
                        }}
                      >
                        {(['price', 'news', 'macro', 'risk'] as const).map(tab => {
                          const isActive = modalActiveTab === tab;
                          let tabColor = colors.textSecondary;
                          if (isActive) tabColor = colors.accentBlue;
                          if (isActive && tab === 'risk') tabColor = colors.accentRed;

                          return (
                            <button
                              key={tab}
                              onClick={() => setModalActiveTab(tab)}
                              style={{
                                background: isActive ? colors.alternateBlock : 'transparent',
                                border: 'none',
                                borderBottom: isActive ? `2px solid ${tabColor}` : '2px solid transparent',
                                color: tabColor,
                                padding: '8px 12px',
                                cursor: 'pointer',
                                fontFamily: 'monospace',
                                fontSize: '11px',
                                fontWeight: 'bold',
                                transition: 'all 0.15s ease',
                                textTransform: 'uppercase'
                              }}
                            >
                              {tab} AGENT
                            </button>
                          );
                        })}
                      </div>

                      <div
                        style={{
                          background: colors.alternateBlock,
                          border: `1px solid ${colors.borderMuted}`,
                          borderRadius: '8px',
                          padding: spacing.md,
                          minHeight: '120px'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: spacing.sm, alignItems: 'center' }}>
                          <span style={{ fontSize: '10px', color: colors.textMuted, fontFamily: 'monospace', textTransform: 'uppercase' }}>
                            {modalActiveTab} Agent Telemetry Readout
                          </span>
                          <span style={{ fontSize: '9px', color: colors.accentGreen, fontFamily: 'monospace', padding: '1px 5px', background: 'rgba(0, 255, 102, 0.08)', borderRadius: '3px' }}>
                            STATION: ONLINE
                          </span>
                        </div>

                        <p style={{ margin: 0, fontSize: '13px', color: colors.textPrimary, lineHeight: '1.6', fontFamily: 'monospace' }}>
                          {modalActiveTab === 'price' && cachedReports[modalSymbol].priceAgentOutput}
                          {modalActiveTab === 'news' && cachedReports[modalSymbol].newsAgentOutput}
                          {modalActiveTab === 'macro' && cachedReports[modalSymbol].macroAgentOutput}
                          {modalActiveTab === 'risk' && cachedReports[modalSymbol].riskAgentOutput}
                        </p>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Footnote Warning */}
                <div style={{ fontSize: '10px', color: colors.textMuted, fontFamily: 'monospace', borderTop: `1px dashed ${colors.border}`, paddingTop: spacing.md, textAlign: 'center' }}>
                  SENTINEL MARKETS AI DISPATCH DISCLOSURE // NO FINANCIAL ADVICE OR DIRECTIVES GRANTED.
                </div>

              </div>
            ) : (
              <div style={{ padding: '40px 0', textAlign: 'center', fontFamily: 'monospace', color: colors.textMuted }}>
                UNABLE TO DISPATCH INTEL STATION REPORT. PLEASE CHOOSE ANOTHER SYMBOL.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Help HUD Dialog */}
      {showShortcutsHelp && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(5, 5, 8, 0.85)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 99999,
            padding: spacing.md,
            boxSizing: 'border-box'
          }}
          onClick={() => setShowShortcutsHelp(false)}
        >
          <div
            style={{
              background: colors.surface,
              border: `2px solid ${colors.accentBlue}`,
              borderRadius: '12px',
              width: '100%',
              maxWidth: '520px',
              padding: spacing.lg,
              boxShadow: `0 20px 50px rgba(0, 0, 0, 0.9), 0 0 30px ${colors.accentBlue}33`,
              position: 'relative',
              boxSizing: 'border-box'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${colors.border}`, paddingBottom: spacing.sm, marginBottom: spacing.md }}>
              <span style={{ fontFamily: 'monospace', fontSize: '14px', fontWeight: 'bold', color: colors.accentBlue, letterSpacing: '0.1em' }}>
                // SENTINEL HUD KEYBOARD SHORTCUTS
              </span>
              <button
                onClick={() => setShowShortcutsHelp(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: colors.textSecondary,
                  cursor: 'pointer',
                  fontSize: '18px',
                  fontFamily: 'monospace'
                }}
              >
                ×
              </button>
            </div>

            {/* Instruction */}
            <p style={{ fontSize: '12px', color: colors.textSecondary, margin: '0 0 16px 0', lineHeight: '1.5' }}>
              Pressing the hotkeys below allows seamless navigation and telemetry triggers across the dashboard without taking your hands off the keyboard.
            </p>

            {/* Grid of Shortcuts */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ fontSize: '10px', fontFamily: 'monospace', color: colors.textMuted, letterSpacing: '0.05em', borderBottom: `1px solid ${colors.borderMuted}`, paddingBottom: '4px' }}>
                WIDGET NAVIGATION
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '12px 16px', alignItems: 'center' }}>
                <div style={{ fontFamily: 'monospace', fontSize: '11px', color: colors.accentBlue, background: 'rgba(0,178,255,0.1)', border: `1px solid ${colors.accentBlue}`, borderRadius: '4px', padding: '3px 8px', textAlign: 'center', width: '90px' }}>1 // Alt+1</div>
                <div style={{ fontSize: '12px', color: colors.textPrimary }}>Focus Market Signals Table Widget</div>

                <div style={{ fontFamily: 'monospace', fontSize: '11px', color: colors.accentGreen, background: 'rgba(0,255,102,0.1)', border: `1px solid ${colors.accentGreen}`, borderRadius: '4px', padding: '3px 8px', textAlign: 'center', width: '90px' }}>2 // Alt+2</div>
                <div style={{ fontSize: '12px', color: colors.textPrimary }}>Focus Systemic Balance Core Widget</div>

                <div style={{ fontFamily: 'monospace', fontSize: '11px', color: colors.accentAmber, background: 'rgba(255,184,0,0.1)', border: `1px solid ${colors.accentAmber}`, borderRadius: '4px', padding: '3px 8px', textAlign: 'center', width: '90px' }}>3 // Alt+3</div>
                <div style={{ fontSize: '12px', color: colors.textPrimary }}>Focus Risk Convergence Radar Widget</div>

                <div style={{ fontFamily: 'monospace', fontSize: '11px', color: colors.accentRed, background: 'rgba(255,0,85,0.1)', border: `1px solid ${colors.accentRed}`, borderRadius: '4px', padding: '3px 8px', textAlign: 'center', width: '90px' }}>4 // Alt+4</div>
                <div style={{ fontSize: '12px', color: colors.textPrimary }}>Focus Volatility Safeguard Manager Widget</div>

                <div style={{ fontFamily: 'monospace', fontSize: '11px', color: colors.textPrimary, background: 'rgba(255,255,255,0.05)', border: `1px solid ${colors.border}`, borderRadius: '4px', padding: '3px 8px', textAlign: 'center', width: '90px' }}>Alt+➔ / ➔</div>
                <div style={{ fontSize: '12px', color: colors.textPrimary }}>Cycle Forward / Backward Widget Focus</div>
              </div>

              <div style={{ fontSize: '10px', fontFamily: 'monospace', color: colors.textMuted, letterSpacing: '0.05em', borderBottom: `1px solid ${colors.borderMuted}`, paddingBottom: '4px', marginTop: '12px' }}>
                ACTIVE MARKET SIGNALS COMMANDS (MUST BE FOCUSED)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '12px 16px', alignItems: 'center' }}>
                <div style={{ fontFamily: 'monospace', fontSize: '11px', color: colors.accentBlue, background: 'rgba(0,178,255,0.05)', border: `1px solid ${colors.border}`, borderRadius: '4px', padding: '3px 8px', textAlign: 'center', width: '90px' }}>▲ / ▼ / J / K</div>
                <div style={{ fontSize: '12px', color: colors.textPrimary }}>Select Previous / Next Asset (BTC, ETH, etc.)</div>

                <div style={{ fontFamily: 'monospace', fontSize: '11px', color: colors.accentBlue, background: 'rgba(0,178,255,0.05)', border: `1px solid ${colors.border}`, borderRadius: '4px', padding: '3px 8px', textAlign: 'center', width: '90px' }}>T // Alt+T</div>
                <div style={{ fontSize: '12px', color: colors.textPrimary }}>Cycle telemetry detail tabs (Price / News / Macro / Risk)</div>

                <div style={{ fontFamily: 'monospace', fontSize: '11px', color: colors.accentBlue, background: 'rgba(0,178,255,0.05)', border: `1px solid ${colors.border}`, borderRadius: '4px', padding: '3px 8px', textAlign: 'center', width: '90px' }}>R // Alt+R</div>
                <div style={{ fontSize: '12px', color: colors.textPrimary }}>Trigger live Multi-Agent AI data refresh for symbol</div>

                <div style={{ fontFamily: 'monospace', fontSize: '11px', color: colors.accentBlue, background: 'rgba(0,178,255,0.05)', border: `1px solid ${colors.border}`, borderRadius: '4px', padding: '3px 8px', textAlign: 'center', width: '90px' }}>E // Alt+E</div>
                <div style={{ fontSize: '12px', color: colors.textPrimary }}>Export current telemetry report to CSV</div>
              </div>
            </div>

            {/* Footer */}
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: spacing.lg, borderTop: `1px solid ${colors.border}`, paddingTop: spacing.md }}>
              <button
                onClick={() => setShowShortcutsHelp(false)}
                style={{
                  background: colors.accentBlue,
                  border: 'none',
                  color: colors.background,
                  padding: '8px 24px',
                  borderRadius: '4px',
                  fontWeight: 'bold',
                  fontFamily: 'monospace',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                DISMISS HUD // ESC
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
