<?php
declare(strict_types=1);

/**
 * TRADEMASTER AI - Deterministic PHP Rule-Based Signal Engine
 */
final class SignalEngine
{
    public static function calculateEMA(array $values, int $period): array
    {
        if (empty($values)) {
            return [];
        }
        $k = 2.0 / ($period + 1);
        $ema = [(float) $values[0]];
        $n = count($values);
        for ($i = 1; $i < $n; $i++) {
            $ema[] = ((float) $values[$i]) * $k + $ema[$i - 1] * (1.0 - $k);
        }
        return $ema;
    }

    public static function calculateRSI(array $closes, int $period = 14): float
    {
        $n = count($closes);
        if ($n < 2) {
            return 50.0;
        }
        $avgGain = 0.0;
        $avgLoss = 0.0;
        for ($i = 1; $i < $n; $i++) {
            $diff = $closes[$i] - $closes[$i - 1];
            $gain = $diff > 0 ? $diff : 0.0;
            $loss = $diff < 0 ? abs($diff) : 0.0;
            if ($i <= $period) {
                $avgGain += $gain / $period;
                $avgLoss += $loss / $period;
            } else {
                $avgGain = ($avgGain * ($period - 1) + $gain) / $period;
                $avgLoss = ($avgLoss * ($period - 1) + $loss) / $period;
            }
        }
        if ($avgLoss == 0.0) {
            return $avgGain == 0.0 ? 50.0 : 100.0;
        }
        $rs = $avgGain / $avgLoss;
        return round(100.0 - (100.0 / (1.0 + $rs)), 2);
    }

    public static function evaluate(string $symbol, string $timeframe, array $candles, string $dataQuality, string $dataSource): array
    {
        $closes = array_map(static fn(array $c): float => (float) $c['close'], $candles);
        $last = end($candles);
        $ltp = $last ? (float) $last['close'] : 0.0;

        $ema9 = self::calculateEMA($closes, 9);
        $ema20 = self::calculateEMA($closes, 20);
        $ema50 = self::calculateEMA($closes, 50);

        $e9 = (float) end($ema9);
        $e20 = (float) end($ema20);
        $e50 = (float) end($ema50);
        $rsi = self::calculateRSI($closes, 14);

        $tpv = 0.0;
        $volSum = 0.0;
        foreach ($candles as $c) {
            $tp = ($c['high'] + $c['low'] + $c['close']) / 3.0;
            $v = max(1.0, (float) $c['volume']);
            $tpv += $tp * $v;
            $volSum += $v;
        }
        $vwap = $volSum > 0 ? round($tpv / $volSum, 2) : $ltp;

        $bull = 0;
        $bear = 0;
        $reasons = [];

        if ($e9 > $e20 && $e20 > $e50) {
            $bull += 35;
            $reasons[] = 'Bullish EMA 9 > EMA 20 > EMA 50 alignment';
        } elseif ($e9 < $e20 && $e20 < $e50) {
            $bear += 35;
            $reasons[] = 'Bearish EMA 9 < EMA 20 < EMA 50 alignment';
        }

        if ($ltp > $vwap) {
            $bull += 25;
            $reasons[] = "Price above VWAP (₹{$vwap})";
        } else {
            $bear += 25;
            $reasons[] = "Price below VWAP (₹{$vwap})";
        }

        if ($rsi >= 55 && $rsi <= 74) {
            $bull += 20;
            $reasons[] = "RSI(14) in bullish momentum zone ({$rsi})";
        } elseif ($rsi <= 45 && $rsi >= 26) {
            $bear += 20;
            $reasons[] = "RSI(14) in bearish zone ({$rsi})";
        }

        $net = $bull - $bear;
        $signal = 'WAIT';
        if ($net >= 60) {
            $signal = 'STRONG BUY';
        } elseif ($net >= 25) {
            $signal = 'BUY WATCH';
        } elseif ($net <= -60) {
            $signal = 'STRONG SELL';
        } elseif ($net <= -25) {
            $signal = 'SELL WATCH';
        }

        $ruleScore = max($bull, $bear);
        if ($signal === 'WAIT') {
            $ruleScore = min(49, $ruleScore);
        }

        return [
            'symbol' => $symbol,
            'timeframe' => $timeframe,
            'ltp' => round($ltp, 2),
            'signal' => $signal,
            'ruleScore' => $ruleScore,
            'scoreType' => 'RULE_SCORE',
            'indicators' => [
                'ema9' => round($e9, 2),
                'ema20' => round($e20, 2),
                'ema50' => round($e50, 2),
                'rsi14' => $rsi,
                'vwap' => $vwap,
            ],
            'reasons' => $reasons,
            'dataQuality' => $dataQuality,
            'dataSource' => $dataSource,
            'timestampIST' => (new DateTimeImmutable('now', new DateTimeZone('Asia/Kolkata')))->format('d/m/Y H:i:s') . ' IST',
        ];
    }
}
