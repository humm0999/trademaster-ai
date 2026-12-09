import { getIndianMarketSession, getISTParts } from './indian-market';
import type {
  Candle,
  DataQuality,
  IndexSnapshot,
  OptionChainRow,
  OptionWatchSignal,
  PreMarketStock,
  SectorHeatmapItem,
  Timeframe,
} from './types';

export interface StockUniverseItem {
  symbol: string;
  tvSymbol: string;
  name: string;
  sector: string;
  sectorMr: string;
  basePrice: number;
  avgVol10D: number;
}

export const NSE_UNIVERSE: StockUniverseItem[] = [
  { symbol: 'RELIANCE', tvSymbol: 'NSE:RELIANCE', name: 'Reliance Industries Ltd', sector: 'Energy', sectorMr: 'ऊर्जा', basePrice: 1294.5, avgVol10D: 9400000 },
  { symbol: 'TCS', tvSymbol: 'NSE:TCS', name: 'Tata Consultancy Services', sector: 'IT', sectorMr: 'आयटी', basePrice: 4182.0, avgVol10D: 2150000 },
  { symbol: 'HDFCBANK', tvSymbol: 'NSE:HDFCBANK', name: 'HDFC Bank Ltd', sector: 'Banking', sectorMr: 'बँकिंग', basePrice: 1742.8, avgVol10D: 14200000 },
  { symbol: 'ICICIBANK', tvSymbol: 'NSE:ICICIBANK', name: 'ICICI Bank Ltd', sector: 'Banking', sectorMr: 'बँकिंग', basePrice: 1298.4, avgVol10D: 11800000 },
  { symbol: 'INFY', tvSymbol: 'NSE:INFY', name: 'Infosys Ltd', sector: 'IT', sectorMr: 'आयटी', basePrice: 1894.6, avgVol10D: 6300000 },
  { symbol: 'SBIN', tvSymbol: 'NSE:SBIN', name: 'State Bank of India', sector: 'Banking', sectorMr: 'बँकिंग', basePrice: 836.2, avgVol10D: 15600000 },
  { symbol: 'BHARTIARTL', tvSymbol: 'NSE:BHARTIARTL', name: 'Bharti Airtel Ltd', sector: 'Telecom', sectorMr: 'टेलिकॉम', basePrice: 1648.0, avgVol10D: 5400000 },
  { symbol: 'LT', tvSymbol: 'NSE:LT', name: 'Larsen & Toubro Ltd', sector: 'Infra', sectorMr: 'पायाभूत सुविधा', basePrice: 3684.5, avgVol10D: 2400000 },
  { symbol: 'ITC', tvSymbol: 'NSE:ITC', name: 'ITC Ltd', sector: 'FMCG', sectorMr: 'एफएमसीजी', basePrice: 482.3, avgVol10D: 12900000 },
  { symbol: 'AXISBANK', tvSymbol: 'NSE:AXISBANK', name: 'Axis Bank Ltd', sector: 'Banking', sectorMr: 'बँकिंग', basePrice: 1176.4, avgVol10D: 7900000 },
  { symbol: 'KOTAKBANK', tvSymbol: 'NSE:KOTAKBANK', name: 'Kotak Mahindra Bank', sector: 'Banking', sectorMr: 'बँकिंग', basePrice: 1784.2, avgVol10D: 4800000 },
  { symbol: 'TATAMOTORS', tvSymbol: 'NSE:TATAMOTORS', name: 'Tata Motors Ltd', sector: 'Auto', sectorMr: 'ऑटो', basePrice: 794.6, avgVol10D: 11200000 },
  { symbol: 'MARUTI', tvSymbol: 'NSE:MARUTI', name: 'Maruti Suzuki India', sector: 'Auto', sectorMr: 'ऑटो', basePrice: 11240.0, avgVol10D: 540000 },
  { symbol: 'M&M', tvSymbol: 'NSE:M_M', name: 'Mahindra & Mahindra', sector: 'Auto', sectorMr: 'ऑटो', basePrice: 2986.4, avgVol10D: 2700000 },
  { symbol: 'SUNPHARMA', tvSymbol: 'NSE:SUNPHARMA', name: 'Sun Pharmaceutical Ind', sector: 'Pharma', sectorMr: 'फार्मा', basePrice: 1812.5, avgVol10D: 2300000 },
  { symbol: 'CIPLA', tvSymbol: 'NSE:CIPLA', name: 'Cipla Ltd', sector: 'Pharma', sectorMr: 'फार्मा', basePrice: 1492.0, avgVol10D: 1950000 },
  { symbol: 'DRREDDY', tvSymbol: 'NSE:DRREDDY', name: 'Dr. Reddys Laboratories', sector: 'Pharma', sectorMr: 'फार्मा', basePrice: 1264.8, avgVol10D: 1450000 },
  { symbol: 'TATASTEEL', tvSymbol: 'NSE:TATASTEEL', name: 'Tata Steel Ltd', sector: 'Metals', sectorMr: 'धातू', basePrice: 148.9, avgVol10D: 28500000 },
  { symbol: 'JSWSTEEL', tvSymbol: 'NSE:JSWSTEEL', name: 'JSW Steel Ltd', sector: 'Metals', sectorMr: 'धातू', basePrice: 964.2, avgVol10D: 2600000 },
  { symbol: 'HINDALCO', tvSymbol: 'NSE:HINDALCO', name: 'Hindalco Industries', sector: 'Metals', sectorMr: 'धातू', basePrice: 652.4, avgVol10D: 4900000 },
  { symbol: 'WIPRO', tvSymbol: 'NSE:WIPRO', name: 'Wipro Ltd', sector: 'IT', sectorMr: 'आयटी', basePrice: 298.4, avgVol10D: 8200000 },
  { symbol: 'HCLTECH', tvSymbol: 'NSE:HCLTECH', name: 'HCL Technologies Ltd', sector: 'IT', sectorMr: 'आयटी', basePrice: 1864.5, avgVol10D: 2900000 },
  { symbol: 'TECHM', tvSymbol: 'NSE:TECHM', name: 'Tech Mahindra Ltd', sector: 'IT', sectorMr: 'आयटी', basePrice: 1692.1, avgVol10D: 2100000 },
  { symbol: 'BAJFINANCE', tvSymbol: 'NSE:BAJFINANCE', name: 'Bajaj Finance Ltd', sector: 'Finance', sectorMr: 'वित्त', basePrice: 6940.0, avgVol10D: 1350000 },
  { symbol: 'BAJAJFINSV', tvSymbol: 'NSE:BAJAJFINSV', name: 'Bajaj Finserv Ltd', sector: 'Finance', sectorMr: 'वित्त', basePrice: 1684.5, avgVol10D: 1900000 },
  { symbol: 'TITAN', tvSymbol: 'NSE:TITAN', name: 'Titan Company Ltd', sector: 'Consumer', sectorMr: 'ग्राहकोपयोगी', basePrice: 3348.2, avgVol10D: 1450000 },
  { symbol: 'ASIANPAINT', tvSymbol: 'NSE:ASIANPAINT', name: 'Asian Paints Ltd', sector: 'Consumer', sectorMr: 'ग्राहकोपयोगी', basePrice: 2486.0, avgVol10D: 1850000 },
  { symbol: 'HINDUNILVR', tvSymbol: 'NSE:HINDUNILVR', name: 'Hindustan Unilever', sector: 'FMCG', sectorMr: 'एफएमसीजी', basePrice: 2418.4, avgVol10D: 2050000 },
  { symbol: 'NESTLEIND', tvSymbol: 'NSE:NESTLEIND', name: 'Nestle India Ltd', sector: 'FMCG', sectorMr: 'एफएमसीजी', basePrice: 2264.0, avgVol10D: 890000 },
  { symbol: 'NTPC', tvSymbol: 'NSE:NTPC', name: 'NTPC Ltd', sector: 'Energy', sectorMr: 'ऊर्जा', basePrice: 368.4, avgVol10D: 13400000 },
  { symbol: 'POWERGRID', tvSymbol: 'NSE:POWERGRID', name: 'Power Grid Corp', sector: 'Energy', sectorMr: 'ऊर्जा', basePrice: 318.2, avgVol10D: 11200000 },
  { symbol: 'ONGC', tvSymbol: 'NSE:ONGC', name: 'Oil & Natural Gas Corp', sector: 'Energy', sectorMr: 'ऊर्जा', basePrice: 258.6, avgVol10D: 14800000 },
  { symbol: 'COALINDIA', tvSymbol: 'NSE:COALINDIA', name: 'Coal India Ltd', sector: 'Energy', sectorMr: 'ऊर्जा', basePrice: 416.8, avgVol10D: 8700000 },
  { symbol: 'ADANIPORTS', tvSymbol: 'NSE:ADANIPORTS', name: 'Adani Ports & SEZ', sector: 'Infra', sectorMr: 'पायाभूत सुविधा', basePrice: 1246.5, avgVol10D: 3900000 },
  { symbol: 'ADANIENT', tvSymbol: 'NSE:ADANIENT', name: 'Adani Enterprises', sector: 'Infra', sectorMr: 'पायाभूत सुविधा', basePrice: 2514.0, avgVol10D: 2600000 },
  { symbol: 'ULTRACEMCO', tvSymbol: 'NSE:ULTRACEMCO', name: 'UltraTech Cement', sector: 'Infra', sectorMr: 'पायाभूत सुविधा', basePrice: 11420.0, avgVol10D: 390000 },
  { symbol: 'GRASIM', tvSymbol: 'NSE:GRASIM', name: 'Grasim Industries', sector: 'Infra', sectorMr: 'पायाभूत सुविधा', basePrice: 2614.5, avgVol10D: 860000 },
  { symbol: 'INDUSINDBK', tvSymbol: 'NSE:INDUSINDBK', name: 'IndusInd Bank Ltd', sector: 'Banking', sectorMr: 'बँकिंग', basePrice: 996.2, avgVol10D: 6400000 },
  { symbol: 'HEROMOTOCO', tvSymbol: 'NSE:HEROMOTOCO', name: 'Hero MotoCorp Ltd', sector: 'Auto', sectorMr: 'ऑटो', basePrice: 4540.0, avgVol10D: 740000 },
  { symbol: 'EICHERMOT', tvSymbol: 'NSE:EICHERMOT', name: 'Eicher Motors Ltd', sector: 'Auto', sectorMr: 'ऑटो', basePrice: 4862.0, avgVol10D: 620000 },
  { symbol: 'TRENT', tvSymbol: 'NSE:TRENT', name: 'Trent Ltd', sector: 'Consumer', sectorMr: 'ग्राहकोपयोगी', basePrice: 6684.0, avgVol10D: 1120000 },
  { symbol: 'BEL', tvSymbol: 'NSE:BEL', name: 'Bharat Electronics', sector: 'Infra', sectorMr: 'पायाभूत सुविधा', basePrice: 304.8, avgVol10D: 18500000 },
];

