'use client';

import React from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { t } from '@/lib/i18n';
import type { DataQuality, LanguageCode } from '@/lib/types';

interface MarketStatusBannerProps {
  dataQuality: DataQuality;
  dataSource: string;
  lang: LanguageCode;
  onGoToBrokers: () => void;
}

export default function MarketStatusBanner({
  dataQuality,
  dataSource,
  lang,
  onGoToBrokers,
}: MarketStatusBannerProps) {
  if (dataQuality === 'REAL_TIME') {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-200">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span className="font-medium">
            {lang === 'mr' ? 'अधिकृत लाईव्ह डेटा कनेक्टेड' : 'Authorized Live Feed Connected'}
          </span>
          <span className="text-[var(--tm-muted)]">·</span>
          <span className="text-[var(--tm-text)]">{dataSource}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3">
      <div className="flex items-start gap-3 max-w-4xl">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
            {t(lang, 'demoBannerTitle')} · {dataSource}
          </p>
          <p className="text-xs text-[var(--tm-text)] leading-relaxed">
            {t(lang, 'demoBannerBody')}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onGoToBrokers}
        className="px-3.5 py-1.5 text-xs font-medium rounded-md border border-amber-500/50 bg-amber-500/15 text-amber-800 dark:text-amber-200 hover:bg-amber-500/25 transition-colors whitespace-nowrap shrink-0"
      >
        {t(lang, 'connectBrokerBtn')}
      </button>
    </div>
  );
}
