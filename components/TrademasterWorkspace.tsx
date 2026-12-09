'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  CandlestickChart,
  Clock,
  FileText,
  Globe,
  HelpCircle,
  Layers,
  LayoutDashboard,
  Link2,
  ListChecks,
  Menu,
  Moon,
  Palette,
  RotateCcw,
  Settings as SettingsIcon,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import AlertsWatchlistView, { playAlertChime } from './AlertsWatchlistView';
import BrokersSettingsAcademyView from './BrokersSettingsAcademyView';
import DashboardPreMarketView from './DashboardPreMarketView';
import IntradaySignalsView from './IntradaySignalsView';
import MarathiStepGuideModal from './MarathiStepGuideModal';
import MarketStatusBanner from './MarketStatusBanner';
import OptionsScannerView from './OptionsScannerView';
import PaperTradingRiskView from './PaperTradingRiskView';
import { getIndianMarketSession, getISTParts } from '@/lib/indian-market';
import { NAV_ITEMS, type PageId, t } from '@/lib/i18n';
import { computeThemeTokens, THEME_PRESETS } from '@/lib/theme-utils';
import type {
  AlertHistoryItem,
  AlertRule,
  AppSettings,
  BrokerAdapterStatus,
  Candle,
  DataQuality,
  IndexSnapshot,
  OptionChainRow,
  OptionWatchSignal,
  PaperPosition,
  PreMarketStock,
  SectorHeatmapItem,
  SignalAnalysis,
  Timeframe,
  TradeJournalEntry,
} from '@/lib/types';

const API_BASE =
  (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_BASE_URL) || '';

const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  themeMode: 'dark',
  customBgColor: null,
  capitalInr: 100000,
  riskPerTradePercent: 1,
  dailyMaxLossInr: 3000,
  defaultTrailingMode: 'FIXED_POINTS',
  defaultTrailingValue: 8,
  quietHoursEnabled: true,
  quietHoursStart: '22:00',
  quietHoursEnd: '08:30',
  telegramChatId: '',
  alertEmail: '',
  liveOrdersLocked: true,
};

const DEFAULT_WATCHLIST = ['RELIANCE', 'TCS', 'HDFCBANK', 'ICICIBANK', 'INFY', 'SBIN'];

function getNavIcon(id: PageId) {
  switch (id) {
    case 'dashboard':
      return LayoutDashboard;
    case 'premarket':
      return Clock;
    case 'intraday':
      return Activity;
    case 'options':
      return Layers;
    case 'charts':
      return CandlestickChart;
    case 'signals':
      return Sparkles;
    case 'alerts':
      return Bell;
    case 'watchlist':
      return ListChecks;
    case 'paper-trading':
      return BarChart3;
    case 'portfolio':
      return Briefcase;
    case 'journal':
      return FileText;
    case 'brokers':
      return Link2;
    case 'academy':
      return BookOpen;
    case 'settings':
      return SettingsIcon;
  }
}

