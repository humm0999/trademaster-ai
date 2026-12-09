import type { Candle, IndicatorSnapshot } from './types';

export function calculateSMA(values: number[], period: number): number[] {
  if (period <= 0 || values.length === 0) return [];
  const result: number[] = [];
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= period) {
      sum -= values[i - period];
    }
    if (i >= period - 1) {
      result.push(sum / period);
    } else {
      result.push(sum / (i + 1));
    }
  }
  return result;
}

export function calculateEMA(values: number[], period: number): number[] {
  if (period <= 0 || values.length === 0) return [];
  const k = 2 / (period + 1);
  const ema: number[] = [values[0]];
  for (let i = 1; i < values.length; i++) {
    ema.push(values[i] * k + ema[i - 1] * (1 - k));
  }
  return ema;
}

export function calculateRSI(closes: number[], period = 14): number[] {
  if (closes.length === 0) return [];
  if (closes.length === 1) return [50];

  const rsi: number[] = [50];
  let avgGain = 0;
  let avgLoss = 0;

  for (let i = 1; i < closes.length; i++) {
    const change = closes[i] - closes[i - 1];
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? Math.abs(change) : 0;

    if (i <= period) {
      avgGain += gain / period;
      avgLoss += loss / period;
      if (i < period) {
        const tempRs = avgLoss === 0 ? 100 : avgGain / avgLoss;
        rsi.push(avgLoss === 0 && avgGain === 0 ? 50 : 100 - 100 / (1 + tempRs));
        continue;
      }
    } else {
      avgGain = (avgGain * (period - 1) + gain) / period;
      avgLoss = (avgLoss * (period - 1) + loss) / period;
    }

    if (avgLoss === 0) {
      rsi.push(avgGain === 0 ? 50 : 100);
    } else {
      const rs = avgGain / avgLoss;
      rsi.push(100 - 100 / (1 + rs));
    }
  }

  return rsi;
}

export function calculateMACD(
  closes: number[],
  fast = 12,
  slow = 26,
  signalPeriod = 9
): { macdLine: number[]; signalLine: number[]; histogram: number[] } {
  if (closes.length === 0) {
    return { macdLine: [], signalLine: [], histogram: [] };
  }
  const emaFast = calculateEMA(closes, fast);
  const emaSlow = calculateEMA(closes, slow);
  const macdLine = closes.map((_, idx) => emaFast[idx] - emaSlow[idx]);
  const signalLine = calculateEMA(macdLine, signalPeriod);
  const histogram = macdLine.map((val, idx) => val - signalLine[idx]);
  return { macdLine, signalLine, histogram };
}

export function calculateVWAP(candles: Candle[]): number[] {
  let cumulativeTPV = 0;
  let cumulativeVol = 0;
  return candles.map((c) => {
    const typicalPrice = (c.high + c.low + c.close) / 3;
    const vol = Math.max(c.volume, 1);
    cumulativeTPV += typicalPrice * vol;
    cumulativeVol += vol;
    return cumulativeTPV / cumulativeVol;
  });
}

export function calculateATR(candles: Candle[], period = 14): number[] {
  if (candles.length === 0) return [];
  const trs: number[] = [candles[0].high - candles[0].low];
  for (let i = 1; i < candles.length; i++) {
    const prevClose = candles[i - 1].close;
    const tr = Math.max(
      candles[i].high - candles[i].low,
      Math.abs(candles[i].high - prevClose),
      Math.abs(candles[i].low - prevClose)
    );
    trs.push(tr);
  }

  const atr: number[] = [];
  let running = trs[0];
  for (let i = 0; i < trs.length; i++) {
    if (i < period) {
      const slice = trs.slice(0, i + 1);
      running = slice.reduce((a, b) => a + b, 0) / slice.length;
    } else {
      running = (running * (period - 1) + trs[i]) / period;
    }
    atr.push(running);
  }
  return atr;
}

