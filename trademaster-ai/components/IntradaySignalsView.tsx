'use client';

import React, { useMemo, useState } from 'react';
import { BellPlus, PlayCircle, RefreshCw } from 'lucide-react';
import TradingViewChart from './TradingViewChart';
import { formatINR } from '@/lib/indian-market';
import { t } from '@/lib/i18n';
import { NSE_UNIVERSE } from '@/lib/market-provider';
import type {
  Candle,
  LanguageCode,
  SignalAnalysis,
  SignalClassification,
  Timeframe,
} from '@/lib/types';

interface IntradaySignalsViewProps {
  mode: 'intraday' | 'signals' | 'charts';
  lang: LanguageCode;
  themeMode?: 'dark' | 'light';
  selectedSymbol: string;
  timeframe: Timeframe;
  candles: Candle[];
  activeAnalysis: SignalAnalysis | null;
  scannerResults: SignalAnalysis[];
  loading: boolean;
  onSelectSymbol: (symbol: string) => void;
  onChangeTimeframe: (tf: Timeframe) => void;
  onRefresh: () => void;
  onSendToPaperTrade: (symbol: string, price: number, side: 'BUY' | 'SELL', sl?: number) => void;
  onQuickCreateAlert: (symbol: string, price: number) => void;
}

const TIMEFRAMES: Timeframe[] = ['1m', '5m', '15m', '1h', '1D'];

function getSignalColorClasses(signal: SignalClassification): string {
  switch (signal) {
    case 'STRONG BUY':
      return 'text-emerald-700 dark:text-emerald-300 border-emerald-500/50 bg-emerald-500/15';
    case 'BUY WATCH':
      return 'text-emerald-700 dark:text-emerald-400 border-emerald-500/35 bg-emerald-500/10';
    case 'STRONG SELL':
      return 'text-red-700 dark:text-red-300 border-red-500/50 bg-red-500/15';
    case 'SELL WATCH':
      return 'text-red-700 dark:text-red-400 border-red-500/35 bg-red-500/10';
    default:
      return 'text-amber-700 dark:text-amber-300 border-amber-500/35 bg-amber-500/10';
  }
}

