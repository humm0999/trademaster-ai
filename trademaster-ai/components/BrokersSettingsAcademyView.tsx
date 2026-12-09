'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  KeyRound,
  Lock,
  Moon,
  Palette,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { MARATHI_STEP_BY_STEP_GUIDE } from './MarathiStepGuideModal';
import { type PageId, t } from '@/lib/i18n';
import { THEME_PRESETS } from '@/lib/theme-utils';
import type {
  AppSettings,
  BrokerAdapterStatus,
  LanguageCode,
  TrailingMode,
} from '@/lib/types';

interface BrokersSettingsAcademyViewProps {
  mode: 'brokers' | 'settings' | 'academy';
  lang: LanguageCode;
  settings: AppSettings;
  adapters: BrokerAdapterStatus[];
  onUpdateSettings: (next: AppSettings) => void;
  onNavigate?: (page: PageId) => void;
}

const ACADEMY_LESSONS = [
  {
    id: 1,
    titleMr: '०१. प्री-मार्केट सत्र (०९:००–०९:१५ IST) कसे वाचावे?',
    titleEn: '01. Understanding NSE Pre-Open Session (09:00–09:15 IST)',
    bodyMr:
      'सकाळी ०९:०० ते ०९:०८ या वेळेत ऑर्डर गोळा केल्या जातात आणि ०९:०८ ते ०९:१२ दरम्यान Indicative Equilibrium Price (IEP) ठरतो. Gap Up किंवा Gap Down जास्त असेल आणि Relative Volume १.५x पेक्षा अधिक असेल, तरच पहिल्या १५ मिनिटांच्या रेंजकडे लक्ष द्या.',
    bodyEn:
      'Between 09:00 and 09:08 IST orders are collected, and the Indicative Equilibrium Price (IEP) is discovered before 09:15 IST. Focus on stocks with strong Gap % backed by >= 1.5x Relative Volume.',
  },
  {
    id: 2,
    titleMr: '०२. EMA 9, 20, 50 आणि 200 चा योग्य वापर',
    titleEn: '02. Reading EMA 9 / 20 / 50 / 200 Trend Alignment',
    bodyMr:
      'जेव्हा EMA 9 > EMA 20 > EMA 50 अशा क्रमाने रेषा वर असतात तेव्हा मजबूत तेजीचा ट्रेंड मानला जातो. नवशिक्यांनी कधीही पडत्या EMA विरुद्ध (Counter-trend) खरेदी करू नये.',
    bodyEn:
      'When EMA 9 > EMA 20 > EMA 50 are stacked upward, momentum favors buyers. Beginners should avoid buying against a falling EMA stack.',
  },
  {
    id: 3,
    titleMr: '०३. VWAP आणि Opening Range Breakout (ORB)',
    titleEn: '03. VWAP & Opening Range Breakout (ORB)',
    bodyMr:
      'VWAP ही संस्थात्मक खरेदीदारांची सरासरी किंमत दर्शवते. किंमत VWAP च्या वर टिकून राहिली आणि पहिल्या १५ मिनिटांचा हाय (ORB High) व्हॉल्यूमसह तुटला तर चांगली संधी मिळते.',
    bodyEn:
      'VWAP represents volume-weighted institutional average price. Holding above VWAP while breaking Opening Range High with volume spike confirms buyer conviction.',
  },
  {
    id: 4,
    titleMr: '०४. RSI, MACD, ADX आणि Supertrend एकत्र कसे वापरावेत?',
    titleEn: '04. Combining RSI, MACD, ADX & Supertrend',
    bodyMr:
      'फक्त एका इंडिकेटरवर ट्रेड घेऊ नका. ADX २० पेक्षा जास्त असेल तरच ट्रेंड मजबूत असतो. RSI ५५–७४ मध्ये असल्यास तेजी आणि Supertrend हिरवा असल्यास स्टॉप लॉसची पातळी स्पष्ट मिळते.',
    bodyEn:
      'Never trade on a single indicator. ADX >= 20 confirms trend strength (avoid choppy markets when ADX < 20), while Supertrend gives objective trailing support.',
  },
  {
    id: 5,
    titleMr: '०५. NIFTY आणि BANKNIFTY ऑप्शन चेन (ITM / ATM / OTM)',
    titleEn: '05. NIFTY & BANKNIFTY Option Chain Basics',
    bodyMr:
      'ATM (At-The-Money) स्ट्राइक म्हणजे सध्याच्या स्पॉट किमतीजवळचा स्ट्राइक. Call साइडला जास्त Open Interest (OI) म्हणजे वरचा अडथळा (Resistance), आणि Put साइडला जास्त OI म्हणजे खालचा आधार (Support).',
    bodyEn:
      'ATM strikes sit closest to spot price. Heavy Call OI acts as overhead resistance, while heavy Put OI builds support. Check Bid-Ask spread before entering.',
  },
  {
    id: 6,
    titleMr: '०६. १:२ व १:३ रिस्क-रिवॉर्ड आणि ट्रेलिंग स्टॉप लॉस',
    titleEn: '06. 1:2 / 1:3 Risk-Reward & Trailing Stop-Loss Discipline',
    bodyMr:
      'प्रत्येक ट्रेडमध्ये भांडवलाच्या फक्त १% जोखीम घ्या. उदाहरणार्थ ₹१,००,००० भांडवलावर एका ट्रेडमध्ये कमाल ₹१,००० तोटा. नफा वाढल्यावर ट्रेलिंग स्टॉप लॉस वर सरकवा, पण कधीही खाली सैल करू नका.',
    bodyEn:
      'Risk max 1% of capital per trade. Aim for 1:2 or 1:3 targets so even a 45% win rate stays profitable. Move Trailing SL only in your favorable direction.',
  },
];