export function calculateADX(
  candles: Candle[],
  period = 14
): { adx: number[]; plusDI: number[]; minusDI: number[] } {
  const n = candles.length;
  if (n === 0) return { adx: [], plusDI: [], minusDI: [] };
  if (n === 1) return { adx: [20], plusDI: [20], minusDI: [20] };

  const atr = calculateATR(candles, period);
  const plusDM: number[] = [0];
  const minusDM: number[] = [0];

  for (let i = 1; i < n; i++) {
    const upMove = candles[i].high - candles[i - 1].high;
    const downMove = candles[i - 1].low - candles[i].low;
    plusDM.push(upMove > downMove && upMove > 0 ? upMove : 0);
    minusDM.push(downMove > upMove && downMove > 0 ? downMove : 0);
  }

  const smoothPlusDM = calculateEMA(plusDM, period);
  const smoothMinusDM = calculateEMA(minusDM, period);

  const plusDI: number[] = [];
  const minusDI: number[] = [];
  const dx: number[] = [];

  for (let i = 0; i < n; i++) {
    const denom = Math.max(atr[i], 0.0001);
    const pdi = (smoothPlusDM[i] / denom) * 100;
    const mdi = (smoothMinusDM[i] / denom) * 100;
    plusDI.push(pdi);
    minusDI.push(mdi);
    const sumDI = pdi + mdi;
    dx.push(sumDI === 0 ? 0 : (Math.abs(pdi - mdi) / sumDI) * 100);
  }

  const adx = calculateEMA(dx, period);
  return { adx, plusDI, minusDI };
}

export function calculateSupertrend(
  candles: Candle[],
  period = 10,
  multiplier = 3
): { values: number[]; directions: Array<'BULLISH' | 'BEARISH'> } {
  const n = candles.length;
  if (n === 0) return { values: [], directions: [] };

  const atr = calculateATR(candles, period);
  const finalUpper: number[] = [];
  const finalLower: number[] = [];
  const supertrend: number[] = [];
  const directions: Array<'BULLISH' | 'BEARISH'> = [];

  for (let i = 0; i < n; i++) {
    const hl2 = (candles[i].high + candles[i].low) / 2;
    const basicUpper = hl2 + multiplier * atr[i];
    const basicLower = hl2 - multiplier * atr[i];

    if (i === 0) {
      finalUpper.push(basicUpper);
      finalLower.push(basicLower);
      directions.push('BULLISH');
      supertrend.push(basicLower);
      continue;
    }

    const prevUpper = finalUpper[i - 1];
    const prevLower = finalLower[i - 1];
    const prevClose = candles[i - 1].close;

    const currUpper =
      basicUpper < prevUpper || prevClose > prevUpper ? basicUpper : prevUpper;
    const currLower =
      basicLower > prevLower || prevClose < prevLower ? basicLower : prevLower;

    finalUpper.push(currUpper);
    finalLower.push(currLower);

    const prevDir = directions[i - 1];
    let dir: 'BULLISH' | 'BEARISH' = prevDir;
    if (prevDir === 'BULLISH' && candles[i].close < currLower) {
      dir = 'BEARISH';
    } else if (prevDir === 'BEARISH' && candles[i].close > currUpper) {
      dir = 'BULLISH';
    }
    directions.push(dir);
    supertrend.push(dir === 'BULLISH' ? currLower : currUpper);
  }

  return { values: supertrend, directions };
}

export function calculateBollingerBands(
  closes: number[],
  period = 20,
  stdDevMultiplier = 2
): { upper: number[]; middle: number[]; lower: number[] } {
  const middle = calculateSMA(closes, period);
  const upper: number[] = [];
  const lower: number[] = [];

  for (let i = 0; i < closes.length; i++) {
    const start = Math.max(0, i - period + 1);
    const window = closes.slice(start, i + 1);
    const mean = middle[i];
    const variance =
      window.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / window.length;
    const sd = Math.sqrt(variance);
    upper.push(mean + stdDevMultiplier * sd);
    lower.push(mean - stdDevMultiplier * sd);
  }

  return { upper, middle, lower };
}

