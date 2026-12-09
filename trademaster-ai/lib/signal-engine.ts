import { computeIndicatorSnapshot } from './indicators';
import { getISTParts } from './indian-market';
import type {
  Candle,
  DataQuality,
  SignalAnalysis,
  SignalClassification,
  SignalReason,
  Timeframe,
} from './types';

export function evaluateRuleBasedSignal(params: {
  symbol: string;
  timeframe: Timeframe;
  candles: Candle[];
  dataQuality: DataQuality;
  dataSource: string;
  freshnessNote: string;
}): SignalAnalysis {
  const { symbol, timeframe, candles, dataQuality, dataSource, freshnessNote } = params;
  const ind = computeIndicatorSnapshot(candles);
  const ltp = candles.length > 0 ? candles[candles.length - 1].close : 0;

  const reasons: SignalReason[] = [];
  let bullPoints = 0;
  let bearPoints = 0;

  // 1. EMA 9 / 20 / 50 Trend Alignment (max 25 pts)
  if (ind.ema9 > ind.ema20 && ind.ema20 > ind.ema50) {
    bullPoints += 25;
    reasons.push({
      code: 'EMA_STACK_BULL',
      en: `Bullish EMA stack: EMA 9 (${ind.ema9}) > EMA 20 (${ind.ema20}) > EMA 50 (${ind.ema50})`,
      mr: `तेजीचा EMA क्रम: EMA 9 (${ind.ema9}) > EMA 20 (${ind.ema20}) > EMA 50 (${ind.ema50})`,
      weight: 25,
      bias: 'BULLISH',
    });
  } else if (ind.ema9 < ind.ema20 && ind.ema20 < ind.ema50) {
    bearPoints += 25;
    reasons.push({
      code: 'EMA_STACK_BEAR',
      en: `Bearish EMA stack: EMA 9 (${ind.ema9}) < EMA 20 (${ind.ema20}) < EMA 50 (${ind.ema50})`,
      mr: `मंदीचा EMA क्रम: EMA 9 (${ind.ema9}) < EMA 20 (${ind.ema20}) < EMA 50 (${ind.ema50})`,
      weight: 25,
      bias: 'BEARISH',
    });
  } else {
    reasons.push({
      code: 'EMA_MIXED',
      en: `EMAs converging (EMA9 ${ind.ema9}, EMA20 ${ind.ema20}) — awaiting clean alignment`,
      mr: `EMA एकत्र येत आहेत (EMA9 ${ind.ema9}, EMA20 ${ind.ema20}) — स्पष्ट दिशेची प्रतीक्षा`,
      weight: 0,
      bias: 'NEUTRAL',
    });
  }

  // 2. VWAP Position (15 pts)
  if (ltp > ind.vwap) {
    bullPoints += 15;
    reasons.push({
      code: 'ABOVE_VWAP',
      en: `Price (₹${ltp.toFixed(2)}) trading above VWAP (₹${ind.vwap.toFixed(2)})`,
      mr: `किंमत (₹${ltp.toFixed(2)}) VWAP (₹${ind.vwap.toFixed(2)}) च्या वर आहे`,
      weight: 15,
      bias: 'BULLISH',
    });
  } else if (ltp < ind.vwap) {
    bearPoints += 15;
    reasons.push({
      code: 'BELOW_VWAP',
      en: `Price (₹${ltp.toFixed(2)}) trading below VWAP (₹${ind.vwap.toFixed(2)})`,
      mr: `किंमत (₹${ltp.toFixed(2)}) VWAP (₹${ind.vwap.toFixed(2)}) च्या खाली आहे`,
      weight: 15,
      bias: 'BEARISH',
    });
  }

  // 3. RSI Momentum Zone (15 pts)
  if (ind.rsi14 >= 55 && ind.rsi14 <= 74) {
    bullPoints += 15;
    reasons.push({
      code: 'RSI_BULL_ZONE',
      en: `RSI(14) at ${ind.rsi14} in bullish momentum zone (55–74)`,
      mr: `RSI(14) सध्या ${ind.rsi14} वर मजबूत तेजीच्या क्षेत्रात (55–74)`,
      weight: 15,
      bias: 'BULLISH',
    });
  } else if (ind.rsi14 <= 45 && ind.rsi14 >= 26) {
    bearPoints += 15;
    reasons.push({
      code: 'RSI_BEAR_ZONE',
      en: `RSI(14) at ${ind.rsi14} in bearish pressure zone (26–45)`,
      mr: `RSI(14) सध्या ${ind.rsi14} वर मंदीच्या क्षेत्रात (26–45)`,
      weight: 15,
      bias: 'BEARISH',
    });
  } else if (ind.rsi14 > 74) {
    reasons.push({
      code: 'RSI_OVERBOUGHT',
      en: `RSI(14) at ${ind.rsi14} is overbought (>74) — avoid chasing`,
      mr: `RSI(14) ${ind.rsi14} वर अतिखरेदी (>74) क्षेत्रात — सावध रहा`,
      weight: 0,
      bias: 'NEUTRAL',
    });
  } else if (ind.rsi14 < 26) {
    reasons.push({
      code: 'RSI_OVERSOLD',
      en: `RSI(14) at ${ind.rsi14} is oversold (<26) — watch for reversal`,
      mr: `RSI(14) ${ind.rsi14} वर अतिविक्री (<26) क्षेत्रात — पलटीची शक्यता`,
      weight: 0,
      bias: 'NEUTRAL',
    });
  }

  // 4. MACD Momentum (15 pts)
  if (ind.macdLine > ind.macdSignal && ind.macdHistogram > 0) {
    bullPoints += 15;
    reasons.push({
      code: 'MACD_BULL',
      en: `MACD (${ind.macdLine}) above Signal (${ind.macdSignal}) with positive histogram`,
      mr: `MACD (${ind.macdLine}) सिग्नल (${ind.macdSignal}) च्या वर सकारात्मक आहे`,
      weight: 15,
      bias: 'BULLISH',
    });
  } else if (ind.macdLine < ind.macdSignal && ind.macdHistogram < 0) {
    bearPoints += 15;
    reasons.push({
      code: 'MACD_BEAR',
      en: `MACD (${ind.macdLine}) below Signal (${ind.macdSignal}) with negative histogram`,
      mr: `MACD (${ind.macdLine}) सिग्नल (${ind.macdSignal}) च्या खाली नकारात्मक आहे`,
      weight: 15,
      bias: 'BEARISH',
    });
  }

  // 5. Supertrend Confirmation (15 pts)
  if (ind.supertrendDirection === 'BULLISH') {
    bullPoints += 15;
    reasons.push({
      code: 'SUPERTREND_BULL',
      en: `Supertrend(10,3) is BULLISH with trailing support at ₹${ind.supertrendValue}`,
      mr: `Supertrend(10,3) तेजीत असून आधार ₹${ind.supertrendValue} वर आहे`,
      weight: 15,
      bias: 'BULLISH',
    });
  } else {
    bearPoints += 15;
    reasons.push({
      code: 'SUPERTREND_BEAR',
      en: `Supertrend(10,3) is BEARISH with trailing resistance at ₹${ind.supertrendValue}`,
      mr: `Supertrend(10,3) मंदीत असून अडथळा ₹${ind.supertrendValue} वर आहे`,
      weight: 15,
      bias: 'BEARISH',
    });
  }

  // 6. ADX Trend Strength + Volume + ORB/PDH Bonus (up to 15 pts)
  if (ind.adx14 >= 20) {
    if (ind.plusDI >= ind.minusDI) {
      bullPoints += 10;
      reasons.push({
        code: 'ADX_TREND_BULL',
        en: `ADX(14) at ${ind.adx14} (>=20) confirms active uptrend (+DI > -DI)`,
        mr: `ADX(14) ${ind.adx14} (>=20) मजबूत तेजीचा ट्रेंड दर्शवतो`,
        weight: 10,
        bias: 'BULLISH',
      });
    } else {
      bearPoints += 10;
      reasons.push({
        code: 'ADX_TREND_BEAR',
        en: `ADX(14) at ${ind.adx14} (>=20) confirms active downtrend (-DI > +DI)`,
        mr: `ADX(14) ${ind.adx14} (>=20) मजबूत मंदीचा ट्रेंड दर्शवतो`,
        weight: 10,
        bias: 'BEARISH',
      });
    }
  } else {
    reasons.push({
      code: 'ADX_WEAK',
      en: `ADX(14) at ${ind.adx14} (<20) indicates sideways/choppy range`,
      mr: `ADX(14) ${ind.adx14} (<20) असल्याने बाजार सध्या रेंज-बाउंड आहे`,
      weight: 0,
      bias: 'NEUTRAL',
    });
  }

  if (ind.volumeSpikeRatio >= 1.3) {
    const spikePts = 5;
    if (bullPoints >= bearPoints) {
      bullPoints += spikePts;
    } else {
      bearPoints += spikePts;
    }
    reasons.push({
      code: 'VOLUME_SPIKE',
      en: `Volume spike ${ind.volumeSpikeRatio.toFixed(2)}x above 20-bar average`,
      mr: `व्हॉल्यूम २०-बार सरासरीपेक्षा ${ind.volumeSpikeRatio.toFixed(2)}x जास्त आहे`,
      weight: 5,
      bias: bullPoints >= bearPoints ? 'BULLISH' : 'BEARISH',
    });
  }

  // ORB / PDH context note
  if (ltp > ind.orbHigh) {
    reasons.push({
      code: 'ORB_BULL_BREAK',
      en: `Trading above Opening Range High (₹${ind.orbHigh})`,
      mr: `ओपनिंग रेंज हाय (₹${ind.orbHigh}) च्या वर व्यवहार सुरू`,
      weight: 0,
      bias: 'BULLISH',
    });
  } else if (ltp < ind.orbLow) {
    reasons.push({
      code: 'ORB_BEAR_BREAK',
      en: `Trading below Opening Range Low (₹${ind.orbLow})`,
      mr: `ओपनिंग रेंज लो (₹${ind.orbLow}) च्या खाली व्यवहार सुरू`,
      weight: 0,
      bias: 'BEARISH',
    });
  }

  const netScore = bullPoints - bearPoints;
  let signal: SignalClassification = 'WAIT';
  let ruleScore = Math.max(bullPoints, bearPoints);

  if (netScore >= 55 && ind.adx14 >= 20) {
    signal = 'STRONG BUY';
  } else if (netScore >= 25) {
    signal = 'BUY WATCH';
  } else if (netScore <= -55 && ind.adx14 >= 20) {
    signal = 'STRONG SELL';
  } else if (netScore <= -25) {
    signal = 'SELL WATCH';
  } else {
    signal = 'WAIT';
    ruleScore = Math.min(49, ruleScore);
  }

  ruleScore = Math.max(0, Math.min(100, Math.round(ruleScore)));

  // Risk levels derived from ATR(14)
  const riskDist = Math.max(ind.atr14 * 1.2, ltp * 0.004);
  const isBearish = signal === 'STRONG SELL' || signal === 'SELL WATCH';
  const initialStopLoss = isBearish ? ltp + riskDist : ltp - riskDist;
  const target1 = isBearish ? ltp - riskDist * 2 : ltp + riskDist * 2;
  const target2 = isBearish ? ltp - riskDist * 3 : ltp + riskDist * 3;

  const round2 = (n: number) => Math.round(n * 100) / 100;

  return {
    symbol,
    timeframe,
    ltp: round2(ltp),
    signal,
    ruleScore,
    scoreLabel: `Rule Score: ${ruleScore}/100 (Deterministic technical rules — not statistical probability)`,
    reasons,
    indicators: ind,
    suggestedEntry: round2(ltp),
    initialStopLoss: round2(initialStopLoss),
    target1: round2(target1),
    target2: round2(target2),
    riskReward1: '1:2',
    riskReward2: '1:3',
    timestampIST: getISTParts().fullIST,
    dataSource,
    dataQuality,
    freshnessNote,
  };
}