export default function BrokersSettingsAcademyView({
  mode,
  lang,
  settings,
  adapters,
  onUpdateSettings,
  onNavigate,
}: BrokersSettingsAcademyViewProps) {
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [ackRisk, setAckRisk] = useState(false);
  const [confirmPhrase, setConfirmPhrase] = useState('');
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);

  if (mode === 'brokers') {
    return (
      <div className="space-y-6">
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3 max-w-3xl">
            <Lock className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                {lang === 'mr'
                  ? 'सुरक्षा धोरण: प्रत्यक्ष ऑर्डर प्लेसमेंट डिफॉल्टनुसार बंद आहे'
                  : 'Safety Policy: Live Order Execution is Disabled by Default'}
              </div>
              <p className="text-xs text-[var(--tm-text)] leading-relaxed">
                {lang === 'mr'
                  ? 'TRADEMASTER AI कधीही तुमचा ब्रोकर पासवर्ड, PIN किंवा OTP मागत नाही. सर्व जोडण्या अधिकृत OAuth 2.0 द्वारे होतात आणि टोकन्स सर्व्हरवर एनक्रिप्टेड राहतात.'
                  : 'TRADEMASTER AI NEVER asks for your broker password, PIN, or OTP. Connections use official OAuth 2.0 dialogs and server-side AES-256-GCM encrypted tokens.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setConfirmModalOpen(true)}
            className={`rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              settings.liveOrdersLocked
                ? 'border-[var(--tm-border)] bg-[var(--tm-surface)] text-[var(--tm-text-strong)] hover:border-amber-500/60'
                : 'border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
            }`}
          >
            {settings.liveOrdersLocked
              ? lang === 'mr'
                ? 'पेपर मोड सक्रिय (लाईव्ह लॉक)'
                : 'Paper Mode Active (Live Locked)'
              : lang === 'mr'
                ? 'मॅन्युअल कन्फर्मेशन सज्ज'
                : 'Explicit Confirmation Armed'}
          </button>
        </div>

        {/* Broker Adapters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {adapters.map((b) => (
            <div
              key={b.id}
              className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-display text-sm font-semibold text-[var(--tm-text-strong)]">
                    {b.priority}. {b.name}
                  </div>
                  <div className="text-[11px] text-[var(--tm-muted)]">{b.authMethod}</div>
                </div>
                <span className="text-xs font-mono text-amber-600 dark:text-amber-300">
                  {b.connectionStatus}
                </span>
              </div>

              <p className="text-xs text-[var(--tm-text)] leading-relaxed">
                {lang === 'mr' ? b.notesMr : b.notesEn}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--tm-border)] text-xs">
                <span className="text-[var(--tm-muted)]">
                  Data: {b.dataFeedSupported ? 'Supported' : 'Limited'} · Live Orders:{' '}
                  {b.liveOrderPlacementEnabled ? 'Unlocked' : 'Disabled'}
                </span>
                <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-300">
                  <KeyRound className="h-3.5 w-3.5" />
                  {b.oauthSupported ? 'Server OAuth Ready' : 'Read-Only'}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Explicit Multi-Step Confirmation Modal */}
        {confirmModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
            <div className="w-full max-w-md rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-5 space-y-4">
              <div className="flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-sm font-semibold text-[var(--tm-text-strong)]">
                    Explicit Live Order Confirmation Gate
                  </h3>
                  <p className="mt-1 text-xs text-[var(--tm-text)] leading-relaxed">
                    Paper trading is strongly recommended for beginners. Real orders also require
                    official OAuth tokens and <code className="text-amber-500">ALLOW_LIVE_ORDERS=true</code>{' '}
                    on your PHP backend server.
                  </p>
                </div>
              </div>

              <label className="flex items-start gap-2 text-xs text-[var(--tm-text)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={ackRisk}
                  onChange={(e) => setAckRisk(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  I understand live trading involves financial risk and requires explicit manual
                  confirmation per order.
                </span>
              </label>

              <div>
                <label className="block text-xs text-[var(--tm-muted)] mb-1">
                  Type <span className="font-mono text-amber-500">ENABLE LIVE</span> to arm or leave
                  blank to stay in Paper Mode:
                </label>
                <input
                  type="text"
                  value={confirmPhrase}
                  onChange={(e) => setConfirmPhrase(e.target.value)}
                  placeholder="ENABLE LIVE"
                  className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-1.5 text-xs font-mono text-[var(--tm-text-strong)]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ ...settings, liveOrdersLocked: true });
                    setConfirmModalOpen(false);
                    setAckRisk(false);
                    setConfirmPhrase('');
                  }}
                  className="rounded border border-[var(--tm-border)] px-3 py-1.5 text-xs text-[var(--tm-text)] hover:border-blue-500"
                >
                  Keep Paper Only
                </button>
                <button
                  type="button"
                  disabled={!ackRisk || confirmPhrase.trim() !== 'ENABLE LIVE'}
                  onClick={() => {
                    onUpdateSettings({ ...settings, liveOrdersLocked: false });
                    setConfirmModalOpen(false);
                  }}
                  className="rounded bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40 hover:bg-amber-500"
                >
                  Confirm Gate
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (mode === 'settings') {
    return (
      <div className="space-y-6 max-w-4xl">
        {/* Theme & Custom Background Color Card */}
        <div className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-[var(--tm-text-strong)] flex items-center gap-2">
                <Palette className="h-4 w-4 text-blue-500" />
                {lang === 'mr'
                  ? 'थीम (Light / Dark) आणि आवडीचा बॅकग्राउंड रंग'
                  : 'Appearance: Light / Dark Theme & Custom Background Color'}
              </h2>
              <p className="text-xs text-[var(--tm-muted)] mt-0.5">
                {lang === 'mr'
                  ? 'तुमच्या पसंतीनुसार कोणताही रंग निवडा — मजकूर आणि कार्ड्स आपोआप स्पष्ट दिसतील.'
                  : 'Pick Light Mode, Dark Mode, a preset palette, or any custom background hex color.'}
              </p>
            </div>

            <div className="flex items-center rounded-md border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-0.5">
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, themeMode: 'light', customBgColor: null })
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                  settings.themeMode === 'light' && !settings.customBgColor
                    ? 'bg-blue-600 text-white'
                    : 'text-[var(--tm-muted)] hover:text-[var(--tm-text-strong)]'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                {lang === 'mr' ? 'लाइट मोड' : 'Light'}
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, themeMode: 'dark', customBgColor: null })
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                  settings.themeMode === 'dark' && !settings.customBgColor
                    ? 'bg-blue-600 text-white'
                    : 'text-[var(--tm-muted)] hover:text-[var(--tm-text-strong)]'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                {lang === 'mr' ? 'डार्क मोड' : 'Dark'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {THEME_PRESETS.map((preset) => {
              const active = settings.customBgColor === preset.hex;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      themeMode: preset.mode,
                      customBgColor: preset.hex,
                    })
                  }
                  className={`flex items-center gap-2.5 rounded-md border p-2.5 text-left transition-colors ${
                    active
                      ? 'border-blue-500 ring-1 ring-blue-500/40'
                      : 'border-[var(--tm-border)] hover:border-blue-500/60'
                  }`}
                >
                  <span
                    className="h-5 w-5 rounded border border-slate-500/40 shrink-0"
                    style={{ backgroundColor: preset.hex }}
                  />
                  <span className="text-xs font-medium text-[var(--tm-text-strong)] truncate">
                    {lang === 'mr' ? preset.nameMr : preset.nameEn}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <label className="inline-flex items-center gap-2 rounded-md border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--tm-text-strong)] cursor-pointer">
              <span>{lang === 'mr' ? 'कोणताही रंग निवडा:' : 'Pick Any Custom Color:'}</span>
              <input
                type="color"
                aria-label="Choose custom background color"
                value={
                  settings.customBgColor ??
                  (settings.themeMode === 'light' ? '#F4F6FA' : '#0B0F17')
                }
                onChange={(e) =>
                  onUpdateSettings({ ...settings, customBgColor: e.target.value })
                }
                className="h-6 w-8 cursor-pointer bg-transparent border-0 p-0"
              />
              <span className="font-mono text-[11px] text-[var(--tm-muted)]">
                {settings.customBgColor ?? (settings.themeMode === 'light' ? '#F4F6FA' : '#0B0F17')}
              </span>
            </label>

            {settings.customBgColor && (
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, customBgColor: null })}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--tm-border)] px-3 py-1.5 text-xs text-[var(--tm-text)] hover:border-blue-500"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {lang === 'mr' ? 'डिफॉल्ट करा' : 'Reset Default'}
              </button>
            )}
          </div>
        </div>

        {/* Risk & Trading Settings */}
        <div className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-5 space-y-5">
          <h2 className="font-display text-base font-semibold text-[var(--tm-text-strong)]">
            {t(lang, 'settingsTitle')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[var(--tm-muted)] mb-1">Language / भाषा</label>
              <select
                value={settings.language}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, language: e.target.value as LanguageCode })
                }
                className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-2 text-xs text-[var(--tm-text-strong)]"
              >
                <option value="en">English</option>
                <option value="mr">मराठी (Marathi)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-[var(--tm-muted)] mb-1">Paper Capital (₹ INR)</label>
              <input
                type="number"
                min={10000}
                step={5000}
                value={settings.capitalInr}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, capitalInr: Number(e.target.value) })
                }
                className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-2 text-xs font-mono text-[var(--tm-text-strong)]"
              />
            </div>

            <div>
              <label className="block text-xs text-[var(--tm-muted)] mb-1">Risk Per Trade (%)</label>
              <input
                type="number"
                min={0.25}
                max={5}
                step={0.25}
                value={settings.riskPerTradePercent}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    riskPerTradePercent: Number(e.target.value),
                  })
                }
                className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-2 text-xs font-mono text-[var(--tm-text-strong)]"
              />
            </div>

            <div>
              <label className="block text-xs text-[var(--tm-muted)] mb-1">Daily Max Loss Limit (₹)</label>
              <input
                type="number"
                min={500}
                step={500}
                value={settings.dailyMaxLossInr}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, dailyMaxLossInr: Number(e.target.value) })
                }
                className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-2 text-xs font-mono text-[var(--tm-text-strong)]"
              />
            </div>

            <div>
              <label className="block text-xs text-[var(--tm-muted)] mb-1">Default Trailing Mode</label>
              <select
                value={settings.defaultTrailingMode}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    defaultTrailingMode: e.target.value as TrailingMode,
                  })
                }
                className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-2 text-xs text-[var(--tm-text-strong)]"
              >
                <option value="FIXED_POINTS">Fixed Points</option>
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="ATR">ATR-Based</option>
                <option value="NONE">None</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-[var(--tm-muted)] mb-1">Default Trailing Value</label>
              <input
                type="number"
                step="0.5"
                value={settings.defaultTrailingValue}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    defaultTrailingValue: Number(e.target.value),
                  })
                }
                className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-2 text-xs font-mono text-[var(--tm-text-strong)]"
              />
            </div>

            <div>
              <label className="block text-xs text-[var(--tm-muted)] mb-1">
                Quiet Hours Start (IST)
              </label>
              <input
                type="time"
                value={settings.quietHoursStart}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, quietHoursStart: e.target.value })
                }
                className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-2 text-xs font-mono text-[var(--tm-text-strong)]"
              />
            </div>

            <div>
              <label className="block text-xs text-[var(--tm-muted)] mb-1">Quiet Hours End (IST)</label>
              <input
                type="time"
                value={settings.quietHoursEnd}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, quietHoursEnd: e.target.value })
                }
                className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-2 text-xs font-mono text-[var(--tm-text-strong)]"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[var(--tm-text)] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.quietHoursEnabled}
              onChange={(e) =>
                onUpdateSettings({ ...settings, quietHoursEnabled: e.target.checked })
              }
            />
            {lang === 'mr'
              ? 'शांत वेळेदरम्यान (Quiet Hours) बाह्य अलर्ट्स थांबवा'
              : 'Suppress external notifications during IST Quiet Hours'}
          </label>
        </div>

        <div className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-5 space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--tm-text-strong)]">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            Live Market Data Provider Setup Instructions
          </div>
          <p className="text-xs text-[var(--tm-text)] leading-relaxed">
            To switch from Demo Mode to authorized live NSE/BSE market data, set{' '}
            <code className="text-blue-600 dark:text-blue-300">MARKET_DATA_PROVIDER=UPSTOX</code> along with{' '}
            <code className="text-blue-600 dark:text-blue-300">UPSTOX_CLIENT_ID</code> and{' '}
            <code className="text-blue-600 dark:text-blue-300">UPSTOX_CLIENT_SECRET</code> in your server{' '}
            <code className="text-blue-600 dark:text-blue-300">.env</code> file (never in browser code).
          </p>
        </div>
      </div>
    );
  }

  // Marathi Beginner Academy + Step-by-Step Guide
  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-5">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-blue-500" />
          <h2 className="font-display text-base font-semibold text-[var(--tm-text-strong)]">
            {t(lang, 'academyTitle')}
          </h2>
        </div>
        <p className="mt-1.5 text-xs text-[var(--tm-text)] leading-relaxed">
          {lang === 'mr'
            ? 'नवशिक्या भारतीय ट्रेडर्ससाठी सोप्या मराठीत संपूर्ण मार्गदर्शन — अ‍ॅप कसे वापरावे याच्या पायरी-पायरीने सूचना आणि रिस्क मॅनेजमेंटसह.'
            : 'Structured step-by-step usage instructions and beginner trading curriculum in Marathi & English.'}
        </p>
      </div>

      {/* Step-by-Step How to Use Instructions (Marathi Suggestions) */}
      <section className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-5 space-y-4">
        <h3 className="font-display text-sm font-semibold text-[var(--tm-text-strong)]">
          {lang === 'mr'
            ? 'अ‍ॅप कसे वापरावे? — पायरी-पायरीने मराठी मार्गदर्शन व सल्ले'
            : 'Step-by-Step Instructions & Beginner Suggestions (Marathi / English)'}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {MARATHI_STEP_BY_STEP_GUIDE.map((step) => (
            <div
              key={step.stepNumber}
              className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-4 flex flex-col justify-between gap-2.5"
            >
              <div className="space-y-1.5">
                <div className="font-display text-xs font-semibold text-[var(--tm-text-strong)]">
                  {lang === 'mr' ? step.titleMr : step.titleEn}
                </div>
                <p className="text-xs text-[var(--tm-text)] leading-relaxed">
                  {lang === 'mr' ? step.descMr : step.descEn}
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-400">
                  {lang === 'mr' ? step.tipMr : step.tipEn}
                </p>
              </div>
              {onNavigate && (
                <div>
                  <button
                    type="button"
                    onClick={() => onNavigate(step.targetPage)}
                    className="inline-flex items-center gap-1 rounded border border-blue-500/40 bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-300 hover:bg-blue-500/20"
                  >
                    <span>{lang === 'mr' ? step.actionMr : step.actionEn}</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ACADEMY_LESSONS.map((lesson) => (
          <article
            key={lesson.id}
            className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4 space-y-2"
          >
            <h3 className="font-display text-sm font-semibold text-[var(--tm-text-strong)]">
              {lang === 'mr' ? lesson.titleMr : lesson.titleEn}
            </h3>
            <p className="text-xs text-[var(--tm-text)] leading-relaxed">
              {lang === 'mr' ? lesson.bodyMr : lesson.bodyEn}
            </p>
          </article>
        ))}
      </div>

      {/* Interactive Risk Check Quiz */}
      <section className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-5 space-y-3">
        <h3 className="font-display text-sm font-semibold text-[var(--tm-text-strong)]">
          {lang === 'mr'
            ? 'नवशिक्या चाचणी: ट्रेलिंग स्टॉप लॉस नियम'
            : 'Quick Check: Trailing Stop-Loss Rule'}
        </h3>
        <p className="text-xs text-[var(--tm-text)]">
          {lang === 'mr'
            ? 'जर तुम्ही ₹५०० वर BUY ट्रेड घेतला, किंमत ₹५२५ पर्यंत गेली आणि तुमचा ट्रेलिंग SL ₹५१५ वर आला, तर किंमत ₹५१८ ला आल्यावर ट्रेलिंग SL कुठे असावा?'
            : 'If you entered a BUY trade at ₹500, price rallied to ₹525 moving Trailing SL to ₹515, and price pulls back to ₹518, where should Trailing SL stay?'}
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            { idx: 0, text: lang === 'mr' ? '₹५१० वर खाली घ्यावा' : 'Move down to ₹510' },
            {
              idx: 1,
              text:
                lang === 'mr'
                  ? '₹५१५ वरच कायम ठेवावा (कधीही सैल करू नये)'
                  : 'Stay locked at ₹515 (never loosen)',
            },
            { idx: 2, text: lang === 'mr' ? 'स्टॉप लॉस काढून टाकावा' : 'Remove Stop-Loss' },
          ].map((opt) => (
            <button
              key={opt.idx}
              type="button"
              onClick={() => setQuizAnswer(opt.idx)}
              className={`rounded border px-3 py-1.5 text-xs transition-colors ${
                quizAnswer === opt.idx
                  ? opt.idx === 1
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200'
                    : 'border-red-500/60 bg-red-500/15 text-red-700 dark:text-red-200'
                  : 'border-[var(--tm-border)] bg-[var(--tm-canvas)] text-[var(--tm-text)] hover:border-blue-500'
              }`}
            >
              {opt.text}
            </button>
          ))}
        </div>
        {quizAnswer !== null && (
          <div className="flex items-center gap-2 text-xs">
            <CheckCircle2
              className={`h-4 w-4 ${quizAnswer === 1 ? 'text-emerald-500' : 'text-amber-500'}`}
            />
            <span className="text-[var(--tm-text-strong)]">
              {quizAnswer === 1
                ? lang === 'mr'
                  ? 'बरोबर! ट्रेलिंग स्टॉप लॉस नेहमी फायद्याचे संरक्षण करतो आणि कधीही मागे येत नाही.'
                  : 'Correct! Trailing Stop-Loss strictly locks profit in the favorable direction and never loosens.'
                : lang === 'mr'
                  ? 'चूक — स्टॉप लॉस कधीही सैल किंवा रद्द करू नये. ₹५१५ वरच कायम ठेवा.'
                  : 'Not quite — never loosen or remove a stop-loss. Keep it locked at ₹515.'}
            </span>
          </div>
        )}
      </section>
    </div>
  );
}

