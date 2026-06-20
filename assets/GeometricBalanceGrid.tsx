import React from 'react';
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
  return (
    <div 
      style={{ 
        maxWidth: '1200px', 
        margin: '0 auto', 
        padding: spacing.lg,
        fontFamily: 'sans-serif',
        background: colors.background,
        color: colors.textPrimary,
      }}
    >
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
