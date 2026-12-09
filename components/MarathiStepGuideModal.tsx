'use client';

import React from 'react';
import { ArrowRight, BookOpen, CheckCircle2, X } from 'lucide-react';
import type { PageId } from '@/lib/i18n';
import type { LanguageCode } from '@/lib/types';

export interface StepGuideItem {
  stepNumber: string;
  titleMr: string;
  titleEn: string;
  descMr: string;
  descEn: string;
  tipMr: string;
  tipEn: string;
  targetPage: PageId;
  actionMr: string;
  actionEn: string;
}

export const MARATHI_STEP_BY_STEP_GUIDE: StepGuideItem[] = [
  {
    stepNumber: '०१',
    titleMr: 'पायरी १: सकाळी ०९:००–०९:१५ IST प्री-मार्केट स्कॅनर पहा',
    titleEn: 'Step 1: Check Pre-Market Scanner (09:00–09:15 IST)',
    descMr:
      'डॅशबोर्डवर किंवा प्री-मार्केट टॅबवर जाऊन NIFTY 50, BANKNIFTY आणि Top 20 Pre-Market Gainers/Losers तपासा.',
    descEn:
      'Open Dashboard or Pre-market to inspect NIFTY 50, BANKNIFTY, and Top 20 Pre-Market Gainers & Losers.',
    tipMr: 'सल्ला: ज्या शेअरचा Gap % जास्त आहे आणि Relative Volume >= 1.5x आहे तोच शेअर वॉचलिस्टमध्ये ठेवा.',
    tipEn: 'Suggestion: Focus on stocks with clean Gap % and Relative Volume >= 1.5x.',
    targetPage: 'premarket',
    actionMr: 'प्री-मार्केट पहा',
    actionEn: 'Open Pre-Market',
  },
  {
    stepNumber: '०२',
    titleMr: 'पायरी २: इंट्राडे स्कॅनर आणि चार्टवर इंडिकेटर्स तपासा',
    titleEn: 'Step 2: Verify Intraday Indicators & Chart',
    descMr:
      'निवडलेल्या शेअरवर क्लिक करा. 5m किंवा 15m टाइमफ्रेमवर EMA 9/20/50, VWAP, RSI(14), ADX आणि Supertrend तपासा.',
    descEn:
      'Click any symbol to inspect EMA 9/20/50, VWAP, RSI(14), ADX, and Supertrend on 5m or 15m charts.',
    tipMr: 'सल्ला: TradingView Widget किंवा Indicator Chart वर किमतीचा ट्रेंड स्पष्ट असल्याशिवाय प्रवेश करू नका.',
    tipEn: 'Suggestion: Wait for a clear trend above/below VWAP before planning an entry.',
    targetPage: 'intraday',
    actionMr: 'इंट्राडे स्कॅनर',
    actionEn: 'Open Intraday',
  },
  {
    stepNumber: '०३',
    titleMr: 'पायरी ३: BUY/SELL सिग्नल आणि Rule Score तपासा',
    titleEn: 'Step 3: Read BUY/SELL Signals & Rule Score',
    descMr:
      'प्रत्येक सिग्नलमागील अचूक कारणे मराठी/इंग्रजीत वाचा. Rule Score हा तांत्रिक नियमांवर आधारित आहे.',
    descEn:
      'Review the exact triggered indicator reasons and Rule Score before acting.',
    tipMr: 'सल्ला: सिग्नल "WAIT" असेल किंवा ADX < 20 असेल तर साइडवेज बाजारात ट्रेड घेणे टाळा.',
    tipEn: 'Suggestion: Avoid trading when the signal says WAIT or ADX is below 20.',
    targetPage: 'signals',
    actionMr: 'सिग्नल्स पहा',
    actionEn: 'View Signals',
  },
  {
    stepNumber: '०४',
    titleMr: 'पायरी ४: NIFTY / BANKNIFTY ऑप्शन्स स्कॅनर वापरा',
    titleEn: 'Step 4: Analyze NIFTY & BANKNIFTY Option Chain',
    descMr:
      'ATM स्ट्राइक, Call/Put OI, Change in OI, PCR आणि Bid-Ask Spread पाहून CALL WATCH किंवा PUT WATCH तपासा.',
    descEn:
      'Inspect ATM strikes, OI changes, PCR, and Bid-Ask spread to evaluate CALL/PUT Watch signals.',
    tipMr: 'सल्ला: नेहमी कमी Bid-Ask spread असलेल्या लिक्विड ATM/जवळच्या स्ट्राइकमध्येच पेपर ट्रेड करा.',
    tipEn: 'Suggestion: Stick to liquid ATM/near-ATM strikes with tight bid-ask spreads.',
    targetPage: 'options',
    actionMr: 'ऑप्शन्स पहा',
    actionEn: 'Open Options',
  },
  {
    stepNumber: '०५',
    titleMr: 'पायरी ५: पेपर ट्रेडिंग व ट्रेलिंग स्टॉप-लॉस सराव करा',
    titleEn: 'Step 5: Practice Paper Trading & Trailing Stop-Loss',
    descMr:
      'भांडवलाच्या कमाल १% जोखीम, १:२ / १:३ टार्गेट आणि Trailing SL (Fixed / % / ATR) वापरून "+0.8%" बटनाने सराव करा.',
    descEn:
      'Use 1% risk sizing, 1:2 / 1:3 targets, and simulate price ticks to watch Trailing SL lock profits safely.',
    tipMr: 'सल्ला: ट्रेलिंग स्टॉप लॉस कधीही तोट्याच्या दिशेने सैल करू नका; किमान ३० दिवस पेपर ट्रेडिंग करा.',
    tipEn: 'Suggestion: Never loosen your stop-loss; practice at least 30 days in Paper Mode.',
    targetPage: 'paper-trading',
    actionMr: 'पेपर ट्रेडिंग',
    actionEn: 'Open Paper Trade',
  },
  {
    stepNumber: '०६',
    titleMr: 'पायरी ६: अलर्ट्स लावा आणि ट्रेड जर्नल लिहा',
    titleEn: 'Step 6: Set Smart Alerts & Maintain Trade Journal',
    descMr:
      'EMA Crossover, VWAP Breakout किंवा Target/SL साठी ब्राउझर/साउंड/Telegram अलर्ट सेट करा आणि जर्नलमध्ये नोंदी ठेवा.',
    descEn:
      'Configure browser/sound/Telegram alerts and log every trade lesson and rule compliance in Trade Journal.',
    tipMr: 'सल्ला: प्रत्येक आठवड्याला CSV डाउनलोड करून तुम्ही नियम किती वेळा पाळले हे तपासा.',
    tipEn: 'Suggestion: Review your rule-discipline rate weekly via Trade Journal CSV export.',
    targetPage: 'alerts',
    actionMr: 'अलर्ट्स सेट करा',
    actionEn: 'Open Alerts',
  },
  {
    stepNumber: '०७',
    titleMr: 'पायरी ७: ब्रोकर जोडणी व सुरक्षा नियम पाळा',
    titleEn: 'Step 7: Connect Official Broker OAuth Safely',
    descMr:
      'लाईव्ह डेटा हवे असल्यास Upstox सारख्या अधिकृत OAuth 2.0 ब्रोकरला जोडा. पासवर्ड किंवा OTP कधीही देऊ नका.',
    descEn:
      'Connect Upstox or supported brokers strictly via official OAuth 2.0. Never share passwords or OTPs.',
    tipMr: 'सल्ला: नवशिक्यांसाठी "Live Order Locked (Paper Mode)" सुरू ठेवणेच सर्वात सुरक्षित आहे.',
    tipEn: 'Suggestion: Keep Live Orders Locked until your paper trade journal proves consistency.',
    targetPage: 'brokers',
    actionMr: 'ब्रोकर जोडणी',
    actionEn: 'Open Brokers',
  },
];

