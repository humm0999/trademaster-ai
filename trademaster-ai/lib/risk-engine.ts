import type { ExitExecutionType, PaperPosition, TrailingMode } from './types';

export interface PositionSizingInput {
  capitalInr: number;
  riskPercent: number;
  entryPrice: number;
  stopLossPrice: number;
  dailyMaxLossInr: number;
  dailyRealizedLossInr: number;
  lotSize?: number;
}

export interface PositionSizingResult {
  allowed: boolean;
  blockReason?: string;
  riskAmountInr: number;
  riskPerShare: number;
  rawQuantity: number;
  recommendedQuantity: number;
  capitalRequiredInr: number;
  target1Price: number; // 1:2 RR
  target2Price: number; // 1:3 RR
  side: 'BUY' | 'SELL';
}

export function calculateRiskManagedPosition(
  input: PositionSizingInput
): PositionSizingResult {
  const {
    capitalInr,
    riskPercent,
    entryPrice,
    stopLossPrice,
    dailyMaxLossInr,
    dailyRealizedLossInr,
    lotSize = 1,
  } = input;

  const side: 'BUY' | 'SELL' = entryPrice >= stopLossPrice ? 'BUY' : 'SELL';
  const riskPerShare = Math.abs(entryPrice - stopLossPrice);

  if (entryPrice <= 0 || stopLossPrice <= 0 || riskPerShare <= 0) {
    return {
      allowed: false,
      blockReason: 'Entry price and Stop Loss must be positive and distinct.',
      riskAmountInr: 0,
      riskPerShare: 0,
      rawQuantity: 0,
      recommendedQuantity: 0,
      capitalRequiredInr: 0,
      target1Price: entryPrice,
      target2Price: entryPrice,
      side,
    };
  }

  const remainingDailyBudget = dailyMaxLossInr - Math.max(0, dailyRealizedLossInr);
  if (remainingDailyBudget <= 0) {
    return {
      allowed: false,
      blockReason: 'Daily max loss limit reached. New trades blocked to protect capital.',
      riskAmountInr: 0,
      riskPerShare,
      rawQuantity: 0,
      recommendedQuantity: 0,
      capitalRequiredInr: 0,
      target1Price: side === 'BUY' ? entryPrice + riskPerShare * 2 : entryPrice - riskPerShare * 2,
      target2Price: side === 'BUY' ? entryPrice + riskPerShare * 3 : entryPrice - riskPerShare * 3,
      side,
    };
  }

  const maxRiskByPercent = (capitalInr * riskPercent) / 100;
  const effectiveRiskAmount = Math.min(maxRiskByPercent, remainingDailyBudget);

  const rawQuantity = Math.floor(effectiveRiskAmount / riskPerShare);
  const maxAffordableQty = Math.floor(capitalInr / entryPrice);
  const cappedQty = Math.min(rawQuantity, maxAffordableQty);
  const safeLot = Math.max(1, lotSize);
  const recommendedQuantity = Math.floor(cappedQty / safeLot) * safeLot;

  const target1Price =
    side === 'BUY'
      ? Math.round((entryPrice + riskPerShare * 2) * 100) / 100
      : Math.round((entryPrice - riskPerShare * 2) * 100) / 100;
  const target2Price =
    side === 'BUY'
      ? Math.round((entryPrice + riskPerShare * 3) * 100) / 100
      : Math.round((entryPrice - riskPerShare * 3) * 100) / 100;

  return {
    allowed: recommendedQuantity > 0,
    blockReason:
      recommendedQuantity <= 0
        ? 'Position size rounds to 0 under current risk/lot constraints.'
        : undefined,
    riskAmountInr: Math.round(effectiveRiskAmount * 100) / 100,
    riskPerShare: Math.round(riskPerShare * 100) / 100,
    rawQuantity,
    recommendedQuantity,
    capitalRequiredInr: Math.round(recommendedQuantity * entryPrice * 100) / 100,
    target1Price,
    target2Price,
    side,
  };
}

/**
 * Trailing Stop-Loss Updater
 * Strict invariant: Trailing SL MUST ONLY move in the favorable direction and NEVER loosen.
 * - For BUY: activeStopLoss can only increase (or stay equal).
 * - For SELL: activeStopLoss can only decrease (or stay equal).
 */
