import type { LanguageCode } from './types';

export interface NavItemSpec {
  id: PageId;
  labelEn: string;
  labelMr: string;
  group: 'MARKETS' | 'EXECUTION' | 'SYSTEM';
}

export type PageId =
  | 'dashboard'
  | 'premarket'
  | 'intraday'
  | 'options'
  | 'charts'
  | 'signals'
  | 'alerts'
  | 'watchlist'
  | 'paper-trading'
  | 'portfolio'
  | 'journal'
  | 'brokers'
  | 'settings'
  | 'academy';

export const NAV_ITEMS: NavItemSpec[] = [
  { id: 'dashboard', labelEn: 'Dashboard', labelMr: 'डॅशबोर्ड', group: 'MARKETS' },
  { id: 'premarket', labelEn: 'Pre-market', labelMr: 'प्री-मार्केट', group: 'MARKETS' },
  { id: 'intraday', labelEn: 'Intraday Scanner', labelMr: 'इंट्राडे स्कॅनर', group: 'MARKETS' },
  { id: 'options', labelEn: 'Options Scanner', labelMr: 'ऑप्शन्स स्कॅनर', group: 'MARKETS' },
  { id: 'charts', labelEn: 'Charts', labelMr: 'चार्ट्स', group: 'MARKETS' },
  { id: 'signals', labelEn: 'BUY/SELL Signals', labelMr: 'खरेदी/विक्री सिग्नल', group: 'MARKETS' },
  { id: 'alerts', labelEn: 'Alerts', labelMr: 'अलर्ट्स', group: 'EXECUTION' },
  { id: 'watchlist', labelEn: 'Watchlist', labelMr: 'वॉचलिस्ट', group: 'EXECUTION' },
  { id: 'paper-trading', labelEn: 'Paper Trading', labelMr: 'पेपर ट्रेडिंग', group: 'EXECUTION' },
  { id: 'portfolio', labelEn: 'Portfolio', labelMr: 'पोर्टफोलिओ', group: 'EXECUTION' },
  { id: 'journal', labelEn: 'Trade Journal', labelMr: 'ट्रेड जर्नल', group: 'EXECUTION' },
  { id: 'brokers', labelEn: 'Broker Connections', labelMr: 'ब्रोकर जोडणी', group: 'SYSTEM' },
  { id: 'academy', labelEn: 'Marathi Academy', labelMr: 'मराठी ट्रेडिंग अकादमी', group: 'SYSTEM' },
  { id: 'settings', labelEn: 'Settings', labelMr: 'सेटिंग्ज', group: 'SYSTEM' },
];

export const COPY = {
  en: {
    appName: 'TRADEMASTER AI',
    demoBannerTitle: 'DEMO MODE ACTIVE — SIMULATED MARKET DATA',
    demoBannerBody:
      'No authorized live broker/market API key is connected. Prices, pre-market gaps, and option chains shown below are deterministic demo figures for education and paper trading only — never live exchange quotes.',
    connectBrokerBtn: 'Connect Broker / Setup API',
    preMarketTitle: 'Pre-Market Scanner (09:00–09:15 IST)',
    topGainers: 'Top 20 Pre-Market Gainers',
    topLosers: 'Top 20 Pre-Market Losers',
    sectorHeatmap: 'NSE Sector Heatmap',
    watchlistTitle: 'Quick Watchlist',
    intradayTitle: 'Intraday Multi-Indicator Scanner',
    optionsTitle: 'NIFTY & BANKNIFTY Options Scanner',
    chartsTitle: 'TradingView Chart & Technical Overlay',
    signalsTitle: 'Rule-Based BUY / SELL Signals',
    alertsTitle: 'Smart Alert Rules & Delivery',
    paperTitle: 'Paper Trading & Trailing Stop-Loss Engine',
    portfolioTitle: 'Paper Portfolio & Risk Exposure',
    journalTitle: 'Trade Journal & Rule Discipline',
    brokersTitle: 'Official Broker OAuth Adapters',
    settingsTitle: 'Preferences, Risk Limits & Provider Setup',
    academyTitle: 'Marathi Beginner Trading Academy',
    ruleScoreNote:
      'Rule Score reflects deterministic technical checklist alignment (not statistical win-rate probability).',
    sebiNote:
      'Educational & Paper Trading Assistant. Real order execution is disabled by default and requires explicit broker OAuth + manual confirmation.',
  },
  mr: {
    appName: 'TRADEMASTER AI',
    demoBannerTitle: 'डेमो मोड सुरू — नमुना (सिम्युलेटेड) बाजार डेटा',
    demoBannerBody:
      'सध्या अधिकृत लाईव्ह ब्रोकर API की जोडलेली नाही. खालील किमती, प्री-मार्केट गॅप आणि ऑप्शन चेन केवळ सराव आणि पेपर ट्रेडिंगसाठी आहेत — या लाईव्ह बाजार किमती नाहीत.',
    connectBrokerBtn: 'ब्रोकर जोडा / API सेटअप',
    preMarketTitle: 'प्री-मार्केट स्कॅनर (०९:००–०९:१५ IST)',
    topGainers: 'टॉप २० प्री-मार्केट तेजीचे शेअर्स',
    topLosers: 'टॉप २० प्री-मार्केट मंदीचे शेअर्स',
    sectorHeatmap: 'NSE सेक्टर हीटमॅप',
    watchlistTitle: 'वॉचलिस्ट',
    intradayTitle: 'इंट्राडे मल्टी-इंडिकेटर स्कॅनर',
    optionsTitle: 'NIFTY आणि BANKNIFTY ऑप्शन्स स्कॅनर',
    chartsTitle: 'TradingView चार्ट आणि तांत्रिक विश्लेषण',
    signalsTitle: 'नियमांवर आधारित BUY / SELL सिग्नल',
    alertsTitle: 'स्मार्ट अलर्ट नियम आणि सूचना',
    paperTitle: 'पेपर ट्रेडिंग आणि ट्रेलिंग स्टॉप-लॉस इंजिन',
    portfolioTitle: 'पेपर पोर्टफोलिओ आणि जोखीम नियंत्रण',
    journalTitle: 'ट्रेड जर्नल आणि नियम शिस्त',
    brokersTitle: 'अधिकृत ब्रोकर OAuth जोडणी',
    settingsTitle: 'सेटिंग्ज, जोखीम मर्यादा आणि डेटा सेटअप',
    academyTitle: 'मराठी नवशिक्या ट्रेडिंग अकादमी',
    ruleScoreNote:
      'Rule Score हा तांत्रिक नियमांच्या जुळणीवर आधारित गुण आहे (तो सांख्यिकीय नफ्याची खात्री नाही).',
    sebiNote:
      'हा शैक्षणिक व पेपर ट्रेडिंग सहाय्यक आहे. प्रत्यक्ष ऑर्डर प्लेसमेंट डिफॉल्टनुसार बंद ठेवले आहे.',
  },
} as const;

export function t(lang: LanguageCode, key: keyof typeof COPY.en): string {
  return COPY[lang][key];
}
