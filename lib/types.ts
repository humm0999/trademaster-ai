export type DataQuality = 'REAL_TIME' | 'DELAYED' | 'DEMO' | 'UNAVAILABLE';

export type MarketSessionState =
  | 'PRE_OPEN'
  | 'REGULAR'
  | 'POST_CLOSE'
  | 'WEEKEND_CLOSED'
  | 'HOLIDAY_CLOSED';

export type LanguageCode = 'en' | 'mr';

export type SignalClassification =
  | 'STRONG BUY'
  | 'BUY WATCH'
  | 'WAIT'
  | 'SELL WATCH'
  | 'STRONG SELL';

export type Timeframe = '1m' | '5m' | '15m' | '1h' | '1D';

export type TrailingMode = 'NONE' | 'FIXED_POINTS' | 'PERCENTAGE' | 'ATR';

export type ExitExecutionType = 'ALERT_TRIGGERED_EXIT' | 'BROKER_EXECUTED_EXIT';

export interface Candle {
  timestamp: string; // ISO string
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface IndexSnapshot {
  symbol: 'NIFTY 50' | 'BANKNIFTY' | 'SENSEX';
  tvSymbol: string;
  ltp: number;
  prevClose: number;
  change: number;
  changePercent: number;
  open: number;
  high: number;
  low: number;
  dataQuality: DataQuality;
  dataSource: string;
  updatedAtIST: string;
}

export interface PreMarketStock {
  symbol: string;
  name: string;
  sector: string;
  prevClose: number;
  indicativeEquilibriumPrice: number | null;
  gapPercent: number;
  gapPoints: number;
  preOpenVolume: number;
  avgVolume10D: number;
  relativeVolume: number;
  openingRangeHigh: number | null;
  openingRangeLow: number | null;
  direction: 'GAINER' | 'LOSER';
  dataQuality: DataQuality;
  dataSource: string;
  freshnessLabel: string;
}

export interface SectorHeatmapItem {
  sector: string;
  sectorMr: string;
  changePercent: number;
  advances: number;
  declines: number;
  topMover: string;
  dataQuality: DataQuality;
}

export interface IndicatorSnapshot {
  ema9: number;
  ema20: number;
  ema50: number;
  ema200: number;
  rsi14: number;
  macdLine: number;
  macdSignal: number;
  macdHistogram: number;
  vwap: number;
  adx14: number;
  plusDI: number;
  minusDI: number;
  supertrendValue: number;
  supertrendDirection: 'BULLISH' | 'BEARISH';
  bbUpper: number;
  bbMiddle: number;
  bbLower: number;
  atr14: number;
  volumeSpikeRatio: number;
  support: number;
  resistance: number;
  pdh: number;
  pdl: number;
  orbHigh: number;
  orbLow: number;
}

export interface SignalReason {
  code: string;
  en: string;
  mr: string;
  weight: number;
  bias: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
}

export interface SignalAnalysis {
  symbol: string;
  timeframe: Timeframe;
  ltp: number;
  signal: SignalClassification;
  ruleScore: number; // 0-100 deterministic rule score (NOT ML probability)
  scoreLabel: string;
  reasons: SignalReason[];
  indicators: IndicatorSnapshot;
  suggestedEntry: number;
  initialStopLoss: number;
  target1: number; // 1:2 RR
  target2: number; // 1:3 RR
  riskReward1: string;
  riskReward2: string;
  timestampIST: string;
  dataSource: string;
  dataQuality: DataQuality;
  freshnessNote: string;
}

export interface OptionContract {
  strike: number;
  moneyness: 'ITM' | 'ATM' | 'OTM';
  ltp: number;
  changePercent: number;
  oi: number;
  changeInOi: number;
  volume: number;
  iv: number | null;
  bid: number | null;
  ask: number | null;
  spread: number | null;
  delta: number | null;
  theta: number | null;
  gamma: number | null;
  vega: number | null;
}

export interface OptionChainRow {
  strike: number;
  isAtm: boolean;
  ce: OptionContract;
  pe: OptionContract;
}

export interface OptionWatchSignal {
  id: string;
  underlying: 'NIFTY' | 'BANKNIFTY';
  type: 'CALL' | 'PUT';
  strike: number;
  expiry: string;
  actionLabel: 'CALL WATCH' | 'PUT WATCH' | 'WAIT';
  entryConfirmation: string;
  entryConfirmationMr: string;
  premium: number;
  stopLoss: number;
  target1: number;
  target2: number;
  riskReward: string;
  ruleScore: number;
  dataQuality: DataQuality;
  timestampIST: string;
}

export type AlertConditionType =
  | 'EMA_CROSSOVER'
  | 'RSI_THRESHOLD'
  | 'MACD_CROSSOVER'
  | 'VWAP_BREAKOUT'
  | 'ADX_THRESHOLD'
  | 'SUPERTREND_FLIP'
  | 'VOLUME_SPIKE'
  | 'PRICE_CROSS'
  | 'PDH_PDL_BREAK'
  | 'ORB_BREAKOUT'
  | 'TARGET_HIT'
  | 'STOP_LOSS_HIT'
  | 'TRAILING_SL_HIT';

export interface AlertRule {
  id: string;
  symbol: string;
  condition: AlertConditionType;
  threshold: string;
  frequency: 'ONCE' | 'EVERY_5M' | 'EVERY_15M';
  cooldownMinutes: number;
  channels: {
    browser: boolean;
    sound: boolean;
    telegram: boolean;
    email: boolean;
  };
  enabled: boolean;
  createdAtIST: string;
  lastTriggeredAt?: string;
}

export interface AlertHistoryItem {
  id: string;
  ruleId: string;
  symbol: string;
  condition: AlertConditionType;
  messageEn: string;
  messageMr: string;
  price: number;
  triggeredAtIST: string;
  channelSummary: string;
  exitType?: ExitExecutionType;
}

export interface PaperPosition {
  id: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  quantity: number;
  entryPrice: number;
  currentPrice: number;
  initialStopLoss: number;
  activeStopLoss: number;
  highestFavorablePrice: number;
  lowestFavorablePrice: number;
  target1: number;
  target2: number;
  trailingMode: TrailingMode;
  trailingValue: number;
  breakEvenTriggerPoints: number;
  breakEvenApplied: boolean;
  atrAtEntry: number;
  status: 'OPEN' | 'CLOSED';
  exitReason?: string;
  exitExecutionType?: ExitExecutionType;
  openedAtIST: string;
  closedAtIST?: string;
  exitPrice?: number;
  realizedPnl?: number;
}

export interface TradeJournalEntry {
  id: string;
  dateIST: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  setup: string;
  entryPrice: number;
  exitPrice: number;
  stopLoss: number;
  quantity: number;
  pnl: number;
  rMultiple: number;
  ruleFollowed: boolean;
  notes: string;
  executionMode: 'PAPER' | 'LIVE_DISABLED';
}

export interface BrokerAdapterStatus {
  id: 'upstox' | 'zerodha' | 'angelone' | 'dhan' | 'fyers' | 'groww';
  name: string;
  priority: number;
  authMethod: string;
  oauthSupported: boolean;
  dataFeedSupported: boolean;
  liveOrderSupported: boolean;
  connectionStatus: 'DISCONNECTED' | 'OAUTH_READY' | 'CONNECTED_DEMO';
  liveOrderPlacementEnabled: false | boolean;
  notesEn: string;
  notesMr: string;
}

export interface AppSettings {
  language: LanguageCode;
  themeMode: 'dark' | 'light';
  customBgColor: string | null;
  capitalInr: number;
  riskPerTradePercent: number;
  dailyMaxLossInr: number;
  defaultTrailingMode: TrailingMode;
  defaultTrailingValue: number;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  telegramChatId: string;
  alertEmail: string;
  liveOrdersLocked: boolean;
}