export function computeNextTrailingStop(params: {
  side: 'BUY' | 'SELL';
  entryPrice: number;
  currentPrice: number;
  currentActiveSL: number;
  highestFavorablePrice: number;
  lowestFavorablePrice: number;
  trailingMode: TrailingMode;
  trailingValue: number;
  atr: number;
  breakEvenTriggerPoints: number;
  breakEvenAlreadyApplied: boolean;
}): {
  nextStopLoss: number;
  nextHighest: number;
  nextLowest: number;
  breakEvenApplied: boolean;
  slMoved: boolean;
} {
  const {
    side,
    entryPrice,
    currentPrice,
    currentActiveSL,
    highestFavorablePrice,
    lowestFavorablePrice,
    trailingMode,
    trailingValue,
    atr,
    breakEvenTriggerPoints,
    breakEvenAlreadyApplied,
  } = params;

  const round2 = (n: number) => Math.round(n * 100) / 100;
  const nextHighest = Math.max(highestFavorablePrice, currentPrice);
  const nextLowest = Math.min(lowestFavorablePrice, currentPrice);

  let candidateSL = currentActiveSL;
  let breakEvenApplied = breakEvenAlreadyApplied;

  if (side === 'BUY') {
    // 1. Check break-even trigger
    if (
      breakEvenTriggerPoints > 0 &&
      nextHighest - entryPrice >= breakEvenTriggerPoints &&
      candidateSL < entryPrice
    ) {
      candidateSL = Math.max(candidateSL, entryPrice);
      breakEvenApplied = true;
    }

    // 2. Apply trailing distance from peak favorable price
    if (trailingMode === 'FIXED_POINTS' && trailingValue > 0) {
      candidateSL = Math.max(candidateSL, nextHighest - trailingValue);
    } else if (trailingMode === 'PERCENTAGE' && trailingValue > 0) {
      candidateSL = Math.max(candidateSL, nextHighest * (1 - trailingValue / 100));
    } else if (trailingMode === 'ATR' && atr > 0) {
      const mult = trailingValue > 0 ? trailingValue : 1.5;
      candidateSL = Math.max(candidateSL, nextHighest - atr * mult);
    }

    // Strict ratchet: never move downward for BUY
    const nextStopLoss = round2(Math.max(currentActiveSL, candidateSL));
    return {
      nextStopLoss,
      nextHighest: round2(nextHighest),
      nextLowest: round2(nextLowest),
      breakEvenApplied,
      slMoved: nextStopLoss > currentActiveSL,
    };
  } else {
    // SELL position: favorable direction is downward
    if (
      breakEvenTriggerPoints > 0 &&
      entryPrice - nextLowest >= breakEvenTriggerPoints &&
      candidateSL > entryPrice
    ) {
      candidateSL = Math.min(candidateSL, entryPrice);
      breakEvenApplied = true;
    }

    if (trailingMode === 'FIXED_POINTS' && trailingValue > 0) {
      candidateSL = Math.min(candidateSL, nextLowest + trailingValue);
    } else if (trailingMode === 'PERCENTAGE' && trailingValue > 0) {
      candidateSL = Math.min(candidateSL, nextLowest * (1 + trailingValue / 100));
    } else if (trailingMode === 'ATR' && atr > 0) {
      const mult = trailingValue > 0 ? trailingValue : 1.5;
      candidateSL = Math.min(candidateSL, nextLowest + atr * mult);
    }

    // Strict ratchet: never move upward for SELL
    const nextStopLoss = round2(Math.min(currentActiveSL, candidateSL));
    return {
      nextStopLoss,
      nextHighest: round2(nextHighest),
      nextLowest: round2(nextLowest),
      breakEvenApplied,
      slMoved: nextStopLoss < currentActiveSL,
    };
  }
}

export function evaluatePaperPositionTick(
  position: PaperPosition,
  newPrice: number,
  istTimestamp: string,
  brokerAutoExitEnabled = false
): {
  updatedPosition: PaperPosition;
  triggeredEvent:
    | null
    | {
        reason: string;
        executionType: ExitExecutionType;
        exitPrice: number;
      };
} {
  if (position.status === 'CLOSED') {
    return { updatedPosition: position, triggeredEvent: null };
  }

  const trail = computeNextTrailingStop({
    side: position.side,
    entryPrice: position.entryPrice,
    currentPrice: newPrice,
    currentActiveSL: position.activeStopLoss,
    highestFavorablePrice: position.highestFavorablePrice,
    lowestFavorablePrice: position.lowestFavorablePrice,
    trailingMode: position.trailingMode,
    trailingValue: position.trailingValue,
    atr: position.atrAtEntry,
    breakEvenTriggerPoints: position.breakEvenTriggerPoints,
    breakEvenAlreadyApplied: position.breakEvenApplied,
  });

  const hitSL =
    position.side === 'BUY'
      ? newPrice <= trail.nextStopLoss
      : newPrice >= trail.nextStopLoss;

  const hitTarget2 =
    position.side === 'BUY'
      ? newPrice >= position.target2
      : newPrice <= position.target2;

  const executionType: ExitExecutionType = brokerAutoExitEnabled
    ? 'BROKER_EXECUTED_EXIT'
    : 'ALERT_TRIGGERED_EXIT';

  if (hitSL || hitTarget2) {
    const exitPrice = hitSL ? trail.nextStopLoss : position.target2;
    const isTrailing =
      hitSL &&
      ((position.side === 'BUY' && trail.nextStopLoss > position.initialStopLoss) ||
        (position.side === 'SELL' && trail.nextStopLoss < position.initialStopLoss));
    const reason = hitTarget2
      ? 'Target 2 (1:3) Hit'
      : isTrailing
        ? 'Trailing Stop Loss Hit'
        : 'Initial Stop Loss Hit';

    const pnlPerShare =
      position.side === 'BUY'
        ? exitPrice - position.entryPrice
        : position.entryPrice - exitPrice;
    const realizedPnl = Math.round(pnlPerShare * position.quantity * 100) / 100;

    return {
      updatedPosition: {
        ...position,
        currentPrice: newPrice,
        activeStopLoss: trail.nextStopLoss,
        highestFavorablePrice: trail.nextHighest,
        lowestFavorablePrice: trail.nextLowest,
        breakEvenApplied: trail.breakEvenApplied,
        status: 'CLOSED',
        exitReason: reason,
        exitExecutionType: executionType,
        closedAtIST: istTimestamp,
        exitPrice,
        realizedPnl,
      },
      triggeredEvent: {
        reason,
        executionType,
        exitPrice,
      },
    };
  }

  return {
    updatedPosition: {
      ...position,
      currentPrice: newPrice,
      activeStopLoss: trail.nextStopLoss,
      highestFavorablePrice: trail.nextHighest,
      lowestFavorablePrice: trail.nextLowest,
      breakEvenApplied: trail.breakEvenApplied,
    },
    triggeredEvent: null,
  };
}
