import { describe, expect, it } from 'vitest';
import {
  calculateRiskManagedPosition,
  computeNextTrailingStop,
  evaluatePaperPositionTick,
} from '../lib/risk-engine';
import type { PaperPosition } from '../lib/types';

describe('Risk Management & Trailing Stop-Loss Engine', () => {
  it('calculates position size respecting 1% capital risk and 1:2 / 1:3 targets', () => {
    const res = calculateRiskManagedPosition({
      capitalInr: 100000,
      riskPercent: 1,
      entryPrice: 1000,
      stopLossPrice: 990,
      dailyMaxLossInr: 3000,
      dailyRealizedLossInr: 0,
      lotSize: 1,
    });

    expect(res.allowed).toBe(true);
    expect(res.recommendedQuantity).toBe(100);
    expect(res.target1Price).toBe(1020);
    expect(res.target2Price).toBe(1030);
  });

  it('blocks new trades when daily max loss limit is breached', () => {
    const res = calculateRiskManagedPosition({
      capitalInr: 100000,
      riskPercent: 1,
      entryPrice: 500,
      stopLossPrice: 495,
      dailyMaxLossInr: 3000,
      dailyRealizedLossInr: 3100,
    });

    expect(res.allowed).toBe(false);
    expect(res.recommendedQuantity).toBe(0);
  });

  it('never loosens BUY Trailing SL on pullback (Fixed Points & Break-Even)', () => {
    // Price rallies from 1000 -> 1020 with 8pt trail => SL moves from 990 to 1012
    const step1 = computeNextTrailingStop({
      side: 'BUY',
      entryPrice: 1000,
      currentPrice: 1020,
      currentActiveSL: 990,
      highestFavorablePrice: 1000,
      lowestFavorablePrice: 1000,
      trailingMode: 'FIXED_POINTS',
      trailingValue: 8,
      atr: 6,
      breakEvenTriggerPoints: 10,
      breakEvenAlreadyApplied: false,
    });

    expect(step1.nextStopLoss).toBe(1012);
    expect(step1.breakEvenApplied).toBe(true);

    // Price pulls back to 1014 => SL MUST stay locked at 1012, never loosen
    const step2 = computeNextTrailingStop({
      side: 'BUY',
      entryPrice: 1000,
      currentPrice: 1014,
      currentActiveSL: step1.nextStopLoss,
      highestFavorablePrice: step1.nextHighest,
      lowestFavorablePrice: step1.nextLowest,
      trailingMode: 'FIXED_POINTS',
      trailingValue: 8,
      atr: 6,
      breakEvenTriggerPoints: 10,
      breakEvenAlreadyApplied: step1.breakEvenApplied,
    });

    expect(step2.nextStopLoss).toBe(1012);
    expect(step2.slMoved).toBe(false);
  });

  it('never loosens SELL Trailing SL in percentage mode', () => {
    const step1 = computeNextTrailingStop({
      side: 'SELL',
      entryPrice: 1000,
      currentPrice: 960,
      currentActiveSL: 1010,
      highestFavorablePrice: 1000,
      lowestFavorablePrice: 1000,
      trailingMode: 'PERCENTAGE',
      trailingValue: 1,
      atr: 8,
      breakEvenTriggerPoints: 15,
      breakEvenAlreadyApplied: false,
    });

    expect(step1.nextStopLoss).toBe(969.6);

    // Bounce back to 968 => SL remains 969.6
    const step2 = computeNextTrailingStop({
      side: 'SELL',
      entryPrice: 1000,
      currentPrice: 968,
      currentActiveSL: step1.nextStopLoss,
      highestFavorablePrice: step1.nextHighest,
      lowestFavorablePrice: step1.nextLowest,
      trailingMode: 'PERCENTAGE',
      trailingValue: 1,
      atr: 8,
      breakEvenTriggerPoints: 15,
      breakEvenAlreadyApplied: step1.breakEvenApplied,
    });

    expect(step2.nextStopLoss).toBe(969.6);
  });

  it('distinguishes ALERT_TRIGGERED_EXIT vs BROKER_EXECUTED_EXIT when SL hits', () => {
    const pos: PaperPosition = {
      id: 'PT-1',
      symbol: 'TCS',
      side: 'BUY',
      quantity: 10,
      entryPrice: 4000,
      currentPrice: 4020,
      initialStopLoss: 3980,
      activeStopLoss: 4005,
      highestFavorablePrice: 4020,
      lowestFavorablePrice: 4000,
      target1: 4040,
      target2: 4060,
      trailingMode: 'FIXED_POINTS',
      trailingValue: 15,
      breakEvenTriggerPoints: 15,
      breakEvenApplied: true,
      atrAtEntry: 12,
      status: 'OPEN',
      openedAtIST: '08/12/2026 09:30:00 IST',
    };

    const alertExit = evaluatePaperPositionTick(pos, 4002, '08/12/2026 10:15:00 IST', false);
    expect(alertExit.updatedPosition.status).toBe('CLOSED');
    expect(alertExit.triggeredEvent?.executionType).toBe('ALERT_TRIGGERED_EXIT');
    expect(alertExit.updatedPosition.exitReason).toBe('Trailing Stop Loss Hit');

    const brokerExit = evaluatePaperPositionTick(pos, 4002, '08/12/2026 10:15:00 IST', true);
    expect(brokerExit.triggeredEvent?.executionType).toBe('BROKER_EXECUTED_EXIT');
  });
});
