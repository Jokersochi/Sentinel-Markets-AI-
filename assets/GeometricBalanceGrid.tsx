import React, { useState, useEffect } from 'react';
import { colors, spacing, skews, GOLDEN_RATIO } from '../theme';

interface GridItemProps {
  title: string;
  value: string;
  subValue: string;
  isOddIndex?: boolean;
  color?: string;
}

export const GridItem: React.FC<GridItemProps> = ({
  title,
  value,
  subValue,
  isOddIndex = false,
  color = colors.accentGreen,
}) => {
  return (
    <div
      style={{
        background: colors.surface,
        borderColor: colors.border,
        padding: spacing.md,
        borderRadius: '8px',
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      }}
      className="group hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-500/10 active:scale-95 border cursor-pointer"
    >
      {/* Skewed Alternating Decorative Background */}
      <div
        className="absolute inset-0 pointer-events-none transition-transform duration-300 group-hover:opacity-90"
        style={{
          background: isOddIndex ? colors.alternateBlock : 'transparent',
          clipPath: isOddIndex 
            ? 'polygon(30% 0%, 100% 0%, 100% 100%, 0% 100%)' 
            : 'polygon(0% 0%, 70% 0%, 100% 100%, 0% 100%)',
          opacity: 0.15,
        }}
      />

      {/* Cyber Highlight line */}
      <div 
        className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: color }}
      />

      <div className="relative z-10 flex flex-col justify-between h-full">
        <div>
          <span 
            style={{ 
              fontFamily: 'monospace', 
              fontSize: '11px', 
              color: colors.textMuted,
              letterSpacing: '0.05em'
            }}
          >
            {title.toUpperCase()}
          </span>
          <div 
            className="mt-2 font-mono"
            style={{ 
              fontSize: '24px', 
              fontWeight: 'bold', 
              color: color 
            }}
          >
            {value}
          </div>
        </div>
        
        <div 
          className="mt-4 font-sans"
          style={{ 
            fontSize: '12px', 
            color: colors.textSecondary 
          }}
        >
          {subValue}
        </div>
      </div>
    </div>
  );
};

export const GeometricBalanceGrid: React.FC = () => {
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Focus event listeners
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsFocused((window as any).__sentinel_active_widget === 'geometric');
    }

    const handleWidgetFocus = (e: Event) => {
      const activeId = (e as CustomEvent).detail;
      setIsFocused(activeId === 'geometric');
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
      if ((window as any).__sentinel_active_widget === 'geometric') {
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

  return (
    <div 
      style={{ 
        maxWidth: '1200px', 
        margin: '0 auto', 
        padding: spacing.lg,
        fontFamily: 'sans-serif',
        background: colors.background,
        color: colors.textPrimary,
        border: `1px solid ${isFocused ? colors.accentGreen : 'rgba(255, 255, 255, 0.05)'}`,
        borderRadius: '16px',
        boxShadow: isFocused ? `0 0 25px ${colors.accentGreen}33` : 'none',
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        position: 'relative',
        overflow: 'hidden',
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
          background: refreshing ? colors.accentBlue : (isFocused ? colors.accentGreen : 'transparent'),
          transition: 'background 0.3s ease',
          opacity: 0.8
        }}
      />

      {/* Dynamic Active Widget Focus Banner */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: isFocused ? 'rgba(0, 255, 102, 0.04)' : 'rgba(255, 255, 255, 0.01)',
          border: `1px solid ${isFocused ? 'rgba(0, 255, 102, 0.2)' : 'rgba(255, 255, 255, 0.03)'}`,
          padding: '10px 16px',
          borderRadius: '8px',
          marginBottom: spacing.md,
          fontFamily: 'monospace',
          fontSize: '11px',
          transition: 'all 0.3s ease'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: isFocused ? colors.accentGreen : colors.textMuted }}>
          <span style={{ fontSize: '14px', animation: isFocused ? 'pulse 2s infinite' : 'none', color: isFocused ? colors.accentGreen : colors.textDisabled }}>
            {isFocused ? '●' : '○'}
          </span>
          <span style={{ fontWeight: isFocused ? 'bold' : 'normal' }}>
            {isFocused ? 'ACTIVE_WIDGET: SYSTEMIC_BALANCE_GRID' : 'WIDGET_STANDBY // PRESS [ALT+2] OR [2] TO FOCUS'}
          </span>
        </div>
        <div style={{ color: refreshing ? colors.accentBlue : colors.textMuted, fontFamily: 'monospace', fontWeight: refreshing ? 'bold' : 'normal' }}>
          {refreshing ? 'REFRESHING TELEMETRY CORE // 📡' : 'HOTKEYS: [R] RE-INDEX | [1-4] NAV'}
        </div>
      </div>
      {/* Main Grid Wrapper mirroring the Golden Ratio subdivisons */}
      <div 
        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        style={{
          display: 'grid',
          gap: spacing.md,
        }}
      >
        {/* Main large widget spanning multiple grid spots to establish Geometric Balance */}
        <div 
          className="md:col-span-2 row-span-2 group"
          style={{
            background: colors.surface,
            borderColor: colors.border,
            borderWidth: '1px',
            borderRadius: '12px',
            padding: spacing.lg,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Large slanted geometric split background */}
          <div 
            className="absolute inset-0 z-0 opacity-10"
            style={{
              background: `linear-gradient(135deg, ${colors.alternateBlock} 60%, ${colors.border} 100%)`,
              clipPath: 'polygon(0 0, 100% 0, 85% 100%, 0 100%)'
            }}
          />

          <div className="relative z-10 flex flex-col justify-between h-full min-h-[300px]">
            <div>
              <div className="flex justify-between items-center">
                <span className="font-mono text-emerald-400 text-xs tracking-widest">GEOMETRIC_CORE_V1</span>
                <span className="bg-emerald-500/10 text-emerald-400 text-[10px] px-2 py-0.5 rounded font-mono">ONLINE</span>
              </div>
              <h2 className="text-3xl font-bold mt-4 tracking-tight">Systemic Balance Core</h2>
              <p className="text-sm text-gray-400 mt-2 max-w-md">
                Algorithmic telemetry active. Tracking macro capital flows, DXY posture, leverage liquidations, and real-time network stability indexes across global decentralized zones.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-gray-800">
              <div>
                <span className="text-[10px] text-gray-500 font-mono">DXY STAGE</span>
                <div className="text-xl font-bold text-sky-400 font-mono">Consolidating</div>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 font-mono">VOLATILITY Posture</span>
                <div className="text-xl font-bold text-amber-500 font-mono">13.40 (Compression)</div>
              </div>
            </div>
          </div>
        </div>

        {/* Supporting right columns / grid blocks obeying Golden Ratio sizing rules */}
        <GridItem 
          title="Bitcoin Sentiment" 
          value="BULLISH" 
          subValue="Strong purchase volume in key distribution zones. Testing resistance."
          isOddIndex={false}
          color={colors.accentGreen}
        />

        <GridItem 
          title="NVIDIA Sentiment" 
          value="BEARISH" 
          subValue="Volume exhaustion detected. Major supply wall blocking upward path."
          isOddIndex={true}
          color={colors.accentRed}
        />

        <GridItem 
          title="Interest Rates Status" 
          value="5.33%" 
          subValue="Consolidating near high watermark bounds. Hawkish tone maintained."
          isOddIndex={false}
          color={colors.accentAmber}
        />
      </div>
    </div>
  );
};
