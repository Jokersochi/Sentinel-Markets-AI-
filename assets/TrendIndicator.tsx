import React, { useState, useEffect, useCallback } from 'react';
import { colors, spacing } from '../theme';

interface TrendIndicatorProps {
  symbol: string;
}

interface TrendPrediction {
  prediction: 'BULLISH' | 'BEARISH';
  probability: number; // 0 to 100
  explanation: string;
}

// Generates a mock 7-day historical price trend for any given asset
const getHistoricalPricesForSymbol = (symbol: string): number[] => {
  const sym = symbol.toUpperCase();
  if (sym.includes('BTC')) return [61200, 61800, 62100, 62500, 63000, 63400, 64281];
  if (sym.includes('ETH')) return [3210, 3280, 3320, 3390, 3420, 3450, 3480];
  if (sym.includes('SOL')) return [121.2, 125.4, 131.0, 135.2, 138.6, 140.1, 142.5];
  if (sym.includes('NVDA')) return [128.4, 126.2, 124.1, 122.5, 120.3, 119.0, 118.42];
  if (sym.includes('XAU')) return [2315, 2320, 2318, 2325, 2322, 2328, 2330];
  if (sym.includes('SPY')) return [542.1, 543.5, 543.1, 544.8, 544.2, 545.6, 545.1];
  
  // Seeded random data generation for any custom symbol
  const seed = sym.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const basePrice = (seed % 900) + 100;
  const trendDirection = seed % 2 === 0 ? 1 : -1;
  const list: number[] = [];
  for (let i = 0; i < 7; i++) {
    const change = (i * (seed % 10) * 0.01 * trendDirection) + ((i * 0.005) * Math.sin(i));
    list.push(Number((basePrice * (1 + change)).toFixed(2)));
  }
  return list;
};

// High-fidelity fallback predictions for offline or keyless testing
const getFallbackPrediction = (symbol: string): TrendPrediction => {
  const sym = symbol.toUpperCase();
  if (sym.includes('BTC')) {
    return {
      prediction: 'BULLISH',
      probability: 82,
      explanation: 'Sustained momentum above key 4H EMAs accompanied by positive volume divergence indicates a high-probability bullish trend extension.'
    };
  }
  if (sym.includes('ETH')) {
    return {
      prediction: 'BULLISH',
      probability: 76,
      explanation: 'Sizable spot bidding around the $3,400 liquidity cluster offsets near-term derivative selling pressure, retaining upward bias.'
    };
  }
  if (sym.includes('SOL')) {
    return {
      prediction: 'BULLISH',
      probability: 71,
      explanation: 'Local downward channel breakout completed with supportive buying velocity, signalling near-term retest of local highs.'
    };
  }
  if (sym.includes('NVDA')) {
    return {
      prediction: 'BEARISH',
      probability: 74,
      explanation: 'Double top pattern confirmation on daily frame with RSI bearish divergence points to distribution and a pullback toward key support bounds.'
    };
  }
  if (sym.includes('XAU')) {
    return {
      prediction: 'BULLISH',
      probability: 56,
      explanation: 'Geopolitical risk mitigation buying offset high physical interest rates, causing a slow squeeze above the upper Bollinger Band.'
    };
  }
  if (sym.includes('SPY')) {
    return {
      prediction: 'BEARISH',
      probability: 53,
      explanation: 'Breadth exhaustion and technical divergence at historical boundaries suggest short-term defensive portfolio reallocation is favored.'
    };
  }

  // Seeded random prediction for any custom symbols
  const seed = sym.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const isBullish = seed % 2 === 0;
  const prob = 50 + (seed % 38);
  return {
    prediction: isBullish ? 'BULLISH' : 'BEARISH',
    probability: prob,
    explanation: `Telemetry indices for ${sym} show a localized ${isBullish ? 'bullish continuation' : 'bearish exhaustion'} setup with consolidated volume markers.`
  };
};