export default function IntradaySignalsView({
  mode,
  lang,
  themeMode = 'dark',
  selectedSymbol,
  timeframe,
  candles,
  activeAnalysis,
  scannerResults,
  loading,
  onSelectSymbol,
  onChangeTimeframe,
  onRefresh,
  onSendToPaperTrade,
  onQuickCreateAlert,
}: IntradaySignalsViewProps) {
  const [signalFilter, setSignalFilter] = useState<'ALL' | SignalClassification>('ALL');

  const filteredScans = useMemo(() => {
    if (signalFilter === 'ALL') return scannerResults;
    return scannerResults.filter((s) => s.signal === signalFilter);
  }, [scannerResults, signalFilter]);

  const tvSymbol = useMemo(() => {
    const found = NSE_UNIVERSE.find((u) => u.symbol === selectedSymbol);
    if (found) return found.tvSymbol;
    if (selectedSymbol === 'NIFTY 50' || selectedSymbol === 'NIFTY') return 'NSE:NIFTY';
    if (selectedSymbol === 'BANKNIFTY') return 'NSE:BANKNIFTY';
    if (selectedSymbol === 'SENSEX') return 'BSE:SENSEX';
    return `NSE:${selectedSymbol}`;
  }, [selectedSymbol]);

  return (
    <div className="space-y-6">
      {/* Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-display text-base font-semibold text-[var(--tm-text-strong)]">
            {mode === 'charts'
              ? t(lang, 'chartsTitle')
              : mode === 'signals'
                ? t(lang, 'signalsTitle')
                : t(lang, 'intradayTitle')}
          </h2>

          <select
            aria-label="Select symbol"
            value={selectedSymbol}
            onChange={(e) => onSelectSymbol(e.target.value)}
            className="rounded-md border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--tm-text-strong)] focus:border-blue-500 focus:outline-none"
          >
            <option value="NIFTY 50">NIFTY 50</option>
            <option value="BANKNIFTY">BANKNIFTY</option>
            {NSE_UNIVERSE.map((u) => (
              <option key={u.symbol} value={u.symbol}>
                {u.symbol} — {u.sector}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-md border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-0.5">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => onChangeTimeframe(tf)}
                className={`px-2.5 py-1 text-xs font-mono rounded transition-colors ${
                  timeframe === tf
                    ? 'bg-blue-600 text-white'
                    : 'text-[var(--tm-muted)] hover:text-[var(--tm-text-strong)]'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--tm-text)] hover:border-blue-500 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            {lang === 'mr' ? 'रिफ्रेश' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Chart + Active Signal Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className={mode === 'charts' ? 'xl:col-span-3' : 'xl:col-span-2'}>
          <TradingViewChart
            symbol={selectedSymbol}
            tvSymbol={tvSymbol}
            timeframe={timeframe}
            candles={candles}
            dataQuality={activeAnalysis?.dataQuality ?? 'DEMO'}
            lang={lang}
            themeMode={themeMode}
          />
        </div>

        {activeAnalysis && (
          <div
            className={`rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4 space-y-4 ${
              mode === 'charts' ? 'xl:col-span-3' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[var(--tm-border)] pb-3">
              <div>
                <div className="text-xs text-[var(--tm-muted)]">
                  {activeAnalysis.symbol} · {activeAnalysis.timeframe} · {activeAnalysis.dataQuality}
                </div>
                <div className="mt-1 font-mono text-xl font-semibold text-[var(--tm-text-strong)] tabular-nums">
                  {formatINR(activeAnalysis.ltp)}
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--tm-muted)]">
                  {activeAnalysis.timestampIST}
                </div>
              </div>

              <div className="text-right">
                <span
                  className={`inline-block rounded border px-2.5 py-1 text-xs font-semibold ${getSignalColorClasses(
                    activeAnalysis.signal
                  )}`}
                >
                  {activeAnalysis.signal}
                </span>
                <div className="mt-1.5 font-mono text-xs text-[var(--tm-text)]">
                  Rule Score: {activeAnalysis.ruleScore}/100
                </div>
              </div>
            </div>

            <p className="text-[11px] text-[var(--tm-muted)] leading-relaxed">
              {t(lang, 'ruleScoreNote')} Source: {activeAnalysis.dataSource} ·{' '}
              {activeAnalysis.freshnessNote}
            </p>

            {/* Key Technical Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-mono">
              <div className="rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-2">
                <div className="text-[11px] text-[var(--tm-muted)]">EMA 9 / 20 / 50</div>
                <div className="mt-0.5 text-[var(--tm-text-strong)] tabular-nums">
                  {activeAnalysis.indicators.ema9} / {activeAnalysis.indicators.ema20} /{' '}
                  {activeAnalysis.indicators.ema50}
                </div>
              </div>
              <div className="rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-2">
                <div className="text-[11px] text-[var(--tm-muted)]">EMA 200 · VWAP</div>
                <div className="mt-0.5 text-[var(--tm-text-strong)] tabular-nums">
                  {activeAnalysis.indicators.ema200} · {activeAnalysis.indicators.vwap}
                </div>
              </div>
              <div className="rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-2">
                <div className="text-[11px] text-[var(--tm-muted)]">RSI(14) · ADX(14)</div>
                <div className="mt-0.5 text-[var(--tm-text-strong)] tabular-nums">
                  {activeAnalysis.indicators.rsi14} · {activeAnalysis.indicators.adx14}
                </div>
              </div>
              <div className="rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-2">
                <div className="text-[11px] text-[var(--tm-muted)]">MACD / Signal</div>
                <div className="mt-0.5 text-[var(--tm-text-strong)] tabular-nums">
                  {activeAnalysis.indicators.macdLine} / {activeAnalysis.indicators.macdSignal}
                </div>
              </div>
              <div className="rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-2">
                <div className="text-[11px] text-[var(--tm-muted)]">Supertrend(10,3)</div>
                <div
                  className={`mt-0.5 tabular-nums ${
                    activeAnalysis.indicators.supertrendDirection === 'BULLISH'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {activeAnalysis.indicators.supertrendDirection} ({activeAnalysis.indicators.supertrendValue})
                </div>
              </div>
              <div className="rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-2">
                <div className="text-[11px] text-[var(--tm-muted)]">PDH / PDL · ORB</div>
                <div className="mt-0.5 text-[var(--tm-text-strong)] tabular-nums">
                  {activeAnalysis.indicators.pdh} / {activeAnalysis.indicators.pdl}
                </div>
              </div>
              <div className="rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-2">
                <div className="text-[11px] text-[var(--tm-muted)]">Bollinger (20,2)</div>
                <div className="mt-0.5 text-[var(--tm-text-strong)] tabular-nums">
                  {activeAnalysis.indicators.bbLower} – {activeAnalysis.indicators.bbUpper}
                </div>
              </div>
              <div className="rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-2">
                <div className="text-[11px] text-[var(--tm-muted)]">Support / Resist</div>
                <div className="mt-0.5 text-[var(--tm-text-strong)] tabular-nums">
                  {activeAnalysis.indicators.support} / {activeAnalysis.indicators.resistance}
                </div>
              </div>
              <div className="rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-2">
                <div className="text-[11px] text-[var(--tm-muted)]">Vol Spike · ATR</div>
                <div className="mt-0.5 text-[var(--tm-text-strong)] tabular-nums">
                  {activeAnalysis.indicators.volumeSpikeRatio}x · ₹{activeAnalysis.indicators.atr14}
                </div>
              </div>
            </div>

            {/* Exact Reasons Checklist */}
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[var(--tm-text-strong)]">
                {lang === 'mr' ? 'सिग्नलची अचूक कारणे:' : 'Triggered Rule Reasons:'}
              </div>
              <ul className="space-y-1 text-xs">
                {activeAnalysis.reasons.map((r) => (
                  <li
                    key={r.code}
                    className={`rounded border px-2.5 py-1.5 ${
                      r.bias === 'BULLISH'
                        ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                        : r.bias === 'BEARISH'
                          ? 'border-red-500/35 bg-red-500/10 text-red-800 dark:text-red-200'
                          : 'border-[var(--tm-border)] bg-[var(--tm-canvas)] text-[var(--tm-text)]'
                    }`}
                  >
                    {lang === 'mr' ? r.mr : r.en}
                  </li>
                ))}
              </ul>
            </div>

            {/* Suggested Risk Levels & Quick Actions */}
            <div className="rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-3 space-y-2.5">
              <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                <div>
                  <span className="text-[var(--tm-muted)] block">Initial SL</span>
                  <span className="text-red-600 dark:text-red-400">
                    {formatINR(activeAnalysis.initialStopLoss)}
                  </span>
                </div>
                <div>
                  <span className="text-[var(--tm-muted)] block">Target 1 (1:2)</span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    {formatINR(activeAnalysis.target1)}
                  </span>
                </div>
                <div>
                  <span className="text-[var(--tm-muted)] block">Target 2 (1:3)</span>
                  <span className="text-emerald-700 dark:text-emerald-300">
                    {formatINR(activeAnalysis.target2)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onSendToPaperTrade(
                      activeAnalysis.symbol,
                      activeAnalysis.ltp,
                      activeAnalysis.signal.includes('SELL') ? 'SELL' : 'BUY',
                      activeAnalysis.initialStopLoss
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500 transition-colors"
                >
                  <PlayCircle className="h-3.5 w-3.5" />
                  {lang === 'mr' ? 'पेपर ट्रेडमध्ये उघडा' : 'Open Paper Trade'}
                </button>
                <button
                  type="button"
                  onClick={() => onQuickCreateAlert(activeAnalysis.symbol, activeAnalysis.ltp)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[var(--tm-border)] px-3 py-1.5 text-xs font-medium text-[var(--tm-text)] hover:border-blue-500 transition-colors"
                >
                  <BellPlus className="h-3.5 w-3.5" />
                  {lang === 'mr' ? 'अलर्ट तयार करा' : 'Create Alert'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Multi-Stock Intraday & Signals Scanner Table */}
      <section className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--tm-border)] p-4">
          <div>
            <h3 className="font-display text-sm font-semibold text-[var(--tm-text-strong)]">
              {lang === 'mr'
                ? `इंट्राडे व सिग्नल स्कॅनर (${timeframe})`
                : `NSE Intraday Rule Scanner (${timeframe})`}
            </h3>
            <p className="text-xs text-[var(--tm-muted)] mt-0.5">
              {t(lang, 'ruleScoreNote')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-md border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-0.5">
            {(['ALL', 'STRONG BUY', 'BUY WATCH', 'WAIT', 'SELL WATCH', 'STRONG SELL'] as const).map(
              (sig) => (
                <button
                  key={sig}
                  type="button"
                  onClick={() => setSignalFilter(sig)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                    signalFilter === sig
                      ? 'bg-blue-600 text-white'
                      : 'text-[var(--tm-muted)] hover:text-[var(--tm-text-strong)]'
                  }`}
                >
                  {sig}
                </button>
              )
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--tm-border)] bg-[var(--tm-surface-2)] text-xs text-[var(--tm-muted)]">
                <th className="py-2.5 px-4 font-medium">Symbol</th>
                <th className="py-2.5 px-3 font-medium text-right">LTP</th>
                <th className="py-2.5 px-3 font-medium">Signal</th>
                <th className="py-2.5 px-3 font-medium text-right">Rule Score</th>
                <th className="py-2.5 px-3 font-medium text-right">RSI(14)</th>
                <th className="py-2.5 px-3 font-medium text-right">ADX(14)</th>
                <th className="py-2.5 px-3 font-medium">Supertrend</th>
                <th className="py-2.5 px-3 font-medium text-right">Vol Spike</th>
                <th className="py-2.5 px-4 font-medium">Primary Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--tm-border)] text-xs">
              {filteredScans.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-[var(--tm-muted)]">
                    {loading
                      ? lang === 'mr'
                        ? 'स्कॅनर लोड होत आहे...'
                        : 'Running technical scanner...'
                      : lang === 'mr'
                        ? 'या सिग्नल प्रकारात शेअर्स नाहीत.'
                        : 'No symbols match this signal filter.'}
                  </td>
                </tr>
              ) : (
                filteredScans.map((row) => (
                  <tr
                    key={row.symbol}
                    onClick={() => onSelectSymbol(row.symbol)}
                    className={`cursor-pointer transition-colors ${
                      row.symbol === selectedSymbol
                        ? 'bg-blue-500/10'
                        : 'hover:bg-[var(--tm-hover)]'
                    }`}
                  >
                    <td className="py-2.5 px-4 font-semibold text-[var(--tm-text-strong)]">
                      {row.symbol}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[var(--tm-text-strong)] tabular-nums">
                      {formatINR(row.ltp)}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${getSignalColorClasses(
                          row.signal
                        )}`}
                      >
                        {row.signal}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[var(--tm-text)] tabular-nums">
                      {row.ruleScore}/100
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[var(--tm-text)] tabular-nums">
                      {row.indicators.rsi14}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[var(--tm-text)] tabular-nums">
                      {row.indicators.adx14}
                    </td>
                    <td
                      className={`py-2.5 px-3 font-medium ${
                        row.indicators.supertrendDirection === 'BULLISH'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {row.indicators.supertrendDirection}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[var(--tm-text)] tabular-nums">
                      {row.indicators.volumeSpikeRatio.toFixed(2)}x
                    </td>
                    <td className="py-2.5 px-4 text-[var(--tm-text)] max-w-xs truncate">
                      {row.reasons[0] ? (lang === 'mr' ? row.reasons[0].mr : row.reasons[0].en) : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