export interface IMarketDataProvider {
  providerName: string;
  dataQuality: DataQuality;
  getIndices(): Promise<IndexSnapshot[]>;
  getPreMarketMovers(): Promise<{
    gainers: PreMarketStock[];
    losers: PreMarketStock[];
    sessionNoteEn: string;
    sessionNoteMr: string;
    dataQuality: DataQuality;
  }>;
  getSectorHeatmap(): Promise<SectorHeatmapItem[]>;
  getCandles(symbol: string, timeframe: Timeframe, count?: number): Promise<{
    candles: Candle[];
    dataQuality: DataQuality;
    dataSource: string;
    freshnessNote: string;
  }>;
  getOptionChain(underlying: 'NIFTY' | 'BANKNIFTY', expiry: string): Promise<{
    spotPrice: number;
    atmStrike: number;
    pcr: number;
    maxPainStrike: number;
    rows: OptionChainRow[];
    watchSignals: OptionWatchSignal[];
    greeksAvailable: boolean;
    dataQuality: DataQuality;
    dataSource: string;
  }>;
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export class DemoMarketDataProvider implements IMarketDataProvider {
  providerName = 'Demo Market Feed (No Live API Key)';
  dataQuality: DataQuality = 'DEMO';

  async getIndices(): Promise<IndexSnapshot[]> {
    const ist = getISTParts().fullIST;
    const specs: Array<{
      symbol: IndexSnapshot['symbol'];
      tvSymbol: string;
      prevClose: number;
      driftPct: number;
    }> = [
      { symbol: 'NIFTY 50', tvSymbol: 'NSE:NIFTY', prevClose: 24368.4, driftPct: 0.48 },
      { symbol: 'BANKNIFTY', tvSymbol: 'NSE:BANKNIFTY', prevClose: 52184.7, driftPct: 0.72 },
      { symbol: 'SENSEX', tvSymbol: 'BSE:SENSEX', prevClose: 80142.2, driftPct: 0.41 },
    ];

    return specs.map((s) => {
      const change = Math.round(s.prevClose * (s.driftPct / 100) * 100) / 100;
      const ltp = Math.round((s.prevClose + change) * 100) / 100;
      return {
        symbol: s.symbol,
        tvSymbol: s.tvSymbol,
        ltp,
        prevClose: s.prevClose,
        change,
        changePercent: s.driftPct,
        open: Math.round((s.prevClose + change * 0.45) * 100) / 100,
        high: Math.round((ltp + Math.abs(change) * 0.4) * 100) / 100,
        low: Math.round((s.prevClose - Math.abs(change) * 0.25) * 100) / 100,
        dataQuality: 'DEMO',
        dataSource: this.providerName,
        updatedAtIST: ist,
      };
    });
  }

  async getPreMarketMovers(): Promise<{
    gainers: PreMarketStock[];
    losers: PreMarketStock[];
    sessionNoteEn: string;
    sessionNoteMr: string;
    dataQuality: DataQuality;
  }> {
    const session = getIndianMarketSession();
    const all: PreMarketStock[] = NSE_UNIVERSE.map((item, idx) => {
      const rand = seededRandom(hashString(item.symbol) + 915);
      // First 21 positive gaps, next 21 negative gaps for deterministic Top 20 Gainers/Losers
      const isGainer = idx % 2 === 0;
      const mag = 0.35 + rand() * 3.15;
      const gapPct = Math.round((isGainer ? mag : -mag) * 100) / 100;
      const gapPts = Math.round(item.basePrice * (gapPct / 100) * 100) / 100;
      const iep = Math.round((item.basePrice + gapPts) * 100) / 100;
      const relVol = Math.round((0.8 + rand() * 2.6) * 100) / 100;
      const preVol = Math.round((item.avgVol10D * 0.04) * relVol);
      const spread = Math.max(0.5, iep * 0.004);

      return {
        symbol: item.symbol,
        name: item.name,
        sector: item.sector,
        prevClose: item.basePrice,
        indicativeEquilibriumPrice: iep,
        gapPercent: gapPct,
        gapPoints: gapPts,
        preOpenVolume: preVol,
        avgVolume10D: item.avgVol10D,
        relativeVolume: relVol,
        openingRangeHigh: Math.round((iep + spread) * 100) / 100,
        openingRangeLow: Math.round((iep - spread) * 100) / 100,
        direction: gapPct >= 0 ? 'GAINER' : 'LOSER',
        dataQuality: 'DEMO',
        dataSource: this.providerName,
        freshnessLabel: session.isPreMarketWindow
          ? 'Demo Pre-Open Snapshot'
          : `Demo Pre-Open Reference (${session.labelEn})`,
      };
    });

    const gainers = all
      .filter((x) => x.gapPercent >= 0)
      .sort((a, b) => b.gapPercent - a.gapPercent)
      .slice(0, 20);

    const losers = all
      .filter((x) => x.gapPercent < 0)
      .sort((a, b) => a.gapPercent - b.gapPercent)
      .slice(0, 20);

    return {
      gainers,
      losers,
      sessionNoteEn: session.isPreMarketWindow
        ? 'NSE Pre-Open window active (09:00–09:15 IST). Showing Demo pre-open dataset until live broker API key is connected.'
        : `Exchange state: ${session.labelEn}. Live pre-open equilibrium feed unavailable outside live broker session — showing clearly labeled Demo pre-open dataset.`,
      sessionNoteMr: session.isPreMarketWindow
        ? 'NSE प्री-ओपन सत्र सुरू आहे (०९:००–०९:१५ IST). लाईव्ह ब्रोकर API की जोडलेली नसल्याने डेमो डेटा दाखवला आहे.'
        : `बाजार स्थिती: ${session.labelMr}. लाईव्ह प्री-ओपन डेटा उपलब्ध नसल्याने स्पष्टपणे लेबल केलेला डेमो डेटा दाखवला आहे.`,
      dataQuality: 'DEMO',
    };
  }

  async getSectorHeatmap(): Promise<SectorHeatmapItem[]> {
    const sectors = new Map<
      string,
      { sectorMr: string; changes: number[]; topSymbol: string; topAbs: number }
    >();

    NSE_UNIVERSE.forEach((item, idx) => {
      const rand = seededRandom(hashString(item.symbol) + 915);
      const mag = 0.35 + rand() * 3.15;
      const pct = idx % 2 === 0 ? mag : -mag;
      const existing = sectors.get(item.sector) ?? {
        sectorMr: item.sectorMr,
        changes: [],
        topSymbol: item.symbol,
        topAbs: 0,
      };
      existing.changes.push(pct);
      if (Math.abs(pct) > existing.topAbs) {
        existing.topAbs = Math.abs(pct);
        existing.topSymbol = item.symbol;
      }
      sectors.set(item.sector, existing);
    });

    return Array.from(sectors.entries()).map(([sector, data]) => {
      const avg = data.changes.reduce((a, b) => a + b, 0) / data.changes.length;
      return {
        sector,
        sectorMr: data.sectorMr,
        changePercent: Math.round(avg * 100) / 100,
        advances: data.changes.filter((c) => c >= 0).length,
        declines: data.changes.filter((c) => c < 0).length,
        topMover: data.topSymbol,
        dataQuality: 'DEMO',
      };
    });
  }

  async getCandles(
    symbol: string,
    timeframe: Timeframe,
    count = 90
  ): Promise<{
    candles: Candle[];
    dataQuality: DataQuality;
    dataSource: string;
    freshnessNote: string;
  }> {
    const cleanSym = symbol.replace('NSE:', '').replace('BSE:', '').toUpperCase();
    const meta = NSE_UNIVERSE.find((u) => u.symbol === cleanSym);
    const basePrice =
      cleanSym === 'NIFTY' || cleanSym === 'NIFTY 50'
        ? 24420
        : cleanSym === 'BANKNIFTY'
          ? 52460
          : cleanSym === 'SENSEX'
            ? 80390
            : meta?.basePrice ?? 1500;

    const rand = seededRandom(hashString(`${cleanSym}_${timeframe}`));
    const tfMinutes =
      timeframe === '1m'
        ? 1
        : timeframe === '5m'
          ? 5
          : timeframe === '15m'
            ? 15
            : timeframe === '1h'
              ? 60
              : 1440;

    const trendBias = (hashString(cleanSym) % 5) - 2; // -2 to +2 regime
    const candles: Candle[] = [];
    let price = basePrice * (1 - trendBias * 0.008);
    const now = Date.now();

    for (let i = count - 1; i >= 0; i--) {
      const ts = new Date(now - i * tfMinutes * 60 * 1000).toISOString();
      const volScale = timeframe === '1D' ? 0.012 : timeframe === '1h' ? 0.006 : 0.0028;
      const drift = trendBias * 0.00045;
      const shock = (rand() - 0.49) * volScale;
      const open = price;
      const close = Math.max(1, open * (1 + drift + shock));
      const wickUp = Math.abs(rand() * open * volScale * 0.7);
      const wickDown = Math.abs(rand() * open * volScale * 0.7);
      const high = Math.max(open, close) + wickUp;
      const low = Math.max(1, Math.min(open, close) - wickDown);
      const baseBarVol = (meta?.avgVol10D ?? 4000000) / (timeframe === '1D' ? 1 : 48);
      const spike = i < 3 && Math.abs(trendBias) >= 1 ? 1.65 : 0.7 + rand() * 0.85;

      candles.push({
        timestamp: ts,
        open: Math.round(open * 100) / 100,
        high: Math.round(high * 100) / 100,
        low: Math.round(low * 100) / 100,
        close: Math.round(close * 100) / 100,
        volume: Math.round(baseBarVol * spike),
      });
      price = close;
    }

    return {
      candles,
      dataQuality: 'DEMO',
      dataSource: this.providerName,
      freshnessNote: `Simulated ${timeframe} OHLCV bars (Demo Mode — connect authorized broker API for live ticks)`,
    };
  }

  async getOptionChain(underlying: 'NIFTY' | 'BANKNIFTY', expiry: string): Promise<{
    spotPrice: number;
    atmStrike: number;
    pcr: number;
    maxPainStrike: number;
    rows: OptionChainRow[];
    watchSignals: OptionWatchSignal[];
    greeksAvailable: boolean;
    dataQuality: DataQuality;
    dataSource: string;
  }> {
    const spotPrice = underlying === 'NIFTY' ? 24485.4 : 52560.75;
    const step = underlying === 'NIFTY' ? 50 : 100;
    const atmStrike = Math.round(spotPrice / step) * step;
    const rand = seededRandom(hashString(`${underlying}_${expiry}`));

    const rows: OptionChainRow[] = [];
    let totalCeOi = 0;
    let totalPeOi = 0;

    for (let offset = -6; offset <= 6; offset++) {
      const strike = atmStrike + offset * step;
      const dist = spotPrice - strike;

      const ceIntrinsic = Math.max(0, dist);
      const peIntrinsic = Math.max(0, -dist);
      const timeValue = Math.max(12, (underlying === 'NIFTY' ? 145 : 340) * Math.exp(-Math.abs(offset) * 0.28));

      const ceLtp = Math.round((ceIntrinsic + timeValue * (0.95 + rand() * 0.1)) * 100) / 100;
      const peLtp = Math.round((peIntrinsic + timeValue * (0.95 + rand() * 0.1)) * 100) / 100;

      const ceOi = Math.round((1800000 + (offset >= 0 ? 1400000 : 400000) * Math.exp(-Math.abs(offset) * 0.2)) * (0.8 + rand() * 0.4));
      const peOi = Math.round((1950000 + (offset <= 0 ? 1500000 : 450000) * Math.exp(-Math.abs(offset) * 0.2)) * (0.8 + rand() * 0.4));

      totalCeOi += ceOi;
      totalPeOi += peOi;

      const ceSpread = Math.round((0.15 + rand() * 0.45) * 100) / 100;
      const peSpread = Math.round((0.15 + rand() * 0.45) * 100) / 100;

      rows.push({
        strike,
        isAtm: strike === atmStrike,
        ce: {
          strike,
          moneyness: strike < atmStrike ? 'ITM' : strike === atmStrike ? 'ATM' : 'OTM',
          ltp: ceLtp,
          changePercent: Math.round(((rand() - 0.35) * 28) * 100) / 100,
          oi: ceOi,
          changeInOi: Math.round((rand() - 0.3) * 420000),
          volume: Math.round(ceOi * (1.2 + rand() * 2.5)),
          iv: Math.round((13.4 + Math.abs(offset) * 0.65 + rand() * 0.8) * 100) / 100,
          bid: Math.round((ceLtp - ceSpread / 2) * 100) / 100,
          ask: Math.round((ceLtp + ceSpread / 2) * 100) / 100,
          spread: ceSpread,
          delta: null,
          theta: null,
          gamma: null,
          vega: null,
        },
        pe: {
          strike,
          moneyness: strike > atmStrike ? 'ITM' : strike === atmStrike ? 'ATM' : 'OTM',
          ltp: peLtp,
          changePercent: Math.round(((rand() - 0.55) * 26) * 100) / 100,
          oi: peOi,
          changeInOi: Math.round((rand() - 0.25) * 460000),
          volume: Math.round(peOi * (1.1 + rand() * 2.4)),
          iv: Math.round((14.1 + Math.abs(offset) * 0.7 + rand() * 0.8) * 100) / 100,
          bid: Math.round((peLtp - peSpread / 2) * 100) / 100,
          ask: Math.round((peLtp + peSpread / 2) * 100) / 100,
          spread: peSpread,
          delta: null,
          theta: null,
          gamma: null,
          vega: null,
        },
      });
    }

    const atmRow = rows.find((r) => r.isAtm) ?? rows[6];
    const pcr = Math.round((totalPeOi / Math.max(totalCeOi, 1)) * 100) / 100;
    const ist = getISTParts().fullIST;

    const watchSignals: OptionWatchSignal[] = [
      {
        id: `${underlying}-CE-WATCH`,
        underlying,
        type: 'CALL',
        strike: atmStrike,
        expiry,
        actionLabel: 'CALL WATCH',
        entryConfirmation: `Enter only if 5m candle closes above VWAP & ${atmStrike} CE breaks ₹${Math.round(atmRow.ce.ltp * 1.06)} with rising OI on PE side (PCR ${pcr}).`,
        entryConfirmationMr: `जर ५ मिनिटांची कँडल VWAP च्या वर बंद झाली आणि ${atmStrike} CE ₹${Math.round(atmRow.ce.ltp * 1.06)} पार करेल तेव्हाच प्रवेश करा (PCR ${pcr}).`,
        premium: atmRow.ce.ltp,
        stopLoss: Math.round(atmRow.ce.ltp * 0.78 * 100) / 100,
        target1: Math.round(atmRow.ce.ltp * 1.44 * 100) / 100,
        target2: Math.round(atmRow.ce.ltp * 1.66 * 100) / 100,
        riskReward: '1:2 / 1:3',
        ruleScore: 68,
        dataQuality: 'DEMO',
        timestampIST: ist,
      },
      {
        id: `${underlying}-PE-WATCH`,
        underlying,
        type: 'PUT',
        strike: atmStrike + step,
        expiry,
        actionLabel: 'PUT WATCH',
        entryConfirmation: `Trigger only on breakdown below Opening Range Low with ${atmStrike} CE writing surge.`,
        entryConfirmationMr: `जर स्पॉट ओपनिंग रेंज लो च्या खाली तुटला आणि ${atmStrike} CE मध्ये कॉल रायटिंग वाढली तरच PUT पहा.`,
        premium: atmRow.pe.ltp,
        stopLoss: Math.round(atmRow.pe.ltp * 0.78 * 100) / 100,
        target1: Math.round(atmRow.pe.ltp * 1.44 * 100) / 100,
        target2: Math.round(atmRow.pe.ltp * 1.66 * 100) / 100,
        riskReward: '1:2 / 1:3',
        ruleScore: 52,
        dataQuality: 'DEMO',
        timestampIST: ist,
      },
    ];

    return {
      spotPrice,
      atmStrike,
      pcr,
      maxPainStrike: atmStrike,
      rows,
      watchSignals,
      greeksAvailable: false,
      dataQuality: 'DEMO',
      dataSource: this.providerName,
    };
  }
}

export class UpstoxLiveMarketProvider implements IMarketDataProvider {
  private readonly accessToken: string;
  private readonly fallback = new DemoMarketDataProvider();
  providerName = 'Upstox Official API v2';
  dataQuality: DataQuality = 'REAL_TIME';

