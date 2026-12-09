'use client';

import React, { useMemo, useState } from 'react';
import {
  Activity,
  Download,
  Lock,
  Plus,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { formatINR, getISTParts } from '@/lib/indian-market';
import { t } from '@/lib/i18n';
import {
  calculateRiskManagedPosition,
  evaluatePaperPositionTick,
} from '@/lib/risk-engine';
import type {
  AppSettings,
  LanguageCode,
  PaperPosition,
  TradeJournalEntry,
  TrailingMode,
} from '@/lib/types';

interface PaperTradingRiskViewProps {
  mode: 'paper-trading' | 'portfolio' | 'journal';
  lang: LanguageCode;
  settings: AppSettings;
  prefillSymbol: string;
  prefillPrice: number;
  prefillSide: 'BUY' | 'SELL';
  prefillStopLoss: number;
  positions: PaperPosition[];
  journal: TradeJournalEntry[];
  onOpenPosition: (pos: PaperPosition) => void;
  onUpdatePosition: (pos: PaperPosition, exitLog?: string) => void;
  onClosePositionManually: (posId: string) => void;
  onAddJournalEntry: (entry: TradeJournalEntry) => void;
}

export default function PaperTradingRiskView({
  mode,
  lang,
  settings,
  prefillSymbol,
  prefillPrice,
  prefillSide,
  prefillStopLoss,
  positions,
  journal,
  onOpenPosition,
  onUpdatePosition,
  onClosePositionManually,
  onAddJournalEntry,
}: PaperTradingRiskViewProps) {
  const [symbol, setSymbol] = useState(prefillSymbol || 'RELIANCE');
  const [side, setSide] = useState<'BUY' | 'SELL'>(prefillSide || 'BUY');
  const [entryPrice, setEntryPrice] = useState<number>(prefillPrice || 1294.5);
  const [stopLoss, setStopLoss] = useState<number>(
    prefillStopLoss || Math.round((prefillPrice || 1294.5) * 0.99 * 100) / 100
  );
  const [trailingMode, setTrailingMode] = useState<TrailingMode>(
    settings.defaultTrailingMode
  );
  const [trailingValue, setTrailingValue] = useState<number>(
    settings.defaultTrailingValue
  );
  const [breakEvenPts, setBreakEvenPts] = useState<number>(10);
  const [lotSize, setLotSize] = useState<number>(1);
  const [brokerAutoExit, setBrokerAutoExit] = useState<boolean>(false);

  // Journal form state
  const [jNotes, setJNotes] = useState('');
  const [jSetup, setJSetup] = useState('EMA 9/20 + VWAP Breakout');
  const [jRuleFollowed, setJRuleFollowed] = useState(true);

  const openPositions = useMemo(
    () => positions.filter((p) => p.status === 'OPEN'),
    [positions]
  );
  const closedPositions = useMemo(
    () => positions.filter((p) => p.status === 'CLOSED'),
    [positions]
  );

  const realizedPnl = useMemo(
    () => closedPositions.reduce((s, p) => s + (p.realizedPnl ?? 0), 0),
    [closedPositions]
  );
  const dailyRealizedLoss = realizedPnl < 0 ? Math.abs(realizedPnl) : 0;

  const unrealizedPnl = useMemo(
    () =>
      openPositions.reduce((s, p) => {
        const diff =
          p.side === 'BUY' ? p.currentPrice - p.entryPrice : p.entryPrice - p.currentPrice;
        return s + diff * p.quantity;
      }, 0),
    [openPositions]
  );

  const deployedCapital = useMemo(
    () => openPositions.reduce((s, p) => s + p.entryPrice * p.quantity, 0),
    [openPositions]
  );

  const sizing = useMemo(
    () =>
      calculateRiskManagedPosition({
        capitalInr: settings.capitalInr,
        riskPercent: settings.riskPerTradePercent,
        entryPrice,
        stopLossPrice: stopLoss,
        dailyMaxLossInr: settings.dailyMaxLossInr,
        dailyRealizedLossInr: dailyRealizedLoss,
        lotSize,
      }),
    [
      settings.capitalInr,
      settings.riskPerTradePercent,
      settings.dailyMaxLossInr,
      entryPrice,
      stopLoss,
      dailyRealizedLoss,
      lotSize,
    ]
  );

  const handlePlacePaperOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sizing.allowed || sizing.recommendedQuantity <= 0) return;

    const newPos: PaperPosition = {
      id: `PT-${Date.now()}`,
      symbol: symbol.toUpperCase().trim(),
      side: sizing.side,
      quantity: sizing.recommendedQuantity,
      entryPrice,
      currentPrice: entryPrice,
      initialStopLoss: stopLoss,
      activeStopLoss: stopLoss,
      highestFavorablePrice: entryPrice,
      lowestFavorablePrice: entryPrice,
      target1: sizing.target1Price,
      target2: sizing.target2Price,
      trailingMode,
      trailingValue,
      breakEvenTriggerPoints: breakEvenPts,
      breakEvenApplied: false,
      atrAtEntry: Math.max(2, Math.round(entryPrice * 0.008 * 100) / 100),
      status: 'OPEN',
      openedAtIST: getISTParts().fullIST,
    };

    onOpenPosition(newPos);
  };

  const simulatePriceTick = (pos: PaperPosition, pctMove: number) => {
    const nextPrice = Math.round(pos.currentPrice * (1 + pctMove / 100) * 100) / 100;
    const { updatedPosition, triggeredEvent } = evaluatePaperPositionTick(
      pos,
      nextPrice,
      getISTParts().fullIST,
      brokerAutoExit
    );
    const exitNote = triggeredEvent
      ? `${triggeredEvent.reason} (${triggeredEvent.executionType}) at ${formatINR(
          triggeredEvent.exitPrice
        )}`
      : undefined;
    onUpdatePosition(updatedPosition, exitNote);
  };

  const exportJournalCsv = () => {
    const headers = [
      'Date IST',
      'Symbol',
      'Side',
      'Setup',
      'Entry',
      'Exit',
      'StopLoss',
      'Qty',
      'PnL INR',
      'R-Multiple',
      'Rule Followed',
      'Mode',
      'Notes',
    ];
    const rows = journal.map((j) => [
      j.dateIST,
      j.symbol,
      j.side,
      `"${j.setup.replace(/"/g, '""')}"`,
      j.entryPrice,
      j.exitPrice,
      j.stopLoss,
      j.quantity,
      j.pnl,
      j.rMultiple,
      j.ruleFollowed ? 'YES' : 'NO',
      j.executionMode,
      `"${j.notes.replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `trademaster-journal-${getISTParts().dateDDMMYYYY.replace(/\//g, '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Portfolio Capital & Risk Guardrails */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4">
          <div className="text-xs text-[var(--tm-muted)]">
            {lang === 'mr' ? 'पेपर भांडवल' : 'Paper Capital'}
          </div>
          <div className="mt-1 font-mono text-xl font-semibold text-[var(--tm-text-strong)] tabular-nums">
            {formatINR(settings.capitalInr)}
          </div>
          <div className="mt-1 text-[11px] text-[var(--tm-muted)]">
            Deployed: {formatINR(deployedCapital)}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4">
          <div className="text-xs text-[var(--tm-muted)]">
            {lang === 'mr' ? 'चालू P&L (अवास्तवित)' : 'Unrealized Paper P&L'}
          </div>
          <div
            className={`mt-1 font-mono text-xl font-semibold tabular-nums ${
              unrealizedPnl >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {unrealizedPnl >= 0 ? '+' : ''}
            {formatINR(unrealizedPnl)}
          </div>
          <div className="mt-1 text-[11px] text-[var(--tm-muted)]">
            {openPositions.length} open positions
          </div>
        </div>

        <div className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4">
          <div className="text-xs text-[var(--tm-muted)]">
            {lang === 'mr' ? 'पूर्ण झालेला नफा/तोटा' : 'Realized Paper P&L'}
          </div>
          <div
            className={`mt-1 font-mono text-xl font-semibold tabular-nums ${
              realizedPnl >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {realizedPnl >= 0 ? '+' : ''}
            {formatINR(realizedPnl)}
          </div>
          <div className="mt-1 text-[11px] text-[var(--tm-muted)]">
            {closedPositions.length} closed trades
          </div>
        </div>

        <div className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4">
          <div className="text-xs text-[var(--tm-muted)]">
            {lang === 'mr' ? 'दैनिक कमाल तोटा मर्यादा' : 'Daily Max Loss Guardrail'}
          </div>
          <div className="mt-1 font-mono text-xl font-semibold text-amber-600 dark:text-amber-300 tabular-nums">
            {formatINR(dailyRealizedLoss)} / {formatINR(settings.dailyMaxLossInr)}
          </div>
          <div className="mt-1 text-[11px] text-[var(--tm-muted)]">
            Risk/trade: {settings.riskPerTradePercent}%
          </div>
        </div>
      </div>

      {/* Paper Order Ticket & Quantity Calculator */}
      {mode === 'paper-trading' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <form
            onSubmit={handlePlacePaperOrder}
            className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--tm-border)] pb-3">
              <div>
                <h2 className="font-display text-sm font-semibold text-[var(--tm-text-strong)]">
                  {lang === 'mr' ? 'पेपर ऑर्डर आणि जोखीम कॅल्क्युलेटर' : 'Paper Order & Risk Calculator'}
                </h2>
                <p className="text-[11px] text-[var(--tm-muted)]">
                  {lang === 'mr'
                    ? 'प्रत्यक्ष ऑर्डर बंद आहे — केवळ पेपर सिम्युलेशन'
                    : 'Live broker execution disabled · Paper Simulation Only'}
                </p>
              </div>
              <Lock className="h-4 w-4 text-amber-500" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[var(--tm-muted)] mb-1">Symbol</label>
                <input
                  type="text"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                  className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-1.5 text-xs font-mono text-[var(--tm-text-strong)]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--tm-muted)] mb-1">Direction</label>
                <div className="grid grid-cols-2 gap-1 rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSide('BUY');
                      if (stopLoss >= entryPrice) {
                        setStopLoss(Math.round(entryPrice * 0.99 * 100) / 100);
                      }
                    }}
                    className={`py-1 text-xs font-semibold rounded ${
                      side === 'BUY' ? 'bg-emerald-600 text-white' : 'text-[var(--tm-muted)]'
                    }`}
                  >
                    BUY
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSide('SELL');
                      if (stopLoss <= entryPrice) {
                        setStopLoss(Math.round(entryPrice * 1.01 * 100) / 100);
                      }
                    }}
                    className={`py-1 text-xs font-semibold rounded ${
                      side === 'SELL' ? 'bg-red-600 text-white' : 'text-[var(--tm-muted)]'
                    }`}
                  >
                    SELL
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs text-[var(--tm-muted)] mb-1">Entry (₹)</label>
                <input
                  type="number"
                  step="0.05"
                  value={entryPrice}
                  onChange={(e) => setEntryPrice(Number(e.target.value))}
                  className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-2.5 py-1.5 text-xs font-mono text-[var(--tm-text-strong)]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--tm-muted)] mb-1">Initial SL (₹)</label>
                <input
                  type="number"
                  step="0.05"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(Number(e.target.value))}
                  className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-2.5 py-1.5 text-xs font-mono text-[var(--tm-text-strong)]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--tm-muted)] mb-1">Lot Size</label>
                <input
                  type="number"
                  min={1}
                  value={lotSize}
                  onChange={(e) => setLotSize(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-2.5 py-1.5 text-xs font-mono text-[var(--tm-text-strong)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs text-[var(--tm-muted)] mb-1">Trailing Mode</label>
                <select
                  value={trailingMode}
                  onChange={(e) => setTrailingMode(e.target.value as TrailingMode)}
                  className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-2 py-1.5 text-xs text-[var(--tm-text-strong)]"
                >
                  <option value="NONE">None</option>
                  <option value="FIXED_POINTS">Fixed Pts</option>
                  <option value="PERCENTAGE">Percentage %</option>
                  <option value="ATR">ATR Multiple</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[var(--tm-muted)] mb-1">
                  {trailingMode === 'PERCENTAGE'
                    ? 'Trail %'
                    : trailingMode === 'ATR'
                      ? 'ATR Mult'
                      : 'Trail Pts'}
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={trailingValue}
                  onChange={(e) => setTrailingValue(Number(e.target.value))}
                  className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-2.5 py-1.5 text-xs font-mono text-[var(--tm-text-strong)]"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--tm-muted)] mb-1">Break-Even Pts</label>
                <input
                  type="number"
                  step="0.5"
                  value={breakEvenPts}
                  onChange={(e) => setBreakEvenPts(Number(e.target.value))}
                  className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-2.5 py-1.5 text-xs font-mono text-[var(--tm-text-strong)]"
                />
              </div>
            </div>

            {/* Auto-Computed Risk Summary */}
            <div className="rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-3 space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-[var(--tm-muted)]">Recommended Qty:</span>
                <span className="font-semibold text-blue-600 dark:text-blue-400">
                  {sizing.recommendedQuantity} shares
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--tm-muted)]">Risk Budget ({settings.riskPerTradePercent}%):</span>
                <span className="text-[var(--tm-text-strong)]">{formatINR(sizing.riskAmountInr)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--tm-muted)]">Target 1 (1:2 R:R):</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  {formatINR(sizing.target1Price)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--tm-muted)]">Target 2 (1:3 R:R):</span>
                <span className="text-emerald-700 dark:text-emerald-300">
                  {formatINR(sizing.target2Price)}
                </span>
              </div>
            </div>

            {!sizing.allowed && sizing.blockReason && (
              <div className="flex items-start gap-2 rounded border border-red-500/40 bg-red-500/10 p-2.5 text-xs text-red-700 dark:text-red-300">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{sizing.blockReason}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={!sizing.allowed}
              className="w-full rounded-md bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40 transition-colors"
            >
              {lang === 'mr' ? 'पेपर ट्रेड उघडा (रिस्क नियमांसह)' : 'Place Risk-Managed Paper Trade'}
            </button>
          </form>

          {/* Open Paper Positions + Trailing Stop Simulator */}
          <div className="xl:col-span-2 rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--tm-border)] pb-3">
              <div>
                <h3 className="font-display text-sm font-semibold text-[var(--tm-text-strong)]">
                  {lang === 'mr'
                    ? 'चालू पेपर पोझिशन्स आणि ट्रेलिंग स्टॉप-लॉस सिम्युलेटर'
                    : 'Open Paper Positions & Trailing Stop-Loss Simulator'}
                </h3>
                <p className="text-[11px] text-[var(--tm-muted)] mt-0.5">
                  {lang === 'mr'
                    ? 'ट्रेलिंग SL केवळ फायद्याच्या दिशेनेच सरकतो — कधीही सैल होत नाही.'
                    : 'Trailing SL ratchets ONLY in the favorable direction and never loosens.'}
                </p>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-[var(--tm-text)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={brokerAutoExit}
                  onChange={(e) => setBrokerAutoExit(e.target.checked)}
                />
                <span>
                  {brokerAutoExit
                    ? 'Simulate: BROKER_EXECUTED_EXIT'
                    : 'Default: ALERT_TRIGGERED_EXIT'}
                </span>
              </label>
            </div>

            {openPositions.length === 0 ? (
              <div className="py-12 text-center text-xs text-[var(--tm-muted)]">
                {lang === 'mr'
                  ? 'सध्या कोणतीही चालू पेपर पोझिशन नाही. डावीकडील फॉर्ममधून ट्रेड उघडा.'
                  : 'No open paper positions yet. Submit the Paper Order ticket on the left to test trailing stop-loss.'}
              </div>
            ) : (
              <div className="space-y-3">
                {openPositions.map((pos) => {
                  const pnl =
                    (pos.side === 'BUY'
                      ? pos.currentPrice - pos.entryPrice
                      : pos.entryPrice - pos.currentPrice) * pos.quantity;
                  const posUp = pnl >= 0;
                  const slProtected =
                    (pos.side === 'BUY' && pos.activeStopLoss >= pos.entryPrice) ||
                    (pos.side === 'SELL' && pos.activeStopLoss <= pos.entryPrice);

                  return (
                    <div
                      key={pos.id}
                      className="rounded-md border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-3.5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded border ${
                              pos.side === 'BUY'
                                ? 'border-emerald-500/40 text-emerald-700 dark:text-emerald-300 bg-emerald-500/15'
                                : 'border-red-500/40 text-red-700 dark:text-red-300 bg-red-500/15'
                            }`}
                          >
                            {pos.side}
                          </span>
                          <span className="font-semibold text-sm text-[var(--tm-text-strong)]">
                            {pos.symbol}
                          </span>
                          <span className="text-xs font-mono text-[var(--tm-muted)]">
                            Qty {pos.quantity} · {pos.trailingMode}
                            {pos.breakEvenApplied ? ' · Break-Even Locked' : ''}
                          </span>
                        </div>

                        <div
                          className={`font-mono text-sm font-semibold tabular-nums ${
                            posUp
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {posUp ? '+' : ''}
                          {formatINR(pnl)}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-mono">
                        <div>
                          <span className="text-[var(--tm-muted)] block">Entry</span>
                          <span className="text-[var(--tm-text-strong)]">{formatINR(pos.entryPrice)}</span>
                        </div>
                        <div>
                          <span className="text-[var(--tm-muted)] block">Simulated LTP</span>
                          <span className="text-blue-600 dark:text-blue-300">
                            {formatINR(pos.currentPrice)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[var(--tm-muted)] block">Initial SL</span>
                          <span className="text-[var(--tm-muted)]">{formatINR(pos.initialStopLoss)}</span>
                        </div>
                        <div>
                          <span className="text-[var(--tm-muted)] block">Active Trailing SL</span>
                          <span
                            className={
                              slProtected
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-amber-600 dark:text-amber-300'
                            }
                          >
                            {formatINR(pos.activeStopLoss)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[var(--tm-muted)] block">T1 / T2</span>
                          <span className="text-emerald-600 dark:text-emerald-300">
                            {pos.target1} / {pos.target2}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--tm-border)]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] text-[var(--tm-muted)] mr-1">
                            <Activity className="inline h-3 w-3 mr-1" />
                            Simulate Price Tick:
                          </span>
                          <button
                            type="button"
                            onClick={() => simulatePriceTick(pos, 0.8)}
                            className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 text-[11px] font-mono text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20"
                          >
                            <TrendingUp className="h-3 w-3" /> +0.8%
                          </button>
                          <button
                            type="button"
                            onClick={() => simulatePriceTick(pos, 1.5)}
                            className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 text-[11px] font-mono text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20"
                          >
                            +1.5%
                          </button>
                          <button
                            type="button"
                            onClick={() => simulatePriceTick(pos, -0.8)}
                            className="inline-flex items-center gap-1 rounded border border-red-500/40 bg-red-500/10 px-2 py-1 text-[11px] font-mono text-red-700 dark:text-red-300 hover:bg-red-500/20"
                          >
                            <TrendingDown className="h-3 w-3" /> -0.8%
                          </button>
                          <button
                            type="button"
                            onClick={() => simulatePriceTick(pos, -1.5)}
                            className="inline-flex items-center gap-1 rounded border border-red-500/40 bg-red-500/10 px-2 py-1 text-[11px] font-mono text-red-700 dark:text-red-300 hover:bg-red-500/20"
                          >
                            -1.5%
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onClosePositionManually(pos.id)}
                          className="rounded border border-[var(--tm-border)] px-2.5 py-1 text-xs text-[var(--tm-text)] hover:border-blue-500"
                        >
                          {lang === 'mr' ? 'बाहेर पडा (Exit)' : 'Exit Paper Trade'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Closed Trades / Portfolio History */}
      {(mode === 'portfolio' || mode === 'paper-trading') && (
        <section className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] overflow-hidden">
          <div className="border-b border-[var(--tm-border)] px-4 py-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-[var(--tm-text-strong)]">
              {lang === 'mr' ? 'बंद झालेल्या पेपर ट्रेडचा इतिहास' : 'Closed Paper Trades & Exit Provenance'}
            </h3>
            <span className="text-xs text-[var(--tm-muted)]">
              Distinguishes Alert-Triggered Exit vs Broker-Executed Exit
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--tm-border)] bg-[var(--tm-surface-2)] text-[var(--tm-muted)]">
                  <th className="py-2.5 px-4 font-medium">Symbol</th>
                  <th className="py-2.5 px-3 font-medium">Side</th>
                  <th className="py-2.5 px-3 font-medium text-right">Qty</th>
                  <th className="py-2.5 px-3 font-medium text-right">Entry</th>
                  <th className="py-2.5 px-3 font-medium text-right">Exit</th>
                  <th className="py-2.5 px-3 font-medium text-right">Realized P&amp;L</th>
                  <th className="py-2.5 px-3 font-medium">Exit Reason</th>
                  <th className="py-2.5 px-4 font-medium">Exit Execution Type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--tm-border)]">
                {closedPositions.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-[var(--tm-muted)]">
                      No closed paper trades yet.
                    </td>
                  </tr>
                ) : (
                  closedPositions.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5 px-4 font-semibold text-[var(--tm-text-strong)]">
                        {p.symbol}
                      </td>
                      <td className="py-2.5 px-3 text-[var(--tm-text)]">{p.side}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-[var(--tm-text)]">
                        {p.quantity}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-[var(--tm-text)]">
                        {formatINR(p.entryPrice)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-[var(--tm-text-strong)]">
                        {formatINR(p.exitPrice ?? p.currentPrice)}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono font-semibold ${
                          (p.realizedPnl ?? 0) >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {(p.realizedPnl ?? 0) >= 0 ? '+' : ''}
                        {formatINR(p.realizedPnl ?? 0)}
                      </td>
                      <td className="py-2.5 px-3 text-[var(--tm-text)]">{p.exitReason}</td>
                      <td className="py-2.5 px-4 font-mono text-[11px] text-amber-600 dark:text-amber-300">
                        {p.exitExecutionType ?? 'ALERT_TRIGGERED_EXIT'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Trade Journal */}
      {mode === 'journal' && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const riskPerUnit = Math.max(1, Math.abs(entryPrice - stopLoss));
              const simulatedExit =
                side === 'BUY' ? entryPrice + riskPerUnit * 2 : entryPrice - riskPerUnit * 2;
              const pnl =
                (side === 'BUY' ? simulatedExit - entryPrice : entryPrice - simulatedExit) *
                Math.max(1, sizing.recommendedQuantity || 10);
              onAddJournalEntry({
                id: `TJ-${Date.now()}`,
                dateIST: getISTParts().dateDDMMYYYY,
                symbol: symbol.toUpperCase(),
                side,
                setup: jSetup,
                entryPrice,
                exitPrice: Math.round(simulatedExit * 100) / 100,
                stopLoss,
                quantity: Math.max(1, sizing.recommendedQuantity || 10),
                pnl: Math.round(pnl * 100) / 100,
                rMultiple: 2.0,
                ruleFollowed: jRuleFollowed,
                notes: jNotes || 'Logged via TRADEMASTER AI Journal',
                executionMode: 'PAPER',
              });
              setJNotes('');
            }}
            className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block text-xs text-[var(--tm-muted)] mb-1">Symbol &amp; Setup</label>
              <input
                type="text"
                value={jSetup}
                onChange={(e) => setJSetup(e.target.value)}
                className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-1.5 text-xs text-[var(--tm-text-strong)]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-[var(--tm-muted)] mb-1">
                {lang === 'mr' ? 'ट्रेड नोंदी / भावना (Marathi/English)' : 'Trade Lesson / Notes'}
              </label>
              <input
                type="text"
                value={jNotes}
                onChange={(e) => setJNotes(e.target.value)}
                placeholder={
                  lang === 'mr'
                    ? 'उदा. VWAP ब्रेकआउटची वाट पाहिली, स्टॉप लॉस पाळला...'
                    : 'e.g. Waited for 5m candle close above VWAP, respected SL...'
                }
                className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-1.5 text-xs text-[var(--tm-text-strong)]"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs text-[var(--tm-text)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={jRuleFollowed}
                  onChange={(e) => setJRuleFollowed(e.target.checked)}
                />
                Rules Followed
              </label>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
              >
                <Plus className="h-3.5 w-3.5" /> Log Entry
              </button>
            </div>
          </form>

          <section className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] overflow-hidden">
            <div className="border-b border-[var(--tm-border)] px-4 py-3 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-[var(--tm-text-strong)]">
                {t(lang, 'journalTitle')} ({journal.length})
              </h3>
              <button
                type="button"
                onClick={exportJournalCsv}
                className="inline-flex items-center gap-1.5 rounded border border-[var(--tm-border)] px-3 py-1.5 text-xs text-[var(--tm-text)] hover:border-blue-500"
              >
                <Download className="h-3.5 w-3.5" /> Export CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--tm-border)] bg-[var(--tm-surface-2)] text-[var(--tm-muted)]">
                    <th className="py-2.5 px-4 font-medium">Date</th>
                    <th className="py-2.5 px-3 font-medium">Symbol</th>
                    <th className="py-2.5 px-3 font-medium">Setup</th>
                    <th className="py-2.5 px-3 font-medium text-right">R-Multiple</th>
                    <th className="py-2.5 px-3 font-medium text-right">P&amp;L</th>
                    <th className="py-2.5 px-3 font-medium">Rule Check</th>
                    <th className="py-2.5 px-4 font-medium">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--tm-border)]">
                  {journal.map((j) => (
                    <tr key={j.id}>
                      <td className="py-2.5 px-4 font-mono text-[var(--tm-text)]">{j.dateIST}</td>
                      <td className="py-2.5 px-3 font-semibold text-[var(--tm-text-strong)]">
                        {j.symbol} ({j.side})
                      </td>
                      <td className="py-2.5 px-3 text-[var(--tm-text)]">{j.setup}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-[var(--tm-text)]">
                        {j.rMultiple}R
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono font-semibold ${
                          j.pnl >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {j.pnl >= 0 ? '+' : ''}
                        {formatINR(j.pnl)}
                      </td>
                      <td
                        className={`py-2.5 px-3 font-medium ${
                          j.ruleFollowed
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-300'
                        }`}
                      >
                        {j.ruleFollowed ? 'Disciplined' : 'Rule Broken'}
                      </td>
                      <td className="py-2.5 px-4 text-[var(--tm-text)] max-w-sm">{j.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