export function computeIndicatorSnapshot(candles: Candle[]): IndicatorSnapshot {
  const safeCandles =
    candles.length > 0
      ? candles
      : [{ timestamp: new Date().toISOString(), open: 100, high: 101, low: 99, close: 100, volume: 1000 }];

  const closes = safeCandles.map((c) => c.close);
  const lastIdx = safeCandles.length - 1;

  const ema9Arr = calculateEMA(closes, 9);
  const ema20Arr = calculateEMA(closes, 20);
  const ema50Arr = calculateEMA(closes, 50);
  const ema200Arr = calculateEMA(closes, 200);
  const rsiArr = calculateRSI(closes, 14);
  const macd = calculateMACD(closes, 12, 26, 9);
  const vwapArr = calculateVWAP(safeCandles);
  const atrArr = calculateATR(safeCandles, 14);
  const adxData = calculateADX(safeCandles, 14);
  const supertrend = calculateSupertrend(safeCandles, 10, 3);
  const bb = calculateBollingerBands(closes, 20, 2);

  // Volume spike against trailing 20-bar average
  const volSlice = safeCandles.slice(Math.max(0, lastIdx - 20), lastIdx);
  const avgVol =
    volSlice.length > 0
      ? volSlice.reduce((s, c) => s + c.volume, 0) / volSlice.length
      : safeCandles[lastIdx].volume;
  const volumeSpikeRatio = avgVol > 0 ? safeCandles[lastIdx].volume / avgVol : 1;

  // Support / Resistance from recent 20-bar swing window
  const recent = safeCandles.slice(Math.max(0, safeCandles.length - 20));
  const support = Math.min(...recent.map((c) => c.low));
  const resistance = Math.max(...recent.map((c) => c.high));

  // Previous day high/low simulated from earlier half of candles if multi-session
  const prevWindow = safeCandles.slice(0, Math.max(1, Math.floor(safeCandles.length * 0.45)));
  const pdh = Math.max(...prevWindow.map((c) => c.high));
  const pdl = Math.min(...prevWindow.map((c) => c.low));

  // Opening range (first 3 bars of recent session)
  const sessionStart = Math.max(0, safeCandles.length - 24);
  const orbWindow = safeCandles.slice(sessionStart, Math.min(safeCandles.length, sessionStart + 3));
  const orbHigh = Math.max(...orbWindow.map((c) => c.high));
  const orbLow = Math.min(...orbWindow.map((c) => c.low));

  const round2 = (n: number) => Math.round(n * 100) / 100;

  return {
    ema9: round2(ema9Arr[lastIdx]),
    ema20: round2(ema20Arr[lastIdx]),
    ema50: round2(ema50Arr[lastIdx]),
    ema200: round2(ema200Arr[lastIdx]),
    rsi14: round2(rsiArr[lastIdx]),
    macdLine: round2(macd.macdLine[lastIdx]),
    macdSignal: round2(macd.signalLine[lastIdx]),
    macdHistogram: round2(macd.histogram[lastIdx]),
    vwap: round2(vwapArr[lastIdx]),
    adx14: round2(adxData.adx[lastIdx]),
    plusDI: round2(adxData.plusDI[lastIdx]),
    minusDI: round2(adxData.minusDI[lastIdx]),
    supertrendValue: round2(supertrend.values[lastIdx]),
    supertrendDirection: supertrend.directions[lastIdx],
    bbUpper: round2(bb.upper[lastIdx]),
    bbMiddle: round2(bb.middle[lastIdx]),
    bbLower: round2(bb.lower[lastIdx]),
    atr14: round2(atrArr[lastIdx]),
    volumeSpikeRatio: round2(volumeSpikeRatio),
    support: round2(support),
    resistance: round2(resistance),
    pdh: round2(pdh),
    pdl: round2(pdl),
    orbHigh: round2(orbHigh),
    orbLow: round2(orbLow),
  };
}
