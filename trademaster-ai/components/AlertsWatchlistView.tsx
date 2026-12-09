'use client';

import React, { useState } from 'react';
import { Bell, BellRing, Plus, Trash2, Volume2 } from 'lucide-react';
import { getISTParts } from '@/lib/indian-market';
import { t } from '@/lib/i18n';
import { NSE_UNIVERSE } from '@/lib/market-provider';
import type {
  AlertConditionType,
  AlertHistoryItem,
  AlertRule,
  AppSettings,
  LanguageCode,
} from '@/lib/types';

interface AlertsWatchlistViewProps {
  mode: 'alerts' | 'watchlist';
  lang: LanguageCode;
  settings: AppSettings;
  alertRules: AlertRule[];
  alertHistory: AlertHistoryItem[];
  watchlist: string[];
  onCreateAlertRule: (rule: AlertRule) => void;
  onToggleAlertRule: (id: string) => void;
  onDeleteAlertRule: (id: string) => void;
  onTestTriggerAlert: (rule: AlertRule) => void;
  onToggleWatchlist: (symbol: string) => void;
  onInspectSymbol: (symbol: string) => void;
}

const ALERT_CONDITIONS: Array<{ value: AlertConditionType; labelEn: string; labelMr: string }> = [
  { value: 'EMA_CROSSOVER', labelEn: 'EMA 9/20 Crossover', labelMr: 'EMA 9/20 क्रॉसओव्हर' },
  { value: 'RSI_THRESHOLD', labelEn: 'RSI Threshold (30/70)', labelMr: 'RSI मर्यादा (30/70)' },
  { value: 'MACD_CROSSOVER', labelEn: 'MACD Signal Crossover', labelMr: 'MACD सिग्नल क्रॉसओव्हर' },
  { value: 'VWAP_BREAKOUT', labelEn: 'VWAP Breakout / Breakdown', labelMr: 'VWAP ब्रेकआउट / ब्रेकडाऊन' },
  { value: 'ADX_THRESHOLD', labelEn: 'ADX Trend >= 20 / 25 / 30', labelMr: 'ADX ट्रेंड >= 20 / 25 / 30' },
  { value: 'SUPERTREND_FLIP', labelEn: 'Supertrend Flip', labelMr: 'Supertrend बदल' },
  { value: 'VOLUME_SPIKE', labelEn: 'Volume Spike (>= 1.5x)', labelMr: 'व्हॉल्यूम स्पाइक (>= 1.5x)' },
  { value: 'PRICE_CROSS', labelEn: 'Price Crossing Target Level', labelMr: 'किंमत मर्यादा ओलांडणे' },
  { value: 'PDH_PDL_BREAK', labelEn: 'Previous Day High / Low Break', labelMr: 'कालचा उच्चांक / नीचांक ब्रेक' },
  { value: 'ORB_BREAKOUT', labelEn: 'Opening Range Breakout (ORB)', labelMr: 'ओपनिंग रेंज ब्रेकआउट (ORB)' },
  { value: 'TARGET_HIT', labelEn: 'Target 1 / Target 2 Hit', labelMr: 'टार्गेट १ / २ पूर्ण' },
  { value: 'STOP_LOSS_HIT', labelEn: 'Initial Stop Loss Hit', labelMr: 'सुरुवातीचा स्टॉप लॉस हिट' },
  { value: 'TRAILING_SL_HIT', labelEn: 'Trailing Stop Loss Hit', labelMr: 'ट्रेलिंग स्टॉप लॉस हिट' },
];

export function playAlertChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // Audio playback blocked by browser autoplay policy
  }
}

