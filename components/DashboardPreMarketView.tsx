'use client';

import React, { useMemo, useState } from 'react';
import { ArrowUpRight, ArrowDownRight, Search, TrendingUp, BarChart2, PlusCircle } from 'lucide-react';
import { formatIndianNumber, formatINR } from '@/lib/indian-market';
import { t } from '@/lib/i18n';
import type {
  DataQuality,
  IndexSnapshot,
  LanguageCode,
  PreMarketStock,
  SectorHeatmapItem,
} from '@/lib/types';

interface DashboardPreMarketViewProps {
  mode: 'dashboard' | 'premarket';
  lang: LanguageCode;
  indices: IndexSnapshot[];
  gainers: PreMarketStock[];
  losers: PreMarketStock[];
  heatmap: SectorHeatmapItem[];
  watchlist: string[];
  sessionNoteEn: string;
  sessionNoteMr: string;
  dataQuality: DataQuality;
  onInspectSymbol: (symbol: string) => void;
  onSendToPaperTrade: (symbol: string, price: number, side: 'BUY' | 'SELL') => void;
  onToggleWatchlist: (symbol: string) => void;
}

export default function DashboardPreMarketView({
  mode,
  lang,
  indices,
  gainers,
  losers,
  heatmap,
  watchlist,
  sessionNoteEn,
  sessionNoteMr,
  dataQuality,
  onInspectSymbol,
  onSendToPaperTrade,
  onToggleWatchlist,
}: DashboardPreMarketViewProps) {
  const [tab, setTab] = useState<'GAINERS' | 'LOSERS'>('GAINERS');
  const [sectorFilter, setSectorFilter] = useState<string>('ALL');
  const [minRelVol, setMinRelVol] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');

  const sectors = useMemo(() => {
    const set = new Set<string>();
    [...gainers, ...losers].forEach((s) => set.add(s.sector));
    return ['ALL', ...Array.from(set)];
  }, [gainers, losers]);

  const activeRows = useMemo(() => {
    const base = tab === 'GAINERS' ? gainers : losers;
    return base.filter((row) => {
      if (sectorFilter !== 'ALL' && row.sector !== sectorFilter) return false;
      if (row.relativeVolume < minRelVol) return false;
      if (
        searchQuery.trim() &&
        !row.symbol.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !row.name.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [tab, gainers, losers, sectorFilter, minRelVol, searchQuery]);

  const watchlistItems = useMemo(() => {
    const all = [...gainers, ...losers];
    return watchlist
      .map((sym) => all.find((item) => item.symbol === sym))
      .filter((x): x is PreMarketStock => Boolean(x));
  }, [watchlist, gainers, losers]);

  return (
    <div className="space-y-6">
      {/* Indian Benchmark Indices Strip */}
      <section aria-label="Indian Market Indices">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {indices.map((idx) => {
            const positive = idx.change >= 0;
            return (
              <div
                key={idx.symbol}
                className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-semibold text-[var(--tm-text-strong)]">
                    {idx.symbol}
                  </span>
                  <span className="text-xs text-[var(--tm-muted)]">
                    {idx.dataQuality === 'DEMO' ? 'Demo' : idx.dataQuality} · {idx.updatedAtIST.slice(11, 19)} IST
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-mono text-2xl font-semibold text-[var(--tm-text-strong)] tabular-nums">
                    {idx.ltp.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-mono text-sm font-medium tabular-nums ${
                      positive
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {positive ? (
                      <ArrowUpRight className="h-4 w-4" />
                    ) : (
                      <ArrowDownRight className="h-4 w-4" />
                    )}
                    {positive ? '+' : ''}
                    {idx.change.toFixed(2)} ({positive ? '+' : ''}
                    {idx.changePercent.toFixed(2)}%)
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-[var(--tm-muted)] font-mono">
                  <span>Prev Close: {idx.prevClose.toLocaleString('en-IN')}</span>
                  <span>
                    H: {idx.high.toLocaleString('en-IN')} / L: {idx.low.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pre-Market Scanner Section (First on Startup) */}
      <section className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)]">
        <div className="border-b border-[var(--tm-border)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-[var(--tm-text-strong)]">
                {t(lang, 'preMarketTitle')}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--tm-muted)]">
                {lang === 'mr' ? sessionNoteMr : sessionNoteEn}
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-md border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-0.5">
              <button
                type="button"
                onClick={() => setTab('GAINERS')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  tab === 'GAINERS'
                    ? 'bg-emerald-600 text-white'
                    : 'text-[var(--tm-muted)] hover:text-[var(--tm-text-strong)]'
                }`}
              >
                {t(lang, 'topGainers')} ({gainers.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('LOSERS')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  tab === 'LOSERS'
                    ? 'bg-red-600 text-white'
                    : 'text-[var(--tm-muted)] hover:text-[var(--tm-text-strong)]'
                }`}
              >
                {t(lang, 'topLosers')} ({losers.length})
              </button>
            </div>
          </div>

          {/* Filter Toolbar */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--tm-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={lang === 'mr' ? 'शेअर शोधा (उदा. RELIANCE)...' : 'Filter symbol (e.g. RELIANCE)...'}
                className="w-full rounded-md border border-[var(--tm-border)] bg-[var(--tm-canvas)] pl-8 pr-3 py-1.5 text-xs text-[var(--tm-text-strong)] placeholder:text-[var(--tm-muted)] focus:border-blue-500 focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by sector"
              value={sectorFilter}
              onChange={(e) => setSectorFilter(e.target.value)}
              className="rounded-md border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-1.5 text-xs text-[var(--tm-text)] focus:border-blue-500 focus:outline-none"
            >
              {sectors.map((sec) => (
                <option key={sec} value={sec}>
                  {sec === 'ALL' ? (lang === 'mr' ? 'सर्व सेक्टर्स' : 'All Sectors') : sec}
                </option>
              ))}
            </select>

            <select
              aria-label="Minimum relative volume"
              value={minRelVol}
              onChange={(e) => setMinRelVol(Number(e.target.value))}
              className="rounded-md border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-1.5 text-xs text-[var(--tm-text)] focus:border-blue-500 focus:outline-none"
            >
              <option value={0}>{lang === 'mr' ? 'सर्व रिलेटिव्ह व्हॉल्यूम' : 'All Relative Volume'}</option>
              <option value={1.5}>Rel Vol &ge; 1.5x</option>
              <option value={2.0}>Rel Vol &ge; 2.0x</option>
            </select>

            <span className="ml-auto text-xs text-[var(--tm-muted)]">
              {dataQuality === 'DEMO' ? 'Demo Pre-Open' : dataQuality} · {activeRows.length}{' '}
              {lang === 'mr' ? 'शेअर्स' : 'stocks'}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--tm-border)] bg-[var(--tm-surface-2)] text-xs text-[var(--tm-muted)]">
                <th className="py-2.5 px-4 font-medium">Symbol</th>
                <th className="py-2.5 px-3 font-medium">Sector</th>
                <th className="py-2.5 px-3 font-medium text-right">Prev Close</th>
                <th className="py-2.5 px-3 font-medium text-right">IEP (Equilibrium)</th>
                <th className="py-2.5 px-3 font-medium text-right">Gap % / Pts</th>
                <th className="py-2.5 px-3 font-medium text-right">Pre-Open Vol</th>
                <th className="py-2.5 px-3 font-medium text-right">Rel Vol</th>
                <th className="py-2.5 px-3 font-medium text-right">Opening Range</th>
                <th className="py-2.5 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--tm-border)] text-xs">
              {activeRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-[var(--tm-muted)]">
                    {lang === 'mr'
                      ? 'निवडलेल्या फिल्टरनुसार कोणतेही शेअर्स आढळले नाहीत.'
                      : 'No pre-market stocks match the active filters.'}
                  </td>
                </tr>
              ) : (
                activeRows.map((row) => {
                  const isUp = row.gapPercent >= 0;
                  const inWatchlist = watchlist.includes(row.symbol);
                  const iep = row.indicativeEquilibriumPrice;
                  return (
                    <tr
                      key={row.symbol}
                      className="hover:bg-[var(--tm-hover)] transition-colors"
                    >
                      <td className="py-2.5 px-4">
                        <button
                          type="button"
                          onClick={() => onInspectSymbol(row.symbol)}
                          className="text-left group"
                        >
                          <div className="font-semibold text-[var(--tm-text-strong)] group-hover:text-blue-500 transition-colors">
                            {row.symbol}
                          </div>
                          <div className="text-[11px] text-[var(--tm-muted)] truncate max-w-[160px]">
                            {row.name}
                          </div>
                        </button>
                      </td>
                      <td className="py-2.5 px-3 text-[var(--tm-text)]">{row.sector}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-[var(--tm-text)] tabular-nums">
                        {formatINR(row.prevClose)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-medium text-[var(--tm-text-strong)] tabular-nums">
                        {iep !== null ? formatINR(iep) : 'Unavailable'}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono font-medium tabular-nums ${
                          isUp
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {isUp ? '+' : ''}
                        {row.gapPercent.toFixed(2)}% ({isUp ? '+' : ''}
                        {row.gapPoints.toFixed(2)})
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-[var(--tm-text)] tabular-nums">
                        {formatIndianNumber(row.preOpenVolume)}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono tabular-nums ${
                          row.relativeVolume >= 1.8
                            ? 'text-amber-600 dark:text-amber-300 font-semibold'
                            : 'text-[var(--tm-text)]'
                        }`}
                      >
                        {row.relativeVolume.toFixed(2)}x
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-[var(--tm-text)] tabular-nums">
                        {row.openingRangeLow !== null && row.openingRangeHigh !== null
                          ? `${row.openingRangeLow.toFixed(1)}–${row.openingRangeHigh.toFixed(1)}`
                          : 'Unavailable'}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onInspectSymbol(row.symbol)}
                            title="Open Chart & Indicators"
                            className="p-1.5 rounded border border-[var(--tm-border)] text-[var(--tm-text)] hover:border-blue-500 transition-colors"
                          >
                            <BarChart2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onSendToPaperTrade(
                                row.symbol,
                                iep ?? row.prevClose,
                                isUp ? 'BUY' : 'SELL'
                              )
                            }
                            title="Paper Trade"
                            className="px-2 py-1 rounded border border-blue-500/40 bg-blue-500/10 text-[11px] font-medium text-blue-600 dark:text-blue-300 hover:bg-blue-500/20 transition-colors whitespace-nowrap"
                          >
                            {lang === 'mr' ? 'पेपर ट्रेड' : 'Paper'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleWatchlist(row.symbol)}
                            title={inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
                            className={`p-1.5 rounded border transition-colors ${
                              inWatchlist
                                ? 'border-emerald-500/50 text-emerald-600 dark:text-emerald-300 bg-emerald-500/10'
                                : 'border-[var(--tm-border)] text-[var(--tm-muted)] hover:text-[var(--tm-text-strong)]'
                            }`}
                          >
                            <PlusCircle className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Dashboard-only bottom grid: Sector Heatmap + Quick Watchlist */}
      {mode === 'dashboard' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sector Heatmap */}
          <section className="lg:col-span-2 rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-sm font-semibold text-[var(--tm-text-strong)]">
                {t(lang, 'sectorHeatmap')}
              </h3>
              <span className="text-xs text-[var(--tm-muted)]">
                {lang === 'mr' ? 'डेमो सेक्टर कामगिरी' : 'Demo Sector Breadth'}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {heatmap.map((sec) => {
                const pos = sec.changePercent >= 0;
                return (
                  <button
                    key={sec.sector}
                    type="button"
                    onClick={() => setSectorFilter(sec.sector)}
                    className={`text-left rounded-md border p-3 transition-colors ${
                      pos
                        ? 'border-emerald-500/35 bg-emerald-500/10 hover:bg-emerald-500/20'
                        : 'border-red-500/35 bg-red-500/10 hover:bg-red-500/20'
                    }`}
                  >
                    <div className="text-xs font-medium text-[var(--tm-text-strong)]">
                      {lang === 'mr' ? sec.sectorMr : sec.sector}
                    </div>
                    <div
                      className={`mt-1 font-mono text-base font-semibold tabular-nums ${
                        pos
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {pos ? '+' : ''}
                      {sec.changePercent.toFixed(2)}%
                    </div>
                    <div className="mt-1 text-[11px] text-[var(--tm-muted)]">
                      {sec.advances}↑ / {sec.declines}↓ · {sec.topMover}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Watchlist Snapshot */}
          <section className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-sm font-semibold text-[var(--tm-text-strong)]">
                {t(lang, 'watchlistTitle')}
              </h3>
              <span className="text-xs text-[var(--tm-muted)]">
                {watchlistItems.length} {lang === 'mr' ? 'शेअर्स' : 'symbols'}
              </span>
            </div>
            {watchlistItems.length === 0 ? (
              <div className="py-8 text-center text-xs text-[var(--tm-muted)]">
                {lang === 'mr'
                  ? 'वॉचलिस्ट रिकामी आहे. शेअर्स जोडा.'
                  : 'Watchlist is empty. Click + on any stock to add.'}
              </div>
            ) : (
              <div className="divide-y divide-[var(--tm-border)]">
                {watchlistItems.map((item) => {
                  const pos = item.gapPercent >= 0;
                  return (
                    <div
                      key={item.symbol}
                      className="py-2.5 flex items-center justify-between gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => onInspectSymbol(item.symbol)}
                        className="text-left hover:text-blue-500 transition-colors"
                      >
                        <div className="text-xs font-semibold text-[var(--tm-text-strong)] flex items-center gap-1.5">
                          <TrendingUp className="h-3.5 w-3.5 text-[var(--tm-muted)]" />
                          {item.symbol}
                        </div>
                        <div className="text-[11px] text-[var(--tm-muted)]">{item.sector}</div>
                      </button>
                      <div className="text-right font-mono">
                        <div className="text-xs text-[var(--tm-text-strong)] tabular-nums">
                          {formatINR(item.indicativeEquilibriumPrice ?? item.prevClose)}
                        </div>
                        <div
                          className={`text-[11px] tabular-nums ${
                            pos
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {pos ? '+' : ''}
                          {item.gapPercent.toFixed(2)}%
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
