import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { colors, spacing, skews, GOLDEN_RATIO } from '../theme';
import { useMarketIntelligence, StructuredReport } from './useMarketIntelligence';

// Define structures for our toast notification stack
interface ToastMessage {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warn' | 'danger';
  timestamp: string;
  symbol: string;
  volatility: number;
}

// Define structure for historic logs stored in the local session
interface AlertLog {
  id: string;
  timestamp: string;
  symbol: string;
  volatility: number;
  threshold: number;
  message: string;
}

interface AlertManagerProps {
  initialSymbol?: string;
  isOddIndex?: boolean;
}

export const AlertManager: React.FC<AlertManagerProps> = ({
  initialSymbol = 'BTC',
  isOddIndex = false,
}) => {
  const { data: apiData, loading, fetchMarketAnalysis } = useMarketIntelligence();
  
  // --- Configuration State ---
  const [monitoredSymbol, setMonitoredSymbol] = useState<string>(initialSymbol);
  const [volatilityThreshold, setVolatilityThreshold] = useState<number>(65);
  const [enableToasts, setEnableToasts] = useState<boolean>(true);
  const [enableBrowserNotif, setEnableBrowserNotif] = useState<boolean>(false);
  const [browserNotifPermission, setBrowserNotifPermission] = useState<string>(
    typeof window !== 'undefined' ? Notification.permission : 'default'
  );

  // --- Dynamic Telemetry Data ---
  const [lastReport, setLastReport] = useState<StructuredReport | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [logs, setLogs] = useState<AlertLog[]>([]);

  // Cache/persist reports internally to calculate relative trends
  const [cachedReports, setCachedReports] = useState<Record<string, StructuredReport>>({});

  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Focus event listeners
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsFocused((window as any).__sentinel_active_widget === 'alerts');
    }

    const handleWidgetFocus = (e: Event) => {
      const activeId = (e as CustomEvent).detail;
      setIsFocused(activeId === 'alerts');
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
      if ((window as any).__sentinel_active_widget === 'alerts') {
        if (key === 'r' || (e.altKey && key === 'r')) {
          e.preventDefault();
          setRefreshing(true);
          fetchMarketAnalysis(monitoredSymbol);
          timer = setTimeout(() => setRefreshing(false), 800);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (timer) clearTimeout(timer);
    };
  }, [monitoredSymbol, fetchMarketAnalysis]);

  // Request browser notification permission
  const requestNotificationPermission = async () => {
    if (typeof window === 'undefined') return;
    try {
      const permission = await Notification.requestPermission();
      setBrowserNotifPermission(permission);
      if (permission === 'granted') {
        setEnableBrowserNotif(true);
        triggerToast('SYSTEM UPDATE', 'Browser notifications successfully enabled.', 'success', monitoredSymbol, 0);
      } else {
        setEnableBrowserNotif(false);
        triggerToast('PERMISSION DENIED', 'Please allow notifications in your browser settings.', 'danger', monitoredSymbol, 0);
      }
    } catch (err) {
      console.error('Failed to request notification permission:', err);
    }
  };

  // Toggle web browser notifications safely
  const handleBrowserNotifToggle = () => {
    if (enableBrowserNotif) {
      setEnableBrowserNotif(false);
    } else {
      if (browserNotifPermission === 'granted') {
        setEnableBrowserNotif(true);
      } else {
        requestNotificationPermission();
      }
    }
  };

  // --- In-App Toast Engine ---
  const triggerToast = useCallback((
    title: string,
    message: string,
    type: 'info' | 'success' | 'warn' | 'danger',
    symbol: string,
    volatility: number
  ) => {
    if (!enableToasts) return;
    const newToast: ToastMessage = {
      id: Math.random().toString(36).substring(2, 9),
      title,
      message,
      type,
      timestamp: new Date().toLocaleTimeString(),
      symbol,
      volatility,
    };
    setToasts((prev) => [newToast, ...prev].slice(0, 5)); // cap toasts at 5 in the display queue

    // Auto dismiss after 6 seconds (standard proportional duration)
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
    }, 6000);
  };

  // Dismiss a single toast manually
  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Add a log entry
  const addLog = useCallback((symbol: string, volatility: number, threshold: number, message: string) => {
    const newLog: AlertLog = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      symbol,
      volatility,
      threshold,
      message,
    };
    setLogs((prev) => [newLog, ...prev].slice(0, 15)); // keep last 15 alerts in terminal log
  }, []);

  // --- Volatility Core Calculation ---
  // Calculates a high-fidelity synthetic volatility index using raw multi-agent telemetry
  const computedVolatility = useMemo(() => {
    const report = lastReport || apiData || cachedReports[monitoredSymbol];
    if (!report) return 42; // static balanced baseline

    const { riskScore, confidence, riskAgentOutput, priceAgentOutput } = report;
    
    // 1. Establish base level of asset hazard based on risk score
    let baseVol = 30; // Low Risk base volatility
    if (riskScore === 'HIGH') {
      baseVol = 80;
    } else if (riskScore === 'MEDIUM') {
      baseVol = 55;
    }

    // 2. Proportional confidence skew adjustment
    // High uncertainty (lower confidence) in high-risk zones indicates volatile variance
    let uncertaintyFactor = (1 - confidence) * 15;
    if (riskScore === 'HIGH') {
      // If risk score is confirmed high and confidence is near 100%, volatility is maximum
      uncertaintyFactor = confidence * 15;
    }

    // 3. Scan the unstructured agent telemetry text for high-impact indicators (leverage, liquidations, breakouts)
    let dynamicTextBoost = 0;
    const telemetryString = `${riskAgentOutput} ${priceAgentOutput}`.toLowerCase();
    
    if (telemetryString.includes('leverage') || telemetryString.includes('derivative')) {
      dynamicTextBoost += 6;
    }
    if (telemetryString.includes('liquidation') || telemetryString.includes('cascade')) {
      dynamicTextBoost += 8;
    }
    if (telemetryString.includes('breakout') || telemetryString.includes('exhaustion') || telemetryString.includes('divergence')) {
      dynamicTextBoost += 5;
    }
    if (telemetryString.includes('stop-loss') || telemetryString.includes('risk profile')) {
      dynamicTextBoost += 4;
    }

    const finalVol = Math.min(Math.max(baseVol + uncertaintyFactor + dynamicTextBoost, 10), 100);
    return Math.round(finalVol);
  }, [apiData, lastReport, monitoredSymbol, cachedReports]);

  // --- Monitoring & Verification Loop ---
  // Evaluate volatility whenever data updates and trigger necessary alerts
  const evaluateAlertCondition = useCallback((report: StructuredReport, symbol: string, vol: number) => {
    const threshold = volatilityThreshold;
    const isExceeded = vol > threshold;

    if (isExceeded) {
      const alertMsg = `Calculated Volatility of ${vol}% exceeds safe configured threshold of ${threshold}%. Risk Level: ${report.riskScore}. Grade: ${report.signalQualityRating}.`;
      
      // 1. Add entry to terminal log
      addLog(symbol, vol, threshold, alertMsg);

      // 2. Trigger web notification if enabled and approved
      if (enableBrowserNotif && browserNotifPermission === 'granted') {
        try {
          new Notification(`⚠️ SYSTEM VOLATILITY CRITICAL: ${symbol}`, {
            body: `Volatility index at ${vol}%! Threshold configured at ${threshold}%.`,
            icon: '/favicon.ico',
          });
        } catch (err) {
          console.error('Failed to trigger native Notification:', err);
        }
      }

      // 3. Trigger Toast Message
      triggerToast(
        `VOLATILITY ALERT // ${symbol}`,
        `Index reaches critical level of ${vol}% (Threshold: ${threshold}%). Check exposure limits.`,
        'danger',
        symbol,
        vol
      );
    } else {
      // Volatility is nominal
      triggerToast(
        `TELEMETRY NORMAL // ${symbol}`,
        `Calculated volatility index stands at ${vol}%, safely below your threshold of ${threshold}%.`,
        'success',
        symbol,
        vol
      );
    }
  }, [volatilityThreshold, enableBrowserNotif, browserNotifPermission, triggerToast, addLog]);

  // Cache reports and coordinate live evaluations
  useEffect(() => {
    if (apiData) {
      setLastReport(apiData);
      setCachedReports((prev) => ({
        ...prev,
        [monitoredSymbol]: apiData,
      }));

      // Calculate corresponding volatility for the newly fetched report
      const reportVol = computedVolatility;
      evaluateAlertCondition(apiData, monitoredSymbol, reportVol);
    }
  }, [apiData]);

  // Fetch updated report whenever monitored symbol changes
  const handleSymbolChange = async (symbol: string) => {
    setMonitoredSymbol(symbol);
    if (cachedReports[symbol]) {
      const report = cachedReports[symbol];
      setLastReport(report);
      // Re-evaluate cached report
      const vol = computedVolatility;
      // Brief timeout to ensure smooth animation sequence
      setTimeout(() => {
        evaluateAlertCondition(report, symbol, vol);
      }, 300);
    } else {
      await fetchMarketAnalysis(symbol);
    }
  };

  // --- Manual Simulation Trigger ---
  // Allows instant aesthetic testing of our cyber notifications even when markets are completely static
  const handleTriggerSimulation = () => {
    const mockReport: StructuredReport = {
      verdict: 'BEARISH',
      confidence: 0.88,
      riskScore: 'HIGH',
      priceAtAnalysis: '$118.42 (NVDA)',
      priceAgentOutput: 'High selling volume exhaustion patterns.',
      newsAgentOutput: 'Regulatory inquiry narratives create selling pressure.',
      macroAgentOutput: 'Systemic liquidity constraints observed in general equities.',
      riskAgentOutput: 'Extreme correlation hazard. Maintain high safety levels.',
      synthesisText: 'Consolidation breakdown risk high.',
      honestyNote: 'Simulation model parameters applied.',
      signalQualityRating: 'A+',
    };

    const simulatedVol = Math.round(75 + Math.random() * 20); // 75-95%
    const isExceeded = simulatedVol > volatilityThreshold;

    if (isExceeded) {
      const msg = `[SIMULATED CRITICAL ALERT] Simulated index of ${simulatedVol}% breaks past configured limit of ${volatilityThreshold}%. Safeguards recommended.`;
      addLog(monitoredSymbol, simulatedVol, volatilityThreshold, msg);

      if (enableBrowserNotif && browserNotifPermission === 'granted') {
        new Notification(`⚠️ VOLATILITY SIMULATED CRITICAL: ${monitoredSymbol}`, {
          body: `Simulated high-hazard event: Volatility stands at ${simulatedVol}%.`,
        });
      }

      triggerToast(
        `SIMULATED CRITICAL // ${monitoredSymbol}`,
        `Simulated high-risk volatility event triggered at ${simulatedVol}%. Safeguard active!`,
        'danger',
        monitoredSymbol,
        simulatedVol
      );
    } else {
      const msg = `[SIMULATED HEALTH CHECK] Simulated index of ${simulatedVol}% remains nominal under threshold of ${volatilityThreshold}%.`;
      addLog(monitoredSymbol, simulatedVol, volatilityThreshold, msg);
      
      triggerToast(
        `SIMULATED NOMINAL // ${monitoredSymbol}`,
        `Simulated health check completed: index at ${simulatedVol}%. Stable boundaries.`,
        'success',
        monitoredSymbol,
        simulatedVol
      );
    }
  };

  // Color coordination helper
  const alertColor = useMemo(() => {
    if (computedVolatility > volatilityThreshold) return colors.accentRed;
    if (computedVolatility > volatilityThreshold - 15) return colors.accentAmber;
    return colors.accentGreen;
  }, [computedVolatility, volatilityThreshold]);

  const alertStatusLabel = useMemo(() => {
    if (computedVolatility > volatilityThreshold) return 'CRITICAL HAZARD';
    if (computedVolatility > volatilityThreshold - 15) return 'ELEVATED EXPOSURE';
    return 'NOMINAL BALANCE';
  }, [computedVolatility, volatilityThreshold]);

  return (
    <div
      style={{
        background: colors.surface,
        border: `1px solid ${isFocused ? colors.accentRed : colors.border}`,
        borderRadius: '12px',
        padding: spacing.lg,
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        boxSizing: 'border-box',
        boxShadow: isFocused ? `0 0 25px ${colors.accentRed}33` : 'none',
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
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
          background: refreshing ? colors.accentBlue : (isFocused ? colors.accentRed : 'transparent'),
          transition: 'background 0.3s ease',
          opacity: 0.8
        }}
      />

      {/* Decorative Diagonal Parallelogram Background */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: isOddIndex ? colors.alternateBlock : 'transparent',
          clipPath: isOddIndex
            ? 'polygon(40% 0%, 100% 0%, 100% 100%, 10% 100%)'
            : 'polygon(0% 0%, 60% 0%, 90% 100%, 0% 100%)',
          opacity: 0.1,
          zIndex: 0,
        }}
      />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Dynamic Active Widget Focus Banner */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: isFocused ? 'rgba(255, 0, 85, 0.04)' : 'rgba(255, 255, 255, 0.01)',
            border: `1px solid ${isFocused ? 'rgba(255, 0, 85, 0.2)' : 'rgba(255, 255, 255, 0.03)'}`,
            padding: '8px 14px',
            borderRadius: '6px',
            marginBottom: spacing.md,
            fontFamily: 'monospace',
            fontSize: '11px',
            transition: 'all 0.3s ease'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: isFocused ? colors.accentRed : colors.textMuted }}>
            <span style={{ fontSize: '14px', animation: isFocused ? 'pulse 2s infinite' : 'none', color: isFocused ? colors.accentRed : colors.textDisabled }}>
              {isFocused ? '●' : '○'}
            </span>
            <span style={{ fontWeight: isFocused ? 'bold' : 'normal' }}>
              {isFocused ? 'ACTIVE_WIDGET: VOLATILITY_SAFEGUARDS' : 'WIDGET_STANDBY // PRESS [ALT+4] OR [4] TO FOCUS'}
            </span>
          </div>
          <div style={{ color: refreshing ? colors.accentBlue : colors.textMuted, fontFamily: 'monospace', fontWeight: refreshing ? 'bold' : 'normal' }}>
            {refreshing ? 'REFRESHING VOLATILITY DATA // 📡' : 'HOTKEYS: [R] RE-SCAN | [1-4] NAV'}
          </div>
        </div>

        {/* Module Header Telemetry bar */}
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
              System Safeguards // Safety Grid V1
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
              Volatility Safeguard Manager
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
            STATUS:{' '}
            <span style={{ color: colors.accentGreen, fontWeight: 'bold' }}>
              ENGAGED
            </span>
          </div>
        </div>

        {/* Golden Ratio Sized Layout split: Config Panel (Left/Top) & Current Gauge Status (Right/Bottom) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: spacing.lg,
          }}
        >
          {/* Section 1: Interactive Alert Configuration Console */}
          <div
            style={{
              background: colors.background,
              border: `1px solid ${colors.borderMuted}`,
              borderRadius: '8px',
              padding: spacing.md,
            }}
          >
            <div
              style={{
                fontFamily: 'monospace',
                fontSize: '10px',
                color: colors.textMuted,
                marginBottom: spacing.md,
                textTransform: 'uppercase',
              }}
            >
              Alert Dispatch Parameterization
            </div>

            {/* Asset Selector */}
            <div style={{ marginBottom: spacing.md }}>
              <label
                style={{
                  fontFamily: 'monospace',
                  fontSize: '11px',
                  color: colors.textSecondary,
                  display: 'block',
                  marginBottom: '6px',
                }}
              >
                SELECT MONITOR TARGET
              </label>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {['BTC', 'ETH', 'SOL', 'NVDA', 'XAU/USD'].map((sym) => {
                  const isCurrent = monitoredSymbol === sym;
                  return (
                    <button
                      key={sym}
                      onClick={() => handleSymbolChange(sym)}
                      style={{
                        background: isCurrent ? colors.accentBlue : colors.surface,
                        border: `1px solid ${isCurrent ? colors.accentBlue : colors.border}`,
                        color: isCurrent ? colors.background : colors.textPrimary,
                        padding: '4px 10px',
                        borderRadius: '4px',
                        fontFamily: 'monospace',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {sym}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Volatility Threshold Slider with skewed border design */}
            <div style={{ marginBottom: spacing.md }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: 'monospace',
                  fontSize: '11px',
                  color: colors.textSecondary,
                  marginBottom: '6px',
                }}
              >
                <span>VOLATILITY THRESHOLD LIMIT</span>
                <span style={{ color: colors.accentBlue, fontWeight: 'bold' }}>
                  {volatilityThreshold}%
                </span>
              </div>
              <input
                type="range"
                min="20"
                max="90"
                value={volatilityThreshold}
                onChange={(e) => setVolatilityThreshold(Number(e.target.value))}
                style={{
                  width: '100%',
                  accentColor: colors.accentBlue,
                  background: colors.border,
                  height: '4px',
                  borderRadius: '2px',
                  outline: 'none',
                  cursor: 'pointer',
                }}
              />
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: 'monospace',
                  fontSize: '9px',
                  color: colors.textMuted,
                  marginTop: '4px',
                }}
              >
                <span>20% (AGGRESSIVE ALERTS)</span>
                <span>90% (CRITICAL DEVIATION ONLY)</span>
              </div>
            </div>

            {/* Toggle Switches for Toast and Browser Alerting */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: spacing.sm,
                borderTop: `1px solid ${colors.borderMuted}`,
                paddingTop: spacing.md,
              }}
            >
              {/* Toast Toggle */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: colors.surface,
                  border: `1px solid ${colors.borderMuted}`,
                  borderRadius: '6px',
                  padding: '8px 12px',
                }}
              >
                <div>
                  <span
                    style={{
                      fontFamily: 'monospace',
                      fontSize: '11px',
                      color: colors.textPrimary,
                      display: 'block',
                    }}
                  >
                    IN-APP TOASTS
                  </span>
                  <span style={{ fontSize: '9px', color: colors.textSecondary, fontFamily: 'monospace' }}>
                    Symmetric UI Popups
                  </span>
                </div>
                <button
                  onClick={() => setEnableToasts(!enableToasts)}
                  style={{
                    background: enableToasts ? colors.accentGreen : colors.border,
                    border: 'none',
                    borderRadius: '12px',
                    width: '38px',
                    height: '20px',
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s ease',
                  }}
                >
                  <div
                    style={{
                      background: colors.background,
                      borderRadius: '50%',
                      width: '14px',
                      height: '14px',
                      position: 'absolute',
                      top: '3px',
                      left: enableToasts ? '21px' : '3px',
                      transition: 'left 0.2s ease',
                    }}
                  />
                </button>
              </div>

              {/* Browser notification toggle */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: colors.surface,
                  border: `1px solid ${colors.borderMuted}`,
                  borderRadius: '6px',
                  padding: '8px 12px',
                }}
              >
                <div>
                  <span
                    style={{
                      fontFamily: 'monospace',
                      fontSize: '11px',
                      color: colors.textPrimary,
                      display: 'block',
                    }}
                  >
                    BROWSER ALERTS
                  </span>
                  <span style={{ fontSize: '9px', color: colors.textSecondary, fontFamily: 'monospace' }}>
                    Status: {browserNotifPermission.toUpperCase()}
                  </span>
                </div>
                <button
                  onClick={handleBrowserNotifToggle}
                  style={{
                    background: enableBrowserNotif ? colors.accentBlue : colors.border,
                    border: 'none',
                    borderRadius: '12px',
                    width: '38px',
                    height: '20px',
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s ease',
                  }}
                >
                  <div
                    style={{
                      background: colors.background,
                      borderRadius: '50%',
                      width: '14px',
                      height: '14px',
                      position: 'absolute',
                      top: '3px',
                      left: enableBrowserNotif ? '21px' : '3px',
                      transition: 'left 0.2s ease',
                    }}
                  />
                </button>
              </div>
            </div>

            {/* Simulated Action row */}
            <div
              style={{
                display: 'flex',
                gap: spacing.sm,
                marginTop: spacing.md,
                borderTop: `1px solid ${colors.borderMuted}`,
                paddingTop: spacing.md,
              }}
            >
              <button
                onClick={() => handleSymbolChange(monitoredSymbol)}
                disabled={loading}
                style={{
                  flex: 1.618,
                  background: 'transparent',
                  border: `1px solid ${colors.border}`,
                  color: colors.textPrimary,
                  padding: '8px 12px',
                  borderRadius: '6px',
                  fontFamily: 'monospace',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.15s ease',
                }}
              >
                {loading ? 'SYNCHRONIZING...' : 'SCAN TELEMETRY LIVE'}
              </button>

              <button
                onClick={handleTriggerSimulation}
                style={{
                  flex: 1,
                  background: 'rgba(0, 178, 255, 0.08)',
                  border: `1px solid ${colors.accentBlue}`,
                  color: colors.accentBlue,
                  padding: '8px 12px',
                  borderRadius: '6px',
                  fontFamily: 'monospace',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                SIMULATE ALERT
              </button>
            </div>
          </div>

          {/* Section 2: Real-time Threat Display & Geometric Gauge */}
          <div
            style={{
              background: colors.background,
              border: `1px solid ${colors.borderMuted}`,
              borderRadius: '8px',
              padding: spacing.md,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm }}>
                <span style={{ fontFamily: 'monospace', fontSize: '10px', color: colors.textMuted }}>
                  REAL-TIME RISK SHIELD telemetry
                </span>
                <span
                  style={{
                    background: `${alertColor}15`,
                    color: alertColor,
                    border: `1px solid ${alertColor}`,
                    fontSize: '9px',
                    fontWeight: 'bold',
                    fontFamily: 'monospace',
                    padding: '2px 6px',
                    borderRadius: '4px',
                  }}
                >
                  {alertStatusLabel}
                </span>
              </div>

              {/* Big numeric feedback */}
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', margin: `${spacing.sm} 0` }}>
                <span
                  style={{
                    fontSize: '48px',
                    fontWeight: 'bold',
                    color: colors.textPrimary,
                    fontFamily: 'monospace',
                    lineHeight: '1',
                  }}
                >
                  {computedVolatility}%
                </span>
                <span style={{ color: colors.textSecondary, fontSize: '14px', fontFamily: 'monospace' }}>
                  VOL INDEX // {monitoredSymbol}
                </span>
              </div>

              {/* Geometric Linear Progress gauge with threshold indicator */}
              <div style={{ position: 'relative', marginTop: spacing.md, marginBottom: spacing.lg }}>
                {/* Active Level Progress bar */}
                <div
                  style={{
                    background: colors.border,
                    height: '10px',
                    borderRadius: '5px',
                    width: '100%',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      background: alertColor,
                      height: '100%',
                      width: `${computedVolatility}%`,
                      transition: 'width 0.4s cubic-bezier(0.1, 0.8, 0.2, 1)',
                      boxShadow: `0 0 10px ${alertColor}88`,
                    }}
                  />
                </div>

                {/* Vertical slider threshold line marker */}
                <div
                  style={{
                    position: 'absolute',
                    top: '-4px',
                    left: `${volatilityThreshold}%`,
                    width: '2px',
                    height: '18px',
                    background: colors.accentBlue,
                    transform: 'translateX(-50%)',
                    zIndex: 2,
                  }}
                >
                  {/* Small triangular marker */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '-6px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: '0',
                      height: '0',
                      borderLeft: '4px solid transparent',
                      borderRight: '4px solid transparent',
                      borderTop: `5px solid ${colors.accentBlue}`,
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '-12px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      fontFamily: 'monospace',
                      fontSize: '8px',
                      color: colors.accentBlue,
                    }}
                  >
                    LIMIT
                  </div>
                </div>
              </div>

              <div
                style={{
                  fontFamily: 'monospace',
                  fontSize: '11px',
                  color: colors.textSecondary,
                  lineHeight: '1.5',
                  marginTop: spacing.md,
                }}
              >
                Volatility is computed dynamically based on the current Multi-Agent consensus model.{' '}
                {computedVolatility > volatilityThreshold ? (
                  <span style={{ color: colors.accentRed, fontWeight: 'bold' }}>
                    Active exposure exceeds safety levels. Immediate hedge parameters recommended.
                  </span>
                ) : (
                  <span style={{ color: colors.accentGreen }}>
                    Exposure remains within predefined safe bounds. Telemetry station normal.
                  </span>
                )}
              </div>
            </div>

            {/* Active alerts count mini-stat */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                borderTop: `1px solid ${colors.borderMuted}`,
                paddingTop: spacing.sm,
                marginTop: spacing.md,
                fontFamily: 'monospace',
                fontSize: '11px',
              }}
            >
              <span style={{ color: colors.textMuted }}>CURRENT CYCLE ALERTS:</span>
              <span style={{ color: logs.length > 0 ? colors.accentRed : colors.textSecondary, fontWeight: 'bold' }}>
                {logs.length} RECORDED
              </span>
            </div>
          </div>
        </div>

        {/* Section 3: Telemetry Log Terminal Feed */}
        {logs.length > 0 && (
          <div
            style={{
              marginTop: spacing.lg,
              background: colors.alternateBlock,
              border: `1px solid ${colors.borderMuted}`,
              borderRadius: '8px',
              padding: spacing.md,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: spacing.sm,
              }}
            >
              <span style={{ fontFamily: 'monospace', fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase' }}>
                LOCAL SAFETY AUDIT LOGS [SESSION FEED]
              </span>
              <button
                onClick={() => setLogs([])}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: colors.accentRed,
                  cursor: 'pointer',
                  fontFamily: 'monospace',
                  fontSize: '10px',
                  fontWeight: 'bold',
                }}
              >
                CLEAR_LOGS
              </button>
            </div>

            <div
              style={{
                maxHeight: '120px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                paddingRight: '4px',
              }}
            >
              {logs.map((log) => (
                <div
                  key={log.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '8px',
                    fontFamily: 'monospace',
                    fontSize: '11px',
                    lineHeight: '1.4',
                    borderBottom: `1px solid ${colors.borderMuted}`,
                    paddingBottom: '4px',
                  }}
                >
                  <span style={{ color: colors.textMuted, flexShrink: 0 }}>[{log.timestamp}]</span>
                  <span
                    style={{
                      color: log.volatility > log.threshold ? colors.accentRed : colors.accentGreen,
                      fontWeight: 'bold',
                      flexShrink: 0,
                    }}
                  >
                    [{log.symbol} Vol: {log.volatility}%]
                  </span>
                  <span style={{ color: colors.textSecondary }}>{log.message}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* --- FLOATING TOASTS NOTIFICATION PORTAL --- */}
      {enableToasts && toasts.length > 0 && (
        <div
          style={{
            position: 'fixed',
            bottom: spacing.lg,
            right: spacing.lg,
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            gap: spacing.sm,
            width: '320px',
            pointerEvents: 'none',
          }}
        >
          {toasts.map((toast) => {
            const isDanger = toast.type === 'danger';
            const accent = isDanger
              ? colors.accentRed
              : toast.type === 'warn'
              ? colors.accentAmber
              : toast.type === 'success'
              ? colors.accentGreen
              : colors.accentBlue;

            return (
              <div
                key={toast.id}
                style={{
                  background: colors.surfaceElevated,
                  borderLeft: `4px solid ${accent}`,
                  borderTop: `1px solid ${colors.border}`,
                  borderRight: `1px solid ${colors.border}`,
                  borderBottom: `1px solid ${colors.border}`,
                  padding: spacing.md,
                  borderRadius: '6px',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.7)',
                  pointerEvents: 'auto',
                  position: 'relative',
                  overflow: 'hidden',
                  animation: 'slideIn 0.35s cubic-bezier(0.1, 0.9, 0.2, 1)',
                }}
              >
                <style>{`
                  @keyframes slideIn {
                    0% { transform: translateX(50px) translateY(10px); opacity: 0; }
                    100% { transform: translateX(0) translateY(0); opacity: 1; }
                  }
                `}</style>

                {/* Close Button */}
                <button
                  onClick={() => dismissToast(toast.id)}
                  style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    background: 'transparent',
                    border: 'none',
                    color: colors.textMuted,
                    fontSize: '12px',
                    cursor: 'pointer',
                    fontFamily: 'monospace',
                  }}
                >
                  ×
                </button>

                <div style={{ paddingRight: '12px' }}>
                  <div
                    style={{
                      fontFamily: 'monospace',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      color: accent,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    {toast.title}
                  </div>
                  <div
                    style={{
                      fontSize: '12px',
                      color: colors.textPrimary,
                      marginTop: '4px',
                      lineHeight: '1.4',
                    }}
                  >
                    {toast.message}
                  </div>
                  <div
                    style={{
                      fontFamily: 'monospace',
                      fontSize: '9px',
                      color: colors.textMuted,
                      marginTop: '6px',
                    }}
                  >
                    LOG TIME: {toast.timestamp}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