export default function AlertsWatchlistView({
  mode,
  lang,
  settings,
  alertRules,
  alertHistory,
  watchlist,
  onCreateAlertRule,
  onToggleAlertRule,
  onDeleteAlertRule,
  onTestTriggerAlert,
  onToggleWatchlist,
  onInspectSymbol,
}: AlertsWatchlistViewProps) {
  const [symbol, setSymbol] = useState('RELIANCE');
  const [condition, setCondition] = useState<AlertConditionType>('VWAP_BREAKOUT');
  const [threshold, setThreshold] = useState('Above VWAP');
  const [frequency, setFrequency] = useState<'ONCE' | 'EVERY_5M' | 'EVERY_15M'>('ONCE');
  const [cooldown, setCooldown] = useState(15);
  const [browserCh, setBrowserCh] = useState(true);
  const [soundCh, setSoundCh] = useState(true);
  const [telegramCh, setTelegramCh] = useState(false);
  const [emailCh, setEmailCh] = useState(false);

  const [permState, setPermState] = useState<string>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'unsupported';
  });

  const [newWatchSymbol, setNewWatchSymbol] = useState('');

  const requestBrowserNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermState('unsupported');
      return;
    }
    const res = await Notification.requestPermission();
    setPermState(res);
  };

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateAlertRule({
      id: `ALR-${Date.now()}`,
      symbol,
      condition,
      threshold,
      frequency,
      cooldownMinutes: cooldown,
      channels: {
        browser: browserCh,
        sound: soundCh,
        telegram: telegramCh,
        email: emailCh,
      },
      enabled: true,
      createdAtIST: getISTParts().fullIST,
    });
  };

  if (mode === 'watchlist') {
    const filteredSuggestions = NSE_UNIVERSE.filter(
      (u) =>
        !watchlist.includes(u.symbol) &&
        (!newWatchSymbol.trim() ||
          u.symbol.toLowerCase().includes(newWatchSymbol.toLowerCase()) ||
          u.name.toLowerCase().includes(newWatchSymbol.toLowerCase()))
    ).slice(0, 8);

    return (
      <div className="space-y-6">
        <div className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-[var(--tm-text-strong)]">
                {t(lang, 'watchlistTitle')}
              </h2>
              <p className="text-xs text-[var(--tm-muted)]">
                {lang === 'mr'
                  ? 'तुमच्या पसंतीचे NSE शेअर्स निवडा आणि १-क्लिकने चार्ट पहा.'
                  : 'Curate your NSE watchlist for quick scanning, charting, and alerts.'}
              </p>
            </div>

            <input
              type="text"
              value={newWatchSymbol}
              onChange={(e) => setNewWatchSymbol(e.target.value)}
              placeholder={lang === 'mr' ? 'जोडण्यासाठी शेअर शोधा...' : 'Search NSE stock to add...'}
              className="rounded-md border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-1.5 text-xs text-[var(--tm-text-strong)] w-64"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {filteredSuggestions.map((u) => (
              <button
                key={u.symbol}
                type="button"
                onClick={() => onToggleWatchlist(u.symbol)}
                className="inline-flex items-center gap-1.5 rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-2.5 py-1 text-xs text-[var(--tm-text)] hover:border-blue-500 transition-colors"
              >
                <Plus className="h-3.5 w-3.5 text-blue-500" />
                {u.symbol} ({u.sector})
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {watchlist.map((sym) => {
            const meta = NSE_UNIVERSE.find((u) => u.symbol === sym);
            return (
              <div
                key={sym}
                className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-semibold text-sm text-[var(--tm-text-strong)]">{sym}</div>
                  <div className="text-xs text-[var(--tm-muted)]">
                    {meta ? `${meta.name} · ${meta.sector}` : 'Custom NSE Symbol'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onInspectSymbol(sym)}
                    className="rounded border border-blue-500/40 bg-blue-500/10 px-2.5 py-1 text-xs text-blue-600 dark:text-blue-300 hover:bg-blue-500/20"
                  >
                    Chart
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleWatchlist(sym)}
                    aria-label={`Remove ${sym}`}
                    className="p-1.5 rounded border border-[var(--tm-border)] text-[var(--tm-muted)] hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Browser Permission & Sound Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[var(--tm-text-strong)]">
            {t(lang, 'alertsTitle')}
          </h2>
          <p className="text-xs text-[var(--tm-muted)] mt-0.5">
            Quiet Hours: {settings.quietHoursEnabled ? `${settings.quietHoursStart}–${settings.quietHoursEnd} IST` : 'Disabled'} ·
            Browser Permission: <span className="font-mono text-[var(--tm-text-strong)]">{permState}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={requestBrowserNotifications}
            className="inline-flex items-center gap-1.5 rounded-md border border-blue-500/40 bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-600 dark:text-blue-300 hover:bg-blue-500/20 transition-colors"
          >
            <Bell className="h-3.5 w-3.5" />
            {lang === 'mr' ? 'ब्राउझर परवानगी द्या' : 'Enable Browser Notifications'}
          </button>
          <button
            type="button"
            onClick={playAlertChime}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--tm-border)] px-3 py-1.5 text-xs font-medium text-[var(--tm-text)] hover:border-blue-500 transition-colors"
          >
            <Volume2 className="h-3.5 w-3.5" />
            {lang === 'mr' ? 'आवाज तपासा' : 'Test Sound'}
          </button>
        </div>
      </div>

      {/* Create Alert Rule */}
      <form
        onSubmit={handleAddRule}
        className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs text-[var(--tm-muted)] mb-1">Symbol</label>
            <select
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-2.5 py-1.5 text-xs text-[var(--tm-text-strong)]"
            >
              <option value="NIFTY 50">NIFTY 50</option>
              <option value="BANKNIFTY">BANKNIFTY</option>
              {NSE_UNIVERSE.map((u) => (
                <option key={u.symbol} value={u.symbol}>
                  {u.symbol}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-[var(--tm-muted)] mb-1">Condition</label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value as AlertConditionType)}
              className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-2.5 py-1.5 text-xs text-[var(--tm-text-strong)]"
            >
              {ALERT_CONDITIONS.map((c) => (
                <option key={c.value} value={c.value}>
                  {lang === 'mr' ? c.labelMr : c.labelEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-[var(--tm-muted)] mb-1">Threshold / Rule</label>
            <input
              type="text"
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-2.5 py-1.5 text-xs text-[var(--tm-text-strong)]"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-[var(--tm-muted)] mb-1">Frequency</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as 'ONCE' | 'EVERY_5M' | 'EVERY_15M')}
              className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-2.5 py-1.5 text-xs text-[var(--tm-text-strong)]"
            >
              <option value="ONCE">Trigger Once</option>
              <option value="EVERY_5M">Every 5 mins</option>
              <option value="EVERY_15M">Every 15 mins</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-[var(--tm-muted)] mb-1">Duplicate Cooldown (min)</label>
            <input
              type="number"
              min={1}
              max={240}
              value={cooldown}
              onChange={(e) => setCooldown(Number(e.target.value))}
              className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-2.5 py-1.5 text-xs font-mono text-[var(--tm-text-strong)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--tm-text)]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={browserCh} onChange={(e) => setBrowserCh(e.target.checked)} />
              Browser Push
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={soundCh} onChange={(e) => setSoundCh(e.target.checked)} />
              Sound Chime
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={telegramCh} onChange={(e) => setTelegramCh(e.target.checked)} />
              Telegram Bot
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={emailCh} onChange={(e) => setEmailCh(e.target.checked)} />
              Email
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            {lang === 'mr' ? 'अलर्ट नियम जोडा' : 'Create Alert Rule'}
          </button>
        </div>
      </form>

      {/* Active Rules + History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4 space-y-3">
          <h3 className="font-display text-sm font-semibold text-[var(--tm-text-strong)]">
            Configured Alert Rules ({alertRules.length})
          </h3>
          {alertRules.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--tm-muted)]">
              No alert rules created yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {alertRules.map((rule) => (
                <div
                  key={rule.id}
                  className="rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-semibold text-[var(--tm-text-strong)]">
                      {rule.symbol} · {rule.condition} ({rule.threshold})
                    </div>
                    <div className="text-[11px] text-[var(--tm-muted)] mt-0.5">
                      {rule.frequency} · Cooldown {rule.cooldownMinutes}m ·{' '}
                      {[
                        rule.channels.browser && 'Browser',
                        rule.channels.sound && 'Sound',
                        rule.channels.telegram && 'Telegram',
                        rule.channels.email && 'Email',
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onTestTriggerAlert(rule)}
                      className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[11px] text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
                    >
                      <BellRing className="h-3 w-3" /> Test Fire
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleAlertRule(rule.id)}
                      className={`rounded border px-2 py-1 text-[11px] ${
                        rule.enabled
                          ? 'border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                          : 'border-[var(--tm-border)] text-[var(--tm-muted)]'
                      }`}
                    >
                      {rule.enabled ? 'Active' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteAlertRule(rule.id)}
                      aria-label="Delete alert rule"
                      className="p-1 text-[var(--tm-muted)] hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4 space-y-3">
          <h3 className="font-display text-sm font-semibold text-[var(--tm-text-strong)]">
            Alert History ({alertHistory.length})
          </h3>
          {alertHistory.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--tm-muted)]">
              No alert events fired yet. Use Test Fire or Trailing SL simulator to trigger alerts.
            </div>
          ) : (
            <div className="space-y-2 max-h-[360px] overflow-y-auto">
              {alertHistory.map((item) => (
                <div
                  key={item.id}
                  className="rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between text-[var(--tm-muted)]">
                    <span className="font-semibold text-[var(--tm-text-strong)]">
                      {item.symbol} · {item.condition}
                    </span>
                    <span className="font-mono text-[11px]">{item.triggeredAtIST}</span>
                  </div>
                  <p className="text-[var(--tm-text)]">
                    {lang === 'mr' ? item.messageMr : item.messageEn}
                  </p>
                  <div className="text-[11px] text-[var(--tm-muted)] font-mono">
                    Channels: {item.channelSummary}
                    {item.exitType ? ` · ${item.exitType}` : ''}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
