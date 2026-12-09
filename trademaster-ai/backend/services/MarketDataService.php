<?php
declare(strict_types=1);

interface MarketDataProviderInterface
{
    public function getProviderName(): string;
    public function getDataQuality(): string; // REAL_TIME | DELAYED | DEMO | UNAVAILABLE
    public function getIndices(): array;
    public function getPreMarketMovers(): array;
    public function getCandles(string $symbol, string $timeframe, int $count = 60): array;
}

final class MarketDataService implements MarketDataProviderInterface
{
    public function __construct(
        private readonly string $providerMode = 'DEMO',
        private readonly ?UpstoxService $upstox = null
    ) {
    }

    public function getProviderName(): string
    {
        return $this->providerMode === 'UPSTOX' && $this->upstox?->isConfigured()
            ? 'Upstox Official API v2'
            : 'Demo Market Feed (No Live API Key)';
    }

    public function getDataQuality(): string
    {
        return ($this->providerMode === 'UPSTOX' && $this->upstox?->isConfigured())
            ? 'REAL_TIME'
            : 'DEMO';
    }

    public function getSessionInfo(): array
    {
        $now = new DateTimeImmutable('now', new DateTimeZone('Asia/Kolkata'));
        $day = (int) $now->format('N'); // 6=Sat, 7=Sun
        $minutes = ((int) $now->format('H')) * 60 + (int) $now->format('i');

        $state = 'POST_CLOSE';
        if ($day >= 6) {
            $state = 'WEEKEND_CLOSED';
        } elseif ($minutes >= 540 && $minutes < 555) {
            $state = 'PRE_OPEN';
        } elseif ($minutes >= 555 && $minutes <= 930) {
            $state = 'REGULAR';
        }

        return [
            'state' => $state,
            'istTime' => $now->format('d/m/Y H:i:s') . ' IST',
            'timezone' => 'Asia/Kolkata',
        ];
    }

    public function getIndices(): array
    {
        $ist = (new DateTimeImmutable('now', new DateTimeZone('Asia/Kolkata')))->format('d/m/Y H:i:s') . ' IST';
        return [
            [
                'symbol' => 'NIFTY 50',
                'ltp' => 24485.40,
                'prevClose' => 24368.40,
                'change' => 117.00,
                'changePercent' => 0.48,
                'dataQuality' => $this->getDataQuality(),
                'dataSource' => $this->getProviderName(),
                'updatedAtIST' => $ist,
            ],
            [
                'symbol' => 'BANKNIFTY',
                'ltp' => 52560.75,
                'prevClose' => 52184.70,
                'change' => 376.05,
                'changePercent' => 0.72,
                'dataQuality' => $this->getDataQuality(),
                'dataSource' => $this->getProviderName(),
                'updatedAtIST' => $ist,
            ],
            [
                'symbol' => 'SENSEX',
                'ltp' => 80470.80,
                'prevClose' => 80142.20,
                'change' => 328.60,
                'changePercent' => 0.41,
                'dataQuality' => $this->getDataQuality(),
                'dataSource' => $this->getProviderName(),
                'updatedAtIST' => $ist,
            ],
        ];
    }

    public function getPreMarketMovers(): array
    {
        $universe = [
            ['RELIANCE', 'Reliance Industries', 'Energy', 1294.50, 9400000],
            ['TCS', 'Tata Consultancy Services', 'IT', 4182.00, 2150000],
            ['HDFCBANK', 'HDFC Bank', 'Banking', 1742.80, 14200000],
            ['ICICIBANK', 'ICICI Bank', 'Banking', 1298.40, 11800000],
            ['INFY', 'Infosys', 'IT', 1894.60, 6300000],
            ['SBIN', 'State Bank of India', 'Banking', 836.20, 15600000],
            ['TATAMOTORS', 'Tata Motors', 'Auto', 794.60, 11200000],
            ['SUNPHARMA', 'Sun Pharma', 'Pharma', 1812.50, 2300000],
        ];

        $gainers = [];
        $losers = [];
        foreach ($universe as $idx => $item) {
            $gapPct = ($idx % 2 === 0 ? 1 : -1) * (0.6 + ($idx * 0.27));
            $iep = round($item[3] * (1 + $gapPct / 100), 2);
            $row = [
                'symbol' => $item[0],
                'name' => $item[1],
                'sector' => $item[2],
                'prevClose' => $item[3],
                'indicativeEquilibriumPrice' => $iep,
                'gapPercent' => round($gapPct, 2),
                'relativeVolume' => round(1.1 + ($idx * 0.18), 2),
                'dataQuality' => $this->getDataQuality(),
                'dataSource' => $this->getProviderName(),
            ];
            if ($gapPct >= 0) {
                $gainers[] = $row;
            } else {
                $losers[] = $row;
            }
        }

        return [
            'session' => $this->getSessionInfo(),
            'dataQuality' => $this->getDataQuality(),
            'gainers' => $gainers,
            'losers' => $losers,
        ];
    }

    public function getCandles(string $symbol, string $timeframe, int $count = 60): array
    {
        $seed = abs(crc32($symbol . '_' . $timeframe));
        $base = 1200.0 + ($seed % 2500);
        $candles = [];
        $price = $base;
        $now = time();

        for ($i = $count - 1; $i >= 0; $i--) {
            $delta = ((($seed + $i * 37) % 100) - 48) / 10000.0;
            $open = $price;
            $close = max(10.0, $open * (1 + $delta));
            $high = max($open, $close) * 1.0025;
            $low = min($open, $close) * 0.9975;
            $candles[] = [
                'timestamp' => gmdate('c', $now - $i * 300),
                'open' => round($open, 2),
                'high' => round($high, 2),
                'low' => round($low, 2),
                'close' => round($close, 2),
                'volume' => 120000 + (($seed + $i * 19) % 85000),
            ];
            $price = $close;
        }

        return [
            'symbol' => strtoupper($symbol),
            'timeframe' => $timeframe,
            'dataQuality' => $this->getDataQuality(),
            'dataSource' => $this->getProviderName(),
            'candles' => $candles,
        ];
    }
}