interface MarathiStepGuideModalProps {
  open: boolean;
  lang: LanguageCode;
  onClose: () => void;
  onNavigate: (page: PageId) => void;
}

export default function MarathiStepGuideModal({
  open,
  lang,
  onClose,
  onNavigate,
}: MarathiStepGuideModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-lg border border-[var(--tm-border)] bg-[var(--tm-surface)] text-[var(--tm-text)] overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--tm-border)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-blue-500 shrink-0" />
            <div>
              <h2 className="font-display text-base font-semibold text-[var(--tm-text-strong)]">
                {lang === 'mr'
                  ? 'TRADEMASTER AI कसे वापरावे? — पायरी-पायरीने मराठी मार्गदर्शन'
                  : 'How to Use TRADEMASTER AI — Step-by-Step Guide (Marathi & English)'}
              </h2>
              <p className="text-xs text-[var(--tm-muted)]">
                {lang === 'mr'
                  ? 'नवशिक्यांसाठी दररोजच्या ट्रेडिंगची ७ सोपी पावले आणि सुरक्षित सल्ले'
                  : '7 structured daily steps for beginners with Marathi guidance'}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close guide"
            onClick={onClose}
            className="p-1.5 rounded border border-[var(--tm-border)] text-[var(--tm-muted)] hover:text-[var(--tm-text-strong)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {MARATHI_STEP_BY_STEP_GUIDE.map((item) => (
            <div
              key={item.stepNumber}
              className="rounded-lg border border-[var(--tm-border)] bg-[var(--tm-canvas)] p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-[var(--tm-text-strong)]">
                  {lang === 'mr' ? item.titleMr : item.titleEn}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate(item.targetPage);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1 rounded border border-blue-500/40 bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-500 hover:bg-blue-500/20 transition-colors whitespace-nowrap"
                >
                  <span>{lang === 'mr' ? item.actionMr : item.actionEn}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
              <p className="text-xs text-[var(--tm-text)] leading-relaxed">
                {lang === 'mr' ? item.descMr : item.descEn}
              </p>
              <div className="flex items-start gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <span>{lang === 'mr' ? item.tipMr : item.tipEn}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-[var(--tm-border)] px-5 py-3 flex items-center justify-between gap-3 bg-[var(--tm-surface-2)]">
          <span className="text-xs text-[var(--tm-muted)]">
            {lang === 'mr'
              ? 'टीप: डेमो मोडमध्ये अमर्यादित सराव करूनच प्रत्यक्ष बाजारात उतरा.'
              : 'Tip: Practice thoroughly in Demo + Paper Mode before connecting live orders.'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
          >
            {lang === 'mr' ? 'समजले, सुरू करा' : 'Got It'}
          </button>
        </div>
      </div>
    </div>
  );
}