  constructor(accessToken: string) {
    this.accessToken = accessToken;
    const session = getIndianMarketSession();
    if (!session.isLiveTradingWindow && !session.isPreMarketWindow) {
      this.dataQuality = 'DELAYED';
    }
  }

  private async fetchUpstox(path: string): Promise<Record<string, unknown> | null> {
    try {
      const resp = await fetch(`https://api.upstox.com/v2${path}`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${this.accessToken}`,
        },
        cache: 'no-store',
      });
      if (!resp.ok) return null;
      return (await resp.json()) as Record<string, unknown>;
    } catch {
      return null;
    }
  }

  async getIndices(): Promise<IndexSnapshot[]> {
    const keys = encodeURIComponent('NSE_INDEX|Nifty 50,NSE_INDEX|Nifty Bank,BSE_INDEX|SENSEX');
    const json = await this.fetchUpstox(`/market-quote/quotes?instrument_key=${keys}`);
    const data = json?.data as Record<string, Record<string, unknown>> | undefined;
    if (!data) {
      return this.fallback.getIndices();
    }

    const ist = getISTParts().fullIST;
    const mapping: Array<{
      key: string;
      symbol: IndexSnapshot['symbol'];
      tvSymbol: string;
    }> = [
      { key: 'NSE_INDEX:Nifty 50', symbol: 'NIFTY 50', tvSymbol: 'NSE:NIFTY' },
      { key: 'NSE_INDEX:Nifty Bank', symbol: 'BANKNIFTY', tvSymbol: 'NSE:BANKNIFTY' },
      { key: 'BSE_INDEX:SENSEX', symbol: 'SENSEX', tvSymbol: 'BSE:SENSEX' },
    ];

    const parsed: IndexSnapshot[] = [];
    for (const m of mapping) {
      const q = data[m.key];
      if (!q) continue;
      const ltp = Number(q.last_price ?? 0);
      const ohlc = (q.ohlc ?? {}) as Record<string, unknown>;
      const prevClose = Number(ohlc.close ?? ltp);
      const change = Math.round((ltp - prevClose) * 100) / 100;
      const changePercent = prevClose > 0 ? Math.round((change / prevClose) * 10000) / 100 : 0;
      parsed.push({
        symbol: m.symbol,
        tvSymbol: m.tvSymbol,
        ltp,
        prevClose,
        change,
        changePercent,
        open: Number(ohlc.open ?? ltp),
        high: Number(ohlc.high ?? ltp),
        low: Number(ohlc.low ?? ltp),
        dataQuality: this.dataQuality,
        dataSource: this.providerName,
        updatedAtIST: ist,
      });
    }

    return parsed.length > 0 ? parsed : this.fallback.getIndices();
  }

  async getPreMarketMovers() {
    // Upstox live quotes can be mapped to instruments when live session is active;
    // falls back cleanly with explicit Demo label if pre-open snapshot isn't available.
    return this.fallback.getPreMarketMovers();
  }

  async getSectorHeatmap() {
    return this.fallback.getSectorHeatmap();
  }

  async getCandles(symbol: string, timeframe: Timeframe, count = 90) {
    // Attempt official Upstox historical/intraday candle API for NIFTY/BANKNIFTY or NSE EQ
    const intervalMap: Record<Timeframe, string> = {
      '1m': '1minute',
      '5m': '5minute',
      '15m': '15minute',
      '1h': '60minute',
      '1D': 'day',
    };
    const instrumentKey =
      symbol === 'NIFTY 50' || symbol === 'NIFTY'
        ? 'NSE_INDEX|Nifty 50'
        : symbol === 'BANKNIFTY'
          ? 'NSE_INDEX|Nifty Bank'
          : null;

    if (instrumentKey) {
      const endpoint =
        timeframe === '1D'
          ? `/historical-candle/${encodeURIComponent(instrumentKey)}/day/${new Date().toISOString().slice(0, 10)}`
          : `/historical-candle/intraday/${encodeURIComponent(instrumentKey)}/${intervalMap[timeframe]}`;
      const json = await this.fetchUpstox(endpoint);
      const rawCandles = (json?.data as { candles?: unknown[][] } | undefined)?.candles;
      if (Array.isArray(rawCandles) && rawCandles.length > 0) {
        const candles: Candle[] = rawCandles
          .slice(0, count)
          .reverse()
          .map((row) => ({
            timestamp: String(row[0]),
            open: Number(row[1]),
            high: Number(row[2]),
            low: Number(row[3]),
            close: Number(row[4]),
            volume: Number(row[5] ?? 0),
          }));
        return {
          candles,
          dataQuality: this.dataQuality,
          dataSource: this.providerName,
          freshnessNote: `Official Upstox ${timeframe} candles (${this.dataQuality})`,
        };
      }
    }

    return this.fallback.getCandles(symbol, timeframe, count);
  }

  async getOptionChain(underlying: 'NIFTY' | 'BANKNIFTY', expiry: string) {
    const instKey = underlying === 'NIFTY' ? 'NSE_INDEX|Nifty 50' : 'NSE_INDEX|Nifty Bank';
    const parts = expiry.split('/');
    const isoExpiry = parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : expiry;
    const json = await this.fetchUpstox(
      `/option/chain?instrument_key=${encodeURIComponent(instKey)}&expiry_date=${encodeURIComponent(isoExpiry)}`
    );
    const data = json?.data;
    if (!Array.isArray(data) || data.length === 0) {
      return this.fallback.getOptionChain(underlying, expiry);
    }

    const firstSpot = Number((data[0] as Record<string, unknown>)?.underlying_spot_price ?? 0);
    const step = underlying === 'NIFTY' ? 50 : 100;
    const atmStrike = firstSpot > 0 ? Math.round(firstSpot / step) * step : 24500;
    let totalCeOi = 0;
    let totalPeOi = 0;
    let greeksAvailable = false;

    const rows: OptionChainRow[] = data
      .map((item) => {
        const rec = item as Record<string, unknown>;
        const strike = Number(rec.strike_price ?? 0);
        const callObj = (rec.call_options ?? {}) as Record<string, unknown>;
        const putObj = (rec.put_options ?? {}) as Record<string, unknown>;
        const ceMd = (callObj.market_data ?? {}) as Record<string, unknown>;
        const peMd = (putObj.market_data ?? {}) as Record<string, unknown>;
        const ceGr = (callObj.option_greeks ?? {}) as Record<string, unknown>;
        const peGr = (putObj.option_greeks ?? {}) as Record<string, unknown>;

        if (ceGr.delta !== undefined || peGr.delta !== undefined) {
          greeksAvailable = true;
        }

        const ceOi = Number(ceMd.oi ?? 0);
        const peOi = Number(peMd.oi ?? 0);
        totalCeOi += ceOi;
        totalPeOi += peOi;

        const ceBid = ceMd.bid_price !== undefined ? Number(ceMd.bid_price) : null;
        const ceAsk = ceMd.ask_price !== undefined ? Number(ceMd.ask_price) : null;
        const peBid = peMd.bid_price !== undefined ? Number(peMd.bid_price) : null;
        const peAsk = peMd.ask_price !== undefined ? Number(peMd.ask_price) : null;

        return {
          strike,
          isAtm: strike === atmStrike,
          ce: {
            strike,
            moneyness: (strike < atmStrike ? 'ITM' : strike === atmStrike ? 'ATM' : 'OTM') as 'ITM' | 'ATM' | 'OTM',
            ltp: Number(ceMd.ltp ?? 0),
            changePercent: 0,
            oi: ceOi,
            changeInOi: ceOi - Number(ceMd.prev_oi ?? ceOi),
            volume: Number(ceMd.volume ?? 0),
            iv: ceGr.iv !== undefined ? Number(ceGr.iv) : null,
            bid: ceBid,
            ask: ceAsk,
            spread: ceBid !== null && ceAsk !== null ? Math.round((ceAsk - ceBid) * 100) / 100 : null,
            delta: ceGr.delta !== undefined ? Number(ceGr.delta) : null,
            theta: ceGr.theta !== undefined ? Number(ceGr.theta) : null,
            gamma: ceGr.gamma !== undefined ? Number(ceGr.gamma) : null,
            vega: ceGr.vega !== undefined ? Number(ceGr.vega) : null,
          },
          pe: {
            strike,
            moneyness: (strike > atmStrike ? 'ITM' : strike === atmStrike ? 'ATM' : 'OTM') as 'ITM' | 'ATM' | 'OTM',
            ltp: Number(peMd.ltp ?? 0),
            changePercent: 0,
            oi: peOi,
            changeInOi: peOi - Number(peMd.prev_oi ?? peOi),
            volume: Number(peMd.volume ?? 0),
            iv: peGr.iv !== undefined ? Number(peGr.iv) : null,
            bid: peBid,
            ask: peAsk,
            spread: peBid !== null && peAsk !== null ? Math.round((peAsk - peBid) * 100) / 100 : null,
            delta: peGr.delta !== undefined ? Number(peGr.delta) : null,
            theta: peGr.theta !== undefined ? Number(peGr.theta) : null,
            gamma: peGr.gamma !== undefined ? Number(peGr.gamma) : null,
            vega: peGr.vega !== undefined ? Number(peGr.vega) : null,
          },
        };
      })
      .filter((r) => Math.abs(r.strike - atmStrike) <= step * 6);

    const pcr = Math.round((totalPeOi / Math.max(totalCeOi, 1)) * 100) / 100;
    const demoFallback = await this.fallback.getOptionChain(underlying, expiry);

    return {
      spotPrice: firstSpot || demoFallback.spotPrice,
      atmStrike,
      pcr,
      maxPainStrike: atmStrike,
      rows: rows.length > 0 ? rows : demoFallback.rows,
      watchSignals: demoFallback.watchSignals,
      greeksAvailable,
      dataQuality: this.dataQuality,
      dataSource: this.providerName,
    };
  }
}

export function getActiveMarketProvider(): IMarketDataProvider {
  const provider = (process.env.MARKET_DATA_PROVIDER ?? 'DEMO').toUpperCase();
  const upstoxToken = process.env.UPSTOX_ACCESS_TOKEN ?? '';

  if (provider === 'UPSTOX' && upstoxToken.trim() !== '') {
    return new UpstoxLiveMarketProvider(upstoxToken.trim());
  }

  // Never fabricate live status if credentials are absent.
  return new DemoMarketDataProvider();
}
