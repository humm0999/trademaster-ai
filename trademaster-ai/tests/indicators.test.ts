import { describe, expect, it } from 'vitest';
import {
  calculateADX,
  calculateATR,
  calculateBollingerBands,
  calculateEMA,
  calculateMACD,
  calculateRSI,
  calculateSupertrend,
  calculateVWAP,
} from '../lib/indicators';
import { evaluateRuleBasedSignal } from '../lib/signal-engine';
import type { Candle } from '../lib/types';

function makeTrendingCandles(count: number, step: number): Candle[] {
  const arr: Candle[] = [];
  let price = 1000;
  for (let i = 0; i < count; i++) {
    const open = price;
    const close = price + step;
    const high = Math.max(open, close) + 4;
    const low = Math.min(open, close) - 3;
    arr.push({
      timestamp: new Date(Date.now() + i * 300_000).toISOString(),
      open,
      high,
      low,
      close,
      volume: i === count - 1 ? 300000 : 100000,
    });
    price = close;
  }
  return arr;
}

describe('Technical Indicator Engine', () => {
  it('computes EMA in ascending trend accurately', () => {
    const values = [100, 102, 104, 106, 108, 110, 112, 114, 116, 118];
    const ema9 = calculateEMA(values, 9);
    expect(ema9).toHaveLength(values.length);
    expect(ema9[ema9.length - 1]).toBeGreaterThan(ema9[0]);
    expect(ema9[ema9.length - 1]).toBeLessThan(118);
  });

  it('computes high RSI on sustained uptrend and low RSI on sustained downtrend', () => {
    const upCloses = Array.from({ length: 30 }, (_, i) => 100 + i * 2);
    const downCloses = Array.from({ length: 30 }, (_, i) => 200 - i * 2);
    const upRsi = calculateRSI(upCloses, 14);
    const downRsi = calculateRSI(downCloses, 14);

    expect(upRsi[upRsi.length - 1]).toBeGreaterThan(80);
    expect(downRsi[downRsi.length - 1]).toBeLessThan(20);
  });

  it('computes MACD, VWAP, ATR, ADX, Supertrend, and Bollinger Bands cleanly', () => {
    const candles = makeTrendingCandles(60, 2.5);
    const closes = candles.map((c) => c.close);

    const macd = calculateMACD(closes);
    expect(macd.macdLine[59]).toBeGreaterThan(0);

    const vwap = calculateVWAP(candles);
    expect(vwap[59]).toBeLessThan(closes[59]);

    const atr = calculateATR(candles, 14);
    expect(atr[59]).toBeGreaterThan(0);

    const adx = calculateADX(candles, 14);
    expect(adx.adx[59]).toBeGreaterThan(20);

    const st = calculateSupertrend(candles, 10, 3);
    expect(st.directions[59]).toBe('BULLISH');

    const bb = calculateBollingerBands(closes, 20, 2);
    expect(bb.upper[59]).toBeGreaterThan(bb.middle[59]);
    expect(bb.lower[59]).toBeLessThan(bb.middle[59]);
  });

  it('produces STRONG BUY / BUY WATCH with explicit Rule Score on bullish trend', () => {
    const candles = makeTrendingCandles(60, 2.2);
    const analysis = evaluateRuleBasedSignal({
      symbol: 'RELIANCE',
      timeframe: '5m',
      candles,
      dataQuality: 'DEMO',
      dataSource: 'Unit Test Feed',
      freshnessNote: 'Test snapshot',
    });

    expect(['STRONG BUY', 'BUY WATCH']).toContain(analysis.signal);
    expect(analysis.ruleScore).toBeGreaterThanOrEqual(50);
    expect(analysis.scoreLabel).toContain('Rule Score');
    expect(analysis.target1).toBeGreaterThan(analysis.suggestedEntry);
    expect(analysis.initialStopLoss).toBeLessThan(analysis.suggestedEntry);
  });
});