function SettingsDeployHealthPanel({ lang }: { lang: LanguageCode }) {
  const [healthResult, setHealthResult] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const runHealthCheck = async () => {
    setChecking(true);
    try {
      const res = await fetch('/api/health');
      const json = await res.json();
      setHealthResult(
        `${json.status?.toUpperCase() ?? 'OK'} · ${json.dataQuality} · ${json.dataProvider} · ${json.istTime}`
      );
    } catch {
      setHealthResult('Health endpoint unreachable');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--tm-text-strong)]">
          <ShieldCheck className="h-4 w-4 text-emerald-500" />
          <span>
            {lang === 'mr'
              ? 'लाईव्ह मार्केट डेटा व GitHub → Netlify डिप्लॉयमेंट मार्गदर्शक'
              : 'Live Market Data Anytime & GitHub → Netlify Deployment Guide'}
          </span>
        </div>

        <button
          type="button"
          onClick={runHealthCheck}
          disabled={checking}
          className="rounded-md border border-blue-500/40 bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-600 dark:text-blue-300 hover:bg-blue-500/20 disabled:opacity-50"
        >
          {checking ? 'Checking...' : lang === 'mr' ? 'सर्व्हर हेल्थ तपासा (/api/health)' : 'Test /api/health'}
        </button>
      </div>

      {healthResult && (
        <div className="rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] px-3 py-2 font-mono text-xs text-emerald-600 dark:text-emerald-300">
          {healthResult}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
        <div className="rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-3.5 space-y-1.5">
          <div className="font-semibold text-[var(--tm-text-strong)]">
            {lang === 'mr'
              ? '१. लाईव्ह मार्केट डेटा कधीही कसा सुरू करावा?'
              : '1. Enable Live Market Data (Upstox Official API v2)'}
          </div>
          <ol className="list-decimal list-inside space-y-1 text-[var(--tm-text)]">
            <li>
              {lang === 'mr'
                ? 'Upstox Developer Console (account.upstox.com/developer/apps) मधून अ‍ॅप तयार करा.'
                : 'Create an app in Upstox Developer Console to get Client ID & Client Secret.'}
            </li>
            <li>
              {lang === 'mr'
                ? 'Netlify / Server Environment Variables मध्ये MARKET_DATA_PROVIDER=UPSTOX आणि UPSTOX_ACCESS_TOKEN ठेवा.'
                : 'Set MARKET_DATA_PROVIDER=UPSTOX and UPSTOX_ACCESS_TOKEN in Netlify / PHP server env vars.'}
            </li>
            <li>
              {lang === 'mr'
                ? '०९:००–१५:३० IST दरम्यान लाईव्ह टिक मिळतील; बाजार बंद असताना शेवटच्या बंद किमती (DELAYED/Last Close) दिसतील.'
                : 'During 09:00–15:30 IST live quotes stream; after-hours shows official last-close quotes.'}
            </li>
          </ol>
        </div>

        <div className="rounded border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-3.5 space-y-1.5">
          <div className="font-semibold text-[var(--tm-text-strong)]">
            {lang === 'mr'
              ? '२. GitHub वरून Netlify वर मोफत डिप्लॉय करा'
              : '2. Deploy via GitHub → Netlify Step-by-Step'}
          </div>
          <ol className="list-decimal list-inside space-y-1 text-[var(--tm-text)]">
            <li>
              {lang === 'mr'
                ? 'संपूर्ण कोड GitHub रेपॉझिटरीमध्ये push करा (git push -u origin main).'
                : 'Push this repository to GitHub (git add . && git commit && git push).'}
            </li>
            <li>
              {lang === 'mr'
                ? 'Netlify वर "Import from GitHub" निवडा — netlify.toml आपोआप build (npm run build) आणि .next सेट करते.'
                : 'In Netlify, click "Add new site → Import from GitHub". netlify.toml configures Next.js + /api/*.'}
            </li>
            <li>
              {lang === 'mr'
                ? 'ऐच्छिक: cPanel PHP + MySQL जोडण्यासाठी NEXT_PUBLIC_API_BASE_URL सेट करा.'
                : 'Optional: set NEXT_PUBLIC_API_BASE_URL to connect your cPanel PHP 8.2+ & MySQL backend.'}
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
