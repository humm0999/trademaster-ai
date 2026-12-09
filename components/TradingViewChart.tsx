'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { calculateEMA, calculateVWAP } from '@/lib/indicators';
import { formatINR } from '@/lib/indian-market';
import type { Candle, DataQuality, LanguageCode, Timeframe } from '@/lib/types';

interface TradingViewChartProps {
  symbol: string;
  tvSymbol: string;
  timeframe: Timeframe;
  candles: Candle[];
  dataQuality: DataQuality;
  lang: LanguageCode;
  themeMode?: 'dark' | 'light';
}

export default function TradingViewChart({
  symbol,
  tvSymbol,
  timeframe,
  candles,
  dataQuality,
  lang,
  themeMode = 'dark',
}: TradingViewChartProps) {
  const [chartMode, setChartMode] = useState<'OVERLAY' | 'TRADINGVIEW'>('OVERLAY');
  const [showEma9, setShowEma9] = useState(true);
  const [showEma20, setShowEma20] = useState(true);
  const [showVwap, setShowVwap] = useState(true);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const tvContainerRef = useRef<HTMLDivElement | null>(null);
  const widgetId = useId().replace(/:/g, '_');

  useEffect(() => {
    if (chartMode !== 'TRADINGVIEW' || !tvContainerRef.current) return;
    const container = tvContainerRef.current;
    container.innerHTML = '';

    const tvInterval =
      timeframe === '1m'
        ? '1'
        : timeframe === '5m'
          ? '5'
          : timeframe === '15m'
            ? '15'
            : timeframe === '1h'
              ? '60'
              : 'D';

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: tvSymbol,
      interval: tvInterval,
      timezone: 'Asia/Kolkata',
      theme: themeMode,
      style: '1',
      locale: 'en',
      allow_symbol_change: true,
      calendar: false,
      studies: ['STD;EMA', 'STD;VWAP', 'STD;RSI'],
      support_host: 'https://www.tradingview.com',
    });

    const wrapper = document.createElement('div');
    wrapper.className = 'tradingview-widget-container__widget';
    wrapper.style.height = '100%';
    wrapper.style.width = '100%';
    wrapper.id = `tv_${widgetId}`;
    container.appendChild(wrapper);
    container.appendChild(script);

    return () => {
      container.innerHTML = '';
    };
  }, [chartMode, tvSymbol, timeframe, widgetId, themeMode]);

  const visible = candles.slice(-60);
  const closes = visible.map((c) => c.close);
  const ema9 = calculateEMA(closes, 9);
  const ema20 = calculateEMA(closes, 20);
  const vwap = calculateVWAP(visible);

  const minPrice = visible.length > 0 ? Math.min(...visible.map((c) => c.low)) * 0.9985 : 0;
  const maxPrice = visible.length > 0 ? Math.max(...visible.map((c) => c.high)) * 1.0015 : 100;
  const priceSpan = Math.max(maxPrice - minPrice, 0.01);

  const svgW = 860;
  const svgH = 320;
  const padL = 16;
  const padR = 68;
  const padT = 18;
  const padB = 26;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const xAt = (idx: number) =>
    padL + (idx / Math.max(visible.length - 1, 1)) * plotW;
  const yAt = (price: number) =>
    padT + ((maxPrice - price) / priceSpan) * plotH;

  const buildPolyline = (series: number[]) =>
    series.map((val, idx) => `${xAt(idx).toFixed(1)},${yAt(val).toFixed(1)}`).join(' ');

  const activeCandle =
    hoverIdx !== null && visible[hoverIdx]
      ? visible[hoverIdx]
      : visible[visible.length - 1];

  return (
    <div className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--tm-border)] px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-display text-sm font-semibold text-[var(--tm-text-strong)]">
            {symbol} ({timeframe})
          </span>
          <span className="text-xs text-[var(--tm-muted)]">
            {tvSymbol} · {dataQuality === 'DEMO' ? (lang === 'mr' ? 'डेमो बार' : 'Demo OHLCV Bars') : 'Live Feed'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {chartMode === 'OVERLAY' && (
            <div className="flex items-center gap-1.5 mr-2">
              <button
                type="button"
                onClick={() => setShowEma9((v) => !v)}
                className={`px-2.5 py-1 text-xs rounded border transition-colors whitespace-nowrap ${
                  showEma9
                    ? 'border-sky-500/60 bg-sky-500/15 text-sky-600 dark:text-sky-300'
                    : 'border-[var(--tm-border)] text-[var(--tm-muted)] hover:text-[var(--tm-text-strong)]'
                }`}
              >
                EMA 9
              </button>
              <button
                type="button"
                onClick={() => setShowEma20((v) => !v)}
                className={`px-2.5 py-1 text-xs rounded border transition-colors whitespace-nowrap ${
                  showEma20
                    ? 'border-amber-500/60 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    : 'border-[var(--tm-border)] text-[var(--tm-muted)] hover:text-[var(--tm-text-strong)]'
                }`}
              >
                EMA 20
              </button>
              <button
                type="button"
                onClick={() => setShowVwap((v) => !v)}
                className={`px-2.5 py-1 text-xs rounded border transition-colors whitespace-nowrap ${
                  showVwap
                    ? 'border-violet-500/60 bg-violet-500/15 text-violet-700 dark:text-violet-300'
                    : 'border-[var(--tm-border)] text-[var(--tm-muted)] hover:text-[var(--tm-text-strong)]'
                }`}
              >
                VWAP
              </button>
            </div>
          )}

          <div className="flex items-center rounded-md border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-0.5">
            <button
              type="button"
              onClick={() => setChartMode('OVERLAY')}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                chartMode === 'OVERLAY'
                  ? 'bg-blue-600 text-white'
                  : 'text-[var(--tm-muted)] hover:text-[var(--tm-text-strong)]'
              }`}
            >
              {lang === 'mr' ? 'इंडिकेटर चार्ट' : 'Indicator Chart'}
            </button>
            <button
              type="button"
              onClick={() => setChartMode('TRADINGVIEW')}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                chartMode === 'TRADINGVIEW'
                  ? 'bg-blue-600 text-white'
                  : 'text-[var(--tm-muted)] hover:text-[var(--tm-text-strong)]'
              }`}
            >
              TradingView Widget
            </button>
          </div>
        </div>
      </div>

      {chartMode === 'TRADINGVIEW' ? (
        <div className="p-3 bg-[var(--tm-canvas)]">
          <p className="mb-2 text-xs text-[var(--tm-muted)]">
            {lang === 'mr'
              ? 'अधिकृत TradingView एम्बेडेड चार्ट (केवळ चार्ट दर्शनासाठी — सिग्नल आणि स्कॅनरसाठी अधिकृत ब्रोकर डेटा आवश्यक).'
              : 'Official TradingView embeddable chart widget (display only — machine-readable signals require authorized market data provider).'}
          </p>
          <div
            ref={tvContainerRef}
            className="h-[420px] w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)]"
          />
        </div>
      ) : (
        <div className="p-3 bg-[var(--tm-canvas)]">
          {activeCandle && (
            <div className="mb-2 flex flex-wrap items-center gap-4 text-xs font-mono text-[var(--tm-text)]">
              <span>O: {formatINR(activeCandle.open)}</span>
              <span>H: {formatINR(activeCandle.high)}</span>
              <span>L: {formatINR(activeCandle.low)}</span>
              <span>C: {formatINR(activeCandle.close)}</span>
              <span className="text-[var(--tm-muted)]">
                Vol: {activeCandle.volume.toLocaleString('en-IN')}
              </span>
            </div>
          )}

          {visible.length === 0 ? (
            <div className="flex h-[320px] items-center justify-center text-sm text-[var(--tm-muted)]">
              {lang === 'mr' ? 'चार्ट डेटा लोड होत आहे...' : 'Loading candle bars...'}
            </div>
          ) : (
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-[320px] select-none"
              role="img"
              aria-label={`${symbol} technical candlestick chart`}
              onMouseLeave={() => setHoverIdx(null)}
            >
              {/* Horizontal grid lines & right price axis */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padT + ratio * plotH;
                const price = maxPrice - ratio * priceSpan;
                return (
                  <g key={ratio}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={svgW - padR}
                      y2={y}
                      stroke="var(--tm-border)"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={svgW - padR + 6}
                      y={y + 4}
                      fill="var(--tm-muted)"
                      fontSize="10"
                      className="font-mono"
                    >
                      {price.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {/* Candlesticks */}
              {visible.map((c, idx) => {
                const x = xAt(idx);
                const isUp = c.close >= c.open;
                const color = isUp ? '#10B981' : '#EF4444';
                const bodyTop = yAt(Math.max(c.open, c.close));
                const bodyBot = yAt(Math.min(c.open, c.close));
                const bodyH = Math.max(2, bodyBot - bodyTop);
                const barW = Math.max(4, Math.min(10, plotW / visible.length - 2));

                return (
                  <g
                    key={c.timestamp + idx}
                    onMouseEnter={() => setHoverIdx(idx)}
                    className="cursor-crosshair"
                  >
                    <line
                      x1={x}
                      y1={yAt(c.high)}
                      x2={x}
                      y2={yAt(c.low)}
                      stroke={color}
                      strokeWidth="1.2"
                    />
                    <rect
                      x={x - barW / 2}
                      y={bodyTop}
                      width={barW}
                      height={bodyH}
                      fill={color}
                      rx="1"
                    />
                  </g>
                );
              })}

              {/* Indicator Overlays */}
              {showEma9 && (
                <polyline
                  fill="none"
                  stroke="#0EA5E9"
                  strokeWidth="1.6"
                  points={buildPolyline(ema9)}
                />
              )}
              {showEma20 && (
                <polyline
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="1.6"
                  points={buildPolyline(ema20)}
                />
              )}
              {showVwap && (
                <polyline
                  fill="none"
                  stroke="#8B5CF6"
                  strokeWidth="1.5"
                  strokeDasharray="4 2"
                  points={buildPolyline(vwap)}
                />
              )}
            </svg>
          )}
        </div>
      )}
    </div>
  );
}
