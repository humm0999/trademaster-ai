'use client';

import React from 'react';
import { PlayCircle } from 'lucide-react';
import { formatIndianNumber, formatINR } from '@/lib/indian-market';
import { t } from '@/lib/i18n';
import type {
  DataQuality,
  LanguageCode,
  OptionChainRow,
  OptionWatchSignal,
} from '@/lib/types';

interface OptionsScannerViewProps {
  lang: LanguageCode;
  underlying: 'NIFTY' | 'BANKNIFTY';
  expiry: string;
  spotPrice: number;
  atmStrike: number;
  pcr: number;
  maxPainStrike: number;
  rows: OptionChainRow[];
  watchSignals: OptionWatchSignal[];
  greeksAvailable: boolean;
  dataQuality: DataQuality;
  dataSource: string;
  loading: boolean;
  onChangeUnderlying: (u: 'NIFTY' | 'BANKNIFTY') => void;
  onChangeExpiry: (exp: string) => void;
  onSendToPaperTrade: (symbol: string, price: number, side: 'BUY' | 'SELL', sl?: number) => void;
}

const EXPIRIES = ['10/12/2026', '17/12/2026', '24/12/2026', '31/12/2026'];

export default function OptionsScannerView({
  lang,
  underlying,
  expiry,
  spotPrice,
  atmStrike,
  pcr,
  maxPainStrike,
  rows,
  watchSignals,
  greeksAvailable,
  dataQuality,
  dataSource,
  loading,
  onChangeUnderlying,
  onChangeExpiry,
  onSendToPaperTrade,
}: OptionsScannerViewProps) {
  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[var(--tm-text-strong)]">
            {t(lang, 'optionsTitle')}
          </h2>
          <p className="text-xs text-[var(--tm-muted)] mt-0.5">
            {dataQuality} · {dataSource} ·{' '}
            {greeksAvailable
              ? 'Greeks supplied by provider'
              : lang === 'mr'
                ? 'Greeks अनुपलब्ध (प्रदात्याकडून दिलेले नाहीत)'
                : 'Greeks: Unavailable (not supplied by current provider)'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-md border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-0.5">
            {(['NIFTY', 'BANKNIFTY'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => onChangeUnderlying(u)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                  underlying === u
                    ? 'bg-blue-600 text-white'
                    : 'text-[var(--tm-muted)] hover:text-[var(--tm-text-strong)]'
                }`}
              >
                {u}
              </button>
            ))}
          </div>

          <select
            aria-label="Select option expiry"
            value={expiry}
            onChange={(e) => onChangeExpiry(e.target.value)}
            className="rounded-md border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-1.5 text-xs font-mono text-[var(--tm-text-strong)] focus:border-blue-500 focus:outline-none"
          >
            {EXPIRIES.map((exp) => (
              <option key={exp} value={exp}>
                Expiry: {exp}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-3.5">
          <div className="text-xs text-[var(--tm-muted)]">Spot Reference</div>
          <div className="mt-1 font-mono text-lg font-semibold text-[var(--tm-text-strong)] tabular-nums">
            {spotPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
        </div>
        <div className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-3.5">
          <div className="text-xs text-[var(--tm-muted)]">ATM Strike</div>
          <div className="mt-1 font-mono text-lg font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
            {atmStrike}
          </div>
        </div>
        <div className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-3.5">
          <div className="text-xs text-[var(--tm-muted)]">Put-Call Ratio (PCR)</div>
          <div className="mt-1 font-mono text-lg font-semibold text-[var(--tm-text-strong)] tabular-nums">
            {pcr.toFixed(2)}
          </div>
        </div>
        <div className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-3.5">
          <div className="text-xs text-[var(--tm-muted)]">Max Pain Reference</div>
          <div className="mt-1 font-mono text-lg font-semibold text-[var(--tm-text-strong)] tabular-nums">
            {maxPainStrike}
          </div>
        </div>
      </div>

      {/* CALL / PUT Watch Signals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {watchSignals.map((sig) => (
          <div
            key={sig.id}
            className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <span
                  className={`inline-block rounded border px-2.5 py-0.5 text-xs font-semibold ${
                    sig.type === 'CALL'
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'border-red-500/40 bg-red-500/15 text-red-700 dark:text-red-300'
                  }`}
                >
                  {sig.actionLabel}
                </span>
                <span className="ml-2 font-mono text-sm font-semibold text-[var(--tm-text-strong)]">
                  {sig.underlying} {sig.strike} {sig.type === 'CALL' ? 'CE' : 'PE'}
                </span>
              </div>
              <span className="text-xs font-mono text-[var(--tm-muted)]">
                Rule Score: {sig.ruleScore}/100 · {sig.dataQuality}
              </span>
            </div>

            <p className="text-xs text-[var(--tm-text)] leading-relaxed">
              {lang === 'mr' ? sig.entryConfirmationMr : sig.entryConfirmation}
            </p>

            <div className="grid grid-cols-4 gap-2 rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-2.5 text-xs font-mono">
              <div>
                <span className="text-[var(--tm-muted)] block">Premium</span>
                <span className="text-[var(--tm-text-strong)]">{formatINR(sig.premium)}</span>
              </div>
              <div>
                <span className="text-[var(--tm-muted)] block">Stop Loss</span>
                <span className="text-red-600 dark:text-red-400">{formatINR(sig.stopLoss)}</span>
              </div>
              <div>
                <span className="text-[var(--tm-muted)] block">T1 / T2</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  {sig.target1} / {sig.target2}
                </span>
              </div>
              <div>
                <span className="text-[var(--tm-muted)] block">R:R</span>
                <span className="text-[var(--tm-text)]">{sig.riskReward}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[var(--tm-muted)]">
                Expiry {sig.expiry} · {sig.timestampIST}
              </span>
              <button
                type="button"
                onClick={() =>
                  onSendToPaperTrade(
                    `${sig.underlying}-${sig.strike}-${sig.type === 'CALL' ? 'CE' : 'PE'}`,
                    sig.premium,
                    'BUY',
                    sig.stopLoss
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500 transition-colors"
              >
                <PlayCircle className="h-3.5 w-3.5" />
                {lang === 'mr' ? 'पेपर ट्रेड' : 'Paper Trade'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Option Chain Table */}
      <section className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] overflow-hidden">
        <div className="border-b border-[var(--tm-border)] px-4 py-3 flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold text-[var(--tm-text-strong)]">
            {underlying} Option Chain (Expiry {expiry})
          </h3>
          <span className="text-xs text-[var(--tm-muted)]">
            ITM / ATM / OTM · Bid-Ask Spread · OI &amp; Chg in OI
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs font-mono">
            <thead>
              <tr className="border-b border-[var(--tm-border)] bg-[var(--tm-surface-2)] text-[11px] text-[var(--tm-muted)]">
                <th className="py-2 px-2">CE OI</th>
                <th className="py-2 px-2">Chg OI</th>
                <th className="py-2 px-2">CE Vol</th>
                <th className="py-2 px-2">IV %</th>
                <th className="py-2 px-2">Bid/Ask</th>
                <th className="py-2 px-2">CE LTP</th>
                <th className="py-2 px-3 text-center bg-[var(--tm-canvas)] text-[var(--tm-text-strong)]">
                  STRIKE
                </th>
                <th className="py-2 px-2">PE LTP</th>
                <th className="py-2 px-2">Bid/Ask</th>
                <th className="py-2 px-2">IV %</th>
                <th className="py-2 px-2">PE Vol</th>
                <th className="py-2 px-2">Chg OI</th>
                <th className="py-2 px-2">PE OI</th>
                <th className="py-2 px-2 text-center">Greeks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--tm-border)]">
              {loading && rows.length === 0 ? (
                <tr>
                  <td colSpan={14} className="py-8 text-center text-[var(--tm-muted)]">
                    Loading option chain...
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr
                    key={row.strike}
                    className={
                      row.isAtm
                        ? 'bg-blue-500/10 font-semibold'
                        : 'hover:bg-[var(--tm-hover)]'
                    }
                  >
                    <td className="py-2 px-2 text-[var(--tm-text)] tabular-nums">
                      {formatIndianNumber(row.ce.oi)}
                    </td>
                    <td
                      className={`py-2 px-2 tabular-nums ${
                        row.ce.changeInOi >= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {row.ce.changeInOi >= 0 ? '+' : ''}
                      {formatIndianNumber(row.ce.changeInOi)}
                    </td>
                    <td className="py-2 px-2 text-[var(--tm-muted)] tabular-nums">
                      {formatIndianNumber(row.ce.volume)}
                    </td>
                    <td className="py-2 px-2 text-[var(--tm-text)] tabular-nums">
                      {row.ce.iv !== null ? `${row.ce.iv.toFixed(1)}%` : 'N/A'}
                    </td>
                    <td className="py-2 px-2 text-[var(--tm-muted)] tabular-nums">
                      {row.ce.bid}/{row.ce.ask}
                    </td>
                    <td className="py-2 px-2 text-emerald-600 dark:text-emerald-300 tabular-nums">
                      ₹{row.ce.ltp.toFixed(2)}
                    </td>

                    <td className="py-2 px-3 text-center bg-[var(--tm-canvas)] text-[var(--tm-text-strong)]">
                      <div>{row.strike}</div>
                      <div className="text-[10px] font-sans text-[var(--tm-muted)]">
                        {row.isAtm ? 'ATM' : `${row.ce.moneyness} CE / ${row.pe.moneyness} PE`}
                      </div>
                    </td>

                    <td className="py-2 px-2 text-red-600 dark:text-red-300 tabular-nums">
                      ₹{row.pe.ltp.toFixed(2)}
                    </td>
                    <td className="py-2 px-2 text-[var(--tm-muted)] tabular-nums">
                      {row.pe.bid}/{row.pe.ask}
                    </td>
                    <td className="py-2 px-2 text-[var(--tm-text)] tabular-nums">
                      {row.pe.iv !== null ? `${row.pe.iv.toFixed(1)}%` : 'N/A'}
                    </td>
                    <td className="py-2 px-2 text-[var(--tm-muted)] tabular-nums">
                      {formatIndianNumber(row.pe.volume)}
                    </td>
                    <td
                      className={`py-2 px-2 tabular-nums ${
                        row.pe.changeInOi >= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {row.pe.changeInOi >= 0 ? '+' : ''}
                      {formatIndianNumber(row.pe.changeInOi)}
                    </td>
                    <td className="py-2 px-2 text-[var(--tm-text)] tabular-nums">
                      {formatIndianNumber(row.pe.oi)}
                    </td>
                    <td className="py-2 px-2 text-center font-sans text-[11px] text-[var(--tm-muted)]">
                      {greeksAvailable && row.ce.delta !== null
                        ? `Δ ${row.ce.delta}`
                        : 'Unavailable'}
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