export default function TrademasterWorkspace() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [bgPickerOpen, setBgPickerOpen] = useState(false);
  const bgPickerRef = useRef<HTMLDivElement | null>(null);

  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [watchlist, setWatchlist] = useState<string[]>(DEFAULT_WATCHLIST);
  const [alertRules, setAlertRules] = useState<AlertRule[]>([]);
  const [alertHistory, setAlertHistory] = useState<AlertHistoryItem[]>([]);
  const [paperPositions, setPaperPositions] = useState<PaperPosition[]>([]);
  const [journal, setJournal] = useState<TradeJournalEntry[]>([]);

  // Live IST clock tick
  const [istSession, setIstSession] = useState(() => getIndianMarketSession());
  useEffect(() => {
    const id = setInterval(() => setIstSession(getIndianMarketSession()), 1000);
    return () => clearInterval(id);
  }, []);

  // Close background color popover on outside click
  useEffect(() => {
    if (!bgPickerOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (bgPickerRef.current && !bgPickerRef.current.contains(e.target as Node)) {
        setBgPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [bgPickerOpen]);

  // Apply Light/Dark mode + Custom Background Color tokens to <html>
  const activeTokens = useMemo(
    () => computeThemeTokens(settings.themeMode, settings.customBgColor),
    [settings.themeMode, settings.customBgColor]
  );

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', !activeTokens.isLight);
    root.style.colorScheme = activeTokens.isLight ? 'light' : 'dark';
    root.style.setProperty('--tm-canvas', activeTokens.canvas);
    root.style.setProperty('--tm-surface', activeTokens.surface);
    root.style.setProperty('--tm-surface-2', activeTokens.surface2);
    root.style.setProperty('--tm-sidebar', activeTokens.sidebar);
    root.style.setProperty('--tm-border', activeTokens.border);
    root.style.setProperty('--tm-text', activeTokens.text);
    root.style.setProperty('--tm-text-strong', activeTokens.textStrong);
    root.style.setProperty('--tm-muted', activeTokens.muted);
    root.style.setProperty('--tm-hover', activeTokens.hoverBg);
  }, [activeTokens]);

  // Hydrate persistent state from localStorage safely after mount
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const savedSettings = localStorage.getItem('tm_settings_v1');
        if (savedSettings) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) });
        const savedWatch = localStorage.getItem('tm_watchlist_v1');
        if (savedWatch) setWatchlist(JSON.parse(savedWatch));
        const savedAlerts = localStorage.getItem('tm_alerts_v1');
        if (savedAlerts) setAlertRules(JSON.parse(savedAlerts));
        const savedHist = localStorage.getItem('tm_alert_hist_v1');
        if (savedHist) setAlertHistory(JSON.parse(savedHist));
        const savedPos = localStorage.getItem('tm_paper_pos_v1');
        if (savedPos) setPaperPositions(JSON.parse(savedPos));
        const savedJournal = localStorage.getItem('tm_journal_v1');
        if (savedJournal) setJournal(JSON.parse(savedJournal));
      } catch {
        // Ignore storage parse failure
      }
    });
  }, []);

  const updateSettings = (next: AppSettings) => {
    setSettings(next);
    try {
      localStorage.setItem('tm_settings_v1', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  // Market data states
  const [indices, setIndices] = useState<IndexSnapshot[]>([]);
  const [gainers, setGainers] = useState<PreMarketStock[]>([]);
  const [losers, setLosers] = useState<PreMarketStock[]>([]);
  const [heatmap, setHeatmap] = useState<SectorHeatmapItem[]>([]);
  const [sessionNoteEn, setSessionNoteEn] = useState('');
  const [sessionNoteMr, setSessionNoteMr] = useState('');
  const [dataQuality, setDataQuality] = useState<DataQuality>('DEMO');
  const [dataSource, setDataSource] = useState('Demo Market Feed (No Live API Key)');

  // Intraday / Charts / Signals states
  const [selectedSymbol, setSelectedSymbol] = useState('RELIANCE');
  const [timeframe, setTimeframe] = useState<Timeframe>('5m');
  const [candles, setCandles] = useState<Candle[]>([]);
  const [activeAnalysis, setActiveAnalysis] = useState<SignalAnalysis | null>(null);
  const [scannerResults, setScannerResults] = useState<SignalAnalysis[]>([]);
  const [intradayLoading, setIntradayLoading] = useState(false);

  // Options states
  const [optUnderlying, setOptUnderlying] = useState<'NIFTY' | 'BANKNIFTY'>('NIFTY');
  const [optExpiry, setOptExpiry] = useState('10/12/2026');
  const [optData, setOptData] = useState<{
    spotPrice: number;
    atmStrike: number;
    pcr: number;
    maxPainStrike: number;
    rows: OptionChainRow[];
    watchSignals: OptionWatchSignal[];
    greeksAvailable: boolean;
    dataQuality: DataQuality;
    dataSource: string;
  }>({
    spotPrice: 24485.4,
    atmStrike: 24500,
    pcr: 1.08,
    maxPainStrike: 24500,
    rows: [],
    watchSignals: [],
    greeksAvailable: false,
    dataQuality: 'DEMO',
    dataSource: 'Demo Market Feed',
  });

  // Brokers state
  const [adapters, setAdapters] = useState<BrokerAdapterStatus[]>([]);

  // Paper Trade prefill
  const [prefillTrade, setPrefillTrade] = useState({
    symbol: 'RELIANCE',
    price: 1294.5,
    side: 'BUY' as 'BUY' | 'SELL',
    stopLoss: 1280,
  });

  // Toast banner for user actions
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((prev) => (prev === msg ? null : prev)), 4000);
  }, []);

  // Load overview & brokers on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [ovRes, brRes] = await Promise.all([
          fetch(`${API_BASE}/api/market/overview`),
          fetch(`${API_BASE}/api/brokers/status`),
        ]);
        if (ovRes.ok && active) {
          const ov = await ovRes.json();
          setIndices(ov.indices ?? []);
          setGainers(ov.preMarket?.gainers ?? []);
          setLosers(ov.preMarket?.losers ?? []);
          setHeatmap(ov.heatmap ?? []);
          setSessionNoteEn(ov.preMarket?.sessionNoteEn ?? '');
          setSessionNoteMr(ov.preMarket?.sessionNoteMr ?? '');
          setDataQuality(ov.dataQuality ?? 'DEMO');
          setDataSource(ov.dataSource ?? 'Demo Market Feed');
        }
        if (brRes.ok && active) {
          const br = await brRes.json();
          setAdapters(br.adapters ?? []);
        }
      } catch {
        // handled cleanly
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const loadIntradayData = useCallback(async (sym: string, tf: Timeframe) => {
    setIntradayLoading(true);
    try {
      const [symRes, scanRes] = await Promise.all([
        fetch(
          `${API_BASE}/api/market/intraday?symbol=${encodeURIComponent(sym)}&timeframe=${encodeURIComponent(tf)}`
        ),
        fetch(`${API_BASE}/api/market/intraday?scan=all&timeframe=${encodeURIComponent(tf)}`),
      ]);
      if (symRes.ok) {
        const d = await symRes.json();
        setCandles(d.candles ?? []);
        setActiveAnalysis(d.analysis ?? null);
      }
      if (scanRes.ok) {
        const s = await scanRes.json();
        setScannerResults(s.scans ?? []);
      }
    } finally {
      setIntradayLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [symRes, scanRes] = await Promise.all([
          fetch(
            `${API_BASE}/api/market/intraday?symbol=${encodeURIComponent(selectedSymbol)}&timeframe=${encodeURIComponent(timeframe)}`
          ),
          fetch(`${API_BASE}/api/market/intraday?scan=all&timeframe=${encodeURIComponent(timeframe)}`),
        ]);
        if (symRes.ok && active) {
          const d = await symRes.json();
          setCandles(d.candles ?? []);
          setActiveAnalysis(d.analysis ?? null);
        }
        if (scanRes.ok && active) {
          const s = await scanRes.json();
          setScannerResults(s.scans ?? []);
        }
      } catch {
        // ignore
      }
    })();
    return () => {
      active = false;
    };
  }, [selectedSymbol, timeframe]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(
          `${API_BASE}/api/market/options?underlying=${optUnderlying}&expiry=${encodeURIComponent(optExpiry)}`
        );
        if (res.ok && active) {
          const data = await res.json();
          setOptData(data);
        }
      } catch {
        // ignore
      }
    })();
    return () => {
      active = false;
    };
  }, [optUnderlying, optExpiry]);

  const handleInspectSymbol = (sym: string) => {
    setSelectedSymbol(sym);
    setActivePage('intraday');
  };

  const handleSendToPaperTrade = (
    sym: string,
    price: number,
    side: 'BUY' | 'SELL',
    sl?: number
  ) => {
    const computedSl =
      sl ??
      (side === 'SELL'
        ? Math.round(price * 1.01 * 100) / 100
        : Math.round(price * 0.99 * 100) / 100);
    setPrefillTrade({ symbol: sym, price, side, stopLoss: computedSl });
    setActivePage('paper-trading');
  };

  const handleToggleWatchlist = (sym: string) => {
    setWatchlist((prev) => {
      const next = prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym];
      try {
        localStorage.setItem('tm_watchlist_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleTriggerAlert = async (rule: AlertRule, customMsg?: string) => {
    const nowIST = getISTParts().fullIST;
    const msgEn = customMsg ?? `${rule.symbol} triggered ${rule.condition} (${rule.threshold})`;
    const msgMr = `${rule.symbol}: ${rule.condition} नियम पूर्ण (${rule.threshold})`;

    if (rule.channels.sound) {
      playAlertChime();
    }
    if (
      rule.channels.browser &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      new Notification(`TRADEMASTER AI · ${rule.symbol}`, { body: msgEn });
    }

    try {
      await fetch(`${API_BASE}/api/alerts/dispatch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol: rule.symbol,
          message: msgEn,
          quietHoursEnabled: settings.quietHoursEnabled,
          quietHoursStart: settings.quietHoursStart,
          quietHoursEnd: settings.quietHoursEnd,
          telegramChatId: settings.telegramChatId,
        }),
      });
    } catch {
      // ignore network fallback
    }

    const histEntry: AlertHistoryItem = {
      id: `AH-${Date.now()}`,
      ruleId: rule.id,
      symbol: rule.symbol,
      condition: rule.condition,
      messageEn: msgEn,
      messageMr: msgMr,
      price: prefillTrade.price,
      triggeredAtIST: nowIST,
      channelSummary: [
        rule.channels.browser && 'Browser',
        rule.channels.sound && 'Sound',
        rule.channels.telegram && 'Telegram',
        rule.channels.email && 'Email',
      ]
        .filter(Boolean)
        .join(' · '),
    };

    setAlertHistory((prev) => {
      const next = [histEntry, ...prev].slice(0, 80);
      try {
        localStorage.setItem('tm_alert_hist_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    showToast(`Alert fired: ${msgEn}`);
  };

  const activeNavSpec = useMemo(
    () => NAV_ITEMS.find((n) => n.id === activePage) ?? NAV_ITEMS[0],
    [activePage]
  );

  const lang = settings.language;

  return (
    <div className="min-h-screen bg-[var(--tm-canvas)] text-[var(--tm-text)] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-[var(--tm-border)] bg-[var(--tm-sidebar)] shrink-0">
        <div className="h-14 px-5 flex items-center justify-between border-b border-[var(--tm-border)]">
          <span className="font-display text-sm font-bold tracking-tight text-[var(--tm-text-strong)] whitespace-nowrap">
            TRADEMASTER AI
          </span>
          <span className="text-[11px] font-mono text-amber-600 dark:text-amber-300">
            {dataQuality}
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Primary Sidebar">
          {(['MARKETS', 'EXECUTION', 'SYSTEM'] as const).map((grp) => (
            <div key={grp} className="space-y-1">
              <div className="px-2.5 pb-1 text-[11px] font-medium text-[var(--tm-muted)]">
                {grp === 'MARKETS'
                  ? lang === 'mr'
                    ? 'बाजार व विश्लेषण'
                    : 'Markets & Scanners'
                  : grp === 'EXECUTION'
                    ? lang === 'mr'
                      ? 'पेपर ट्रेडिंग व अलर्ट्स'
                      : 'Paper & Alerts'
                    : lang === 'mr'
                      ? 'सिस्टीम व शिक्षण'
                      : 'Brokers & Academy'}
              </div>
              {NAV_ITEMS.filter((i) => i.group === grp).map((item) => {
                const Icon = getNavIcon(item.id);
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActivePage(item.id)}
                    className={`w-full flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-blue-600/15 text-blue-600 dark:text-blue-300 border border-blue-500/35'
                        : 'text-[var(--tm-text)] hover:bg-[var(--tm-hover)] hover:text-[var(--tm-text-strong)] border border-transparent'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {lang === 'mr' ? item.labelMr : item.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="border-t border-[var(--tm-border)] p-3 text-[11px] text-[var(--tm-muted)] space-y-1.5">
          <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            <span>{settings.liveOrdersLocked ? 'Paper Only Mode' : 'Confirmation Armed'}</span>
          </div>
          <p className="leading-snug">{t(lang, 'sebiNote')}</p>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-72 bg-[var(--tm-sidebar)] border-r border-[var(--tm-border)] flex flex-col h-full">
            <div className="h-14 px-4 flex items-center justify-between border-b border-[var(--tm-border)]">
              <span className="font-display text-sm font-bold text-[var(--tm-text-strong)]">
                TRADEMASTER AI
              </span>
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileNavOpen(false)}
                className="p-2 text-[var(--tm-muted)] hover:text-[var(--tm-text-strong)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = getNavIcon(item.id);
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActivePage(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 rounded-md px-3 py-2.5 text-xs font-medium ${
                      isActive
                        ? 'bg-blue-600/20 text-blue-600 dark:text-blue-300'
                        : 'text-[var(--tm-text)] hover:bg-[var(--tm-hover)]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{lang === 'mr' ? item.labelMr : item.labelEn}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Workspace Header */}
        <header className="h-14 border-b border-[var(--tm-border)] bg-[var(--tm-sidebar)]/95 backdrop-blur px-4 lg:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-md border border-[var(--tm-border)] text-[var(--tm-text)]"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="font-display text-sm font-semibold text-[var(--tm-text-strong)] truncate">
              {lang === 'mr' ? activeNavSpec.labelMr : activeNavSpec.labelEn}
            </h1>
            <span className="hidden xl:inline text-xs text-[var(--tm-muted)] whitespace-nowrap">
              · {lang === 'mr' ? istSession.labelMr : istSession.labelEn}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden md:inline font-mono text-xs text-[var(--tm-muted)] tabular-nums whitespace-nowrap mr-1">
              {istSession.ist.fullIST}
            </span>

            {/* Step-by-Step Marathi Guide Button */}
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors whitespace-nowrap shrink-0"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>{lang === 'mr' ? 'मराठी मार्गदर्शक' : 'मराठी Guide'}</span>
            </button>

            {/* Light / Dark Mode Toggle Button */}
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  ...settings,
                  themeMode: activeTokens.isLight ? 'dark' : 'light',
                  customBgColor: null,
                })
              }
              title={activeTokens.isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--tm-border)] bg-[var(--tm-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--tm-text-strong)] hover:border-blue-500 transition-colors whitespace-nowrap shrink-0"
            >
              {activeTokens.isLight ? (
                <>
                  <Moon className="h-3.5 w-3.5 text-indigo-500" />
                  <span className="hidden sm:inline">{lang === 'mr' ? 'डार्क' : 'Dark'}</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span className="hidden sm:inline">{lang === 'mr' ? 'लाइट' : 'Light'}</span>
                </>
              )}
            </button>

            {/* Any Color Background Picker Button */}
            <div className="relative" ref={bgPickerRef}>
              <button
                type="button"
                onClick={() => setBgPickerOpen((v) => !v)}
                title="Choose any background color"
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--tm-border)] bg-[var(--tm-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--tm-text-strong)] hover:border-blue-500 transition-colors whitespace-nowrap shrink-0"
              >
                <Palette className="h-3.5 w-3.5 text-blue-500" />
                <span className="hidden sm:inline">
                  {lang === 'mr' ? 'बॅकग्राउंड रंग' : 'BG Color'}
                </span>
              </button>

              {bgPickerOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-3.5 shadow-xl z-50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-semibold text-[var(--tm-text-strong)]">
                      {lang === 'mr' ? 'बॅकग्राउंड रंग निवडा' : 'Choose Background Color'}
                    </span>
                    {settings.customBgColor && (
                      <button
                        type="button"
                        onClick={() => updateSettings({ ...settings, customBgColor: null })}
                        className="inline-flex items-center gap-1 text-[11px] text-blue-500 hover:underline"
                      >
                        <RotateCcw className="h-3 w-3" /> Reset
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {THEME_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          updateSettings({
                            ...settings,
                            themeMode: preset.mode,
                            customBgColor: preset.hex,
                          });
                        }}
                        className={`flex items-center gap-2 rounded border px-2 py-1.5 text-left text-[11px] transition-colors ${
                          settings.customBgColor === preset.hex
                            ? 'border-blue-500 bg-blue-500/10 text-[var(--tm-text-strong)]'
                            : 'border-[var(--tm-border)] text-[var(--tm-text)] hover:border-blue-500/60'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded border border-slate-500/40 shrink-0"
                          style={{ backgroundColor: preset.hex }}
                        />
                        <span className="truncate">
                          {lang === 'mr' ? preset.nameMr : preset.nameEn}
                        </span>
                      </button>
                    ))}
                  </div>

                  <label className="flex items-center justify-between gap-2 rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-2.5 py-2 text-xs cursor-pointer">
                    <span className="text-[var(--tm-text)]">
                      {lang === 'mr' ? 'कोणताही रंग निवडा:' : 'Any Custom Color:'}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-[var(--tm-muted)]">
                        {activeTokens.canvas}
                      </span>
                      <input
                        type="color"
                        aria-label="Pick any custom background color"
                        value={activeTokens.canvas}
                        onChange={(e) =>
                          updateSettings({
                            ...settings,
                            customBgColor: e.target.value,
                          })
                        }
                        className="h-6 w-7 cursor-pointer bg-transparent border-0 p-0"
                      />
                    </div>
                  </label>
                </div>
              )}
            </div>

            {/* Language Switcher */}
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  ...settings,
                  language: lang === 'en' ? 'mr' : 'en',
                })
              }
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--tm-border)] bg-[var(--tm-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--tm-text-strong)] hover:border-blue-500 transition-colors whitespace-nowrap shrink-0"
            >
              <Globe className="h-3.5 w-3.5 text-blue-500" />
              {lang === 'en' ? 'मराठी' : 'English'}
            </button>
          </div>
        </header>

        {/* Viewport Container */}
        <main className="flex-1 p-4 lg:p-6 pb-20 lg:pb-8 max-w-[1440px] w-full mx-auto space-y-5">
          {toastMsg && (
            <div className="rounded-md border border-blue-500/40 bg-blue-500/15 px-4 py-2.5 text-xs text-blue-700 dark:text-blue-200 flex items-center justify-between">
              <span>{toastMsg}</span>
              <button
                type="button"
                onClick={() => setToastMsg(null)}
                className="text-[var(--tm-muted)] hover:text-[var(--tm-text-strong)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <MarketStatusBanner
            dataQuality={dataQuality}
            dataSource={dataSource}
            lang={lang}
            onGoToBrokers={() => setActivePage('brokers')}
          />

          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {(activePage === 'dashboard' || activePage === 'premarket') && (
              <DashboardPreMarketView
                mode={activePage}
                lang={lang}
                indices={indices}
                gainers={gainers}
                losers={losers}
                heatmap={heatmap}
                watchlist={watchlist}
                sessionNoteEn={sessionNoteEn}
                sessionNoteMr={sessionNoteMr}
                dataQuality={dataQuality}
                onInspectSymbol={handleInspectSymbol}
                onSendToPaperTrade={handleSendToPaperTrade}
                onToggleWatchlist={handleToggleWatchlist}
              />
            )}

            {(activePage === 'intraday' ||
              activePage === 'signals' ||
              activePage === 'charts') && (
              <IntradaySignalsView
                mode={activePage}
                lang={lang}
                themeMode={activeTokens.isLight ? 'light' : 'dark'}
                selectedSymbol={selectedSymbol}
                timeframe={timeframe}
                candles={candles}
                activeAnalysis={activeAnalysis}
                scannerResults={scannerResults}
                loading={intradayLoading}
                onSelectSymbol={setSelectedSymbol}
                onChangeTimeframe={setTimeframe}
                onRefresh={() => loadIntradayData(selectedSymbol, timeframe)}
                onSendToPaperTrade={handleSendToPaperTrade}
                onQuickCreateAlert={(sym, price) => {
                  const rule: AlertRule = {
                    id: `ALR-${Date.now()}`,
                    symbol: sym,
                    condition: 'PRICE_CROSS',
                    threshold: `₹${price.toFixed(2)}`,
                    frequency: 'ONCE',
                    cooldownMinutes: 15,
                    channels: { browser: true, sound: true, telegram: false, email: false },
                    enabled: true,
                    createdAtIST: getISTParts().fullIST,
                  };
                  setAlertRules((prev) => {
                    const next = [rule, ...prev];
                    try {
                      localStorage.setItem('tm_alerts_v1', JSON.stringify(next));
                    } catch {
                      // ignore
                    }
                    return next;
                  });
                  showToast(`Created alert for ${sym} at ₹${price.toFixed(2)}`);
                }}
              />
            )}

            {activePage === 'options' && (
              <OptionsScannerView
                lang={lang}
                underlying={optUnderlying}
                expiry={optExpiry}
                spotPrice={optData.spotPrice}
                atmStrike={optData.atmStrike}
                pcr={optData.pcr}
                maxPainStrike={optData.maxPainStrike}
                rows={optData.rows}
                watchSignals={optData.watchSignals}
                greeksAvailable={optData.greeksAvailable}
                dataQuality={optData.dataQuality}
                dataSource={optData.dataSource}
                loading={false}
                onChangeUnderlying={setOptUnderlying}
                onChangeExpiry={setOptExpiry}
                onSendToPaperTrade={handleSendToPaperTrade}
              />
            )}

            {(activePage === 'paper-trading' ||
              activePage === 'portfolio' ||
              activePage === 'journal') && (
              <PaperTradingRiskView
                key={`${prefillTrade.symbol}-${prefillTrade.price}-${prefillTrade.side}`}
                mode={activePage}
                lang={lang}
                settings={settings}
                prefillSymbol={prefillTrade.symbol}
                prefillPrice={prefillTrade.price}
                prefillSide={prefillTrade.side}
                prefillStopLoss={prefillTrade.stopLoss}
                positions={paperPositions}
                journal={journal}
                onOpenPosition={(pos) => {
                  setPaperPositions((prev) => {
                    const next = [pos, ...prev];
                    try {
                      localStorage.setItem('tm_paper_pos_v1', JSON.stringify(next));
                    } catch {
                      // ignore
                    }
                    return next;
                  });
                  showToast(`Paper ${pos.side} opened: ${pos.symbol} x ${pos.quantity}`);
                }}
                onUpdatePosition={(updated, exitLog) => {
                  setPaperPositions((prev) => {
                    const next = prev.map((p) => (p.id === updated.id ? updated : p));
                    try {
                      localStorage.setItem('tm_paper_pos_v1', JSON.stringify(next));
                    } catch {
                      // ignore
                    }
                    return next;
                  });
                  if (exitLog) {
                    showToast(`${updated.symbol}: ${exitLog}`);
                  }
                }}
                onClosePositionManually={(posId) => {
                  setPaperPositions((prev) => {
                    const next = prev.map((p) => {
                      if (p.id !== posId || p.status === 'CLOSED') return p;
                      const pnl =
                        (p.side === 'BUY'
                          ? p.currentPrice - p.entryPrice
                          : p.entryPrice - p.currentPrice) * p.quantity;
                      return {
                        ...p,
                        status: 'CLOSED' as const,
                        exitPrice: p.currentPrice,
                        realizedPnl: Math.round(pnl * 100) / 100,
                        exitReason: 'Manual Paper Exit',
                        exitExecutionType: 'ALERT_TRIGGERED_EXIT' as const,
                        closedAtIST: getISTParts().fullIST,
                      };
                    });
                    try {
                      localStorage.setItem('tm_paper_pos_v1', JSON.stringify(next));
                    } catch {
                      // ignore
                    }
                    return next;
                  });
                }}
                onAddJournalEntry={(entry) => {
                  setJournal((prev) => {
                    const next = [entry, ...prev];
                    try {
                      localStorage.setItem('tm_journal_v1', JSON.stringify(next));
                    } catch {
                      // ignore
                    }
                    return next;
                  });
                  showToast(`Trade journal saved for ${entry.symbol}`);
                }}
              />
            )}

            {(activePage === 'alerts' || activePage === 'watchlist') && (
              <AlertsWatchlistView
                mode={activePage}
                lang={lang}
                settings={settings}
                alertRules={alertRules}
                alertHistory={alertHistory}
                watchlist={watchlist}
                onCreateAlertRule={(rule) => {
                  setAlertRules((prev) => {
                    const next = [rule, ...prev];
                    try {
                      localStorage.setItem('tm_alerts_v1', JSON.stringify(next));
                    } catch {
                      // ignore
                    }
                    return next;
                  });
                  showToast(`Alert rule saved for ${rule.symbol}`);
                }}
                onToggleAlertRule={(id) => {
                  setAlertRules((prev) => {
                    const next = prev.map((r) =>
                      r.id === id ? { ...r, enabled: !r.enabled } : r
                    );
                    try {
                      localStorage.setItem('tm_alerts_v1', JSON.stringify(next));
                    } catch {
                      // ignore
                    }
                    return next;
                  });
                }}
                onDeleteAlertRule={(id) => {
                  setAlertRules((prev) => {
                    const next = prev.filter((r) => r.id !== id);
                    try {
                      localStorage.setItem('tm_alerts_v1', JSON.stringify(next));
                    } catch {
                      // ignore
                    }
                    return next;
                  });
                }}
                onTestTriggerAlert={(rule) => handleTriggerAlert(rule)}
                onToggleWatchlist={handleToggleWatchlist}
                onInspectSymbol={handleInspectSymbol}
              />
            )}

            {(activePage === 'brokers' ||
              activePage === 'settings' ||
              activePage === 'academy') && (
              <BrokersSettingsAcademyView
                mode={activePage}
                lang={lang}
                settings={settings}
                adapters={adapters}
                onUpdateSettings={updateSettings}
                onNavigate={setActivePage}
              />
            )}
          </motion.div>
        </main>

        {/* Mobile Bottom Quick Bar */}
        <nav
          aria-label="Mobile Quick Navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--tm-border)] bg-[var(--tm-sidebar)]/95 backdrop-blur grid grid-cols-5 h-14"
        >
          {(
            [
              { id: 'dashboard', label: lang === 'mr' ? 'प्री-ओपन' : 'Home', Icon: LayoutDashboard },
              { id: 'intraday', label: lang === 'mr' ? 'स्कॅनर' : 'Intraday', Icon: Activity },
              { id: 'options', label: lang === 'mr' ? 'ऑप्शन्स' : 'Options', Icon: Layers },
              { id: 'paper-trading', label: lang === 'mr' ? 'पेपर' : 'Paper', Icon: BarChart3 },
              { id: 'academy', label: lang === 'mr' ? 'मराठी' : 'Academy', Icon: BookOpen },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = activePage === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActivePage(id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] ${
                  active ? 'text-blue-500 font-semibold' : 'text-[var(--tm-muted)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Step-by-Step Marathi Guide Modal */}
      <MarathiStepGuideModal
        open={guideOpen}
        lang={lang}
        onClose={() => setGuideOpen(false)}
        onNavigate={setActivePage}
      />
    </div>
  );
}
