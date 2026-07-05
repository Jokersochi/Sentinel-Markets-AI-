import React, { useState, useEffect } from 'react';
import { colors, spacing, typography, GOLDEN_RATIO } from '../theme';

interface WatchlistManagerProps {
  watchlist: string[];
  onToggleWatchlist: (symbol: string) => void;
  onSelectSymbol: (symbol: string) => void;
  selectedSymbol: string;
  cachedReports: Record<string, any>;
}

export const WatchlistManager: React.FC<WatchlistManagerProps> = ({
  watchlist,
  onToggleWatchlist,
  onSelectSymbol,
  selectedSymbol,
  cachedReports
}) => {
  const [newSymbol, setNewSymbol] = useState('');
  const [newSector, setNewSector] = useState<'CRYPTO' | 'STOCK' | 'COMMODITY' | 'FOREX'>('CRYPTO');

  // Load custom ticker sectors/metadata if any (optional layer of polish)
  const [tickerMetadata, setTickerMetadata] = useState<Record<string, { name: string; sector: string }>>(() => {
    try {
      const stored = localStorage.getItem('sentinel_watchlist_meta');
      return stored ? JSON.parse(stored) : {
        'BTC': { name: 'Bitcoin Core', sector: 'CRYPTO' },
        'ETH': { name: 'Ethereum Network', sector: 'CRYPTO' },
        'SOL': { name: 'Solana High-Performance', sector: 'CRYPTO' },
        'NVDA': { name: 'NVIDIA Corp', sector: 'STOCK' },
        'XAU/USD': { name: 'Physical Gold', sector: 'COMMODITY' },
        'SPY': { name: 'S&P 500 ETF', sector: 'STOCK' }
      };
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem('sentinel_watchlist_meta', JSON.stringify(tickerMetadata));
  }, [tickerMetadata]);

  const handleAddSymbol = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = newSymbol.trim().toUpperCase();
    if (!formatted) return;

    if (!watchlist.includes(formatted)) {
      onToggleWatchlist(formatted);
      setTickerMetadata(prev => ({
        ...prev,
        [formatted]: {
          name: `${formatted} Asset`,
          sector: newSector
        }
      }));
    }
    setNewSymbol('');
  };

  const getSectorColor = (sector?: string) => {
    switch (sector) {
      case 'CRYPTO': return colors.accentGreen;
      case 'STOCK': return colors.accentBlue;
      case 'COMMODITY': return colors.accentAmber;
      case 'FOREX': return '#E040FB';
      default: return colors.textSecondary;
    }
  };

  return (
    <div
      style={{
        background: colors.surface,
        border: `1px solid ${colors.border}`,
        borderRadius: '12px',
        padding: spacing.md,
        marginTop: spacing.lg,
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Subtle background tech lines */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '100px',
          height: '100px',
          background: `radial-gradient(circle, rgba(0, 178, 255, 0.05) 0%, transparent 70%)`,
          pointerEvents: 'none'
        }}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md }}>
        <div>
          <h3
            style={{
              fontFamily: typography.fontFamily.monospace,
              fontSize: '14px',
              fontWeight: 'bold',
              color: colors.accentBlue,
              margin: 0,
              letterSpacing: '0.05em'
            }}
          >
            LOCAL WATCHLIST MANAGER
          </h3>
          <p style={{ fontSize: '10px', color: colors.textSecondary, margin: '2px 0 0 0', fontFamily: 'monospace' }}>
            Persistent tracking of user-preferred tactical ticker streams
          </p>
        </div>
        <span
          style={{
            fontFamily: 'monospace',
            fontSize: '9px',
            color: colors.textMuted,
            background: colors.background,
            border: `1px solid ${colors.border}`,
            padding: '2px 6px',
            borderRadius: '4px'
          }}
        >
          {watchlist.length} ACTIVE
        </span>
      </div>

      {/* Manual DB/Storage injector panel */}
      <form
        onSubmit={handleAddSymbol}
        style={{
          display: 'flex',
          gap: spacing.sm,
          alignItems: 'center',
          flexWrap: 'wrap',
          background: colors.background,
          border: `1px solid ${colors.borderMuted}`,
          padding: spacing.sm,
          borderRadius: '8px',
          marginBottom: spacing.md
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', flex: 1, minWidth: '150px' }}>
          <span style={{ fontSize: '8px', color: colors.textMuted, fontFamily: 'monospace', fontWeight: 'bold' }}>
            INJECT SYMBOL ID
          </span>
          <input
            type="text"
            placeholder="E.g., ARKB, COPPER, AAPL"
            value={newSymbol}
            onChange={(e) => setNewSymbol(e.target.value)}
            style={{
              background: colors.surfaceElevated,
              border: `1px solid ${colors.border}`,
              color: colors.textPrimary,
              fontFamily: 'monospace',
              fontSize: '12px',
              padding: '6px 10px',
              borderRadius: '4px',
              outline: 'none'
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', width: '120px' }}>
          <span style={{ fontSize: '8px', color: colors.textMuted, fontFamily: 'monospace', fontWeight: 'bold' }}>
            SECTOR CLASSIFICATION
          </span>
          <select
            value={newSector}
            onChange={(e) => setNewSector(e.target.value as any)}
            style={{
              background: colors.surfaceElevated,
              border: `1px solid ${colors.border}`,
              color: colors.textPrimary,
              fontFamily: 'monospace',
              fontSize: '11px',
              padding: '5px 8px',
              borderRadius: '4px',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="CRYPTO">CRYPTO</option>
            <option value="STOCK">STOCK</option>
            <option value="COMMODITY">COMMODITY</option>
            <option value="FOREX">FOREX</option>
          </select>
        </div>

        <button
          type="submit"
          style={{
            background: colors.accentBlue,
            color: colors.background,
            border: 'none',
            fontFamily: 'monospace',
            fontWeight: 'bold',
            fontSize: '10px',
            padding: '10px 14px',
            borderRadius: '4px',
            cursor: 'pointer',
            alignSelf: 'flex-end',
            transition: 'all 0.15s ease',
            height: '28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          ADD TICKER
        </button>
      </form>

      {/* Watchlist Items list */}
      <div
        style={{
          display: 'grid',
          gap: spacing.sm,
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))'
        }}
      >
        {watchlist.length === 0 ? (
          <div
            style={{
              gridColumn: '1 / -1',
              textAlign: 'center',
              padding: '24px',
              background: colors.background,
              borderRadius: '8px',
              border: `1px dashed ${colors.border}`
            }}
          >
            <div style={{ fontSize: '18px', marginBottom: '4px' }}>📁</div>
            <div style={{ fontFamily: 'monospace', fontSize: '11px', color: colors.textSecondary }}>
              WATCHLIST EMPTY IN LOCAL STORAGE
            </div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px', color: colors.textMuted, marginTop: '2px' }}>
              Add custom tickers using the injector form or click stars on standard assets.
            </div>
          </div>
        ) : (
          watchlist.map((symbol) => {
            const isSelected = selectedSymbol === symbol;
            const meta = tickerMetadata[symbol] || { name: 'Custom Asset', sector: 'CRYPTO' };
            const report = cachedReports[symbol];
            
            // Extract statistics if cached report is available
            const verdict = report ? report.verdict : 'NEUTRAL';
            const price = report ? report.priceAtAnalysis : 'AWAITING SCAN';
            const confidence = report ? `${Math.round(report.confidence * 100)}%` : 'N/A';
            const grade = report ? report.signalQualityRating : 'N/A';

            const verdictColor = verdict === 'BULLISH' ? colors.accentGreen : (verdict === 'BEARISH' ? colors.accentRed : colors.accentAmber);

            return (
              <div
                key={symbol}
                onClick={() => onSelectSymbol(symbol)}
                style={{
                  background: isSelected ? colors.surfaceElevated : colors.background,
                  border: `1px solid ${isSelected ? colors.accentBlue : colors.borderMuted}`,
                  borderRadius: '8px',
                  padding: spacing.sm,
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'all 0.2s ease',
                  boxShadow: isSelected ? `0 0 10px rgba(0, 178, 255, 0.1)` : 'none'
                }}
              >
                {/* Sector dot */}
                <div
                  style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'monospace',
                      fontSize: '7px',
                      color: colors.textMuted,
                      background: colors.surface,
                      padding: '1px 4px',
                      borderRadius: '3px',
                      border: `1px solid ${colors.borderMuted}`
                    }}
                  >
                    {meta.sector}
                  </span>
                  <div
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: getSectorColor(meta.sector)
                    }}
                  />
                </div>

                {/* Symbol Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span
                    style={{
                      fontFamily: 'monospace',
                      fontWeight: 'bold',
                      fontSize: '14px',
                      color: colors.textPrimary
                    }}
                  >
                    {symbol}
                  </span>
                  <span
                    style={{
                      fontFamily: 'monospace',
                      fontSize: '9px',
                      color: verdictColor,
                      fontWeight: 'bold'
                    }}
                  >
                    [{verdict}]
                  </span>
                </div>

                <div style={{ fontSize: '10px', color: colors.textSecondary, marginTop: '2px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', width: '130px' }}>
                  {meta.name}
                </div>

                {/* Mini Stats block */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: spacing.sm,
                    borderTop: `1px solid ${colors.borderMuted}`,
                    paddingTop: '6px',
                    fontSize: '9px',
                    fontFamily: 'monospace',
                    color: colors.textSecondary
                  }}
                >
                  <div>
                    <span style={{ color: colors.textMuted }}>VAL:</span> {price}
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <span>CONF: <b style={{ color: colors.textPrimary }}>{confidence}</b></span>
                    <span>GRD: <b style={{ color: colors.textPrimary }}>{grade}</b></span>
                  </div>
                </div>

                {/* Delete button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleWatchlist(symbol);
                  }}
                  title="Remove from Watchlist"
                  style={{
                    position: 'absolute',
                    bottom: '6px',
                    right: '6px',
                    background: 'transparent',
                    border: 'none',
                    color: colors.textMuted,
                    cursor: 'pointer',
                    fontSize: '11px',
                    padding: '2px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'color 0.15s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = colors.accentRed}
                  onMouseLeave={(e) => e.currentTarget.style.color = colors.textMuted}
                >
                  ✕
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