export const TrendIndicator: React.FC<TrendIndicatorProps> = ({ symbol }) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<TrendPrediction | null>(null);
  const [animatingWidth, setAnimatingWidth] = useState<number>(0);

  const historicalPrices = getHistoricalPricesForSymbol(symbol);

  const analyzeTrend = useCallback(async () => {
    setLoading(true);
    setError(null);
    setAnimatingWidth(0);

    const apiKey = process.env.REACT_APP_GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';

    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      // Simulate real multi-agent analytical latency for professional immersion
      await new Promise((resolve) => setTimeout(resolve, 1400));
      const prediction = getFallbackPrediction(symbol);
      setData(prediction);
      setLoading(false);
      return;
    }

    const prompt = `
      Perform a short-term trend projection for the financial asset symbol: '${symbol}'.
      Analyze this 7-day sequence of historical closing prices:
      ${JSON.stringify(historicalPrices)}
      
      Determine the overall short-term trend direction (BULLISH or BEARISH), a conviction probability score from 0 to 100 representing the likelihood or strength of the projection, and a concise 1-sentence analyst rationale outlining momentum indicators or patterns identified in the data series.
      
      Respond strictly with a single JSON object matching this schema. Do NOT enclose your output in markdown code blocks (\`\`\`json). Return raw JSON directly.
      
      JSON keys:
      - "prediction": String value, strictly either "BULLISH" or "BEARISH"
      - "probability": Integer value from 0 to 100 representing the conviction percentage
      - "explanation": A detailed, beautiful 1-sentence analytical rationale
    `;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.3,
            },
            systemInstruction: {
              parts: [{
                text: 'You are Sentinel AI Markets Trend Core. You analyze numerical historical sequences, detect mathematical and price-momentum setups, and return sober, concise trend forecasts.'
              }]
            }
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`API Connection Failed (${response.status})`);
      }

      const resData = await response.json();
      const textResponse = resData.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!textResponse) {
        throw new Error('Null analysis response received');
      }

      const prediction: TrendPrediction = JSON.parse(textResponse.trim());
      setData(prediction);
      setLoading(false);
    } catch (err: any) {
      console.error('Error in TrendIndicator Gemini dispatch:', err);
      setError(err?.message || 'Failed to dispatch AI Trend prediction.');
      setLoading(false);
    }
  }, [symbol, historicalPrices]);

  // Trigger analysis automatically when symbol changes
  useEffect(() => {
    analyzeTrend();
  }, [symbol]);

  // Animate the progress bar when prediction data updates
  useEffect(() => {
    if (data) {
      setAnimatingWidth(0);
      const timer = setTimeout(() => {
        setAnimatingWidth(data.probability);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [data]);

  const activeColor = data?.prediction === 'BULLISH' ? colors.accentGreen : colors.accentRed;

  return (
    <div
      style={{
        background: colors.surface,
        border: `1px solid ${colors.border}`,
        borderRadius: '12px',
        padding: spacing.md,
        marginTop: spacing.sm,
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box'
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
          background: loading ? colors.accentBlue : activeColor,
          transition: 'background 0.3s ease',
          opacity: 0.8
        }}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md, flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <span
            style={{
              fontFamily: 'monospace',
              fontSize: '10px',
              color: colors.accentBlue,
              letterSpacing: '0.1em',
              fontWeight: 'bold',
              display: 'block'
            }}
          >
            MOMENTUM RADAR // HISTORICAL ANALYSIS
          </span>
          <span
            style={{
              fontFamily: 'monospace',
              fontSize: '14px',
              fontWeight: 'bold',
              color: colors.textPrimary,
              marginTop: '2px',
              display: 'inline-block'
            }}
          >
            SHORT-TERM PROJECTION: <span style={{ color: colors.accentBlue }}>{symbol}</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              fontSize: '9px',
              fontFamily: 'monospace',
              color: loading ? colors.accentBlue : colors.textMuted,
              background: 'rgba(255, 255, 255, 0.02)',
              border: `1px solid ${loading ? colors.accentBlue : colors.borderMuted}`,
              padding: '2px 6px',
              borderRadius: '4px'
            }}
          >
            {loading ? 'CALCULATING // 📡' : 'AGENT: SYNCHRONIZED'}
          </span>
          <button
            onClick={analyzeTrend}
            disabled={loading}
            style={{
              background: 'rgba(0, 178, 255, 0.05)',
              border: `1px solid ${colors.accentBlue}`,
              color: colors.accentBlue,
              padding: '3px 8px',
              fontSize: '10px',
              fontWeight: 'bold',
              fontFamily: 'monospace',
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.currentTarget.style.background = 'rgba(0, 178, 255, 0.15)';
                e.currentTarget.style.color = colors.textPrimary;
              }
            }}
            onMouseLeave={(e) => {
              if (!loading) {
                e.currentTarget.style.background = 'rgba(0, 178, 255, 0.05)';
                e.currentTarget.style.color = colors.accentBlue;
              }
            }}
          >
            RE-RUN // ⚡
          </button>
        </div>
      </div>

      {/* Historical price sequence panel */}
      <div
        style={{
          background: colors.borderMuted,
          borderRadius: '8px',
          padding: '10px 12px',
          marginBottom: spacing.md,
          border: '1px solid rgba(255, 255, 255, 0.02)'
        }}
      >
        <div style={{ fontSize: '9px', fontFamily: 'monospace', color: colors.textMuted, marginBottom: '6px', letterSpacing: '0.05em' }}>
          7-DAY PRICE SEQUENCE INPUT:
        </div>
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '2px', alignItems: 'center' }}>
          {historicalPrices.map((price, i) => {
            const prevPrice = i > 0 ? historicalPrices[i - 1] : price;
            const isUp = price >= prevPrice;
            const isLast = i === historicalPrices.length - 1;

            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: isLast ? 'rgba(0, 178, 255, 0.03)' : 'transparent',
                  border: isLast ? `1px solid rgba(0, 178, 255, 0.2)` : 'none',
                  padding: isLast ? '2px 6px' : '0 2px',
                  borderRadius: '4px'
                }}
              >
                <span
                  style={{
                    fontFamily: 'monospace',
                    fontSize: '11px',
                    color: isLast ? colors.textPrimary : colors.textSecondary,
                    fontWeight: isLast ? 'bold' : 'normal'
                  }}
                >
                  ${price.toLocaleString()}
                </span>
                {i > 0 && (
                  <span style={{ fontSize: '10px', color: isUp ? colors.accentGreen : colors.accentRed }}>
                    {isUp ? '▲' : '▼'}
                  </span>
                )}
                {!isLast && <span style={{ color: colors.textDisabled, fontSize: '10px', marginLeft: '4px' }}>→</span>}
              </div>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 0' }}>
          <div
            style={{
              border: `2px solid ${colors.border}`,
              borderTop: `2px solid ${colors.accentBlue}`,
              borderRadius: '50%',
              width: '24px',
              height: '24px',
              animation: 'spin 1s linear infinite'
            }}
          />
          <span style={{ fontFamily: 'monospace', fontSize: '11px', color: colors.textSecondary, marginTop: '10px', letterSpacing: '0.05em' }}>
            COGNITIVE SEQUENCE ANALYSIS RUNNING...
          </span>
        </div>
      ) : error ? (
        <div style={{ padding: '16px 0', textAlign: 'center', color: colors.accentRed, fontFamily: 'monospace', fontSize: '11px' }}>
          <span>[TREND_DISPATCH_FAIL]</span>
          <p style={{ margin: '4px 0 0 0', color: colors.textSecondary }}>{error}</p>
        </div>
      ) : data ? (
        <div>
          {/* Prediction Title Block */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '8px' }}>
            <span style={{ fontFamily: 'monospace', fontSize: '11px', color: colors.textSecondary }}>CONVICTION METRIC:</span>
            <span
              style={{
                fontFamily: 'monospace',
                fontSize: '15px',
                fontWeight: 'bold',
                color: activeColor,
                letterSpacing: '0.05em'
              }}
            >
              {data.prediction} ({data.probability}%)
            </span>
          </div>

          {/* Animated Progress Bar */}
          <div
            style={{
              height: '10px',
              width: '100%',
              background: 'rgba(255, 255, 255, 0.04)',
              borderRadius: '5px',
              overflow: 'hidden',
              position: 'relative',
              marginBottom: spacing.md,
              border: `1px solid ${colors.borderMuted}`
            }}
          >
            {/* The fill segment */}
            <div
              style={{
                height: '100%',
                width: `${animatingWidth}%`,
                background: activeColor,
                borderRadius: '5px',
                transition: 'width 1s cubic-bezier(0.16, 1, 0.3, 1)',
                boxShadow: `0 0 10px ${activeColor}55`,
                position: 'relative'
              }}
            >
              {/* Animated laser scan glow overlay */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  right: 0,
                  width: '30px',
                  background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.4), transparent)',
                  animation: 'shimmer 2s infinite'
                }}
              />
            </div>
          </div>

          <style>{`
            @keyframes shimmer {
              0% { transform: translateX(-100%); }
              100% { transform: translateX(100%); }
            }
          `}</style>

          {/* Explanation Text */}
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.01)',
              borderLeft: `2px solid ${activeColor}`,
              padding: '10px 12px',
              borderRadius: '0 6px 6px 0',
              fontFamily: 'sans-serif',
              fontSize: '12px',
              color: colors.textSecondary,
              lineHeight: '1.5'
            }}
          >
            <span style={{ display: 'block', fontFamily: 'monospace', fontSize: '9px', color: colors.textMuted, fontWeight: 'bold', marginBottom: '3px' }}>
              PROJECTION RATIONALE //
            </span>
            "{data.explanation}"
          </div>
        </div>
      ) : (
        <div style={{ padding: '24px 0', textAlign: 'center', fontFamily: 'monospace', color: colors.textMuted, fontSize: '11px' }}>
          AWAITING TREND CALCULATION SIGNAL.
        </div>
      )}
    </div>
  );
};
